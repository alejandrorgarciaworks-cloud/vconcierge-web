// Enlace de invitación con el nombre de la empresa: /h/<nombre> → la página de su colección privada.
// Los QR de las habitaciones añaden ?q=<código>&r=<habitación>: se guardan para esta visita.
(function () {
  var m = location.pathname.match(/^\/h\/([\w-]{1,80})\/?$/);
  try {
    var p = new URLSearchParams(location.search), t = p.get('q');
    if (m && t && /^[0-9a-f]{8,64}$/.test(t)) sessionStorage.setItem('vc_qr', JSON.stringify({ k: m[1], t: t, r: (p.get('r') || '').slice(0, 20) }));
  } catch (e) { /* sin almacenamiento */ }
  location.replace('/#/coleccion' + (m ? '/' + m[1] : ''));
})();
