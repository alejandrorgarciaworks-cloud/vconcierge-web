// Aviso de felicitación en la web: del 21 de diciembre de 2026 al 6 de enero de 2027 (hora de Madrid)
// aparece una franja que lleva al vídeo de /felicitacion/. Se puede cerrar y no vuelve a salir en ese navegador.
(function () {
  'use strict';
  var FROM = Date.UTC(2026, 11, 20, 23, 0, 0);  // 21 dic 2026, 00:00 Madrid
  var TO = Date.UTC(2027, 0, 6, 23, 0, 0);      // 7 ene 2027, 00:00 Madrid
  var NEW_YEAR = Date.UTC(2026, 11, 29, 23, 0, 0);
  var now = Date.now();
  if (now < FROM || now >= TO) return;
  if (location.pathname.indexOf('/felicitacion') === 0) return;
  var KEY = 'vc-greeting-2027-closed';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}

  var es = /^es\b/i.test(document.documentElement.lang || navigator.language || '');
  var ny = now >= NEW_YEAR;
  var text = es ? (ny ? 'Feliz 2027 de parte de V Concierge.' : 'Felices fiestas de parte de V Concierge.')
                : (ny ? 'Happy New Year from V Concierge.' : "Season's greetings from V Concierge.");
  var link = es ? 'Ver nuestro vídeo' : 'Watch our video';
  var v = es ? (ny ? 'ano-nuevo-clientes-es' : 'navidad-clientes-es') : (ny ? 'new-year-clients-en' : 'christmas-clients-en');

  function show() {
    var bar = document.createElement('div');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', es ? 'Felicitación' : 'Greetings');
    bar.style.cssText = 'position:relative;z-index:30;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;' +
      'padding:10px 48px 10px 16px;background:#16130e;border-bottom:1px solid #332c1f;color:#f1e7cf;font:15px/1.4 "DM Sans",system-ui,sans-serif;text-align:center';
    var span = document.createElement('span'); span.textContent = text;
    var a = document.createElement('a');
    a.href = es ? '/felicitacion/?v=' + v : '/felicitacion/'; a.textContent = link; // fuera de España la página elige el idioma del navegador
    a.style.cssText = 'color:#1a1408;background:#d4af5f;border-radius:999px;padding:6px 16px;text-decoration:none;font-weight:600';
    var x = document.createElement('button');
    x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', es ? 'Cerrar' : 'Close');
    x.style.cssText = 'position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:50%;' +
      'background:none;color:#b3a383;font-size:22px;cursor:pointer';
    x.addEventListener('click', function () { bar.remove(); try { localStorage.setItem(KEY, '1'); } catch (e) {} });
    bar.appendChild(span); bar.appendChild(a); bar.appendChild(x);
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
