// Vista previa del enlace de invitación (/h/<nombre>) con el nombre de la empresa, para WhatsApp, email, etc.
// Lee el nombre público de una colección activa (función collection_by_slug) con la clave publicable, que es pública.
const SB = 'https://gqwismkvvzzmpxkjrjzh.supabase.co';
const KEY = 'sb_publishable_0ja_Dh9x1ER_E8cPWGBbLg_pQlYu6XM';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async (request, context) => {
  const res = await context.next();
  try {
    const m = new URL(request.url).pathname.match(/^\/h\/([\w-]{1,80})\/?$/);
    if (!m) return res;
    const r = await fetch(`${SB}/rest/v1/rpc/collection_by_slug`, {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_key: m[1] })
    });
    const rows = r.ok ? await r.json() : [];
    const name = rows && rows[0] && rows[0].name;
    if (!name) return res;
    const t = esc(`${name} · Colección privada`);
    const html = (await res.text())
      .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`);
    const h = new Headers(res.headers); h.delete('content-length'); h.set('cache-control', 'public, max-age=300');
    return new Response(html, { status: res.status, headers: h });
  } catch (e) { return res; }
};

export const config = { path: '/h/*', excludedPath: '/h/go.js' };
