// V Concierge · Service worker: permite instalar la web como app y abrirla sin conexión.
// Los archivos de la web se piden primero a la red (así siempre se ve la última versión) y, si no hay
// conexión, se sirven de la copia guardada. La librería de Supabase y las tipografías están en la propia web y se guardan al instalar.
// Las llamadas a la base de datos (Supabase) nunca se guardan: los datos siempre son los del momento.
const VERSION = 'vc-2026-12-19-10';
const SHELL = ['./', './index.html', './app.js', './i18n.js', './qr.js', './datepick.js', './demo.js', './stack.js', './config.js', './manifest.webmanifest',
  './vendor/supabase-js-2.49.4.mjs', './fonts/fonts.css', './fonts/dm-sans-latin-opsz-normal.woff2', './fonts/cormorant-garamond-latin-600-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('stripe.com')) return; // datos y pagos: siempre en vivo
  if (url.origin === self.location.origin && /^\/(fonts|vendor)\//.test(url.pathname)) {
    // librería y tipografías propias con versión fija: la copia guardada vale
    e.respondWith(caches.open(VERSION).then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (/\.mp4$/i.test(url.pathname)) return; // vídeos: los sirve el navegador directamente (no se guardan en la copia)
  e.respondWith(fetch(req).then(r => { if (r.ok) caches.open(VERSION).then(c => c.put(req, r.clone())); return r; })
    .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});

// Avisos push: los envía el servidor (función push-send) y se muestran aunque la web o la app estén cerradas.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'V Concierge', {
    body: d.body || '', icon: '/icons/icon-192.png', badge: '/icons/badge-96.png', lang: 'es',
    tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.location.origin) && 'focus' in w) return w.navigate(url).then(x => (x || w).focus()).catch(() => w.focus());
    return self.clients.openWindow(url);
  }));
});
