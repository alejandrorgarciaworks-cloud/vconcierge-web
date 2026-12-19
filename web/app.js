// V Concierge · web de clientes, panel de proveedor y panel de plataforma.
// Una sola página: las vistas cambian con la dirección (#/...). Todos los datos vienen de Supabase
// y las reglas de acceso las aplica la base de datos, no esta página.
import { createClient } from './vendor/supabase-js-2.49.4.mjs';
import { SUPABASE_URL, SUPABASE_KEY, DESTINATION, CONTACT } from './config.js';
import { LANGS, LOCALE, startI18n, initialLang, saveLang, getLang, t as tx } from './i18n.js';
import { qrSvg } from './qr.js';
import { DEMO, PERSONAS, demoClient, demoBar, startDemo, exitDemo, DEMO_MSG } from './demo.js';
startI18n(initialLang());

// Enlaces de los emails de Supabase (recuperar contraseña, confirmar cuenta): se leen antes de que
// supabase-js limpie la dirección, porque su aviso llega antes de que la página esté escuchando.
const START = location.hash + '&' + location.search.slice(1);
const RECOVERY = /(^|[#&?])type=recovery(&|$)/.test(START);
const LINK_ERROR = /error_description=/.test(START);
// Avisos de Supabase en el enlace (p. ej. cambio de email: «Confirmation link accepted. Please proceed to confirm link sent to the other email»)
const LINK_MSG = (() => { const m = START.match(/(?:^|[#&?])message=([^&]*)/); try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; } catch (e) { return m ? m[1] : ''; } })();
// Modo demostración (19 dic): con #/demo la página usa una base de datos de mentira en memoria y lee lo público sin sesión.
const sb = DEMO ? demoClient(createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'vc-demo-anon' } })) : createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
// Páginas de destino (villas, yates…): su texto viene ya escrito en el HTML para Google; se guarda para volver a mostrarlo.
const LANDING = document.body.dataset.landing ? app.innerHTML : null;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const loc = () => LOCALE[getLang()] || 'es-ES';
// useGrouping 'always': en español 2.500 € (por defecto Intl deja 2500 € con cuatro cifras), igual que en los textos (15 dic)
const eur = n => { const o = { style: 'currency', currency: 'EUR', maximumFractionDigits: Number(n) % 1 ? 2 : 0 }; try { return new Intl.NumberFormat(loc(), { ...o, useGrouping: 'always' }).format(Number(n) || 0); } catch (e) { return new Intl.NumberFormat(loc(), o).format(Number(n) || 0); } };
const fdate = d => d ? new Date(d).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '';
const fdt = d => d ? new Date(d).toLocaleString(loc(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const pubUrl = (bucket, path) => sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
// Vídeo de la ficha (15 dic): se sube como una foto; el catálogo usa solo fotos y el vídeo no se descarga hasta pulsar ▶
const isVid = p => /\.(mp4|mov|webm)$/i.test(p || '');
const photos = s => (s?.media || []).filter(m => !isVid(m.storage_path));
const hasVid = s => (s?.media || []).some(m => isVid(m.storage_path));
// Marca «▶ Vídeo» en las tarjetas del catálogo (15 dic): avisa de que la ficha tiene vídeo, sin cargarlo
const VBADGE = '<span class="vbadge"><svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor"/></svg><span>Vídeo</span></span>';
const galHtml = (s, cat) => {
  const ph = photos(s), vid = (s.media || []).find(m => isVid(m.storage_path));
  if (!ph.length && !vid) return `<div class="ph" style="border-radius:12px;margin-bottom:18px">${esc((cat?.name_es || 'V')[0])}</div>`;
  const v = vid ? `<div class="ph vid"><video src="${esc(pubUrl('service-media', vid.storage_path))}" preload="none" controls playsinline${ph[0] ? ` poster="${esc(pubUrl('service-media', ph[0].storage_path))}"` : ''} aria-label="${esc(tl(s))}"></video></div>` : '';
  return `<div class="gal">${v}${ph.map(m => `<div class="ph"><img src="${esc(pubUrl('service-media', m.storage_path))}" alt="${esc(tl(s))}"></div>`).join('')}</div>${vid && ph.length ? '<p class="mut small" style="margin:-10px 0 14px">▶ <span>Esta ficha tiene vídeo: pulsa en la imagen para verlo.</span></p>' : ''}`;
};
// Enlace guardado por un administrador o RRHH: solo https, http, mailto o rutas de la propia web
const safeHref = u => { const v = String(u || '').trim(); return /^(https?:\/\/|mailto:|#\/|\/(?!\/))/i.test(v) ? v : '#'; };
const toast = (t, bad) => { const el = $('#toast'); el.textContent = t; el.style.borderColor = bad ? 'var(--bad)' : ''; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = 'none', 4200); };
// 19 dic: todos los teléfonos llevan el código del país (+34…), para poder contactar con cualquier cliente.
// No se deja guardar ni enviar un teléfono sin código; «0034…» se convierte en «+34…».
const PHONE_MSG = 'Pon el código del país delante del teléfono (por ejemplo, +34 para España). Lo necesitamos para poder contactarte.';
const isTel = el => el instanceof HTMLInputElement && el.type === 'tel';
const phoneOk = v => { const d = String(v || '').replace(/[\s().\-\/]/g, ''); return !d || /^\+[1-9]\d{7,14}$/.test(d); };
const phoneCheck = (el, show) => {
  if (/^\s*00[1-9]/.test(el.value)) el.value = el.value.replace(/^\s*00/, '+');
  const ok = phoneOk(el.value);
  el.setCustomValidity(ok ? '' : tx(PHONE_MSG));
  let h = el.parentElement?.querySelector(':scope > .tel-hint');
  if (!ok && show) { if (!h) { h = document.createElement('span'); h.className = 'tel-hint err small'; h.style.display = 'block'; h.textContent = PHONE_MSG; el.insertAdjacentElement('afterend', h); } }
  else if (ok) h?.remove();
  return ok;
};
const phonePrep = root => (root.querySelectorAll ? root : document).querySelectorAll('input[type=tel]').forEach(el => {
  if (el.dataset.telok) return; el.dataset.telok = '1';
  if (!el.placeholder) el.placeholder = '+34 600 000 000';
  el.setAttribute('inputmode', 'tel'); el.autocomplete = el.autocomplete || 'tel';
  phoneCheck(el, false);
});
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && phonePrep(n)))).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('input', e => { if (isTel(e.target)) phoneCheck(e.target, e.target.parentElement?.querySelector(':scope > .tel-hint')); }, true);
document.addEventListener('invalid', e => { if (isTel(e.target)) phoneCheck(e.target, true); }, true);
document.addEventListener('blur', e => { if (isTel(e.target)) phoneCheck(e.target, true); }, true);
const phoneBlock = (scope, e) => {
  const bad = [...scope.querySelectorAll('input[type=tel]')].filter(el => !el.disabled && !phoneCheck(el, true));
  if (!bad.length) return false;
  e.preventDefault(); e.stopImmediatePropagation(); bad[0].focus(); toast(PHONE_MSG, true); return true;
};
document.addEventListener('submit', e => { if (e.target instanceof HTMLFormElement) phoneBlock(e.target, e); }, true);
// Botones que guardan sin formulario: se frenan si en su misma caja hay un teléfono sin código
document.addEventListener('click', e => {
  const b = e.target.closest?.('button.btn:not(.ghost), button[type=submit]'); if (!b || b.closest('form')) return;
  const box = b.closest('.box, dialog, .modal, details'); if (box) phoneBlock(box, e);
}, true);
phonePrep(document);
// Aviso con un botón (p. ej. «Deshacer»); dura 10 segundos
const toastAct = (t, label, fn) => {
  const el = $('#toast'); el.textContent = ''; el.style.borderColor = '';
  const s = document.createElement('span'); s.textContent = t;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost sm'; b.style.marginInlineStart = '12px'; b.textContent = label;
  b.onclick = () => { el.style.display = 'none'; fn(); };
  el.append(s, b); el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = 'none', 10000);
};
const fail = (e, fallback = 'No se ha podido completar') => { /* ya se explica al usuario: aviso, no error */ console.warn(e); toast((e && e.message) || fallback, true); };
// Animación «Pago completado»
function celebrate() {
  const el = document.createElement('div'); el.className = 'paidfx'; el.setAttribute('role', 'status');
  el.innerHTML = `<div><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><b>Pago completado</b><span>Tu reserva está pagada</span></div>`;
  document.body.appendChild(el); el.onclick = () => el.remove(); setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3200);
}
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }

const UNIT = { night: 'noche', day: 'día', hour: 'hora', person: 'persona', trip: 'trayecto', table: 'mesa', departure: 'salida', service: 'servicio', free: 'sin coste' };
const UNITS = { night: 'noches', day: 'días', hour: 'horas', person: 'personas', trip: 'trayectos', table: 'mesas', departure: 'salidas', service: 'servicios', free: '' };
const uq = (u, n) => Number(n) === 1 ? UNIT[u] : UNITS[u];
// Política de cancelación (30 nov 2026)
const POL = { standard: 'Estándar', moderate: 'Moderada', strict: 'Estricta', last_minute: 'Last minute' };
// Derecho de desistimiento según el tipo de servicio (14 dic 2026): se muestra en la ficha y se acepta al reservar
const WD = {
  fixed_date: 'Servicio con fecha fija: no tiene derecho de desistimiento de 14 días (art. 103 l del TRLGDCU). Si cancelas, se aplica la política de cancelación de esta reserva.',
  transport: 'Transporte de pasajeros con fecha fija: no tiene derecho de desistimiento de 14 días (art. 93 del TRLGDCU). Si cancelas, se aplica la política de cancelación de esta reserva.',
  standard: 'Tienes 14 días de derecho de desistimiento desde la reserva. Si pides que el servicio se preste antes y se presta por completo, pierdes ese derecho (art. 103 a del TRLGDCU).',
};
const wdRule = (s, cat) => s?.withdrawal_rule || cat?.withdrawal_rule || 'standard';
const termsChecks = rule => `<label class="chk"><input type="checkbox" required>He leído y acepto las condiciones de reserva y la política de cancelación de este servicio.</label>
  ${rule === 'standard' ? '<label class="chk"><input type="checkbox" required>Pido que el servicio se preste en la fecha elegida y sé que, una vez prestado por completo, pierdo el derecho de desistimiento.</label>' : ''}
  <p class="mut small"><a href="/condiciones/" target="_blank" rel="noopener">Condiciones generales de reserva</a></p>`;
// Se avisa antes de pagar y al cancelar (gasto de devolución, 14 dic 2026)
const REFUND_TERMS = 'Si cancelas y te corresponde una devolución, puedes recibirla en tu saldo V Concierge sin gastos (se usa en cualquier reserva y no se reembolsa en dinero) o en tu medio de pago, descontando el gasto de la devolución: lo que nos cobra la entidad de pago por esa operación.';
// Pago seguro sin mostrar la plataforma de cobro: logotipos de los métodos y apertura del pago en la pasarela activa (banco si es posible)
const PAYMARKS = `<div class="paymarks" aria-label="Métodos de pago"><span class="pm visa" translate="no">VISA</span><span class="pm mc" aria-label="Mastercard"><i></i><i></i></span><span class="pm amex" translate="no">AMEX</span><span class="pm bizum" translate="no">bizum</span><span class="pm apay" translate="no">Apple Pay</span><span class="pm gpay" translate="no">G Pay</span></div>`;
// Aviso provisional antes de pagar (15 dic 2026, pedido del usuario): web en construcción. Quitar poniendo BUILDING = false.
// Animación de carga (16 dic): una línea dorada fina que recorre el ancho, como un destello sobre metal. Sin giros ni rebotes.
(() => { const st = document.createElement('style'); st.textContent = `
.vc-load{display:flex;flex-direction:column;align-items:center;gap:14px;padding:56px 0;font-size:.72rem;letter-spacing:.32em;text-transform:uppercase;color:#a8946a}
.vc-load::before{content:'V';font-family:'Cormorant Garamond',Georgia,serif;font-size:2.1rem;letter-spacing:0;text-transform:none;line-height:1;color:#D4AF5F;animation:vcBreath 2.4s ease-in-out infinite}
.vc-load::after{content:'';width:120px;height:1px;background:linear-gradient(90deg,transparent 0%,rgba(212,175,95,.15) 30%,#E6C988 50%,rgba(212,175,95,.15) 70%,transparent 100%);background-size:240px 1px;animation:vcSweep 1.8s linear infinite}
.vc-load.small{padding:18px 0}.vc-load.small::before{font-size:1.4rem}
@keyframes vcBreath{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes vcSweep{from{background-position:-240px 0}to{background-position:240px 0}}
@media (prefers-reduced-motion:reduce){.vc-load::before,.vc-load::after{animation:none;opacity:.8}}
.tgs{display:flex;flex-wrap:wrap;gap:10px;border:1px solid var(--line);border-radius:16px;padding:14px 16px 16px;margin:6px 0 14px}
.tgs legend{padding:0 8px}
.tg{position:relative;display:inline-flex;margin:0;line-height:1.2;align-items:center;min-height:40px;padding:8px 16px;border:1px solid var(--line);border-radius:999px;background:#12100c;color:var(--ink);font:600 14px "DM Sans",sans-serif;cursor:pointer;user-select:none;transition:border-color .2s,color .2s,box-shadow .25s}
.tg input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}
.tg:hover{color:var(--gold2);border-color:rgba(212,175,95,.7);box-shadow:0 0 10px rgba(212,175,95,.18)}
.tg:has(input:checked){border-color:var(--gold2);color:var(--gold2);box-shadow:inset 0 0 0 1px var(--gold),0 0 14px rgba(233,207,142,.38),0 0 2px rgba(233,207,142,.6)}
.tg:has(input:focus-visible){outline:2px solid var(--gold2);outline-offset:3px}
/* 17 dic: el mismo dorado encendido en todo lo seleccionado (menú, categorías, filtros y botones de elección) */
#nav>a[aria-current],.chip[aria-pressed=true],.tg:has(input:checked){color:var(--gold2);border-color:var(--gold2);background:#15120c;box-shadow:inset 0 0 0 1px var(--gold),0 0 16px rgba(233,207,142,.45),0 0 3px rgba(233,207,142,.7)}
#nav>a[aria-current]:hover,.chip[aria-pressed=true]:hover,.tg:has(input:checked):hover{box-shadow:inset 0 0 0 1px var(--gold),0 0 18px rgba(233,207,142,.52),0 0 3px rgba(233,207,142,.75)}
footer{padding:44px 0 28px}
footer .ft-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;padding-bottom:22px}
footer .ft-brand img{height:34px;width:auto;display:block}
footer .ft-brand p{margin:10px 0 0;font:italic 400 20px "Cormorant Garamond",serif;color:var(--gold2)}
footer .ft-cta{display:flex;flex-wrap:wrap;gap:10px}
footer .ft-cta .chip{gap:8px;color:var(--ink)}
footer .ft-cta svg{color:var(--gold)}
footer .ft-cols{display:flex;flex-wrap:wrap;align-items:center;gap:4px 32px;padding:0 0 8px}
footer h4{margin:0 0 12px;font:600 12px "DM Sans",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
footer .ft-cols a{display:inline-flex;align-items:center;color:var(--mut);text-decoration:none;padding:4px 0;font-size:14px;transition:color .2s;white-space:nowrap}
footer .ft-cols a:hover{color:var(--gold2)}
footer nav.seo-links{display:flex!important;flex-wrap:wrap;gap:8px;margin:0;padding:18px 0 0;border-top:0;font-size:0;line-height:1.2}
footer nav.seo-links b{flex-basis:100%;margin:0 0 6px;font:600 12px "DM Sans",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
footer nav.seo-links a{display:inline-flex;align-items:center;min-height:36px;padding:7px 14px;border:1px solid var(--line);border-radius:999px;background:#12100c;color:var(--ink);font:600 13px "DM Sans",sans-serif;text-decoration:none;transition:border-color .2s,color .2s,box-shadow .25s}
footer nav.seo-links a:hover{color:var(--gold2);border-color:rgba(212,175,95,.7);box-shadow:0 0 10px rgba(212,175,95,.18)}
footer .ft-copy{display:flex;flex-wrap:wrap;align-items:center;gap:4px 22px;margin:26px 0 0;font-size:12.5px;color:var(--mut)}footer .ft-copy a{color:var(--mut);text-decoration:none;transition:color .2s}footer .ft-copy a:hover{color:var(--gold2)}
.collb{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 auto 14px;padding:10px 16px;border:1px solid var(--gold);border-radius:12px;background:#15120c;color:var(--gold2);font-size:14px}
.collb b{color:#fff}.collb .btn{margin:0}.collb a{color:var(--gold2)}
.collhead{display:flex;gap:14px;align-items:center;margin:28px 0 12px;border-left:3px solid var(--hc,var(--gold));padding-left:14px}.collhead h2{margin:2px 0 4px}.collhead .eyebrow{margin:0;color:var(--hct,var(--gold2))}
.clogo{max-height:56px;max-width:140px;object-fit:contain;background:#fff;border-radius:8px;padding:4px}.clogo.lg{max-height:72px;max-width:180px;margin:6px 0 4px}
.collb{border-color:var(--hc,var(--gold))}.collinv .eyebrow{color:var(--hct,var(--gold2))!important}.collinv h1{border-bottom:2px solid var(--hc,transparent);display:inline-block;padding-bottom:4px}
table.act td{vertical-align:top}table.act pre{white-space:pre-wrap;word-break:break-word;max-height:320px;overflow:auto;font-size:12px;background:#0f0d09;border:1px solid var(--line);border-radius:10px;padding:10px;margin:0}
.act-a{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid var(--line)}.act-insert{color:#9fd8a8;border-color:rgba(159,216,168,.4)}.act-update{color:var(--gold2);border-color:rgba(212,175,95,.5)}.act-delete{color:#f0a3a3;border-color:rgba(240,163,163,.45)}.act-login{color:var(--mut)}
.grid4{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.mailmenu{position:absolute;z-index:60;min-width:220px;display:flex;flex-direction:column;padding:6px;background:#15120c;border:1px solid rgba(212,175,95,.55);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.5),0 0 14px rgba(233,207,142,.18)}
.mailmenu a,.mailmenu button{display:block;text-align:start;padding:10px 12px;border-radius:9px;background:none;border:0;color:var(--ink);font:500 14px "DM Sans",sans-serif;text-decoration:none;cursor:pointer}
.mailmenu a:hover,.mailmenu button:hover,.mailmenu a:focus-visible,.mailmenu button:focus-visible{background:#1f1a12;color:var(--gold2);outline:none}
.agbox{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:18px;background:var(--bg2);margin:18px 0 10px;overflow:hidden}
.agbox .cmsgs{min-height:320px;max-height:62vh;padding:18px}
.cmsg.ai{background:#15120c;border-color:rgba(212,175,95,.35);white-space:normal}
.cmsg.ai p{margin:0 0 8px}.cmsg.ai p:last-child{margin-bottom:0}.cmsg.ai ul{margin:4px 0 8px;padding-inline-start:20px}
.agsrc a{color:var(--mut)}
.agplan{align-self:stretch;border:1px solid var(--gold);border-radius:16px;padding:16px 18px;background:linear-gradient(180deg,#1a1610,#0f0d09);box-shadow:0 0 18px rgba(212,175,95,.12)}
.agplan h3{margin:2px 0 4px;font:500 24px "Cormorant Garamond",serif;color:var(--gold2)}.agplan ul{padding-inline-start:18px;margin:10px 0 14px}.agplan li{margin:6px 0}
.agtips{display:flex;flex-wrap:wrap;gap:8px;padding:0 18px 12px}
#ag-f{display:flex;gap:10px;align-items:flex-end;padding:12px 18px;border-top:1px solid var(--line)}#ag-f label{flex:1;margin:0}#ag-f textarea{width:100%;resize:vertical}
.agq{margin:0 0 14px}
@media(max-width:640px){footer .ft-cols{column-gap:22px}footer .ft-cta{width:100%}footer .ft-cta .chip{flex:1 1 auto;justify-content:center}}
`; document.head.appendChild(st); })();
// Vuelos privados (16 dic, decisión del usuario): con importes tan altos la pasarela de tarjeta se lleva demasiado.
// Se cobran por transferencia o con el TPV del banco a comisión pactada; la oficina registra el pago.
const JET_CATS = new Set(['private-jets']);
// Ficha de cliente de empresa (16 dic): id del campo → columna de company_clients
const CC_FIELDS = [['cc-n', 'name'], ['cc-s', 'surname'], ['cc-m', 'email'], ['cc-p', 'phone'], ['cc-na', 'nationality'], ['cc-bd', 'birth_date'], ['cc-l', 'lang'], ['cc-wa', 'whatsapp'],
  ['cc-dt', 'doc_type'], ['cc-dn', 'doc_number'], ['cc-dc', 'doc_country'], ['cc-de', 'doc_expiry'], ['cc-r', 'reference'], ['cc-h', 'room'], ['cc-sf', 'stay_from'], ['cc-st', 'stay_to'],
  ['cc-g', 'guests'], ['cc-a', 'address'], ['cc-x', 'notes']];
const dniOk = d => /^\d{8}[A-Z]$/.test(d) && 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(d.slice(0, 8)) % 23] === d[8];
const BUILDING = true;
const BETA = BUILDING ? `<div class="beta-box" role="note"><p style="margin:0 0 4px"><b>Web en construcción</b></p><p class="small" style="margin:0 0 6px">Estamos terminando de preparar V Concierge. La empresa está en proceso de constitución: <b>todavía no aceptamos pagos</b>. La web puede contener errores y faltan algunos datos pendientes de registro, como los datos de la empresa en las políticas y condiciones.</p><p class="small" style="margin:0"><span>Si quieres un presupuesto a medida o tienes cualquier consulta, escríbenos y te respondemos personalmente:</span> ${[CONTACT.whatsapp && `<a href="https://wa.me/${esc(CONTACT.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener" translate="no">WhatsApp ${esc(CONTACT.whatsapp)}</a>`, CONTACT.email && `<a href="mailto:${esc(CONTACT.email)}" translate="no">${esc(CONTACT.email)}</a>`].filter(Boolean).join(' · ')}</p></div>` : '';
const NOPAY = 'Todavía no aceptamos pagos: V Concierge está en proceso de constitución. Escríbenos por WhatsApp o email y te ayudamos con tu reserva.';
const payBlocked = () => BUILDING && !isAdmin(); // la oficina puede seguir probando los pagos
const PAYSAFE = BETA + `<p class="mut small paysafe"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Pago seguro y cifrado. V Concierge no guarda los datos de tu tarjeta.</span></p>${PAYMARKS}`;
async function openPay(body) {
  if (payBlocked()) throw new Error(NOPAY);
  const gw = await q(sb.rpc('pay_gateway')).catch(() => 'stripe'); S.gateway = gw;
  const bank = gw === 'redsys' && !body.order_id; // el banco cobra reservas, viajes y carritos; las entradas, de momento, no
  const { data, error } = await sb.functions.invoke(bank ? 'redsys-pay' : 'stripe-checkout', { body: { ...body, lang: getLang() } });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
  if (bank && data?.skipped) return { skipped: true, message: data.message }; // carrito sin nada que pagar ahora: se paga al confirmar el proveedor
  if (bank) {
    if (!data?.action || !/^https:\/\/sis(-t)?\.redsys\.es(:25443)?\//.test(data.action)) throw new Error('No se ha podido abrir el pago');
    const f = document.createElement('form'); f.method = 'POST'; f.action = data.action;
    for (const [k, v] of Object.entries(data.fields || {})) { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = String(v); f.appendChild(i); }
    document.body.appendChild(f); f.submit(); return;
  }
  if (!data?.url) throw new Error('No se ha podido abrir el pago');
  location.href = data.url;
}
const POLTXT = {
  standard: 'Cancelación gratuita hasta 48 h antes. De 48 a 24 h, gastos del 50 %. Con menos de 24 h, gastos del 100 %.',
  moderate: 'Cancelación gratuita hasta 7 días antes. De 7 días a 24 h, gastos del 50 %. Con menos de 24 h, gastos del 100 %.',
  strict: 'Cancelación gratuita hasta 30 días antes. De 30 a 7 días, gastos del 50 %. Con menos de 7 días, gastos del 100 %.',
  last_minute: 'Oferta last minute: sin reembolso, salvo que cancele el proveedor.' };
// Lo que cobra el proveedor según su propia política (el cliente ve POLTXT, con el mínimo de V Concierge)
const POLPROV = { ...POLTXT, standard: 'Cancelación gratuita hasta 24 h antes. Con menos de 24 h, gastos del 100 %.' };
const POLFULL = 'Si cancela el proveedor o V Concierge, te devolvemos todo.';
const BST = { requested: 'Solicitada', awaiting_payment: 'Pendiente de pago', paid: 'Pagada', completed: 'Completada', cancelled: 'Cancelada', refunded: 'Reembolsada' };
const SST = { draft: 'Borrador', pending_review: 'En revisión', published: 'Publicado', archived: 'Archivado' };
const OST = { pending: 'Pendiente', active: 'Activa', suspended: 'Suspendida' };
// Peticiones V Black: marca y, si son urgentes y siguen abiertas, las primeras de la lista
// Prioridad de atención (14 dic 2026): 1.º V Black, 2.º V Privé y V Corporate, 3.º V Select, 4.º sin suscripción
const TIER_TAG = { beyond: '<span class="feat">V Beyond</span>', black: '<span class="feat">V Black</span>', prive: '<span class="st paid">V Privé</span>', corp: '<span class="st paid">V Corporate</span>', select: '<span class="st">V Select</span>' };
async function loadTiers(ids) {
  const u = [...new Set(ids.filter(Boolean))]; if (!u.length) return {};
  try { return Object.fromEntries((await q(sb.rpc('client_tiers', { p_ids: u }))).map(x => [x.user_id, x])); } catch (e) { return {}; }
}
const tierOf = (T, uid) => T?.[uid]?.tier || 0;
const tierTag = (T, uid) => TIER_TAG[T?.[uid]?.plan_id] ? ' ' + TIER_TAG[T[uid].plan_id] : '';
// Lo abierto primero; dentro, por tipo de cliente, luego lo urgente y lo más antiguo antes. Lo cerrado al final, lo más reciente antes.
const byPriority = (items, { open, tier, urgent, at }) => items.slice().sort((a, b) => {
  const oa = open(a) ? 1 : 0, ob = open(b) ? 1 : 0; if (oa !== ob) return ob - oa;
  if (!oa) return new Date(at(b)) - new Date(at(a));
  return (tier(b) - tier(a)) || ((urgent(b) ? 1 : 0) - (urgent(a) ? 1 : 0)) || (new Date(at(a)) - new Date(at(b)));
});
const reqTag = (r, T) => tierTag(T, r.client_id) + (r.kind === 'black' ? ' <span class="feat">Lo que necesites</span>' : '') + (r.concierge_only ? ' <span class="st">Privada · solo concierge</span>' : '') + (r.priority === 'urgent' && !['completed', 'cancelled'].includes(r.status) ? ' <span class="st cancelled">Urgente</span>' : '');
const reqOrder = (rs, T) => byPriority(rs, { open: r => !['completed', 'cancelled', 'paid'].includes(r.status), tier: r => Math.max(tierOf(T, r.client_id), r.kind === 'black' ? 3 : 0), urgent: r => r.priority === 'urgent', at: r => r.created_at });
const RST = { new: 'Nueva', in_progress: 'En gestión', proposal_sent: 'Propuesta enviada', confirmed: 'Confirmada', paid: 'Pagada', completed: 'Completada', cancelled: 'Cancelada' };
const st = (k, map) => `<span class="st ${esc(k)}">${esc(map[k] || k)}</span>`;
// Nombre y descripción del servicio en el idioma del visitante (inglés para todos los idiomas que no son español)
// Fichas de servicios y eventos: texto del idioma (traducción automática en i18n), si no inglés, si no español (15 dic)
const lx = (s, f) => { const l = getLang(); return (l !== 'es' && (s?.i18n?.[l]?.[f] || s?.[f + '_en'])) || s?.[f + '_es'] || ''; };
const tl = s => lx(s, 'title');
const dl = s => lx(s, 'description');
const exName = (s, i, e) => { const l = getLang(), p = String(e?.name || '').split(' · ');
  if (l === 'es') return p.length === 2 ? p[0] : e?.name || '';
  return s?.i18n?.[l]?.extras?.[i] || (p.length === 2 ? p[1] : e?.name || ''); };
const priceTxt = s => s.price_unit === 'free' ? 'Sin coste de reserva' : `Desde ${eur(s.price_from)} / ${UNIT[s.price_unit]}`;

// ===== Estado =====
// Columnas públicas: la comisión de V Concierge y las notas internas no se leen desde aquí (solo admin_commissions)
const SVC_COLS = 'id,provider_id,category_id,destination_id,title_es,title_en,description_es,description_en,i18n,zone,price_from,price_unit,currency,capacity,min_units,exclusive,booking_mode,cancellation_policy,extras,status,featured,created_at,updated_at,open_from,open_to,cancel_policy,deposit_amount,required_docs,ses_code,withdrawal_rule,featured_until,start_times,external_mode,external_url,external_code,external_commission_pct,external_terms_accepted_at,vat_pct';
const EVT_COLS = 'id,org_id,destination_id,title_es,title_en,description_es,description_en,i18n,venue,address,starts_at,ends_at,image_path,status,max_per_order,created_by,created_at,updated_at,external_mode,external_url,external_code,external_commission_pct,external_terms_accepted_at';
const CAT_COLS = 'id,name_es,name_en,default_unit,exclusive_by_default,sort,open_from,open_to,withdrawal_rule,vat_pct';
const S = { mfaOn: false, mfaPending: false, aal2: false, session: null, user: null, profile: null, roles: [], orgs: [], rep: null, office: null, emp: null, cats: [], catalog: null, catFilter: '', search: '', price: '', forClient: null, conc: null };
// Administración solo con verificación en dos pasos superada en esta sesión (la base de datos exige lo mismo).
const hasAdminRole = () => S.roles.includes('admin');
const isAdmin = () => hasAdminRole() && S.aal2;
const provOrgs = () => S.office ? (S.office.kind === 'provider' ? [S.office] : []) : S.orgs.filter(o => o.kind === 'provider');
const compOrgs = () => S.office ? (S.office.kind === 'company' ? [S.office] : []) : S.orgs.filter(o => o.kind === 'company');
const isConcierge = () => !!S.conc;

async function loadUser() {
  S.user = S.session?.user || null;
  S.profile = null; S.roles = []; S.orgs = []; S.conc = null; S.rep = null; S.office = null; S.emp = null;
  if (S.crmUser !== (S.user?.id || null)) { S.crmA = S.crmF = S.crmG = S.crmX = null; S.crmUser = S.user?.id || null; }
  S.mfaOn = S.mfaPending = S.aal2 = false; S.favs = new Set(); S.cartN = 0; S.coll = null; S.collInv = [];
  if (!S.user) { S.coll = qrColl(); return; }
  // Verificación en dos pasos: si la cuenta la tiene activada y esta sesión aún no ha pasado el código, se pide antes de nada.
  try { const { data: a } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); S.mfaOn = a?.nextLevel === 'aal2'; S.aal2 = a?.currentLevel === 'aal2'; S.mfaPending = a?.currentLevel === 'aal1' && a?.nextLevel === 'aal2'; } catch (e) { console.warn(e); }
  const [p, r, m] = await Promise.all([
    q(sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle()),
    q(sb.from('user_roles').select('role').eq('user_id', S.user.id)),
    q(sb.from('organization_members').select('org_id,member_role').eq('user_id', S.user.id))]);
  S.profile = p; S.roles = r.map(x => x.role);
  try { S.favs = new Set((await q(sb.from('favorites').select('service_id').eq('user_id', S.user.id))).map(x => x.service_id)); } catch (e) { S.favs = new Set(); }
  try { (await q(sb.from('plan_favorites').select('plan_id').eq('user_id', S.user.id))).forEach(x => S.favs.add('plan:' + x.plan_id)); } catch (e) { /* sin favoritos de planes */ }
  await cartCount();
  if (S.roles.includes('concierge')) S.conc = await q(sb.from('concierges').select('*').eq('user_id', S.user.id).eq('active', true).maybeSingle());
  if (m.length) {
    const orgs = await q(sb.from('organizations').select('*').in('id', m.map(x => x.org_id)));
    S.orgs = orgs.map(o => ({ ...o, member_role: m.find(x => x.org_id === o.id)?.member_role }));
  }
  try { S.rep = await q(sb.from('sales_reps').select('*').eq('user_id', S.user.id).eq('active', true).maybeSingle()); } catch (e) { S.rep = null; }
  try { S.emp = await q(sb.from('employees').select('*').eq('user_id', S.user.id).eq('active', true).maybeSingle()); } catch (e) { S.emp = null; }
  await collLoad();
  const off = sessionStorage.getItem('vc_office');
  if (off && S.roles.includes('admin')) { const o = await q(sb.from('organizations').select('*').eq('id', off).maybeSingle()); if (o) S.office = { ...o, member_role: 'owner' }; }
}

// Colección privada (17 dic): el cliente invitado por una empresa con suscripción ve solo su colección
// (servicios de la propia empresa + los del catálogo que la empresa ha añadido), o todo si la empresa lo abre.
// QR de habitación (fase 2): la colección se puede ver sin registrarse durante la visita
const qrGet = () => { try { return JSON.parse(sessionStorage.getItem('vc_qr') || 'null'); } catch (e) { return null; } };
const qrSet = v => { try { v ? sessionStorage.setItem('vc_qr', JSON.stringify(v)) : sessionStorage.removeItem('vc_qr'); } catch (e) { /* sin almacenamiento */ } };
const qrColl = () => { const x = qrGet(); return x && x.c ? { ...x.c, qr: true, key: x.k, token: x.t, room: x.r } : null; };
const hexOk = c => /^#[0-9a-fA-F]{6}$/.test(c || '');
// El color del hotel se usa en líneas y bordes; en textos solo si se lee bien sobre el fondo negro
const lumOk = c => { const n = parseInt(c.slice(1), 16), f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255) > 0.18; };
const collStyle = c => hexOk(c?.color) ? ` style="--hc:${c.color}${lumOk(c.color) ? `;--hct:${c.color}` : ''}"` : '';
const collLogo = (c, cls = 'clogo') => c?.logo ? `<img class="${cls}" src="${esc(pubUrl('org-logos', c.logo))}" alt="" loading="lazy">` : '';
const inColl = s => !!S.coll && !!s && (s.provider_id === S.coll.provider_id || (S.coll.services || []).includes(s.id));
const collOnly = () => !!S.coll && S.coll.scope !== 'own_plus' && !S.forClient;
// Suplemento del hotel (17 dic): en su colección privada, el hotel puede subir el precio de los servicios del catálogo de V Concierge
// (hasta el 60 %). El huésped ve siempre el precio final; la base de datos aplica el mismo suplemento al reservar.
const mkPct = s => { const c = S.coll; if (!c || S.forClient || !s || s.provider_id === c.provider_id) return 0; const v = (c.markups || {})[s.id] ?? c.markup ?? 0; return Math.min(60, Math.max(0, Number(v) || 0)); };
const mkUp = (v, s) => { const p = mkPct(s); return p && v != null ? Math.round(Number(v) * (100 + p)) / 100 : v; };
const mkSvc = s => mkPct(s) ? { ...s, price_from: mkUp(s.price_from, s), extras: Array.isArray(s.extras) ? s.extras.map(e => e && e.price ? { ...e, price: mkUp(e.price, s) } : e) : s.extras } : s;
function collView(all) {
  if (!S.coll || S.forClient) return all;
  const mine = all.filter(inColl).map(s => mkSvc({ ...s, _coll: true }));
  return collOnly() ? mine : mine.concat(all.filter(s => !inColl(s)).map(mkSvc));
}
async function loadCatalog(force) {
  if (S.catalog && !force) return collView(S.catalog);
  const [cats, svcs, orgs] = await Promise.all([
    q(sb.from('categories').select(CAT_COLS).order('sort')),
    q(sb.from('services').select(SVC_COLS).eq('destination_id', DESTINATION).eq('status', 'published').order('featured', { ascending: false }).order('price_from')),
    q(sb.from('organizations').select('id,trade_name').eq('status', 'active'))]);
  const [media, rts] = svcs.length ? await Promise.all([q(sb.from('service_media').select('*').in('service_id', svcs.map(s => s.id)).order('sort')),
    q(sb.from('service_ratings').select('*').in('service_id', svcs.map(s => s.id))).catch(() => [])]) : [[], []];
  S.cats = cats;
  S.catalog = svcs.map(s => ({ ...s, provider: orgs.find(o => o.id === s.provider_id)?.trade_name || '', media: media.filter(m => m.service_id === s.id), rating: rts.find(r => r.service_id === s.id) || null }));
  return collView(S.catalog);
}

// Iniciales de una persona para todos los usuarios: nombre + primer apellido («Alejandro Rodríguez García» → AR;
// «María José García López» → MG). Con 3 palabras o más, el primer apellido es la penúltima; se saltan «de», «del», «la»…
// Sin nombre: la primera letra del email (o del texto de reserva que se pase).
function initials(name, fallback) {
  const w = String(name || '').trim().split(/\s+/).filter(x => x && !/^(de|del|la|las|los|y|da|do|dos|van|von)$/i.test(x));
  if (!w.length) return (String(fallback || 'V')[0] || 'V').toUpperCase();
  return (w[0][0] + (w.length > 2 ? w[w.length - 2][0] : w.length > 1 ? w[1][0] : '')).toUpperCase();
}

// ===== Avisos push (web, app de Android y app de iPhone) =====
// Web y Android: el dispositivo se suscribe con la clave pública VAPID y se guarda con push_subscribe.
// App de iPhone (Capacitor): el plugin nativo da un token de Apple (APNs) que se guarda con push_subscribe_native.
// La función push-send del servidor envía los avisos (reserva confirmada, pago, mensajes, last minute…).
const NATIVE = () => !!window.Capacitor?.isNativePlatform?.();
const NPush = () => window.Capacitor?.Plugins?.PushNotifications;
const pushOK = () => NATIVE() ? !!NPush() : 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
async function pushPerm() {
  if (!NATIVE()) return 'Notification' in window ? Notification.permission : 'denied';
  try { const r = await NPush().checkPermissions(); return r.receive === 'granted' ? 'granted' : r.receive === 'denied' ? 'denied' : 'default'; } catch (e) { return 'default'; }
}
async function pushSub() {
  if (!pushOK()) return null;
  if (NATIVE()) { const t = lsGet('vc_apns'); return t ? { endpoint: t, native: true } : null; }
  const reg = await navigator.serviceWorker.ready; return reg.pushManager.getSubscription();
}
async function pushSave(sub) {
  const j = sub.toJSON();
  await q(sb.rpc('push_subscribe', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_lang: getLang(), p_ua: navigator.userAgent.slice(0, 380) }));
}
// iPhone: pide el token a Apple y lo guarda en la cuenta con sesión
function nativeRegister() {
  const P = NPush();
  return new Promise(async (res, rej) => {
    let h1, h2; const done = () => { h1?.remove?.(); h2?.remove?.(); };
    h1 = await P.addListener('registration', async t => { done(); try { lsSet('vc_apns', t.value); await q(sb.rpc('push_subscribe_native', { p_token: t.value, p_lang: getLang(), p_ua: navigator.userAgent.slice(0, 380) })); res(); } catch (e) { rej(e); } });
    h2 = await P.addListener('registrationError', e => { done(); rej(new Error(e?.error || 'No se han podido activar los avisos.')); });
    try { await P.register(); } catch (e) { done(); rej(e); }
  });
}
async function pushEnable() {
  if (!pushOK()) throw new Error('Este navegador no admite avisos. En iPhone, instala primero la app en la pantalla de inicio.');
  if (NATIVE()) {
    const r = await NPush().requestPermissions();
    if (r.receive !== 'granted') throw new Error('Los avisos están desactivados. Actívalos en Ajustes → V Concierge → Notificaciones.');
    return nativeRegister();
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Los avisos están bloqueados. Actívalos en los ajustes del navegador o del móvil para esta web.');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) { const key = await q(sb.rpc('push_public_key')); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) }); }
  await pushSave(sub);
}
async function pushDisable() {
  const sub = await pushSub(); if (!sub) return;
  if (sub.native) {
    try { await q(sb.rpc('push_unsubscribe_native', { p_token: sub.endpoint })); } catch (e) { console.warn(e); }
    try { await NPush().unregister(); } catch (e) { /* versión sin unregister */ }
    lsSet('vc_apns', null); return;
  }
  try { await q(sb.rpc('push_unsubscribe', { p_endpoint: sub.endpoint })); } catch (e) { console.warn(e); }
  await sub.unsubscribe();
}
// Al entrar: si este dispositivo ya tenía avisos, se vuelve a asociar a la cuenta con sesión (una vez por sesión)
async function pushRefresh() {
  try {
    if (!S.user || !pushOK() || sessionStorage.getItem('vc_push_' + S.user.id) || (await pushPerm()) !== 'granted') return;
    if (NATIVE()) { if (lsGet('vc_apns')) await nativeRegister(); }
    else { const sub = await pushSub(); if (sub) await pushSave(sub); else return; }
    sessionStorage.setItem('vc_push_' + S.user.id, '1');
  } catch (e) { console.warn('avisos', e); }
}
// App de iPhone: al tocar un aviso se abre la página que indica
function nativePushTaps() {
  if (!NATIVE() || !NPush()) return;
  try { NPush().addListener('pushNotificationActionPerformed', a => { const u = a?.notification?.data?.url; if (u && u.startsWith('/')) location.href = u; }); } catch (e) { console.warn(e); }
}
// Invitación discreta a activar los avisos en reservas, paneles y chats (si no se ha decidido aún en este dispositivo)
async function pushNudge() {
  try {
    if (!S.user || !pushOK() || localStorage.getItem('vc_push_no') || (await pushPerm()) !== 'default') return;
    if (!/^#\/(r\/|panel|concierge|admin|mis-reservas|last-minute|cuenta\/(reservas|inicio|concierge))/.test(location.hash) || $('#push-nudge')) return;
    const box = document.createElement('div'); box.id = 'push-nudge'; box.className = 'note';
    box.innerHTML = '<span>Activa los avisos y te diremos al momento cuándo se confirma una reserva, cuándo se paga o cuándo tienes un mensaje.</span> <button class="btn sm" type="button" id="pn-on">Activar avisos</button> <button class="btn sm ghost" type="button" id="pn-no">Ahora no</button>';
    app.prepend(box);
    $('#pn-on').onclick = async () => { try { await pushEnable(); toast('Avisos activados en este dispositivo'); box.remove(); } catch (e) { fail(e); } };
    $('#pn-no').onclick = () => { try { localStorage.setItem('vc_push_no', '1'); } catch (e) { /* sin almacenamiento */ } box.remove(); };
  } catch (e) { /* sin almacenamiento o sin soporte */ }
}

// ===== Navegación =====
// Idioma con su código (16 dic): sin banderas. Un idioma no es un país (árabe, hebreo, inglés, portugués, chino…)
// y poner banderas de países enfrentados juntas puede molestar a quien visita la web.
const flagImg = k => `<span class="lgc" aria-hidden="true">${k === 'nb' ? 'NO' : k.toUpperCase()}</span>`;
function langPicker() {
  const cur = getLang(), name = (LANGS.find(([k]) => k === cur) || [, ''])[1];
  return `<div class="lg" id="lg" translate="no"><button type="button" id="lg-b" class="lg-b" aria-haspopup="true" aria-expanded="false" aria-controls="lg-m" aria-label="Idioma: ${esc(name)}" title="${esc(name)}">${flagImg(cur)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>
    <div class="lg-m" id="lg-m" hidden>${LANGS.map(([k, n]) => `<button type="button" data-lang="${k}" lang="${k}"${k === cur ? ' aria-current="true"' : ''}>${flagImg(k)}<span>${esc(n)}</span></button>`).join('')}</div></div>`;
}
// Pie de página (17 dic): marca y contacto, enlaces en dos columnas y «Explora Ibiza» con botones como el resto de la web.
// Enlaces de email (17 dic): sin un programa de correo configurado, mailto: no hace nada en el ordenador.
// Al pulsar, un menú pequeño: app de correo, Gmail, Outlook o copiar la dirección.
function bindMailMenu() {
  if (bindMailMenu.done) return; bindMailMenu.done = true;
  const close = () => document.querySelector('.mailmenu')?.remove();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a) { if (!e.target.closest('.mailmenu')) close(); return; }
    e.preventDefault(); close();
    const to = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]), q = encodeURIComponent(to);
    const m = document.createElement('div'); m.className = 'mailmenu'; m.setAttribute('role', 'menu');
    m.innerHTML = `<a role="menuitem" href="mailto:${esc(to)}" data-direct>Abrir mi app de correo</a><a role="menuitem" href="https://mail.google.com/mail/?view=cm&fs=1&to=${q}" target="_blank" rel="noopener">Gmail</a><a role="menuitem" href="https://outlook.live.com/mail/0/deeplink/compose?to=${q}" target="_blank" rel="noopener">Outlook</a><button type="button" role="menuitem" data-copy>Copiar email</button>`;
    document.body.appendChild(m);
    const r = a.getBoundingClientRect(), w = m.offsetWidth;
    m.style.top = (r.bottom + scrollY + 8) + 'px';
    m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + scrollX + r.width / 2 - w / 2)) + 'px';
    if (r.bottom + m.offsetHeight + 16 > innerHeight) m.style.top = (r.top + scrollY - m.offsetHeight - 8) + 'px';
    m.querySelector('[data-direct]').addEventListener('click', ev => { ev.stopPropagation(); close(); location.href = 'mailto:' + to; }, true);
    m.querySelectorAll('a[target]').forEach(x => x.addEventListener('click', () => setTimeout(close, 0)));
    m.querySelector('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(to); toast('Email copiado'); } catch (er) { toast(to); } close(); };
    m.querySelector('a').focus();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('resize', close);
}
// Los enlaces de «Explora Ibiza» vienen en el HTML de cada idioma (para Google): se mueven aquí, no se crean.
function buildFoot() {
  const w = document.querySelector('footer .wrap');
  if (!w || w.querySelector('.ft')) return;
  const seo = w.querySelector('nav.seo-links');
  const wa = CONTACT.whatsapp ? `https://wa.me/${esc(CONTACT.whatsapp.replace(/\D/g, ''))}` : '';
  const ico = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${d}</svg>`;
  const f = document.createElement('div'); f.className = 'ft';
  f.innerHTML = `<div class="ft-top"><div class="ft-brand"><img src="/img/logo-horizontal.svg" alt="V Concierge" width="171" height="40" translate="no"><p>Toda Ibiza, a un mensaje.</p></div>
    <div class="ft-cta">${wa ? `<a class="chip" href="${wa}" target="_blank" rel="noopener">${ico('<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19L4 20Z"/><path d="M9 9.5c.3 1.8 1.7 3.6 3.6 4.4l1.2-1.1 2 .9c-.2 1.1-1 1.8-2.1 1.8A6.6 6.6 0 0 1 7.3 9c0-1.1.7-1.9 1.8-2.1l.9 2Z"/>')}<span>WhatsApp</span> <bdi dir="ltr" translate="no">${esc(CONTACT.whatsapp)}</bdi></a>` : ''}${CONTACT.email ? `<a class="chip" href="mailto:${esc(CONTACT.email)}">${ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>')}<span translate="no">${esc(CONTACT.email)}</span></a>` : ''}</div></div>
    <nav class="ft-cols" aria-label="V Concierge"><a href="#/membresia">Membresía</a><a href="#/a-medida">A medida</a><a href="#/panel">Soy proveedor</a><a href="#/concierges">Trabaja como concierge</a><a href="#/empleo">Trabaja con nosotros</a><a href="/en/business/" translate="no">V Concierge for business</a></nav>`;
  [...w.childNodes].forEach(n => { if (n !== seo) n.remove(); });
  w.prepend(f);
  const c = document.createElement('p'); c.className = 'ft-copy'; c.innerHTML = `<bdi dir="ltr">© ${new Date().getFullYear()} <span translate="no">V Concierge</span> · Ibiza</bdi><a href="/condiciones/">Condiciones de reserva</a><a href="/privacidad/">Privacidad</a><a href="#/canal-etico">Canal ético</a><a href="#/verificar">Verificar un documento firmado</a><a href="/eliminar-cuenta/">Eliminar mi cuenta</a>`; w.appendChild(c);
}
function renderNav() {
  const h = location.hash || '#/';
  const cur = href => (href === '#/' ? h === '#/' || h === '' : h.startsWith(href)) ? ' aria-current="page"' : '';
  const prov = provOrgs().length || S.roles.includes('provider');
  // Menú principal (público)
  const L = collOnly() ? [['#/', 'Explorar'], ['#/viajes', 'Mi viaje']] : [['#/', 'Explorar'], ['#/planes', 'Planes'], ['#/last-minute', 'Last minute'], ['#/eventos', 'Eventos'], ['#/a-medida', 'A medida'], ['#/asistente', 'Asistente'], ['#/viajes', 'Mi viaje'], ['#/membresia', 'Membresía']];
  if (!prov && !collOnly()) L.push(['#/panel', 'Soy proveedor']);
  // Menú del usuario (desplegable con sus iniciales): su cuenta y los paneles a los que tiene acceso
  const U = [['#/cuenta/inicio', 'Mi cuenta'], ['#/cuenta/reservas', 'Mis reservas'], ['#/cuenta/viajes', 'Mis viajes'], ['#/lo-que-necesites', 'Lo que necesites · V Black']];
  const P = [];
  if (prov) P.push(['#/panel', 'Panel proveedor']);
  if (compOrgs().length) P.push(['#/empresa', 'Panel empresa']);
  if (isConcierge()) P.push(['#/concierge', 'Concierge']);
  if (isSales()) P.push(['#/comercial', 'Comercial']);
  if (isEmpUser()) P.push(['#/empleado', 'Empleado']);
  if (hasAdminRole()) P.push(['#/admin', 'Plataforma']);
  const name = (S.profile?.full_name || '').trim(), mail = S.user?.email || '';
  const ini = initials(name, mail);
  const userMenu = S.user ? `<div class="um" id="um"><button type="button" id="um-b" class="um-b" aria-haspopup="true" aria-expanded="false" aria-controls="um-m" aria-label="${esc(name || mail)}" title="${esc(name || mail)}"><span class="um-i" translate="no">${esc(ini)}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>
    <div class="um-m" id="um-m" hidden><div class="um-h"><span class="um-i lg" translate="no">${esc(ini)}</span><div><b translate="no">${esc(name || mail)}</b>${name ? `<span translate="no">${esc(mail)}</span>` : ''}</div></div>
    ${U.map(([href, t]) => `<a href="${href}"${cur(href)}>${t}</a>`).join('')}
    ${P.length ? '<hr>' + P.map(([href, t]) => `<a href="${href}"${cur(href)}>${t}</a>`).join('') : ''}
    <hr><button type="button" id="logout">Cerrar sesión</button></div></div>` : '';
  $('#nav').innerHTML = L.map(([href, t]) => `<a href="${href}"${cur(href)}>${t}</a>`).join('') +
    (installEvt && !standalone() ? '<button id="install" type="button">Instalar app</button>' : '') +
    (S.user ? `<a href="#/carrito" class="cartlnk"${cur('#/carrito')} aria-label="Carrito"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span>Carrito</span><b id="cartn" class="cartn"${S.cartN ? '' : ' hidden'}>${S.cartN || ''}</b></a>` : `<a href="#/entrar">Entrar</a>`) +
    langPicker() + userMenu;
  // Idioma con banderas (14 dic): un botón pequeño con la bandera y una lista al pulsarlo
  const lgB = $('#lg-b'), lgM = $('#lg-m');
  const lgOpen = v => { lgM.hidden = !v; lgB.setAttribute('aria-expanded', String(v)); };
  lgB.onclick = e => { e.stopPropagation(); lgOpen(lgM.hidden); if (!lgM.hidden) lgM.querySelector('[aria-current]')?.focus(); };
  lgM.addEventListener('keydown', e => { if (e.key === 'Escape') { lgOpen(false); lgB.focus(); } });
  lgM.querySelectorAll('[data-lang]').forEach(x => x.onclick = () => {
    const l = x.dataset.lang; lgOpen(false); if (l === getLang()) return;
    saveLang(l); startI18n(l); S.catalog = S.catalog; render();
    if (S.user) sb.from('profiles').update({ lang: l }).eq('id', S.user.id).then(() => {}, () => {});
  });
  if (!renderNav.lgBound) { renderNav.lgBound = true; document.addEventListener('click', e => { const m = $('#lg-m'); if (m && !m.hidden && !e.target.closest('#lg')) { m.hidden = true; $('#lg-b')?.setAttribute('aria-expanded', 'false'); } }); }
  const umB = $('#um-b'), umM = $('#um-m');
  if (umB) {
    const open = v => { umM.hidden = !v; umB.setAttribute('aria-expanded', String(v)); };
    umB.onclick = e => { e.stopPropagation(); open(umM.hidden); if (!umM.hidden) umM.querySelector('a')?.focus(); };
    umM.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
    umM.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); umB.focus(); } });
    if (!renderNav.bound) { renderNav.bound = true; document.addEventListener('click', e => { const m = $('#um-m'); if (m && !m.hidden && !e.target.closest('#um')) { m.hidden = true; $('#um-b')?.setAttribute('aria-expanded', 'false'); } }); }
  }
  $('#logout')?.addEventListener('click', async () => { await sb.auth.signOut(); location.hash = '#/'; });
  $('#install')?.addEventListener('click', async () => { const e = installEvt; installEvt = null; e.prompt(); try { await e.userChoice; } catch (er) { /* cancelado */ } renderNav(); });
  buildFoot(); bindMailMenu();
}

const routes = [
  [/^#?\/?$/, viewHome],
  [/^#\/c\/([\w,-]+)$/, viewCategory],
  [/^#\/s\/([\w-]+)$/, viewService],
  [/^#\/a-medida$/, viewCustom],
  [/^#\/asistente$/, viewAgent],
  [/^#\/coleccion(?:\/([\w-]+))?$/, viewCollectionInvite],
  [/^#\/last-minute$/, viewLastMinute],
  [/^#\/lm\/([\w-]+)$/, viewOffer],
  [/^#\/membresia$/, viewMembership],
  [/^#\/cuenta(?:\/([\w-]+))?$/, viewAccount],
  [/^#\/entrar$/, viewLogin],
  [/^#\/nueva-clave$/, viewNewPassword],
  [/^#\/mis-reservas$/, viewMyBookings],
  [/^#\/r\/([\w-]+)$/, viewBooking],
  [/^#\/panel(?:\/([\w-]+))?(?:\/([\w-]+))?$/, viewPanel],
  [/^#\/admin(?:\/([\w-]+))?$/, viewAdmin],
  [/^#\/empresa(?:\/([\w-]+))?$/, viewCompany],
  [/^#\/concierges$/, viewConciergeJoin],
  [/^#\/empleo(?:\/retirar\/([0-9a-f-]{36}))?$/, viewJobs],
  [/^#\/concierge(?:\/([\w-]+))?$/, viewConciergePortal],
  [/^#\/eventos$/, viewEvents],
  [/^#\/ev\/([\w-]+)$/, viewEvent],
  [/^#\/pedido\/([\w-]+)$/, viewOrder],
  [/^#\/organizar\/([\w-]+)\/([\w-]+)$/, viewEventEditor],
  [/^#\/checkin\/([\w-]+)$/, viewCheckin],
  [/^#\/soporte\/([\w-]+)$/, viewTicket],
  [/^#\/entradas-guardadas$/, viewSavedTickets],
  [/^#\/comercial(?:\/([\w-]+))?(?:\/([\w-]+))?$/, viewCrm],
  [/^#\/oficina\/([\w-]+)$/, viewOffice],
  [/^#\/empleado(?:\/([\w-]+))?(?:\/([\w-]+))?$/, viewEmp],
  [/^#\/canal-etico$/, viewEthics],
  [/^#\/solicitud\/([\w-]+)$/, viewRequest],
  [/^#\/viaje\/([\w-]+)$/, viewTrip],
  [/^#\/carrito$/, viewCart],
  [/^#\/lista-espera$/, viewWaitlist],
  [/^#\/viajes$/, viewPlanner],
  [/^#\/viajes\/([\w-]+)$/, viewPlan],
  [/^#\/compartido\/([\w-]+)$/, viewSharedPlan],
  [/^#\/verificar(?:\/([\w-]+))?$/, viewVerify],
  [/^#\/lo-que-necesites$/, viewBlack],
  [/^#\/planes(?:\/([\w-]+))?$/, viewPlans],
  [/^#\/plan\/([\w-]+)$/, viewCuratedPlan],
  [/^#\/demo$/, viewDemo]];

let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  renderNav(); officeBar(); chatFab(); collBar();
  if (S.user && S.mfaPending) return viewMfaGate();
  const h = location.hash || '#/';
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      cityBanner();
      try { await fn(...m.slice(1), seq); if (seq === renderSeq) pushNudge(); } catch (e) { if (seq === renderSeq) { app.innerHTML = `<section class="vc-fail"><h1>No hemos podido cargar esta página</h1><p class="mut">Comprueba tu conexión e inténtalo de nuevo. Si sigue sin cargar, escríbenos y te atendemos al momento.</p><p><button class="btn" type="button" data-retry>Reintentar</button> <a class="btn ghost" href="https://wa.me/34696201869" rel="noopener" target="_blank">Escríbenos por WhatsApp</a>${navigator.onLine === false ? ' <a class="btn ghost" href="#/entradas-guardadas">Ver mis entradas guardadas</a>' : ''}</p></section>`; app.querySelector('[data-retry]')?.addEventListener('click', () => location.reload()); console.error(e); } }
      return;
    }
  }
  app.innerHTML = '<h1>Página no encontrada</h1><p><a href="#/">Volver al catálogo</a></p>';
}
const needLogin = () => { if (S.user) return false; sessionStorage.setItem('vc_back', location.hash); location.hash = '#/entrar'; return true; };

// ===== Cliente: catálogo =====
// #/c/villas,hotels: el catálogo ya filtrado por categoría (enlace de las páginas de destino)
async function viewCategory(cats) {
  S.catFilter = cats;
  await viewHome();
  if (!LANDING) $('#catalogo')?.scrollIntoView();
}
// Lista de espera de la apertura (16 dic 2026). Cada persona se apunta ella misma: casilla sin marcar, texto del permiso
// guardado con fecha, y baja con un clic. Los socios (hoteles, agencias…) solo comparten su enlace ?socio=CÓDIGO:
// ven cuántas personas se han apuntado, nunca sus datos.
const WL_CONSENT_V = 'lista-espera-v1 (16-12-2026)';
const WL_INT = [['jet', 'Vuelos privados'], ['barcos', 'Barcos y yates'], ['villas', 'Villas'], ['hoteles', 'Hoteles'], ['noche', 'Mesas VIP'], ['restaurantes', 'Restaurantes'], ['chofer', 'Chófer y coches'], ['bienestar', 'Bienestar y spa'], ['actividades', 'Actividades'], ['seguridad', 'Seguridad privada'], ['eventos', 'Eventos']];
async function viewWaitlist() {
  let code = null; try { code = localStorage.getItem('vc_socio'); } catch (e) { /* sin almacenamiento */ }
  const [partner, spots] = await Promise.all([code ? sb.rpc('partner_name', { p_code: code }).then(r => r.data).catch(() => null) : null,
    sb.rpc('waitlist_full').then(r => r.error ? sb.rpc('waitlist_spots').then(x => x.data && x.data[0] ? Number(x.data[0].remaining) === 0 : null) : r.data).catch(() => null)]);
  const full = spots; // solo si está completa: cuántas plazas quedan es un dato privado (16 dic)
  const email = S.session?.user?.email || '';
  app.innerHTML = `<section class="wl">
    <p class="eyebrow">Apertura · febrero 2027</p>
    <h1>Sé de los primeros en Ibiza</h1>
    ${partner ? `<p class="note">Invitación de <b translate="no">${esc(partner)}</b></p>` : ''}
    <p class="mut" style="max-width:640px">Abrimos en febrero. Apúntate y te avisaremos antes que a nadie, con acceso preferente a villas, barcos y las mesas más buscadas de la temporada.</p>
    ${full === null ? '' : !full ? `<p class="note"><span>Solo 500 plazas para la apertura</span></p>` : `<p class="note"><span>Las 500 plazas de la apertura están completas. Puedes apuntarte en reserva: si se libera una plaza, es tuya por orden de llegada.</span></p>`}
    <form id="wl-f" class="box" style="max-width:640px" novalidate>
      <label>Nombre<input id="wl-n" autocomplete="name" maxlength="120"></label>
      <label>Email<input id="wl-e" type="email" autocomplete="email" required maxlength="254" value="${esc(email)}"></label>
      <label>País<input id="wl-c" autocomplete="country-name" maxlength="60"></label>
      <label>¿Cuándo piensas viajar?<select id="wl-w"><option value="">Aún no lo sé</option><option value="primavera">Primavera 2027</option><option value="verano">Verano 2027</option><option value="otono">Otoño 2027</option><option value="otro">Más adelante</option></select></label>
      <fieldset class="tgs"><legend>Lo que te interesa</legend>${WL_INT.map(([k, l]) => `<label class="tg"><input type="checkbox" name="wl-i" value="${k}"><span>${l}</span></label>`).join('')}</fieldset>
      <label class="chk"><input type="checkbox" id="wl-ok" required><span id="wl-ok-t">Quiero que V Concierge me avise de la apertura y he leído la política de privacidad.</span></label>
      <label class="chk"><input type="checkbox" id="wl-mk"><span id="wl-mk-t">Además, quiero recibir propuestas y novedades de V Concierge por email. Puedo darme de baja cuando quiera.</span></label>
      <p class="mut small">Responsable: V Concierge. Usamos tu email solo para avisarte de la apertura y, si lo marcas, para enviarte propuestas. No lo compartimos con nadie, tampoco con quien te ha invitado. Cada email lleva un enlace para darte de baja. <a href="/privacidad/" target="_blank" rel="noopener">Política de privacidad</a></p>
      <p><button class="btn" type="submit">Apuntarme</button></p>
    </form></section>`;
  $('#wl-f').onsubmit = async ev => {
    ev.preventDefault();
    const e = $('#wl-e').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { toast('Escribe un email válido', true); return; }
    if (!$('#wl-ok').checked) { toast('Marca la casilla para que podamos avisarte', true); return; }
    const mk = $('#wl-mk').checked;
    const text = `[${WL_CONSENT_V}] [${getLang()}] ${$('#wl-ok-t').textContent}${mk ? ' + ' + $('#wl-mk-t').textContent : ''}`;
    const { data: wst, error } = await sb.rpc('join_waitlist', { p_email: e, p_name: $('#wl-n').value, p_country: $('#wl-c').value, p_lang: getLang(),
      p_interests: $$('[name=wl-i]:checked').map(x => x.value), p_when: $('#wl-w').value, p_partner_code: code, p_marketing: mk,
      p_consent_text: text, p_source: code ? 'socio' : (new URLSearchParams(location.search).get('utm_source') || 'web') });
    if (error) { toast('No se ha podido guardar. Inténtalo de nuevo.', true); return; }
    app.innerHTML = `<section class="wl"><p class="eyebrow">Apertura · febrero 2027</p><h1>${wst === 'reserve' ? 'Estás en la lista de reserva' : 'Ya estás en la lista'}</h1><p class="mut" style="max-width:640px">${wst === 'reserve' ? 'Las 500 plazas de la apertura están completas. Si se libera una, te avisamos por orden de llegada.' : 'Gracias. Te escribiremos antes de abrir. Mientras tanto, puedes ver la colección o contarnos tu viaje.'}</p><p class="row"><a class="btn" href="#/">Ver la colección</a><a class="btn ghost" href="#/a-medida">Diseñar mi estancia</a></p></section>`;
  };
}
// Kit para socios (17 dic): enlace, QR y cartel imprimible en el idioma de sus clientes, con el nombre del socio.
const KIT = {
  es: ['Invitación privada', 'Ibiza, exactamente como la imaginas', 'Abrimos en febrero de 2027 con solo 500 plazas. Escanea el código y reserva la tuya: villas, barcos, chófer y las mesas más buscadas, con un único concierge.', 'Escanea para unirte a la lista', 'Una invitación de'],
  en: ['Private invitation', 'Ibiza, exactly as you imagine it', 'We open in February 2027 with only 500 places. Scan the code and reserve yours: villas, boats, chauffeurs and the most sought-after tables, with a single concierge.', 'Scan to join the list', 'An invitation from'],
  de: ['Private Einladung', 'Ibiza, genau so, wie Sie es sich vorstellen', 'Wir eröffnen im Februar 2027 mit nur 500 Plätzen. Scannen Sie den Code und sichern Sie sich Ihren: Villen, Boote, Chauffeur und die begehrtesten Tische – mit einem einzigen Concierge.', 'Scannen und auf die Liste setzen', 'Eine Einladung von'],
  fr: ['Invitation privée', 'Ibiza, exactement comme vous l’imaginez', 'Nous ouvrons en février 2027 avec seulement 500 places. Scannez le code et réservez la vôtre : villas, bateaux, chauffeur et les tables les plus convoitées, avec un seul concierge.', 'Scannez pour rejoindre la liste', 'Une invitation de'],
  it: ['Invito privato', 'Ibiza, esattamente come la immagini', 'Apriamo a febbraio 2027 con soli 500 posti. Scansiona il codice e prenota il tuo: ville, barche, autista e i tavoli più ambiti, con un unico concierge.', 'Scansiona per entrare nella lista', 'Un invito di'],
  pt: ['Convite privado', 'Ibiza, exatamente como a imagina', 'Abrimos em fevereiro de 2027 com apenas 500 lugares. Leia o código e reserve o seu: villas, barcos, motorista e as mesas mais procuradas, com um único concierge.', 'Leia para entrar na lista', 'Um convite de'],
  nl: ['Privé-uitnodiging', 'Ibiza, precies zoals je het je voorstelt', 'We openen in februari 2027 met slechts 500 plaatsen. Scan de code en reserveer de jouwe: villa’s, boten, chauffeur en de meest gewilde tafels, met één concierge.', 'Scan om op de lijst te komen', 'Een uitnodiging van'],
  sv: ['Privat inbjudan', 'Ibiza, precis som du föreställer dig det', 'Vi öppnar i februari 2027 med endast 500 platser. Skanna koden och säkra din: villor, båtar, chaufför och de mest eftertraktade borden, med en enda concierge.', 'Skanna för att komma med på listan', 'En inbjudan från'],
  nb: ['Privat invitasjon', 'Ibiza, akkurat slik du ser det for deg', 'Vi åpner i februar 2027 med kun 500 plasser. Skann koden og sikre deg din: villaer, båter, sjåfør og de mest ettertraktede bordene, med én concierge.', 'Skann for å komme på listen', 'En invitasjon fra'],
  da: ['Privat invitation', 'Ibiza, præcis som du forestiller dig det', 'Vi åbner i februar 2027 med kun 500 pladser. Scan koden og sikr dig din: villaer, både, chauffør og de mest eftertragtede borde, med én concierge.', 'Scan for at komme på listen', 'En invitation fra'],
};
async function partnerLinkBox(el, orgId, orgName) {
  const { data, error } = await sb.rpc('my_partner_link', { p_org: orgId });
  const r = data && data[0];
  if (error || !r) { el.innerHTML = '<p class="mut">No se ha podido cargar tu enlace.</p>'; return; }
  const url = `${location.origin}/?socio=${r.code}`;
  el.innerHTML = `<div class="box"><h2>Invita a tus clientes a la lista de espera</h2>
    <p class="mut" style="max-width:640px">Comparte este enlace con tus clientes. Cada persona se apunta ella misma y nos da su permiso; por eso no vemos ni te pedimos sus datos, y tú tampoco los recibes. Aquí ves cuántas personas se han apuntado con tu enlace.</p>
    <div class="row" style="align-items:center;gap:24px;flex-wrap:wrap"><div style="width:150px;background:#fff;padding:8px;border-radius:12px">${qrSvg(url, 'QR de tu enlace')}</div>
      <div><p><input readonly value="${esc(url)}" style="max-width:420px" aria-label="Tu enlace"> <button class="btn ghost" type="button" id="pl-copy">Copiar</button></p>
      <p><b>${r.signups}</b> personas apuntadas con tu enlace</p></div></div></div>
    <div class="box" style="margin-top:20px"><h2>Cartel para tus clientes</h2>
    <p class="mut" style="max-width:640px">Un cartel con tu nombre y tu código QR para la recepción, las habitaciones o tus emails a clientes. Elige el idioma, ábrelo y guárdalo como PDF o imprímelo.</p>
    <div class="row" style="align-items:end;gap:12px;flex-wrap:wrap"><label>Idioma del cartel<select id="pk-l">${Object.keys(KIT).map(k => `<option value="${k}"${k === getLang() ? ' selected' : ''}>${esc((LANGS.find(([c]) => c === k) || [, k])[1])}</option>`).join('')}</select></label>
      <button class="btn" type="button" id="pk-go">Abrir el cartel</button></div></div>`;
  $('#pl-copy').onclick = () => navigator.clipboard?.writeText(url).then(() => toast('Enlace copiado'));
  $('#pk-go').onclick = () => {
    const l = $('#pk-l').value, k = KIT[l] || KIT.en, purl = l === 'es' ? url : `${location.origin}/${l}/?socio=${r.code}#/lista-espera`;
    const w = window.open('', '_blank'); if (!w) { toast('Permite las ventanas emergentes para abrir el cartel', true); return; }
    w.document.write(`<!doctype html><html lang="${l}"><head><meta charset="utf-8"><title>V Concierge · ${esc(orgName || '')}</title>
<link rel="stylesheet" href="${location.origin}/fonts/fonts.css">
<style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#0B0A08;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.p{width:210mm;height:297mm;margin:0 auto;background:#0B0A08;color:#FBF8F1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:22mm 20mm;font-family:'DM Sans',Arial,sans-serif;border:1px solid #2a251c}
.lg{width:62mm;height:auto;margin-bottom:12mm}.eb{letter-spacing:.32em;text-transform:uppercase;font-size:10.5pt;color:#E6C988;font-weight:600;margin:0 0 8mm}
h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:34pt;line-height:1.08;margin:0 0 8mm;max-width:150mm}.ru{width:22mm;height:1px;background:#D4AF5F;margin:0 0 8mm}
.tx{font-size:12.5pt;line-height:1.6;color:#DCD3C2;max-width:140mm;margin:0 0 12mm}.qr{width:52mm;height:52mm;background:#fff;padding:3mm;border-radius:4mm}.qr svg{width:100%;height:100%}
.sc{font-size:10.5pt;letter-spacing:.18em;text-transform:uppercase;color:#E6C988;margin:6mm 0 2mm}.u{font-size:10pt;color:#BFB49E;word-break:break-all}
.by{margin-top:12mm;font-size:11pt;color:#BFB49E}.by b{display:block;font-family:'Cormorant Garamond',Georgia,serif;font-size:20pt;font-weight:500;color:#FBF8F1;margin-top:2mm}
.bar{position:fixed;top:10px;right:10px;font-family:Arial,sans-serif}.bar button{background:#D4AF5F;border:0;border-radius:99px;padding:10px 18px;font-weight:bold;cursor:pointer}@media print{.bar{display:none}}</style></head>
<body${l === 'ar' || l === 'he' ? ' dir="rtl"' : ''}><div class="bar"><button type="button">PDF / Imprimir</button></div><div class="p"><img class="lg" src="${location.origin}/img/logo-pdf.png" alt="V Concierge">
<p class="eb">${esc(k[0])}</p><h1>${esc(k[1])}</h1><div class="ru"></div><p class="tx">${esc(k[2])}</p>
<div class="qr">${qrSvg(purl, k[3])}</div><p class="sc">${esc(k[3])}</p><p class="u">${esc(location.host + '/?socio=' + r.code)}</p>
${orgName ? `<p class="by">${esc(k[4])}<b>${esc(orgName)}</b></p>` : ''}</div></body></html>`);
    w.document.close();
    w.document.querySelector('.bar button')?.addEventListener('click', () => w.print()); // sin onclick en línea (lo bloquea la CSP)
  };
}
async function adminWaitlist(head, seq) {
  const rows = await q(sb.from('waitlist').select('*, organizations(trade_name)').order('created_at', { ascending: false }));
  if (seq !== renderSeq) return;
  const act = rows.filter(r => ['new', 'contacted', 'client'].includes(r.status)), res = rows.filter(r => r.status === 'reserve');
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${act.length} / 500</b>plazas ocupadas</div><div class="kpi"><b>${res.length}</b>en reserva</div><div class="kpi"><b>${act.filter(r => r.consent_marketing).length}</b>aceptan propuestas</div><div class="kpi"><b>${act.filter(r => r.partner_org).length}</b>por socios</div></div>
    <p><button class="btn ghost" type="button" id="wl-csv">Descargar CSV</button></p>
    <div class="tw"><table><thead><tr><th>Fecha</th><th>Nombre</th><th>Email</th><th>País</th><th>Idioma</th><th>Intereses</th><th>Cuándo</th><th>Socio</th><th>Propuestas</th><th>Estado</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${fdate(r.created_at)}</td><td>${esc(r.full_name || '')}</td><td>${esc(r.email)}</td><td>${esc(r.country || '')}</td><td>${esc(r.lang || '')}</td><td>${esc(r.interests.join(', '))}</td><td>${esc(r.travel_when || '')}</td><td>${esc(r.organizations?.trade_name || '')}</td><td>${r.consent_marketing ? 'Sí' : 'No'}</td><td>${esc(r.status)}</td></tr>`).join('') || '<tr><td colspan="10" class="mut">Aún no hay nadie apuntado.</td></tr>'}
    </tbody></table></div>`;
  $('#wl-csv').onclick = () => downloadCsv('lista-espera.csv', ['Fecha', 'Nombre', 'Email', 'País', 'Idioma', 'Intereses', 'Cuándo', 'Socio', 'Acepta propuestas', 'Estado', 'Texto del permiso', 'Enlace de baja'],
    rows.map(r => [r.created_at, r.full_name, r.email, r.country, r.lang, r.interests.join(' '), r.travel_when, r.organizations?.trade_name, r.consent_marketing ? 'Sí' : 'No', r.status, r.consent_text, `${location.origin}/?baja=${r.token}`]));
}
async function viewHome() {
  if (LANDING) { app.innerHTML = LANDING; return; }
  const list = await loadCatalog();
  const used = S.cats.filter(c => list.some(s => s.category_id === c.id));
  app.innerHTML = `
  <section class="hero">
    <div><h1>Ibiza, exactamente como la imaginas</h1>
      <p class="mut">Villas privadas, yates, chófer, las mejores mesas de la isla y experiencias que no aparecen en ninguna guía. Un único interlocutor lo reserva todo por ti, con total discreción y precio final confirmado antes de pagar.</p>
      <div class="row"><button class="btn" id="go-cat" type="button">Descubrir la colección</button><a class="btn ghost" href="#/a-medida">Diseñar mi estancia</a><a class="btn ghost" href="#/asistente">Hablar con el asistente</a></div><p class="small"><a href="#/lista-espera">Abrimos en febrero: apúntate a la lista de espera →</a></p></div>
    <figure class="hero-fig"><img class="hero-img" src="/img/hero.jpg" srcset="/img/hero-900.jpg 900w, /img/hero.jpg 1600w" sizes="(max-width:760px) 100vw, 560px" width="1600" height="900" fetchpriority="high" alt="Villa blanca de estilo ibicenco con lámina de agua y jardín mediterráneo"></figure>
  </section>
  <section id="home-plans"></section>
  <section class="box plhome"><div><p class="eyebrow">Mi viaje</p><h2>Tus vacaciones, día a día</h2>
    <p class="mut">Tus reservas y entradas se colocan solas en cada día. Añade vuelos, hotel, traslados, restaurantes o notas, compártelo con quien viaja contigo y llévalo a tu calendario.</p>
    <p class="row"><a class="btn" href="#/viajes">Planificar mi viaje</a><a class="btn ghost" href="#/planes">Ideas para cada día</a></p></div>
    <ol class="pldays" aria-hidden="true"><li><b>Día 1</b><span>Llegada · traslado a la villa</span><span>21:00 · cena en Dalt Vila</span></li><li><b>Día 2</b><span>10:30 · barco a Formentera</span><span>23:30 · mesa VIP</span></li><li><b>Día 3</b><span>Yoga frente a Es Vedrà</span><span>Vuelta a casa</span></li></ol></section>
  ${S.coll && !S.forClient ? `<div class="collhead" id="catalogo"${collStyle(S.coll)}>${collLogo(S.coll)}<div><p class="eyebrow">Colección privada</p><h2 translate="no">${esc(S.coll.name)}</h2>
    <p class="mut small">${collOnly() ? 'Servicios seleccionados para ti. Para cualquier otra petición, escribe a recepción o a tu concierge.' : 'Primero, los servicios seleccionados para ti. Debajo, toda la colección de V Concierge.'}</p></div></div>` : '<h2 id="catalogo">La colección Ibiza</h2>'}
  <label style="max-width:420px">Buscar<input id="q" type="search" placeholder="Villa, catamarán, Maybach, masaje…" value="${esc(S.search)}"></label>
  <div class="chips" role="group" aria-label="Categorías">
    <button class="chip" data-c="" aria-pressed="${!S.catFilter}">Todo</button>
    ${used.map(c => `<button class="chip" data-c="${esc(c.id)}" aria-pressed="${S.catFilter === c.id}">${esc(c.name_es)}</button>`).join('')}
  </div>
  <label style="max-width:260px">Precio<select id="pr">${PRICES.map(([k, t]) => `<option value="${k}"${k === S.price ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  ${S.forClient ? `<p class="note">Estás reservando para <b>${esc(S.forClient.name)}</b>. <a href="#" id="fc-x">Reservar para mí</a></p>` : ''}
  <div class="cards" id="cards"></div>`;
  const draw = () => {
    const t = S.search.trim().toLowerCase();
    const [lo, hi] = (S.price || '0-').split('-').map(x => x === '' ? Infinity : Number(x));
    const items = list.filter(s => (!S.catFilter || S.catFilter.split(',').includes(s.category_id)) &&
      (!S.price || (Number(s.price_from) >= lo && Number(s.price_from) < hi)) &&
      (!t || [s.title_es, s.title_en, s.zone, s.description_es].join(' ').toLowerCase().includes(t)))
      .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)); // los destacados, los primeros de cada sección
    $('#cards').innerHTML = items.length ? items.map(card).join('') : '<p class="mut">No hay servicios con esa búsqueda.</p>';
  };
  $$('.chip').forEach(b => b.onclick = () => { S.catFilter = b.dataset.c; $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  $('#q').oninput = e => { S.search = e.target.value; draw(); };
  $('#pr').onchange = e => { S.price = e.target.value; draw(); };
  $('#fc-x')?.addEventListener('click', e => { e.preventDefault(); S.forClient = null; render(); });
  $('#go-cat').onclick = () => $('#catalogo').scrollIntoView({ behavior: 'smooth' });
  draw();
  if (collOnly()) { $('#home-plans')?.remove(); $$('.plhome').forEach(x => x.remove()); $$('.hero a[href="#/a-medida"]').forEach(x => x.remove()); return; }
  loadPlans().then(ps => {
    const box = $('#home-plans'), top = ps.filter(p => p.featured && !p.tags.includes('invierno')).slice(0, 3);
    if (!box || !top.length) return;
    box.innerHTML = `<h2>¿No sabes por dónde empezar?</h2><p class="mut" style="max-width:680px">Planes pensados por nuestros concierges. Elige uno y nos ocupamos de todo: reservas, traslados y horarios.</p>
      <div class="cards">${top.map(planCard).join('')}</div><p><a class="btn ghost" href="#/planes">Ver todos los planes</a></p>`;
  }).catch(() => null);
}
const PRICES = [['', 'Cualquier precio'], ['0-200', 'Hasta 200 €'], ['200-1000', 'De 200 a 1.000 €'], ['1000-5000', 'De 1.000 a 5.000 €'], ['5000-', 'Más de 5.000 €']];
// Corazón de favoritos: en cada ficha del catálogo (a la derecha del nombre) y en la página del servicio.
const HEART = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.4-9.3C1.3 7.9 3.4 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.5 0 5.6 3.4 4.3 6.7-1.9 4.7-9.4 9.3-9.4 9.3z"/></svg>';
const favBtn = id => { const on = !!S.favs?.has(id); return `<button type="button" class="fav" data-fav="${esc(id)}" aria-pressed="${on}" aria-label="${on ? 'Quitar de favoritos' : 'Guardar en favoritos'}" title="${on ? 'Quitar de favoritos' : 'Guardar en favoritos'}">${HEART}</button>`; };
function favPaint(id) {
  const on = !!S.favs?.has(id);
  $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b => { b.setAttribute('aria-pressed', on); const t = on ? 'Quitar de favoritos' : 'Guardar en favoritos'; b.setAttribute('aria-label', t); b.title = t; });
}
document.addEventListener('click', async e => {
  const b = e.target.closest?.('[data-fav]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  if (needLogin()) return;
  const id = b.dataset.fav, on = !!S.favs?.has(id);
  S.favs = S.favs || new Set(); on ? S.favs.delete(id) : S.favs.add(id); favPaint(id);
  try {
    const plan = id.startsWith('plan:') ? id.slice(5) : null; // los planes se guardan aparte (plan_favorites)
    if (plan) { if (on) await q(sb.from('plan_favorites').delete().eq('user_id', S.user.id).eq('plan_id', plan)); else await q(sb.from('plan_favorites').insert({ user_id: S.user.id, plan_id: plan })); }
    else if (on) await q(sb.from('favorites').delete().eq('user_id', S.user.id).eq('service_id', id));
    else await q(sb.from('favorites').insert({ user_id: S.user.id, service_id: id }));
    toast(on ? 'Quitado de favoritos' : 'Guardado en favoritos');
  } catch (er) { on ? S.favs.add(id) : S.favs.delete(id); favPaint(id); fail(er); }
}, true);

function card(s) {
  const cat = S.cats.find(c => c.id === s.category_id);
  const img = photos(s)[0] ? `<img src="${esc(pubUrl('service-media', photos(s)[0].storage_path))}" alt="${esc(tl(s))}" loading="lazy">` : esc((cat?.name_es || 'V')[0]);
  return `<a class="card" href="#/s/${esc(s.id)}"><div class="ph">${img}${hasVid(s) ? VBADGE : ''}</div><div class="cb">
    ${s._coll && S.coll?.scope === 'own_plus' ? '<span class="feat">Tu selección</span>' : s.featured ? '<span class="feat">Destacado</span>' : ''}<span class="mut small">${esc(cat?.name_es)} · ${esc(s.zone)}</span><div class="ttl"><h3>${esc(tl(s))}</h3>${favBtn(s.id)}</div><span class="price">${esc(priceTxt(s))}</span>${s.rating ? ` ${ratingPill(s.rating)}` : ''}</div></a>`;
}

// ===== Cliente: ficha y reserva =====
async function viewService(id, seq) {
  const list = await loadCatalog();
  let s = list.find(x => x.id === id);
  if (!s) { // puede ser un servicio no publicado que el proveedor o la plataforma quieren ver
    const row = await q(sb.from('services').select(SVC_COLS).eq('id', id).maybeSingle());
    if (!row) { app.innerHTML = '<h1>Servicio no disponible</h1><p><a href="#/">Volver al catálogo</a></p>'; return; }
    s = { ...row, provider: '', media: await q(sb.from('service_media').select('*').eq('service_id', id).order('sort')) };
  }
  if (seq !== renderSeq) return;
  if (collOnly() && s.status === 'published' && !inColl(s)) {
    app.innerHTML = `<section class="vc-fail"><h1>Este servicio no está en tu colección privada</h1><p class="mut"><span>Tu colección privada es la de</span> <b translate="no">${esc(S.coll.name)}</b>.</p><p class="mut">Si te interesa algo que no aparece, pídeselo a recepción o a tu concierge: pueden reservarlo para ti.</p><p><a class="btn" href="#/">Ver mi colección</a></p></section>`;
    return;
  }
  // Visita a la ficha (sin cookies; una vez por apertura de la ficha) (15 dic)
  if (s.status === 'published' && S.lastView !== id) { S.lastView = id; sb.rpc('track_service_view', { p_service: id }).then(() => {}, () => {}); }
  const cat = S.cats.find(c => c.id === s.category_id);
  const range = ['night', 'day'].includes(s.price_unit), hourly = s.price_unit === 'hour';
  const extras = Array.isArray(s.extras) ? s.extras : [];
  const hm = t => (t || '').slice(0, 5);
  // Hora de inicio fija por programación (15 dic 2026): el cliente no elige la hora, elige entre las del proveedor
  const fixed = !range && Array.isArray(s.start_times) && s.start_times.length ? [...new Set(s.start_times.map(hm))].sort() : null;
  const hours = !range && !fixed && s.open_from && s.open_to ? [hm(s.open_from), hm(s.open_to)] : null;
  const inHours = t => !hours || (hours[0] <= hours[1] ? t >= hours[0] && t <= hours[1] : t >= hours[0] || t <= hours[1]);
  const t0 = fixed ? fixed[0] : inHours(hourly ? '10:00' : '20:00') ? (hourly ? '10:00' : '20:00') : hours[0];
  // Empresa que reserva para un cliente suyo
  const comp = compOrgs().find(o => o.status === 'active');
  let cclients = [], cpriv = null;
  if (comp) { try { [cclients, cpriv] = await Promise.all([q(sb.from('company_clients').select('id,name').eq('org_id', comp.id).order('name')), q(sb.from('organization_private').select('client_discount_pct').eq('org_id', comp.id).maybeSingle())]); } catch (e) { /* sin clientes */ } }
  if (seq !== renderSeq) return;
  app.innerHTML = `<p><a href="#/">← Catálogo</a></p>
  <div class="cols">
    <div>
      ${galHtml(s, cat)}
      <span class="mut">${esc(cat?.name_es)} · ${esc(s.zone)}${s.provider ? ' · ' + esc(s.provider) : ''}</span>
      <div class="ttl"><h1>${esc(tl(s))}</h1>${favBtn(s.id)}</div>
      ${s.status !== 'published' ? `<p class="note">Este servicio no está publicado (${esc(SST[s.status])}). Solo lo ves tú.</p>` : ''}
      <p class="desc">${esc(dl(s))}</p>
      <p class="price">${esc(priceTxt(s))}</p>
      <p class="row" style="align-items:center"><button class="btn ghost sm" type="button" id="s-trip">Añadir a mi viaje</button><span class="mut small">Para organizar tus días. No reserva nada.</span></p>
      ${s.capacity ? `<p class="mut">Hasta ${s.capacity} personas.</p>` : ''}
      ${hours ? `<p class="mut">Horario de reserva: ${hours[0]} – ${hours[1]}</p>` : ''}
      ${fixed ? `<p class="mut"><span>${fixed.length === 1 ? 'Empieza siempre a las' : 'Horas de salida'}</span> <b>${fixed.join(' · ')}</b>. <span>La hora la fija el proveedor por programación.</span></p>` : ''}
      <h3>Cancelación · ${esc(POL[s.cancel_policy || 'standard'])}</h3><p class="mut">${POLTXT[s.cancel_policy || 'standard']} <span>${POLFULL}</span></p>
      ${s.cancellation_policy ? `<p class="mut small">${esc(s.cancellation_policy)}</p>` : ''}
      <p class="mut small">${WD[wdRule(s, cat)]}</p>
      <section id="rvs" aria-label="Opiniones"></section>
    </div>
    <form class="box" id="bf">
      <h2>Reservar</h2>
      <div class="grid2">
        <label>${range ? 'Llegada' : 'Fecha'}<input type="date" id="d0" required min="${today()}"></label>
        ${range ? `<label>Salida<input type="date" id="d1" required min="${today()}"></label>` : fixed ? (fixed.length === 1 ? `<label><span>Hora de inicio</span><input id="t0-show" value="${fixed[0]}" readonly aria-readonly="true" class="fixed-time"><input type="hidden" id="t0" value="${fixed[0]}"></label>` : `<label><span>Hora de inicio</span><select id="t0">${fixed.map(t => `<option>${t}</option>`).join('')}</select></label>`) : `<label>Hora<input type="time" id="t0" value="${t0}" step="900" required></label>`}
        ${hourly ? `<label>Horas<input type="number" id="hrs" min="1" max="24" step="0.5" value="${Math.max(1, Number(s.min_units) || 1)}"></label>` : ''}
        <label>Personas<input type="number" id="gs" min="1" ${s.capacity ? `max="${s.capacity}"` : ''} value="2" required></label>
      </div>
      ${extras.length ? `<fieldset class="tgs"><legend>Extras</legend>${extras.map((e, i) => `<label class="tg"><input type="checkbox" class="ex" value="${esc(e.name)}"><span><span translate="no">${esc(exName(s, i, e))}</span>${e.price ? ' · ' + eur(e.price) + (e.per_day ? ' / ' + UNIT.day : '') : ''}</span></label>`).join('')}</fieldset>` : ''}
      ${comp ? `<label>Reservar para<select id="fc"><option value="">Para mí</option>${cclients.map(c => `<option value="${esc(c.id)}"${S.forClient?.id === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        ${cpriv?.client_discount_pct ? `<p class="mut small">Tus clientes tienen un ${Number(cpriv.client_discount_pct)} % de descuento.</p>` : ''}` : ''}
      <div class="row" style="align-items:flex-end"><label style="flex:1;margin-bottom:0">Código promocional<input id="pc" maxlength="30" autocomplete="off" style="text-transform:uppercase"></label><button class="btn ghost sm" type="button" id="pc-go" style="margin-bottom:2px">Aplicar</button></div>
      <p class="small" id="pc-msg" style="margin:6px 0 12px"></p>
      <label>Notas para el proveedor<textarea id="nt" maxlength="2000" placeholder="Hora de llegada, alergias, ocasión especial…"></textarea></label>
      <div id="quote" class="mut small">Elige fecha para ver el precio.</div>
      <p class="mut small" id="busy"></p>
      ${termsChecks(wdRule(s, cat))}
      <div id="incart" class="note" hidden></div>
      <div class="bkopts"><p class="bkq">¿Cómo quieres reservarlo?</p>
        <div class="bkopt"><button class="btn" id="bk" type="submit" ${s.status !== 'published' ? 'disabled' : ''}>Reservar solo este servicio</button>
          <p class="mut small">Se envía ahora al proveedor. No se cobra nada hasta que confirme la disponibilidad.</p></div>
        <div class="bkopt"><button class="btn ghost" id="bk-cart" type="button" ${s.status !== 'published' ? 'disabled' : ''}>Añadir al carrito y seguir eligiendo</button>
          <p class="mut small">Todavía no se reserva: lo guardas y, cuando tengas todo, lo reservas desde el carrito con un solo pago.</p></div>
        <p class="mut small">Elige una de las dos opciones: si lo añades al carrito, no hace falta reservarlo aquí.</p></div>
    </form>
  </div>`;
  // Mesas VIP de sitios que solo reservan en su propia web (16 dic): el concierge reserva como agencia o el cliente va con nuestro código
  if (s.external_mode && s.category_id === 'vip-tables') extBooking(s);
  const dates = () => {
    const d0 = $('#d0').value; if (!d0) return null;
    if (range) { const d1 = $('#d1').value; if (!d1 || d1 <= d0) return null; return [new Date(d0 + 'T16:00'), new Date(d1 + 'T11:00')]; }
    const a = new Date(d0 + 'T' + ($('#t0').value || '12:00'));
    const hrs = hourly ? Number($('#hrs').value) || 1 : 3;
    return [a, new Date(a.getTime() + hrs * 3600e3)];
  };
  const chosen = () => $$('.ex:checked').map(x => x.value);
  let qt, promo = null;
  const forId = () => $('#fc')?.value || null;
  const discPct = () => forId() && cpriv?.client_discount_pct ? Number(cpriv.client_discount_pct) : 0;
  const requote = () => {
    clearTimeout(qt);
    qt = setTimeout(async () => {
      const d = dates(); if (!d) { $('#quote').textContent = range ? 'Elige llegada y salida.' : 'Elige fecha y hora.'; return; }
      if (hours && !inHours($('#t0').value)) { $('#quote').innerHTML = `<span class="err">Hora fuera del horario del servicio (${hours[0]} – ${hours[1]})</span>`; return; }
      try {
        const [r0] = await q(sb.rpc('quote_booking', { p_service_id: s.id, p_starts_at: d[0].toISOString(), p_ends_at: d[1].toISOString(), p_guests: Number($('#gs').value) || 1, p_extras: chosen() }));
        const mp = forId() ? 0 : mkPct(s), mu = v => mp ? Math.round(Number(v) * (100 + mp)) / 100 : v;
        const r = mp ? { ...r0, unit_price: mu(r0.unit_price), extras_total: mu(r0.extras_total), total: mu(r0.total) } : r0;
        $('#quote').innerHTML = s.price_unit === 'free' ? '<div class="tot big"><span>Reserva</span><span>Sin coste</span></div>' :
          `<div class="tot"><span>${eur(r.unit_price)} × ${Number(r.quantity)} ${esc(uq(s.price_unit, r.quantity))}</span><span>${eur(r.unit_price * r.quantity)}</span></div>
           ${Number(r.extras_total) ? `<div class="tot"><span>Extras</span><span>${eur(r.extras_total)}</span></div>` : ''}
           ${await discountLines(r.total)}`;
      } catch (e) { $('#quote').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
    }, 250);
  };
  // Descuento de empresa (estimado: la base de datos aplica el definitivo) y código promocional
  const discountLines = async total => {
    let t = Number(total), out = '';
    const dc = Math.round(t * discPct()) / 100;
    if (dc) { out += `<div class="tot"><span>Descuento de empresa</span><span>−${eur(dc)}</span></div>`; t -= dc; }
    if (promo && S.user) {
      try {
        const [c] = await q(sb.rpc('check_promo', { p_code: promo, p_service_id: s.id, p_total: t }));
        $('#pc-msg').className = 'small ' + (c.code ? 'ok' : 'err'); $('#pc-msg').textContent = c.message;
        if (c.code) { out += `<div class="tot"><span>Código ${esc(c.code)}</span><span>−${eur(c.discount)}</span></div>`; t -= Number(c.discount); } else promo = null;
      } catch (e) { promo = null; }
    }
    return out + `<div class="tot big"><span>Total</span><span>${eur(t)}</span></div>`;
  };
  $('#pc-go').onclick = () => {
    if (needLogin()) return;
    const c = $('#pc').value.trim().toUpperCase(); promo = c || null; $('#pc-msg').textContent = '';
    if (!dates()) { $('#pc-msg').className = 'small mut'; $('#pc-msg').textContent = 'Elige fecha para aplicar el código.'; }
    requote();
  };
  $('#fc')?.addEventListener('change', e => { S.forClient = e.target.value ? { id: e.target.value, name: e.target.selectedOptions[0].textContent } : null; });
  $('#bf').addEventListener('input', requote);
  serviceReviews(s, seq);
  try {
    const now = new Date(), later = new Date(now.getTime() + 180 * 864e5);
    const busy = await q(sb.rpc('busy_ranges', { p_service_id: s.id, p_from: now.toISOString(), p_to: later.toISOString() }));
    if (busy.length) $('#busy').textContent = 'Ocupado: ' + busy.slice(0, 8).map(b => `${fdate(b.starts_at)} – ${fdate(b.ends_at)}`).join(' · ');
  } catch (e) { /* calendario no disponible: la reserva lo comprobará igual */ }
  // ¿Este servicio ya está en el carrito? Se avisa para no reservarlo dos veces
  const showInCart = n => { const el = $('#incart'); if (!el) return; el.hidden = !n;
    el.innerHTML = n ? `<b>Este servicio ya está en tu carrito</b> <span>(todavía sin reservar).</span> <a href="#/carrito">Ir al carrito</a> <span>para reservarlo junto a lo demás. Si lo reservas aquí, lo quitamos del carrito.</span>` : ''; };
  let inCart = [];
  if (S.user) { try { inCart = await q(sb.from('cart_items').select('id,starts_at,ends_at').eq('service_id', s.id)); if (seq !== renderSeq) return; showInCart(inCart.length); } catch (e) { /* sin carrito */ } }
  $('#s-trip').onclick = () => addToTrip({ name: tl(s), askTime: true,
    entries: [{ day: 0, kind: kindOf(s.category_id), title: tl(s), details: `Sin reservar todavía · ${location.origin}${location.pathname}#/s/${s.id}` }] });
  $('#bk-cart').onclick = async ev => {
    if (needLogin()) return;
    const d = dates(); if (!d) return toast(range ? 'Elige llegada y salida' : 'Elige fecha y hora', true);
    if (hours && !range && !inHours($('#t0').value)) return toast(`Hora fuera del horario del servicio (${hours[0]} – ${hours[1]})`, true);
    const b = ev.currentTarget; b.disabled = true;
    try {
      await q(sb.rpc('quote_booking', { p_service_id: s.id, p_starts_at: d[0].toISOString(), p_ends_at: d[1].toISOString(), p_guests: Number($('#gs').value) || 1, p_extras: chosen() }));
      await q(sb.from('cart_items').insert({ service_id: s.id, starts_at: d[0].toISOString(), ends_at: d[1].toISOString(), guests: Number($('#gs').value) || 1, extras: chosen(), notes: $('#nt').value.trim() || null, promo: promo || null, company_client_id: forId() }));
      await cartCount(); toast('Añadido al carrito. Todavía no está reservado.');
      try { inCart = await q(sb.from('cart_items').select('id,starts_at,ends_at').eq('service_id', s.id)); } catch (er) { /* sin cambios */ }
      showInCart(inCart.length); $('#incart')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch (e) { fail(e); }
    b.disabled = false;
  };
  $('#bf').onsubmit = async ev => {
    ev.preventDefault();
    if (needLogin()) return;
    const d = dates(); if (!d) return toast(range ? 'Elige llegada y salida' : 'Elige fecha y hora', true);
    const b = $('#bk'); b.disabled = true;
    try {
      const r = await q(sb.rpc('create_booking', { p_service_id: s.id, p_starts_at: d[0].toISOString(), p_ends_at: d[1].toISOString(), p_guests: Number($('#gs').value) || 1, p_notes: $('#nt').value.trim() || null, p_extras: chosen(), p_source: 'web', p_offer_id: null, p_company_client_id: forId(), p_promo: promo }));
      // Si el mismo servicio con las mismas fechas estaba en el carrito, se quita para no reservarlo dos veces
      const same = inCart.filter(c => +new Date(c.starts_at) === +d[0] && +new Date(c.ends_at) === +d[1]);
      if (same.length) { try { await q(sb.from('cart_items').delete().in('id', same.map(c => c.id))); await cartCount(); } catch (er) { /* se queda en el carrito */ } }
      toast((same.length ? 'Reserva enviada y quitada del carrito. Referencia ' : 'Reserva enviada. Referencia ') + r.ref);
      location.hash = '#/r/' + r.id;
    } catch (e) { fail(e); b.disabled = false; }
  };
}

// ===== Cliente: «A medida» =====
const OCC = ['Vacaciones', 'Escapada', 'Escapada romántica', 'Cumpleaños', 'Aniversario', 'Boda', 'Pedida de mano', 'Luna de miel', 'Despedida de soltero/a', 'Viaje en familia', 'Viaje de empresa o incentivo', 'Evento privado', 'Otra ocasión'];
const XSV = ['Vuelos (privados o comerciales)', 'Traslados aeropuerto', 'Chef privado', 'Niñera o canguro', 'Personal shopper', 'Fotógrafo o vídeo', 'Decoración y flores', 'DJ o música en directo', 'Guía privado', 'Reservas difíciles (restaurantes, eventos)', 'Médico o fisioterapeuta a domicilio', 'Compra antes de llegar'];
const STYLE = ['Relax', 'Fiesta', 'Gastronomía', 'Familiar', 'Aventura y deporte', 'Cultura', 'Lujo absoluto', 'Máxima discreción'];
function newRef() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', d = new Date(); let r = ''; for (let i = 0; i < 4; i++) r += A[Math.floor(Math.random() * A.length)]; return `VC-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${r}`; }
async function viewCustom() {
  await loadCatalog();
  const p = S.profile;
  // 18 dic: con más de una ciudad abierta, el cliente elige la ciudad (las ciudades con reparto por ofertas llegan a sus concierges)
  const cities = await q(sb.from('destinations').select('id,name,country').eq('active', true).order('sort')).catch(() => []);
  app.innerHTML = `<h1>Tu estancia, diseñada a medida</h1><p class="mut" style="max-width:640px">Cuéntanos cómo imaginas tu estancia y diseñaremos una propuesta privada que reúne todos los servicios en un único precio. Nuestro departamento comercial estudia cada solicitud personalmente y te responderá a la mayor brevedad. Al confirmar la reserva, un concierge personal se ocupará de cada detalle.</p>
  <p class="small"><a href="#/asistente">¿Prefiere contárnoslo conversando? Hable con nuestro asistente de viajes →</a></p>
  <form class="form" id="cf">
    <fieldset><legend>El viaje</legend><div class="grid2">
      ${cities.length > 1 ? `<label>Ciudad<select id="c-dest">${cities.map(d => `<option value="${esc(d.id)}"${d.id === DESTINATION ? ' selected' : ''}>${esc(d.name)}${d.country ? ' · ' + esc(d.country) : ''}</option>`).join('')}</select></label>` : ''}
      <label>Llegada<input type="date" id="c-a" required min="${today()}"></label><label>Salida<input type="date" id="c-b" min="${today()}"></label>
      <label>Adultos<input type="number" id="c-ad" min="1" value="2"></label><label>Niños<input type="number" id="c-ch" min="0" value="0"></label>
      <label>Presupuesto aproximado (€)<input type="number" id="c-bud" min="0" step="100"></label>
      <label>Ocasión<select id="c-occ">${OCC.map(o => `<option value="${o}">${o}</option>`).join('')}</select></label>
    </div></fieldset>
    <fieldset class="tgs"><legend>Qué necesitas</legend>${S.cats.map(c => `<label class="tg"><input type="checkbox" class="cc" value="${esc(c.name_es)}"><span>${esc(c.name_es)}</span></label>`).join('')}</fieldset>
    <fieldset class="tgs"><legend>Servicios extra</legend>${XSV.map(x => `<label class="tg"><input type="checkbox" class="cx" value="${x}"><span>${x}</span></label>`).join('')}</fieldset>
    <fieldset class="tgs"><legend>Estilo del viaje</legend>${STYLE.map(x => `<label class="tg"><input type="checkbox" class="cs" value="${x}"><span>${x}</span></label>`).join('')}</fieldset>
    <label>Cuéntanos más<textarea id="c-msg" maxlength="4000" placeholder="Estilo, zonas preferidas, fechas fijas, alergias, sorpresas…"></textarea></label>
    <fieldset><legend>Tus datos</legend><div class="grid2">
      <label>Nombre<input id="c-n" required value="${esc(p?.full_name)}"></label><label>Email<input id="c-m" type="email" required value="${esc(S.user?.email)}"></label>
      <label>Teléfono o WhatsApp<input id="c-t" type="tel" value="${esc(p?.phone)}"></label></div>
      <label class="chk"><input type="checkbox" id="c-ok" required>Acepto que V Concierge use estos datos para preparar mi propuesta.</label></fieldset>
    <input name="website" id="c-hp" tabindex="-1" autocomplete="off" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);opacity:0;pointer-events:none" aria-hidden="true">
    <button class="btn" id="c-go">Enviar solicitud</button>
  </form>`;
  $('#cf').onsubmit = async ev => {
    ev.preventDefault();
    if ($('#c-hp').value) return;
    const v = id => $('#' + id).value.trim(), cats = $$('.cc:checked').map(x => x.value), xs = $$('.cx:checked').map(x => x.value), sty = $$('.cs:checked').map(x => x.value);
    const payload = { llegada: v('c-a'), salida: v('c-b'), adultos: +v('c-ad'), ninos: +v('c-ch'), presupuesto: v('c-bud') ? +v('c-bud') : null, ocasion: v('c-occ'), servicios: cats, extras: xs, estilo: sty };
    const summary = [...($('#c-dest') ? [`Ciudad: ${$('#c-dest').selectedOptions[0].textContent}`] : []), `Ocasión: ${payload.ocasion}`, `Fechas: ${payload.llegada}${payload.salida ? ' – ' + payload.salida : ''}`, `Personas: ${payload.adultos} adultos${payload.ninos ? ', ' + payload.ninos + ' niños' : ''}`,
      payload.presupuesto ? `Presupuesto: ${eur(payload.presupuesto)}` : '', cats.length ? `Servicios: ${cats.join(', ')}` : '', xs.length ? `Extras: ${xs.join(', ')}` : '', sty.length ? `Estilo: ${sty.join(', ')}` : '', v('c-msg')].filter(Boolean).join('\n');
    const ref = newRef(), b = $('#c-go'); b.disabled = true;
    try {
      await q(sb.from('requests').insert({ ref, kind: 'custom', destination_id: $('#c-dest')?.value || DESTINATION, name: v('c-n'), email: v('c-m'), phone: v('c-t') || null, lang: getLang(), summary, payload, source: 'web' }));
      app.innerHTML = `<h1>Solicitud enviada</h1><p>Tu referencia es <b>${esc(ref)}</b>. Nuestro departamento comercial está estudiando tu solicitud y te responderá a la mayor brevedad. Al confirmar la reserva, un concierge personal se ocupará de cada detalle.</p><p><a class="btn ghost" href="#/">Volver al catálogo</a></p>`;
    } catch (e) { fail(e); b.disabled = false; }
  };
}

// ===== Asistente de viajes con IA (18 dic 2026) =====
// Chat con el agente de viajes (función travel-agent). La conversación vive solo en esta pestaña (sessionStorage).
// Cuando el agente propone un plan, el cliente pide el presupuesto sin compromiso: se crea una solicitud a medida
// (origen «asistente») y el aviso llega a la oficina y, en las ciudades con reparto por ofertas, a sus concierges.
const AG = { msgs: null, busy: false };
const AG_TIPS = ['¿Cuál es la mejor época para viajar a Ibiza?', 'Un fin de semana romántico en Ibiza', 'Ideas para un viaje en familia', 'Qué está de moda este verano'];
function agLoad() { if (AG.msgs) return; try { AG.msgs = JSON.parse(sessionStorage.getItem('vc_ag') || '[]'); } catch (e) { AG.msgs = []; } if (!Array.isArray(AG.msgs)) AG.msgs = []; }
function agSave() { try { sessionStorage.setItem('vc_ag', JSON.stringify(AG.msgs.slice(-30))); } catch (e) { /* almacenamiento lleno o desactivado */ } }
// Markdown mínimo y seguro: se escapa todo y solo se convierten **negrita**, listas con «- » y saltos de línea
function agMd(t) {
  return String(t || '').trim().split(/\n{2,}/).map(block => {
    const lines = block.split('\n'); let html = '', list = [];
    const flush = () => { if (list.length) { html += `<ul>${list.map(l => `<li>${l}</li>`).join('')}</ul>`; list = []; } };
    const inl = s => esc(s).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    const para = [];
    for (const l of lines) { if (/^\s*[-•]\s+/.test(l)) { if (para.length) { html += `<p>${para.splice(0).map(inl).join('<br>')}</p>`; } list.push(inl(l.replace(/^\s*[-•]\s+/, ''))); } else { flush(); para.push(l); } }
    if (para.length) html += `<p>${para.map(inl).join('<br>')}</p>`;
    flush(); return html;
  }).join('');
}
function agPlan(p, i) {
  if (!p) return '';
  const meta = [p.city + (p.country ? ' · ' + p.country : ''), p.dates, p.occasion].filter(Boolean);
  return `<article class="agplan"><p class="eyebrow">Plan propuesto</p><h3 translate="no">${esc(p.title)}</h3><p class="small mut"><span translate="no">${meta.map(esc).join(' · ')}</span>${p.guests ? ` · <span translate="no">${p.guests}</span> <span>${p.guests === 1 ? 'persona' : 'personas'}</span>` : ''}</p>
    <ul>${(p.items || []).map(it => `<li><b translate="no">${it.service_id ? `<a href="#/s/${esc(it.service_id)}">${esc(it.title)}</a>` : esc(it.title)}</b>${it.from ? ` <span class="small mut">· <span>desde</span> <span translate="no">${eur(it.from)}</span></span>` : ''}${it.note ? `<br><span class="small" translate="no">${esc(it.note)}</span>` : ''}</li>`).join('')}</ul>
    ${p.sent ? `<p class="small"><span>Presupuesto pedido. Referencia:</span> <b translate="no">${esc(p.sent)}</b></p>` : `<button class="btn sm" type="button" data-agq="${i}">Pedir presupuesto sin compromiso</button>`}</article>`;
}
function agRender() {
  const el = $('#ag-msgs'); if (!el) return;
  const welcome = `<div class="cmsg ai"><p>Bienvenido a V Concierge. Soy su asistente de viajes: le recomiendo el mejor momento para viajar, qué hacer y los lugares más deseados, y le preparo un plan a su medida.</p><p>¿A dónde le gustaría ir y en qué fechas?</p></div>`;
  el.innerHTML = welcome + AG.msgs.map((m, i) => m.role === 'user'
    ? `<div class="cmsg me" translate="no">${esc(m.content)}</div>`
    : `<div class="cmsg ai"><div${m.sys ? '' : ' translate="no"'}>${agMd(m.content)}</div>${(m.sources || []).length ? `<p class="small mut agsrc"><span>Fuentes</span> · ${m.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow" translate="no">${esc(s.title.slice(0, 60))}</a>`).join(' · ')}</p>` : ''}${m.demo ? '<p class="small mut">Modo demostración</p>' : ''}</div>${agPlan(m.plan, i)}`).join('')
    + (AG.busy ? '<div class="cmsg ai"><p class="mut vc-load" role="status">Preparando su respuesta…</p></div>' : '');
  $('#ag-tips') && ($('#ag-tips').hidden = AG.msgs.length > 0);
  el.scrollTop = el.scrollHeight;
  $$('[data-agq]', el).forEach(b => b.onclick = () => agQuote(Number(b.dataset.agq)));
}
async function agSend(text) {
  text = String(text || '').trim().slice(0, 2000); if (!text || AG.busy) return;
  AG.msgs.push({ role: 'user', content: text }); AG.busy = true; agSave(); agRender();
  try {
    const { data } = await sb.auth.getSession();
    if (DEMO) throw new Error(DEMO_MSG);
    const r = await fetch(`${SUPABASE_URL}/functions/v1/travel-agent`, { method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
      body: JSON.stringify({ lang: getLang(), messages: AG.msgs.filter(m => !m.sys).map(m => ({ role: m.role, content: m.content })) }) });
    const d = await r.json().catch(() => ({}));
    if (d.error === 'limit') AG.msgs.push({ role: 'assistant', content: d.login ? 'Ha alcanzado el límite de mensajes de hoy para visitantes. Inicie sesión para seguir conversando, o cuéntenos su viaje en «A medida».' : 'Ha alcanzado el límite de mensajes de hoy. Mañana seguimos encantados; mientras tanto, su concierge le atiende en el chat.', sys: true });
    else if (!r.ok || d.error || !d.text && !d.plan) AG.msgs.push({ role: 'assistant', content: 'No he podido responder en este momento. Inténtelo de nuevo en unos minutos.', sys: true });
    else AG.msgs.push({ role: 'assistant', content: d.text || '', plan: d.plan || null, sources: d.sources || [], demo: !!d.demo });
  } catch (e) { console.warn(e); AG.msgs.push({ role: 'assistant', content: 'No he podido responder en este momento. Inténtelo de nuevo en unos minutos.', sys: true }); }
  // Los avisos del sistema no se envían al agente en el siguiente turno
  AG.busy = false; AG.msgs = AG.msgs.filter((m, i, a) => !(m.sys && i < a.length - 1)); agSave(); agRender(); $('#ag-t')?.focus();
}
function agQuote(i) {
  const m = AG.msgs[i], p = m?.plan; if (!p) return;
  const old = $('#agq'); old?.remove();
  const f = document.createElement('form'); f.id = 'agq'; f.className = 'box agq';
  f.innerHTML = `<h3>Pedir presupuesto sin compromiso</h3><p class="small mut">Su concierge le enviará un presupuesto cerrado a la mayor brevedad. Sin compromiso: usted decide después.</p>
    <div class="grid2"><label>Nombre<input id="aq-n" required maxlength="120" value="${esc(S.profile?.full_name)}"></label><label>Email<input id="aq-m" type="email" required value="${esc(S.user?.email)}"></label>
    <label>Teléfono o WhatsApp<input id="aq-t" type="tel" maxlength="40" value="${esc(S.profile?.phone)}"></label></div>
    <label>Algo más que deba saber su concierge<textarea id="aq-x" maxlength="2000" rows="2"></textarea></label>
    <label class="chk"><input type="checkbox" id="aq-ok" required>Acepto que V Concierge use estos datos para preparar mi presupuesto.</label>
    <div class="row"><button class="btn" id="aq-go">Enviar</button><button class="btn ghost" type="button" id="aq-c">Cancelar</button></div>`;
  $('#ag-msgs').after(f); f.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#aq-n').focus();
  $('#aq-c').onclick = () => f.remove();
  f.onsubmit = async ev => {
    ev.preventDefault();
    const v = id => $('#' + id).value.trim(), b = $('#aq-go'); b.disabled = true;
    const dests = await q(sb.from('destinations').select('id,name').eq('active', true)).catch(() => []);
    const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const dest = dests.find(d => norm(d.name) === norm(p.city) || norm(p.city).includes(norm(d.name)));
    const conv = AG.msgs.slice(0, i + 1).filter(x => !x.sys).slice(-10).map(x => `${x.role === 'user' ? 'Cliente' : 'Asistente'}: ${x.content}`).join('\n\n').slice(-6000);
    const summary = [`Plan del asistente: ${p.title}`, `Ciudad: ${p.city}${p.country ? ' · ' + p.country : ''}`, p.dates ? `Fechas: ${p.dates}` : '', p.guests ? `Personas: ${p.guests}` : '', p.occasion ? `Ocasión: ${p.occasion}` : '',
      'Servicios:', ...(p.items || []).map(it => `- ${it.title}${it.from ? ` (desde ${eur(it.from)})` : ''}${it.service_id ? '' : ' · fuera del catálogo'}`), '', p.summary, v('aq-x') ? `\nNota del cliente: ${v('aq-x')}` : ''].filter(x => x !== '').join('\n').slice(0, 6000);
    const ref = newRef();
    try {
      await q(sb.from('requests').insert({ ref, kind: 'custom', destination_id: dest?.id || null, name: v('aq-n'), email: v('aq-m'), phone: v('aq-t') || null, lang: getLang(), summary, source: 'asistente',
        payload: { asistente: true, plan: { city: p.city, country: p.country, title: p.title, dates: p.dates, guests: p.guests, occasion: p.occasion, items: p.items }, conversacion: conv } }));
      p.sent = ref; agSave(); f.remove(); agRender();
      AG.msgs.push({ role: 'assistant', content: 'Gracias. Su solicitud ya está en manos de su concierge, que le enviará un presupuesto cerrado y sin compromiso a la mayor brevedad. Si lo desea, seguimos afinando el plan.', sys: true }); agSave(); agRender();
    } catch (e) { fail(e); b.disabled = false; }
  };
}
function viewAgent() {
  agLoad();
  app.innerHTML = `<section class="agent"><p class="eyebrow">Asistente de viajes</p><h1>Su viaje, conversando</h1>
    <p class="mut" style="max-width:680px">Cuéntenos a dónde quiere ir y cómo lo imagina. Le recomendamos el mejor momento, los planes de nuestra colección y las alternativas más exclusivas; cuando el plan le guste, su concierge le envía un presupuesto cerrado y sin compromiso.</p>
    <div class="agbox"><div class="cmsgs" id="ag-msgs" aria-live="polite"></div>
    <div class="agtips" id="ag-tips">${AG_TIPS.map(t => `<button type="button" class="chip" data-tip>${esc(t)}</button>`).join('')}</div>
    <form id="ag-f"><label><span class="sr">Su mensaje</span><textarea id="ag-t" rows="2" maxlength="2000" placeholder="Escriba aquí: destino, fechas, con quién viaja…" required></textarea></label><button class="btn">Enviar</button></form></div>
    <p class="small mut">Las respuestas las genera una inteligencia artificial con información actualizada a diario; los precios y la disponibilidad los confirma su concierge en el presupuesto. <button type="button" class="linkb" id="ag-new">Empezar de nuevo</button></p></section>`;
  agRender();
  $$('[data-tip]').forEach(b => b.onclick = () => agSend(b.textContent));
  $('#ag-t').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#ag-f').requestSubmit(); } });
  $('#ag-f').onsubmit = ev => { ev.preventDefault(); const t = $('#ag-t'); const v = t.value; t.value = ''; agSend(v); };
  $('#ag-new').onclick = () => { AG.msgs = []; agSave(); $('#agq')?.remove(); agRender(); $('#ag-t').focus(); };
  $('#ag-t').focus();
}

// ===== Acceso =====
function viewLogin() {
  if (S.user) { location.hash = sessionStorage.getItem('vc_back') || '#/'; return; }
  let mode = 'in';
  const draw = () => {
    app.innerHTML = `<div class="form" style="margin:0 auto"><h1>${mode === 'in' ? 'Entrar' : mode === 'up' ? 'Crear cuenta' : 'Recuperar contraseña'}</h1>
    <form class="box" id="lf">
      ${mode === 'up' ? `<label>Nombre y apellidos<input id="l-n" required autocomplete="name"></label><label>Teléfono<input id="l-t" type="tel" autocomplete="tel"></label>` : ''}
      <label>Email<input id="l-m" type="email" required autocomplete="email"></label>
      ${mode !== 'reset' ? `<label>Contraseña<input id="l-p" type="password" required minlength="8" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}"></label>` : ''}
      ${mode === 'up' ? `<label class="chk"><input type="checkbox" required>Acepto las condiciones y la política de privacidad.</label><p class="mut small"><a href="/condiciones/" target="_blank" rel="noopener">Condiciones generales de reserva</a> · <a href="/privacidad/" target="_blank" rel="noopener">Política de privacidad</a></p>` : ''}
      <button class="btn" id="l-go">${mode === 'in' ? 'Entrar' : mode === 'up' ? 'Crear cuenta' : 'Enviar enlace'}</button>
      <p class="small" id="l-msg" style="margin-top:12px"></p>
    </form>
    <p class="small">${mode === 'in' ? '¿No tienes cuenta? <a href="#" data-m="up">Crear cuenta</a> · <a href="#" data-m="reset">He olvidado la contraseña</a>' : '<a href="#" data-m="in">Ya tengo cuenta</a>'}</p></div>`;
    $$('[data-m]').forEach(a => a.onclick = e => { e.preventDefault(); mode = a.dataset.m; draw(); });
    if (S.loginEmail) {
      const fill = () => { const m = $('#l-m'), p = $('#l-p'); if (!m) return; if (m.value !== S.loginEmail) { m.value = S.loginEmail; if (p) p.value = ''; } };
      fill(); setTimeout(fill, 400); setTimeout(fill, 1200); // el autocompletado del navegador llega después
      $('#l-msg').textContent = 'Entra con la cuenta ' + S.loginEmail + '.';
    }
    $('#lf').onsubmit = async ev => {
      ev.preventDefault();
      const b = $('#l-go'), msg = $('#l-msg'); b.disabled = true; msg.textContent = ''; msg.className = 'small';
      const email = $('#l-m').value.trim();
      try {
        if (mode === 'in') await q(sb.auth.signInWithPassword({ email, password: $('#l-p').value }));
        else if (mode === 'up') {
          const r = await q(sb.auth.signUp({ email, password: $('#l-p').value, options: { data: { full_name: $('#l-n').value.trim(), phone: $('#l-t').value.trim(), lang: getLang(), ref: (() => { try { return localStorage.getItem('vc_ref') || undefined; } catch (e) { return undefined; } })() }, emailRedirectTo: location.origin + location.pathname } }));
          if (!r.session) { msg.className = 'small ok'; msg.textContent = 'Te hemos enviado un email para confirmar la cuenta. Ábrelo y vuelve aquí.'; b.disabled = false; return; }
        } else {
          await q(sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }));
          msg.className = 'small ok'; msg.textContent = 'Si el email existe, te llegará un enlace para cambiar la contraseña.'; b.disabled = false; return;
        }
      } catch (e) { msg.className = 'small err'; msg.textContent = e.message === 'Invalid login credentials' ? 'Email o contraseña incorrectos.' : e.message; b.disabled = false; }
    };
  };
  draw();
}

// Recuadro «Verificación en dos pasos» de Mi cuenta → Contraseña y seguridad
function mfaBox(el) {
  const intro = '<h3 style="margin-top:0">Verificación en dos pasos</h3>';
  if (S.mfaOn) {
    el.innerHTML = intro + `<p><span class="st completed">Activada</span></p><p class="mut small">Al entrar te pediremos, además de la contraseña, el código de tu app de autenticación.</p><button class="btn ghost sm" id="mfa-off">Desactivar</button>`;
    $('#mfa-off').onclick = async () => {
      if (!confirm('¿Desactivar la verificación en dos pasos? Tu cuenta quedará protegida solo con la contraseña.')) return;
      try { const { data } = await sb.auth.mfa.listFactors(); for (const f of data.totp) { const r = await sb.auth.mfa.unenroll({ factorId: f.id }); if (r.error) throw r.error; }
        await sb.auth.refreshSession(); S.session = (await sb.auth.getSession()).data.session; await loadUser(); toast('Verificación en dos pasos desactivada'); render(); } catch (e) { fail(e); }
    };
    return;
  }
  el.innerHTML = intro + `<p class="mut small">Protege tu cuenta con un código que cambia cada 30 segundos en tu móvil. ${hasAdminRole() ? '<b>Obligatoria para usar el panel de Plataforma.</b>' : 'Recomendado si gestionas un panel.'}</p><button class="btn sm" id="mfa-on">Activar</button>`;
  $('#mfa-on').onclick = async () => {
    try {
      const { data: all } = await sb.auth.mfa.listFactors();
      for (const f of (all?.all || []).filter(f => f.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'V Concierge ' + new Date().toISOString().slice(0, 16), issuer: 'V Concierge' });
      if (error) throw error;
      el.innerHTML = intro + `<ol class="small" style="padding-inline-start:18px"><li>Instala en tu móvil una app de autenticación (Google Authenticator, Microsoft Authenticator o 1Password).</li><li>En la app, añade una cuenta y escanea este código QR.</li><li>Escribe el código de 6 cifras que te muestra la app.</li></ol>
        <img src="${esc(data.totp.qr_code)}" alt="Código QR para la app de autenticación" width="200" height="200" style="background:#fff;padding:8px;border-radius:8px">
        <p class="mut small">¿No puedes escanearlo? Escribe esta clave en la app: <code style="word-break:break-all">${esc(data.totp.secret)}</code></p>
        <form id="mfa-f"><label>Código<input id="mfa-c" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
        <div class="row"><button class="btn sm">Activar</button><button class="btn ghost sm" type="button" id="mfa-x">Cancelar</button></div></form>`;
      $('#mfa-x').onclick = async () => { await sb.auth.mfa.unenroll({ factorId: data.id }); mfaBox(el); };
      $('#mfa-f').onsubmit = async ev => {
        ev.preventDefault();
        const r = await sb.auth.mfa.challengeAndVerify({ factorId: data.id, code: $('#mfa-c').value.trim() });
        if (r.error) return toast('Código incorrecto. Escribe el código que muestra ahora la app.', true);
        S.session = (await sb.auth.getSession()).data.session; await loadUser(); toast('Verificación en dos pasos activada'); render();
      };
    } catch (e) { fail(e); }
  };
}

// Código de la app de autenticación (Google Authenticator, Microsoft Authenticator, 1Password…)
async function mfaVerify(code) {
  const { data, error } = await sb.auth.mfa.listFactors(); if (error) throw error;
  const f = data.totp[0]; if (!f) throw new Error('Esta cuenta no tiene verificación en dos pasos.');
  const r = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code });
  if (r.error) throw new Error(/invalid|expired/i.test(r.error.message) ? 'Código incorrecto o caducado. Prueba con el código actual de tu app.' : r.error.message);
  S.session = (await sb.auth.getSession()).data.session; await loadUser();
}
function viewMfaGate() {
  app.innerHTML = `<div class="form" style="margin:0 auto"><h1>Verificación en dos pasos</h1>
    <p class="mut">Escribe el código de 6 cifras que aparece ahora en tu app de autenticación.</p>
    <form class="box" id="mg"><label>Código<input id="mg-c" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
    <button class="btn" id="mg-go">Verificar</button><p class="small err" id="mg-m" style="margin-top:12px"></p></form>
    <p class="small"><a href="#" id="mg-x">Cerrar sesión</a></p></div>`;
  $('#mg-c').focus();
  $('#mg').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#mg-go'); b.disabled = true; $('#mg-m').textContent = '';
    try { await mfaVerify($('#mg-c').value.trim()); toast('Verificado'); render(); } catch (e) { $('#mg-m').textContent = e.message; b.disabled = false; $('#mg-c').select(); }
  };
  $('#mg-x').onclick = async e => { e.preventDefault(); await sb.auth.signOut(); location.hash = '#/'; };
}

function viewNewPassword() {
  if (!S.user) { app.innerHTML = `<div class="form" style="margin:0 auto"><h1>Nueva contraseña</h1><p class="mut">Para cambiar la contraseña, abre el enlace que te hemos enviado por email. Si ha caducado, <a href="#/entrar">pide uno nuevo</a>.</p></div>`; return; }
  app.innerHTML = `<div class="form" style="margin:0 auto"><h1>Nueva contraseña</h1><form class="box" id="np">
    <label>Nueva contraseña<input id="np-p" type="password" required minlength="8" autocomplete="new-password"></label>
    <button class="btn">Guardar</button></form></div>`;
  $('#np').onsubmit = async ev => {
    ev.preventDefault();
    const b = ev.submitter || $('#np button'); b.disabled = true; b.textContent = 'Guardando…';
    try { await q(sb.auth.updateUser({ password: $('#np-p').value })); toast('Contraseña cambiada'); location.hash = '#/'; } catch (e) { fail(e); b.disabled = false; b.textContent = 'Guardar'; }
  };
}

// ===== Cliente: mis reservas =====
async function viewMyBookings(seq) {
  if (needLogin()) return;
  const [bks, reqs] = await Promise.all([
    q(sb.from('bookings').select('*').eq('client_id', S.user.id).order('starts_at', { ascending: false })),
    q(sb.from('requests').select('id,ref,kind,status,summary,created_at').eq('client_id', S.user.id).order('created_at', { ascending: false }))]);
  if (seq !== renderSeq) return;
  const list = await loadCatalog();
  const name = b => tl(list.find(s => s.id === b.service_id)) || 'Servicio';
  app.innerHTML = `<h1>Mis reservas</h1>
  ${bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Servicio</th><th>Fecha</th><th>Estado</th><th class="n">Total</th></tr></thead><tbody>
    ${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(name(b))}</td><td>${esc(fdate(b.starts_at))}</td><td>${st(b.status, BST)}</td><td class="n">${eur(b.total)}</td></tr>`).join('')}
  </tbody></table></div>` : '<p class="mut">Todavía no tienes reservas. <a href="#/">Explora el catálogo</a>.</p>'}
  ${reqs.length ? `<h2 style="margin-top:32px">Mis solicitudes</h2><div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Detalle</th><th>Estado</th></tr></thead><tbody>
    ${reqs.map(r => `<tr><td><a href="#/solicitud/${esc(r.id)}">${esc(r.ref)}</a></td><td>${esc(r.summary.split('\n')[0])}</td><td>${st(r.status, RST)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
}

// ===== Viaje a medida: propuestas por versiones y viaje (30 nov 2026) =====
const PRST = { draft: 'Borrador', sent: 'Enviada', accepted: 'Aceptada', changes: 'Cambios pedidos', superseded: 'Sustituida' };
const TRST = { pending: 'Esperando confirmación', awaiting_payment: 'Pendiente de pago', paid: 'Pagado', cancelled: 'Cancelado' };
const toLocal = d => { if (!d) return ''; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
// full: equipo de V Concierge. El cliente solo ve conceptos y el total del viaje: ni precios por línea ni honorarios de gestión.
const propLines = (items, fee, full) => `<div class="scroll"><table class="stack"><thead><tr><th>Concepto</th><th>Fechas</th><th class="n">Cantidad</th>${full ? '<th class="n">Precio</th><th class="n">Total</th>' : ''}</tr></thead><tbody>
  ${items.map(i => `<tr><td><b>${esc(i.title)}</b>${i.kind === 'service' ? ' <span class="st active">Catálogo</span>' : ''}${i.description ? `<br><span class="mut small">${esc(i.description)}</span>` : ''}${i.booking_id ? `<br><a class="small" href="#/r/${esc(i.booking_id)}">Ver reserva</a>` : ''}</td>
    <td class="small">${i.starts_at ? esc(fdt(i.starts_at)) + (i.ends_at ? ' – ' + esc(fdt(i.ends_at)) : '') : '—'}</td><td class="n">${Number(i.quantity)}</td>${full ? `<td class="n">${eur(i.unit_price)}</td><td class="n">${eur(i.line_total)}</td>` : ''}</tr>`).join('')}
  ${full && Number(fee) ? `<tr><td colspan="4">Honorarios de gestión</td><td class="n">${eur(fee)}</td></tr>` : ''}
  </tbody></table></div>`;
async function viewRequest(id, seq) {
  if (needLogin()) return;
  const r = await q(sb.from('requests').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!r) { app.innerHTML = '<h1>Solicitud no encontrada</h1>'; return; }
  const mgr = isAdmin() || r.assigned_to === S.user.id;
  const props = await q(sb.from('proposals').select('*').eq('request_id', id).order('version', { ascending: false }));
  const items = props.length ? await q(sb.from('proposal_items').select('*').in('proposal_id', props.map(p => p.id)).order('sort')) : [];
  const svcs = mgr ? (await loadCatalog()) : [];
  if (seq !== renderSeq) return;
  const its = pid => items.filter(i => i.proposal_id === pid);
  const back = isAdmin() ? '#/admin/solicitudes' : mgr ? '#/concierge/solicitudes' : '#/mis-reservas';
  const verBox = (p, open) => `<details class="box" style="margin-bottom:12px"${open ? ' open' : ''}><summary class="row" style="cursor:pointer"><b>v${p.version}</b> ${st(p.status === 'accepted' ? 'paid' : p.status === 'sent' ? 'awaiting_payment' : p.status === 'changes' ? 'requested' : p.status === 'draft' ? 'draft' : 'cancelled', { paid: PRST.accepted, awaiting_payment: PRST.sent, requested: PRST.changes, draft: PRST.draft, cancelled: PRST.superseded })}
      <span>${esc(p.title || '')}</span> <b style="margin-inline-start:auto">${eur(p.total)}</b></summary>
    ${p.intro ? `<p style="white-space:pre-line">${esc(p.intro)}</p>` : ''}${propLines(its(p.id), p.fee, mgr)}
    <div class="tot"><span>Total del viaje</span><b>${eur(p.total)}</b></div>
    ${p.valid_until ? `<p class="mut small"><span>Válida hasta el</span> ${esc(fdate(p.valid_until))}</p>` : ''}
    ${p.client_comment ? `<p class="note"><b>Comentario del cliente:</b> ${esc(p.client_comment)}</p>` : ''}
    ${p.trip_id ? `<p><a class="btn sm" href="#/viaje/${esc(p.trip_id)}">Ver el viaje</a></p>` : ''}</details>`;
  let html = `<p><a href="${back}">← Volver</a></p><span class="mut">Solicitud ${esc(r.ref)}</span><h1>Viaje a medida</h1>${st(r.status, RST)}
    <details class="box" style="margin:16px 0"><summary style="cursor:pointer">Lo que pediste</summary><p style="white-space:pre-line">${esc(r.summary)}</p></details>${mgr ? agRule(r) + agPayBox(r) : agLock(r)}`;
  if (!mgr) {
    const ob = r.client_id === S.user.id ? await offersBlock(r) : { html: '', bind: () => {} };
    if (seq !== renderSeq) return;
    html += ob.html;
    const cur = props.find(p => ['sent', 'changes', 'accepted'].includes(p.status));
    if (!cur) html += ob.html ? '' : '<p class="note">Estamos preparando tu propuesta. Te avisaremos en cuanto esté lista.</p>';
    else {
      html += `<h2>Tu propuesta</h2>` + verBox(cur, true);
      if (cur.status === 'sent') html += `<div class="box"><h3 style="margin-top:0">¿Qué te parece?</h3><p class="mut small">Al aceptar se crea tu viaje con todas las reservas y podrás pagarlo de una vez. Si quieres cambiar algo, cuéntanoslo y te enviamos una nueva versión.</p>
        <label>Comentario (opcional para aceptar)<textarea id="pr-c" maxlength="4000"></textarea></label>
        <div class="row"><button class="btn" id="pr-ok">Aceptar la propuesta</button><button class="btn ghost" id="pr-ch">Pedir cambios</button></div></div>`;
      if (cur.status === 'changes') html += '<p class="note">Hemos recibido tus cambios. Te enviaremos una nueva versión.</p>';
      const old = props.filter(p => p !== cur && p.status !== 'draft');
      if (old.length) html += `<h3>Versiones anteriores</h3>${old.map(p => verBox(p, false)).join('')}`;
    }
    app.innerHTML = html;
    ob.bind();
    const go = async ok => { try { const p = await q(sb.rpc('respond_proposal', { p_proposal: props.find(x => x.status === 'sent').id, p_accept: ok, p_comment: $('#pr-c').value || null }));
      if (ok) { toast('¡Propuesta aceptada! Ya puedes pagar tu viaje.'); location.hash = '#/viaje/' + p.trip_id; } else { toast('Cambios enviados'); render(); } } catch (e) { fail(e); } };
    $('#pr-ok')?.addEventListener('click', () => go(true)); $('#pr-ch')?.addEventListener('click', () => go(false));
    return;
  }
  // Gestor: editor de la versión en borrador
  // 18 dic: si un concierge externo ganó la solicitud, su tarifa aceptada va fija como honorarios
  const offAcc = (await q(sb.from('concierge_offers').select('fee,vc_pct,vc_amount').eq('request_id', id).eq('status', 'accepted').maybeSingle()).catch(() => null));
  if (seq !== renderSeq) return;
  const draft = props.find(p => p.status === 'draft'), last = props[0];
  const ed = S.propEd && S.propEd.req === id ? S.propEd : (S.propEd = draft ? { req: id, id: draft.id, title: draft.title, intro: draft.intro || '', fee: draft.fee, valid_until: draft.valid_until || '', items: its(draft.id).map(i => ({ ...i, starts_at: toLocal(i.starts_at), ends_at: toLocal(i.ends_at) })) } : null);
  const accepted = props.some(p => p.status === 'accepted');
  html += `<p class="mut small">${esc(r.name)} · ${esc(r.email)}${r.phone ? ' · ' + esc(r.phone) : ''}</p>`;
  if (ed) {
    html += `<form class="box form" id="pe" style="max-width:none"><h2 style="margin-top:0">${ed.id ? `<span>Versión</span> ${draft?.version} · <span>borrador</span>` : 'Nueva versión'}</h2>
      <div class="grid2"><label>Título<input id="pe-t" value="${esc(ed.title)}" placeholder="Fin de semana de aniversario en Ibiza"></label>
      <label>Válida hasta<input type="date" id="pe-v" value="${esc(ed.valid_until)}"></label></div>
      <label>Presentación para el cliente<textarea id="pe-i" maxlength="4000">${esc(ed.intro)}</textarea></label>
      <div id="pe-l">${ed.items.map((it, n) => `<fieldset class="pl" data-n="${n}"><legend>${it.kind === 'service' ? 'Servicio del catálogo' : 'Línea libre'} ${n + 1}</legend><div class="grid2">
        ${it.kind === 'service' ? `<label>Servicio<select data-f="service_id" required><option value="">—</option>${svcs.map(sv => `<option value="${esc(sv.id)}"${sv.id === it.service_id ? ' selected' : ''}>${esc(sv.title_es)} · ${esc(sv.provider)}</option>`).join('')}</select></label>` : `<label>Concepto<input data-f="title" value="${esc(it.title || '')}" required></label>`}
        <label>Descripción<input data-f="description" value="${esc(it.description || '')}"></label>
        <label>Desde<input type="datetime-local" data-f="starts_at" value="${esc(it.starts_at || '')}"${it.kind === 'service' ? ' required' : ''}></label>
        <label>Hasta<input type="datetime-local" data-f="ends_at" value="${esc(it.ends_at || '')}"${it.kind === 'service' ? ' required' : ''}></label>
        <label>Personas<input type="number" min="1" data-f="guests" value="${esc(it.guests || 1)}"></label>
        <label>Cantidad<input type="number" min="0.5" step="0.5" data-f="quantity" value="${esc(it.quantity || 1)}"></label>
        <label>Precio unitario (€)<input type="number" min="0" step="0.01" data-f="unit_price" value="${esc(it.unit_price ?? '')}" required></label></div>
        <button class="btn ghost sm bad" type="button" data-rm="${n}">Quitar</button></fieldset>`).join('')}</div>
      <div class="row"><button class="btn ghost sm" type="button" id="pe-as">Añadir servicio del catálogo</button><button class="btn ghost sm" type="button" id="pe-ac">Añadir línea libre</button></div>
      <label style="max-width:260px">Honorarios de gestión (€)<input type="number" min="0" step="1" id="pe-f" value="${esc(offAcc ? offAcc.fee : (ed.fee || 0))}"${offAcc ? ' readonly' : ''}></label>${offAcc ? `<p class="note small"><span>Son tu tarifa aceptada por el cliente y no se pueden cambiar.</span> <span>V Concierge retiene</span> ${eur(offAcc.vc_amount)} (${esc(Number(offAcc.vc_pct))} %) <span>y te paga</span> <b>${eur(Number(offAcc.fee) - Number(offAcc.vc_amount || 0))}</b> <span>cuando el cliente paga el viaje.</span></p>` : ''}
      <p class="mut small">Las líneas del catálogo se convierten en reservas de cada proveedor cuando el cliente acepta. Las líneas libres y los honorarios los gestiona V Concierge.</p>
      <div class="row"><button class="btn ghost" type="submit" data-act="save">Guardar borrador</button><button class="btn" type="submit" data-act="send">Guardar y enviar al cliente</button></div></form>`;
  } else if (!accepted) html += `<p><button class="btn" id="pe-new">${last ? 'Nueva versión a partir de la última' : 'Preparar la propuesta'}</button></p>`;
  html += props.filter(p => p.status !== 'draft').map((p, i) => verBox(p, i === 0)).join('');
  app.innerHTML = html;
  $('#ag-pay')?.addEventListener('click', async e => { e.target.disabled = true; try { await q(sb.rpc('agency_start_payment', { p_request: r.id })); toast('Pago al establecimiento iniciado: el cliente ya no puede cancelar'); render(); } catch (er) { fail(er); e.target.disabled = false; } });
  $('#pe-new')?.addEventListener('click', () => {
    S.propEd = { req: id, id: null, title: last?.title || '', intro: last?.intro || '', fee: last?.fee || 0, valid_until: '', items: last ? its(last.id).map(i => ({ kind: i.kind, service_id: i.service_id, title: i.title, description: i.description, starts_at: toLocal(i.starts_at), ends_at: toLocal(i.ends_at), guests: i.guests, quantity: i.quantity, unit_price: i.unit_price })) : [] };
    render();
  });
  if (!ed) return;
  const sync = () => {
    ed.title = $('#pe-t').value; ed.intro = $('#pe-i').value; ed.fee = $('#pe-f').value; ed.valid_until = $('#pe-v').value;
    $$('.pl').forEach(f => { const it = ed.items[f.dataset.n]; f.querySelectorAll('[data-f]').forEach(x => { it[x.dataset.f] = x.value; }); });
  };
  $('#pe-as').onclick = () => { sync(); ed.items.push({ kind: 'service', guests: 1, quantity: 1 }); render(); };
  $('#pe-ac').onclick = () => { sync(); ed.items.push({ kind: 'custom', guests: 1, quantity: 1 }); render(); };
  $$('[data-rm]').forEach(b => b.onclick = () => { sync(); ed.items.splice(Number(b.dataset.rm), 1); render(); });
  $$('.pl [data-f=service_id]').forEach(x => x.onchange = () => { const f = x.closest('.pl'), sv = svcs.find(s => s.id === x.value), pr = f.querySelector('[data-f=unit_price]'); if (sv && !pr.value) pr.value = sv.price_from || 0; });
  $('#pe').onsubmit = async e => {
    e.preventDefault(); sync();
    const send = e.submitter?.dataset.act === 'send';
    const toIso = v => v ? new Date(v).toISOString() : null;
    try {
      const p = await q(sb.rpc('save_proposal', { p_request: id, p_proposal: ed.id, p_title: ed.title, p_intro: ed.intro || null, p_fee: Number(ed.fee || 0), p_valid_until: ed.valid_until || null,
        p_items: ed.items.map(it => ({ kind: it.kind, service_id: it.service_id || null, title: it.title || null, description: it.description || null, starts_at: toIso(it.starts_at), ends_at: toIso(it.ends_at), guests: Number(it.guests || 1), quantity: Number(it.quantity || 1), unit_price: Number(it.unit_price || 0) })) }));
      ed.id = p.id;
      if (send) { await q(sb.rpc('send_proposal', { p_proposal: p.id })); S.propEd = null; toast('Propuesta enviada al cliente'); } else toast('Borrador guardado');
      render();
    } catch (er) { fail(er); }
  };
}
// ===== Carrito: varios servicios, un solo pago (14 dic 2026) =====
async function cartCount() {
  if (!S.user) { S.cartN = 0; return; }
  try { const { count } = await sb.from('cart_items').select('id', { count: 'exact', head: true }); S.cartN = count || 0; } catch (e) { S.cartN = 0; }
  const n = $('#cartn'); if (n) { n.textContent = S.cartN || ''; n.hidden = !S.cartN; }
}
async function viewCart(seq) {
  if (needLogin()) return;
  await loadCatalog();
  const [its, trips] = await Promise.all([
    q(sb.from('cart_items').select('*').order('starts_at')),
    q(sb.from('trips').select('*').eq('client_id', S.user.id).eq('kind', 'cart').in('status', ['pending', 'awaiting_payment']).order('created_at', { ascending: false }))]);
  const svcs = its.length ? await q(sb.from('services').select(SVC_COLS).in('id', [...new Set(its.map(i => i.service_id))])) : [];
  const quotes0 = await Promise.all(its.map(async i => { try { return (await q(sb.rpc('quote_booking', { p_service_id: i.service_id, p_starts_at: i.starts_at, p_ends_at: i.ends_at, p_guests: i.guests, p_extras: i.extras })))[0]; } catch (e) { return { err: e.message }; } }));
  if (seq !== renderSeq) return;
  const sv = id => svcs.find(x => x.id === id);
  // Suplemento del hotel en la colección privada (17 dic): el precio del carrito es el mismo que se cobrará
  const quotes = quotes0.map((r, k) => { const p = r && !r.err ? mkPct(sv(its[k].service_id)) : 0; return p ? { ...r, unit_price: Math.round(r.unit_price * (100 + p)) / 100, extras_total: Math.round(r.extras_total * (100 + p)) / 100, total: Math.round(r.total * (100 + p)) / 100 } : r; });
  const total = quotes.reduce((a, r) => a + (r && !r.err ? Number(r.total) : 0), 0);
  const bad = quotes.some(r => !r || r.err);
  const range = i => { const u = sv(i.service_id)?.price_unit; return ['night', 'day'].includes(u) ? `${fdate(i.starts_at)} – ${fdate(i.ends_at)}` : fdt(i.starts_at); };
  app.innerHTML = `<p class="eyebrow">Carrito</p><h1>Tu carrito</h1>
    ${trips.length ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Carritos ya enviados</h3>${trips.map(t => `<div class="tot"><span><a href="#/viaje/${esc(t.id)}">${esc(t.ref)}</a> ${st(t.status === 'pending' ? 'requested' : 'awaiting_payment', { requested: TRST.pending, awaiting_payment: TRST.awaiting_payment })}</span><span>${t.status === 'awaiting_payment' ? `<a class="btn sm" href="#/viaje/${esc(t.id)}"><span>Pagar</span> ${eur(t.total)}</a>` : eur(t.total)}</span></div>`).join('')}</div>` : ''}
    ${its.length ? `<div class="box">${its.map((i, k) => { const s = sv(i.service_id), r = quotes[k];
      return `<div class="cartrow"><div><a href="#/s/${esc(i.service_id)}"><b>${esc(tl(s) || 'Servicio')}</b></a><br><span class="mut small">${esc(range(i))} · ${i.guests} <span>${i.guests === 1 ? 'persona' : 'personas'}</span>${i.extras.length ? ' · ' + i.extras.map(esc).join(', ') : ''}${i.promo ? ' · ' + esc(i.promo) : ''}</span>${r?.err ? `<br><span class="err small">${esc(r.err)}</span>` : i.last_error ? `<br><span class="err small"><span>No se pudo reservar:</span> ${esc(i.last_error)}</span>` : ''}</div>
        <div class="n"><b>${r && !r.err ? (s?.price_unit === 'free' ? 'Sin coste' : eur(r.total)) : '—'}</b><br><button class="btn ghost sm" type="button" data-rm="${esc(i.id)}">Quitar</button></div></div>`; }).join('')}
      <div class="tot big"><span>Total estimado</span><span>${eur(total)}</span></div>
      <p class="mut small">Los códigos promocionales y descuentos se aplican al confirmar. El total definitivo puede variar ligeramente.</p>
      <form id="cartf">
        <label class="chk"><input type="checkbox" required><span>He leído y acepto las <a href="/condiciones/" target="_blank" rel="noopener">condiciones de reserva</a> y la política de cancelación de cada servicio.</span></label>
        ${BETA}<button class="btn" id="cart-go" ${bad ? 'disabled' : ''}>Reservar todo</button>${PAYMARKS}
        <p class="mut small" style="margin-top:10px">Pagas ahora los servicios de reserva inmediata. Los que necesitan la confirmación del proveedor quedan retenidos en tu tarjeta, sin cobrarse, y solo se cobran cuando el proveedor confirma. Si no confirma, la retención se libera.</p>
        ${bad ? '<p class="err small">Quita o cambia los servicios con error para continuar.</p>' : ''}
      </form></div>` : `<p class="mut">Tu carrito está vacío.</p><p><a class="btn" href="#/">Explorar servicios</a> <a class="btn ghost" href="#/planes">Ver planes</a></p>`}`;
  $$('[data-rm]').forEach(b => b.onclick = async () => { try { await q(sb.from('cart_items').delete().eq('id', b.dataset.rm)); await cartCount(); render(); } catch (e) { fail(e); } });
  const f = $('#cartf');
  if (f) f.onsubmit = async ev => {
    ev.preventDefault();
    const btn = $('#cart-go'); btn.disabled = true;
    try {
      const r = await q(sb.rpc('cart_checkout'));
      await cartCount();
      const failed = r?.failed || [];
      if (!r?.trip_id) { toast(failed.length ? 'No se ha podido reservar ningún servicio. Revisa los avisos del carrito.' : 'No se ha podido reservar'); render(); return; }
      if (failed.length) toast('Algunos servicios no se han podido reservar y siguen en tu carrito.');
      if (r.status === 'awaiting_payment' && (Number(r.total) > 0 || Number(r.hold_total) > 0)) {
        try { const p = await openPay({ trip_id: r.trip_id }); if (!p?.skipped) return; toast(p.message || 'Te avisaremos cuando los proveedores confirmen.'); }
        catch (er) { throw Object.assign(er, { tripId: r.trip_id }); }
      } else toast(r.status === 'pending' ? 'Reservas enviadas. Te avisaremos cuando los proveedores confirmen.' : 'Reservas enviadas');
      location.hash = '#/viaje/' + r.trip_id;
    } catch (e) { fail(e); if (e.tripId) location.hash = '#/viaje/' + e.tripId; else btn.disabled = false; }
  };
}
async function viewTrip(id, seq) {
  if (needLogin()) return;
  const t = await q(sb.from('trips').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!t) { app.innerHTML = '<h1>Viaje no encontrado</h1>'; return; }
  const [props, bks] = await Promise.all([q(sb.from('proposals').select('*').eq('trip_id', id)), q(sb.from('bookings').select('*').eq('trip_id', id).order('starts_at'))]);
  const items = props.length ? await q(sb.from('proposal_items').select('*').eq('proposal_id', props[0].id).order('sort')) : [];
  const cart = t.kind === 'cart';
  const svcs = cart && bks.length ? await q(sb.from('services').select('id,title_es,title_en,i18n').in('id', [...new Set(bks.map(b => b.service_id))])) : [];
  if (seq !== renderSeq) return;
  const mine = t.client_id === S.user.id, adm = isAdmin(), isPlan = cart && /^Plan · /.test(t.title || '');
  const rescues = isPlan && mine ? await q(sb.from('plan_rescues').select('*').eq('trip_id', id).eq('status', 'offered')).catch(() => []) : [];
  if (seq !== renderSeq) return;
  const paidMsg = new URLSearchParams(location.search).get('pago') === 'ok' && t.status !== 'paid';
  const rescueBlocks = rescues.map(r => { const b = bks.find(x => x.id === r.booking_id);
    return { rescue: r.id, title: tl(svcs.find(x => x.id === b?.service_id)) || 'Servicio', when: b ? fdt(b.starts_at) : '', why: 'El establecimiento no puede atenderte a esa hora.',
      providers: r.options?.providers || [], times: r.options?.times || [], item: { guests: b?.guests || 1, notes: b?.notes || '' } }; });
  app.innerHTML = `<p><a href="${mine ? '#/mis-reservas' : '#/admin/solicitudes'}">← Volver</a></p><span class="mut"><span>${cart ? 'Carrito' : 'Viaje'}</span> ${esc(t.ref)}</span><h1>${isPlan ? esc(t.title.replace(/^Plan · /, '')) : cart ? 'Mi carrito' : esc(t.title)}</h1>${st(t.status === 'paid' ? 'paid' : t.status === 'cancelled' ? 'cancelled' : t.status === 'pending' ? 'requested' : 'awaiting_payment', { paid: TRST.paid, cancelled: TRST.cancelled, awaiting_payment: TRST.awaiting_payment, requested: TRST.pending })}
    ${t.starts_on ? `<p class="mut">${esc(fdate(t.starts_on))}${t.ends_on && t.ends_on !== t.starts_on ? ' – ' + esc(fdate(t.ends_on)) : ''}</p>` : ''}
    ${paidMsg ? '<p class="note">Estamos confirmando tu pago. Puede tardar unos segundos.</p>' : ''}
    ${mine && bks.some(b => b.cancel_locked_at && b.status === 'paid') ? `<p class="note"><b>${AG_LOCK}</b></p>` : ''}
    ${planFixHTML(rescueBlocks)}
    ${cart && t.hold_status === 'held' ? `<p class="note"><span>Importe retenido en tu tarjeta, sin cobrar:</span> <b>${eur(t.hold_total)}</b>. <span>Se cobra solo lo que confirme cada proveedor; lo que no confirme se libera.</span></p>` : ''}
    ${cart && t.hold_status === 'failed' && t.status !== 'paid' ? '<p class="note">Lo que espera la confirmación del proveedor no se ha retenido en tu tarjeta: te avisaremos cuando confirme para que lo pagues.</p>' : ''}
    ${cart && t.status === 'pending' && t.hold_status !== 'held' && t.hold_status !== 'failed' ? '<p class="note">Estamos esperando que los proveedores confirmen la disponibilidad. Si alguno no puede, se quita del total.</p>' : ''}
    <div class="box">${cart ? bks.map(b => `<div class="tot"><span><a href="#/r/${esc(b.id)}">${esc(tl(svcs.find(x => x.id === b.service_id)))}</a> · ${esc(fdt(b.starts_at))} ${st(b.status, BST)}</span><span>${['cancelled', 'refunded'].includes(b.status) ? '—' : eur(Number(b.total) - Number(b.credit_used || 0))}${b.cart_hold && ['requested', 'awaiting_payment'].includes(b.status) ? ' <span class="mut small">retenido</span>' : ''}</span></div>`).join('') : propLines(items.map(i => ({ ...i, booking_id: i.booking_id })), t.fee, adm)}<div class="tot"><span>${cart ? 'A pagar ahora' : 'Total del viaje'}</span><b>${eur(t.total)}</b></div>${vatBreak(bks)}
      ${cart && Number(t.hold_total) > 0 && t.hold_status === 'none' ? `<div class="tot"><span>Se retiene en tu tarjeta hasta que confirme el proveedor</span><b>${eur(t.hold_total)}</b></div>` : ''}
      ${t.status === 'awaiting_payment' && mine ? `<p class="mut small">${cart ? 'Un solo pago para todo el carrito.' : 'Un solo pago para todo el viaje.'}</p>${PAYSAFE}<button class="btn" id="tp-pay"><span>${cart ? (Number(t.total) > 0 ? 'Pagar' : 'Retener') : 'Pagar el viaje'}</span> (${eur(Number(t.total) > 0 ? t.total : t.hold_total)})</button>` : ''}
      ${t.status === 'awaiting_payment' && adm ? `<p><button class="btn ghost sm" id="tp-mark">Marcar el viaje como pagado</button></p>` : ''}
      ${t.status === 'paid' ? `<p class="note"><span>${cart ? 'Pagado' : 'Viaje pagado'}</span>${t.paid_at ? ' · ' + esc(fdate(t.paid_at)) : ''}. <span>Las reservas están confirmadas.</span></p>` : ''}</div>
    ${bks.length && !cart ? `<h2>Reservas del viaje</h2><div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(fdt(b.starts_at))}</td><td>${st(b.status, BST)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  bindPlanFix(rescueBlocks, async (k, o) => { await q(sb.rpc('plan_add', { p_trip: t.id, p_service: o.service_id, p_starts: o.starts_at, p_ends: o.ends_at, p_guests: k.item.guests, p_notes: k.item.notes, p_rescue: k.rescue })); setTimeout(render, 1200); });
  $('#tp-pay')?.addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try { const p = await openPay({ trip_id: t.id }); if (p?.skipped) { toast(p.message || 'Te avisaremos cuando los proveedores confirmen.'); render(); } } catch (er) { fail(er); btn.disabled = false; }
  });
  $('#tp-mark')?.addEventListener('click', async e => { const x = e.currentTarget; if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = '¿Seguro? Pulsa otra vez'; return; }
    try { await q(sb.rpc('mark_trip_paid', { p_trip: t.id, p_note: 'Pago registrado a mano por V Concierge' })); toast('Viaje pagado'); render(); } catch (er) { fail(er); } });
}

// ===== Opiniones verificadas (30 nov 2026) =====
const RCRIT = [['r_service', 'Trato'], ['r_quality', 'Calidad'], ['r_punctuality', 'Puntualidad'], ['r_value', 'Precio']];
const RSCALE = { 5: 'Excelente', 4: 'Muy bien', 3: 'Bien', 2: 'Regular', 1: 'Mal' };
const RREASON = { false: 'Falsa o engañosa', offensive: 'Ofensiva', personal_data: 'Contiene datos personales', not_a_client: 'No fue cliente', spam: 'Spam o publicidad', other: 'Otro motivo' };
const RRST = { open: 'Pendiente', kept: 'Mantenida', hidden: 'Ocultada' };
const num1 = n => new Intl.NumberFormat(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Number(n) || 0);
const stars = n => `<span class="stars" role="img" aria-label="${Number(n)} / 5">${'★'.repeat(Math.round(n))}${'☆'.repeat(5 - Math.round(n))}</span>`;
const ratingPill = r => `<span class="rt">★ ${num1(r.avg)} <span class="mut">(${r.n})</span></span>`;
const monthYear = d => d ? new Date(d).toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) : '';
function reviewItem(r, o = {}) {
  const crit = RCRIT.filter(([k]) => r[k]).map(([k, t]) => `<span><span>${t}</span> ${r[k]}/5</span>`).join(' · ');
  return `<article class="rv${r.status === 'hidden' ? ' hid' : ''}" data-rv="${esc(r.id)}">
    <div class="row" style="justify-content:space-between"><span>${stars(r.rating)} <b>${esc(r.author_name)}</b> <span class="mut small">${esc(monthYear(r.stay_date || r.created_at))}</span></span>
      ${r.status === 'hidden' ? `<span class="st cancelled">Oculta</span>` : `<span class="st active">Reserva verificada</span>`}</div>
    ${crit ? `<p class="mut small" style="margin:4px 0">${crit}</p>` : ''}
    ${r.comment ? `<p style="margin:6px 0;white-space:pre-wrap">${esc(r.comment)}</p>` : ''}
    ${r.status === 'hidden' && r.hidden_reason && o.mod ? `<p class="mut small"><span>Motivo:</span> ${esc(r.hidden_reason)}</p>` : ''}
    ${r.reply ? `<div class="reply"><b>Respuesta del proveedor</b> <span class="mut small">${esc(fdate(r.reply_at))}</span><p style="margin:4px 0 0;white-space:pre-wrap">${esc(r.reply)}</p></div>` : ''}
    ${o.replyForm ? `<details class="small"><summary>${r.reply ? 'Editar respuesta' : 'Responder'}</summary><form class="form rv-rep" data-rid="${esc(r.id)}" style="max-width:none">
      <label>Respuesta pública<textarea maxlength="2000" required>${esc(r.reply || '')}</textarea></label><button class="btn sm">Publicar respuesta</button></form></details>` : ''}
    ${o.report && S.user ? `<details class="small"><summary class="mut">Denunciar</summary><form class="form rv-rp" data-rid="${esc(r.id)}" style="max-width:none">
      <label>Motivo<select required>${Object.entries(RREASON).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      <label>Detalle (opcional)<textarea maxlength="1000"></textarea></label><button class="btn ghost sm">Enviar denuncia</button>
      <p class="mut small">V Concierge revisa cada denuncia y decide si la opinión se mantiene o se oculta.</p></form></details>` : ''}
  </article>`;
}
function ratingSummary(l) {
  if (!l.length) return '';
  const avg = k => { const v = l.filter(r => r[k]); return v.length ? v.reduce((a, r) => a + r[k], 0) / v.length : null; };
  return `<div class="rvsum"><div><b class="big">${num1(avg('rating'))}</b> ${stars(avg('rating'))}<br><span class="mut small"><span>Opiniones verificadas:</span> ${l.length}</span></div>
    <div class="small">${RCRIT.filter(([k]) => avg(k)).map(([k, t]) => `<div class="row" style="gap:8px"><span style="min-width:96px">${t}</span><span class="bar"><i style="width:${avg(k) / 5 * 100}%"></i></span><span>${num1(avg(k))}</span></div>`).join('')}</div></div>`;
}
function bindReviewForms() {
  $$('.rv-rep').forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    try { await q(sb.rpc('reply_review', { p_review: f.dataset.rid, p_reply: f.querySelector('textarea').value })); toast('Respuesta publicada'); render(); } catch (er) { fail(er); }
  });
  $$('.rv-rp').forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    try { await q(sb.rpc('report_review', { p_review: f.dataset.rid, p_reason: f.querySelector('select').value, p_details: f.querySelector('textarea').value || null })); toast('Denuncia enviada. La revisaremos.'); f.closest('details').open = false; }
    catch (er) { fail(er); }
  });
}
async function serviceReviews(s, seq) {
  const el = $('#rvs'); if (!el) return;
  let l = [];
  try { l = await q(sb.from('reviews').select('*').eq('service_id', s.id).eq('status', 'published').order('created_at', { ascending: false }).limit(50)); } catch (e) { return; }
  if (seq !== renderSeq || !$('#rvs')) return;
  el.innerHTML = `<h3>Opiniones</h3>${l.length ? ratingSummary(l) + l.map(r => reviewItem(r, { report: true })).join('') : '<p class="mut">Todavía no hay opiniones. Solo pueden opinar los clientes que han completado una reserva.</p>'}`;
  bindReviewForms();
}
// Formulario del cliente en una reserva completada
function reviewForm(b, mineRv) {
  const editable = !mineRv || (Date.now() - new Date(mineRv.created_at)) < 14 * 864e5;
  if (mineRv && !editable) return `<div class="box" style="margin-top:20px"><h3 style="margin-top:0">Tu opinión</h3>${reviewItem(mineRv)}</div>`;
  const sel = (id, label, cur, req) => `<label>${label}<select id="${id}"${req ? ' required' : ''}>${req ? '' : '<option value="">—</option>'}${[5, 4, 3, 2, 1].map(n => `<option value="${n}"${Number(cur) === n ? ' selected' : ''}>${'★'.repeat(n)} · ${RSCALE[n]}</option>`).join('')}</select></label>`;
  return `<form class="box form" id="rvf" style="margin-top:20px;max-width:none"><h3 style="margin-top:0">${mineRv ? 'Tu opinión' : '¿Qué tal fue?'}</h3>
    ${mineRv ? `<p class="mut small">Puedes corregirla durante 14 días.</p>` : `<p class="mut small">Tu opinión se publica con tu nombre y la inicial del apellido, y ayuda a otros viajeros.</p>`}
    ${sel('rv-r', 'Valoración general', mineRv?.rating ?? 5, true)}
    <div class="grid2">${RCRIT.map(([k, t]) => sel('rv-' + k, t, mineRv?.[k] ?? '', false)).join('')}</div>
    <label>Cuéntanos tu experiencia (opcional)<textarea id="rv-c" maxlength="2000">${esc(mineRv?.comment || '')}</textarea></label>
    <button class="btn">${mineRv ? 'Guardar cambios' : 'Publicar opinión'}</button></form>`;
}
function bindReviewForm(b) {
  const f = $('#rvf'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault();
    const v = id => $('#' + id).value ? Number($('#' + id).value) : null;
    try {
      await q(sb.rpc('submit_review', { p_booking: b.id, p_rating: v('rv-r'), p_service: v('rv-r_service'), p_quality: v('rv-r_quality'), p_punctuality: v('rv-r_punctuality'), p_value: v('rv-r_value'), p_comment: $('#rv-c').value || null }));
      S.catalog = null; toast('¡Gracias por tu opinión!'); render();
    } catch (er) { fail(er); }
  };
}
// Panel del proveedor → Opiniones
async function providerReviews(org, head, seq) {
  const l = await q(sb.from('reviews').select('*').eq('provider_id', org.id).order('created_at', { ascending: false }));
  if (seq !== renderSeq) return;
  const pub = l.filter(r => r.status === 'published'), noReply = pub.filter(r => !r.reply).length;
  app.innerHTML = head + `<p class="mut" style="max-width:720px">Opiniones de clientes con reserva completada. Tu respuesta es pública. Si una opinión es falsa u ofensiva, denúnciala: V Concierge la revisará.</p>
    ${l.length ? `<div class="kpis"><div class="kpi"><b>${pub.length ? num1(pub.reduce((a, r) => a + r.rating, 0) / pub.length) : '–'}</b>valoración media</div><div class="kpi"><b>${pub.length}</b>opiniones publicadas</div><div class="kpi"><b>${noReply}</b>sin responder</div></div>
    ${ratingSummary(pub)}${l.map(r => reviewItem(r, { replyForm: true, report: r.status === 'published' })).join('')}` : '<p class="note">Todavía no tienes opiniones. Llegan cuando los clientes completan sus reservas.</p>'}`;
  bindReviewForms();
}
// Plataforma → Opiniones (moderación)
async function adminReviews(head, seq) {
  const [l, reps] = await Promise.all([q(sb.from('reviews').select('*').order('created_at', { ascending: false }).limit(300)), q(sb.from('review_reports').select('*').order('created_at', { ascending: false }))]);
  const svcs = l.length ? await q(sb.from('services').select('id,title_es').in('id', [...new Set(l.map(r => r.service_id))])) : [];
  if (seq !== renderSeq) return;
  const f = S.rvF ||= { show: 'reported' };
  const open = reps.filter(x => x.status === 'open'), openIds = new Set(open.map(x => x.review_id));
  const list = l.filter(r => f.show === 'reported' ? openIds.has(r.id) : f.show === 'hidden' ? r.status === 'hidden' : true);
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${open.length}</b>denuncias pendientes</div><div class="kpi"><b>${l.filter(r => r.status === 'published').length}</b>publicadas</div><div class="kpi"><b>${l.filter(r => r.status === 'hidden').length}</b>ocultas</div></div>
    <label style="max-width:280px">Mostrar<select id="rvf-show">${Object.entries({ reported: 'Con denuncias pendientes', all: 'Todas', hidden: 'Ocultas' }).map(([k, t]) => `<option value="${k}"${k === f.show ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    ${list.length ? list.map(r => { const rr = reps.filter(x => x.review_id === r.id);
      return `<div class="box" style="margin-bottom:14px"><p class="mut small" style="margin:0 0 6px"><a href="#/s/${esc(r.service_id)}">${esc(svcs.find(x => x.id === r.service_id)?.title_es || 'Servicio')}</a> · <a href="#/r/${esc(r.booking_id)}">Reserva</a></p>${reviewItem(r, { mod: true })}
        ${rr.length ? `<h4 style="margin:10px 0 4px">Denuncias</h4><ul class="small">${rr.map(x => `<li>${esc(fdt(x.created_at))} · <b>${esc(RREASON[x.reason])}</b> · <span>${x.reporter_role === 'provider' ? 'Proveedor' : x.reporter_role === 'admin' ? 'V Concierge' : 'Cliente'}</span>${x.details ? ' · ' + esc(x.details) : ''} · ${st(x.status === 'open' ? 'requested' : x.status === 'hidden' ? 'cancelled' : 'active', { requested: RRST.open, cancelled: RRST.hidden, active: RRST.kept })}${x.resolution ? ' · ' + esc(x.resolution) : ''}</li>`).join('')}</ul>` : ''}
        <div class="row" style="margin-top:8px"><input data-rvn="${esc(r.id)}" placeholder="Nota de la decisión (opcional)" style="max-width:320px;margin:0">
          ${r.status === 'published' ? `<button class="btn bad sm" data-rvm="${esc(r.id)}" data-v="hidden">Ocultar</button>` : `<button class="btn sm" data-rvm="${esc(r.id)}" data-v="published">Volver a publicar</button>`}
          ${r.status === 'published' && openIds.has(r.id) ? `<button class="btn ghost sm" data-rvm="${esc(r.id)}" data-v="published">Mantener publicada</button>` : ''}</div></div>`; }).join('')
      : `<p class="mut">${f.show === 'reported' ? 'No hay denuncias pendientes.' : 'No hay opiniones.'}</p>`}`;
  $('#rvf-show').onchange = e => { f.show = e.target.value; render(); };
  $$('[data-rvm]').forEach(x => x.onclick = async () => {
    try { await q(sb.rpc('moderate_review', { p_review: x.dataset.rvm, p_status: x.dataset.v, p_note: $(`[data-rvn="${x.dataset.rvm}"]`).value || null })); S.catalog = null; toast(x.dataset.v === 'hidden' ? 'Opinión ocultada' : 'Opinión publicada'); render(); }
    catch (e) { fail(e); }
  });
}

// ===== Fianzas y documentos (30 nov 2026) =====
const DOCS = { id: 'DNI o pasaporte', license: 'Carnet de conducir (mínimo 3 años)', boat_license: 'Titulación náutica', guest_list: 'Lista de huéspedes (registro de viajeros)', contract: 'Contrato firmado' };
const DOCST = { pending: 'Pendiente de revisar', approved: 'Validado', rejected: 'Rechazado' };
const DEPST = { none: 'Sin fianza', pending: 'Pendiente', held: 'Retenida', released: 'Liberada', charged: 'Daños cobrados' };
const DEP_DEFAULT = { boats: [3000, ['id', 'boat_license', 'contract']], cars: [2000, ['id', 'license', 'contract']], villas: [5000, ['id', 'guest_list', 'contract']] };
const FUEL = [100, 75, 50, 25, 0];
const bdocUrl = async path => { const { data, error } = await sb.storage.from('booking-docs').createSignedUrl(path, 300); if (error) throw error; return data.signedUrl; };
const openBdoc = async path => { try { window.open(await bdocUrl(path), '_blank', 'noopener'); } catch (e) { fail(e); } };
const upBdoc = async (b, folder, file) => {
  if (file.size > 10485760) throw new Error('El archivo pesa más de 10 MB');
  const path = `${b.id}/${folder}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
  await q(sb.storage.from('booking-docs').upload(path, file, { contentType: file.type })); return path;
};
// Contrato de alquiler que firma el cliente (texto fijo con los datos de la reserva)
function contractText(b, svcName, provName) {
  const en = getLang() !== 'es', d = x => new Date(x).toLocaleString(en ? 'en-GB' : 'es-ES', { dateStyle: 'medium', timeStyle: 'short' });
  return en ? `RENTAL AGREEMENT · ${b.ref}
Provider: ${provName || 'the provider'}, through V Concierge.
Client: ${b.client_name} (${b.client_email}).
Service: ${svcName}. From ${d(b.starts_at)} to ${d(b.ends_at)}. Guests: ${b.guests || '-'}.
Price: ${Number(b.total).toFixed(2)} EUR. Security deposit: ${Number(b.deposit_amount).toFixed(2)} EUR, held on the card (not charged) and released after the return if there is no damage.
1. The client receives the service in good condition and returns it in the same condition, with the same fuel level where applicable.
2. Damage, missing items, fines or extra cleaning caused during the rental may be charged against the deposit, with the reason and evidence (photos at delivery and return).
3. Only the people declared may use the service. Drivers or skippers must hold a valid licence.
4. Cancellation follows the policy of the booking (${POL[b.cancel_policy || 'standard']}).
5. The client has read the service conditions and accepts them.`
  : `CONTRATO DE ALQUILER · ${b.ref}
Proveedor: ${provName || 'el proveedor'}, a través de V Concierge.
Cliente: ${b.client_name} (${b.client_email}).
Servicio: ${svcName}. Desde ${d(b.starts_at)} hasta ${d(b.ends_at)}. Personas: ${b.guests || '-'}.
Precio: ${Number(b.total).toFixed(2)} EUR. Fianza: ${Number(b.deposit_amount).toFixed(2)} EUR, retenida en la tarjeta (no se cobra) y liberada tras la devolución si no hay daños.
1. El cliente recibe el servicio en buen estado y lo devuelve en el mismo estado y, si aplica, con el mismo nivel de combustible.
2. Los daños, faltas, multas o limpieza extra causados durante el alquiler se podrán cobrar de la fianza, con el motivo y las pruebas (fotos en la entrega y la devolución).
3. Solo pueden usar el servicio las personas declaradas. Conductores o patrones con licencia en vigor.
4. La cancelación sigue la política de la reserva (${POL[b.cancel_policy || 'standard']}).
5. El cliente ha leído las condiciones del servicio y las acepta.`;
}
function docsBox(b, ctx) {
  const { side, docs, hand, svcName } = ctx;
  if (!(b.required_docs || []).length && !(Number(b.deposit_amount) > 0)) return '';
  const last = k => docs.filter(d => d.kind === k).sort((x, y) => (y.created_at > x.created_at ? 1 : -1))[0];
  const client = side === 'client', staff = side === 'provider' || side === 'admin';
  const open = ['requested', 'awaiting_payment', 'paid'].includes(b.status);
  const docRow = k => {
    const d = last(k);
    const state = d ? st(d.status === 'approved' ? 'paid' : d.status === 'rejected' ? 'cancelled' : 'requested', { paid: DOCST.approved, cancelled: DOCST.rejected, requested: DOCST.pending }) : `<span class="mut small">Falta</span>`;
    let body = '';
    if (d && k === 'guest_list') body += `<div class="scroll"><table class="small"><thead><tr><th>Nombre</th><th>Documento</th><th>Número</th><th>Nacionalidad</th><th>Nacimiento</th><th>Residencia</th></tr></thead><tbody>${(d.data.guests || []).map(g => `<tr><td>${esc(gName(g))}</td><td>${esc(GDOC[g.doc_type] || g.doc_type || '')}</td><td>${esc(g.doc_number)}</td><td>${esc(g.nationality ? countryName(g.nationality) : '')}</td><td>${esc(g.birth_date)}</td><td>${esc([g.city, g.country && countryName(g.country)].filter(Boolean).join(', '))}</td></tr>`).join('')}</tbody></table></div>`
      + (staff && ctx.acc && d.data.guests?.[0]?.first_name ? `<div class="ses"><p class="small"><b>Parte de viajeros (SES.HOSPEDAJES)</b> · ${sesState(ctx.comms || [], 'PV')}</p>
        ${ctx.sesCode ? '' : '<p class="small err">Falta el código de establecimiento de SES.HOSPEDAJES en la ficha del servicio.</p>'}
        <p class="mut small">Súbelo en SES.HOSPEDAJES → Alta masiva → Parte de viajeros en las 24 horas siguientes a la entrada, y márcalo aquí como comunicado.</p>${sesBox('PV', b.id)}</div>` : '');
    if (d && k === 'contract') body += d.data.signature_id ? `<p class="row">${sigLine({ id: d.data.signature_id, ref: d.data.signature_ref, signer_name: d.data.signed_name, signed_at: d.data.signed_at })}</p>`
      : `<p class="small"><span>Firmado por</span> <b>${esc(d.data.signed_name)}</b> · ${esc(fdt(d.data.signed_at))}</p><details class="small"><summary>Ver contrato</summary><pre style="white-space:pre-wrap;font:inherit">${esc(d.data.text)}</pre></details>`;
    if (d && d.storage_path) body += `<p class="small"><button class="btn ghost sm" type="button" data-bdo="${esc(d.storage_path)}">Ver archivo</button>${d.issued_on ? ` <span class="mut"><span>Expedido:</span> ${esc(fdate(d.issued_on))}</span>` : ''}</p>`;
    if (d && d.status === 'rejected' && d.reject_reason) body += `<p class="small err"><span>Motivo:</span> ${esc(d.reject_reason)}</p>`;
    if (staff && d && d.status === 'pending') body += `<div class="row"><button class="btn sm" type="button" data-dok="${esc(d.id)}">Validar</button><input data-drn="${esc(d.id)}" placeholder="Motivo del rechazo" style="max-width:240px;margin:0"><button class="btn ghost sm bad" type="button" data-dko="${esc(d.id)}">Rechazar</button></div>`;
    if (client && open && (!d || d.status === 'rejected' || (d.status === 'pending' && k !== 'contract'))) {
      if (['id', 'license', 'boat_license'].includes(k)) body += `<form class="form bdf" data-k="${k}" style="max-width:none"><div class="row" style="align-items:flex-end">
        <label style="flex:1;min-width:200px">${d ? 'Subir otra vez' : 'Subir foto o PDF'}<input type="file" accept="image/*,application/pdf" required></label>
        ${k === 'license' ? '<label>Fecha de expedición<input type="date" required data-dp="issued" min="1940-01-01" max="${today()}"></label>' : ''}<button class="btn sm" style="margin-bottom:14px">Enviar</button></div></form>`;
      if (k === 'guest_list') body += `<form class="form bdg" style="max-width:none"><p class="mut small">La ley española obliga a los alojamientos a registrar a todos los huéspedes (Real Decreto 933/2021). Los datos van cifrados y solo los ven el alojamiento y V Concierge, que los comunican al Ministerio del Interior. Los menores de edad no necesitan documento, pero sí el parentesco con el adulto que les acompaña.</p><div class="gl">${((d?.data.guests) || [{}]).map(g => guestRow(g)).join('')}</div>
        <div class="row"><button class="btn ghost sm" type="button" data-gadd>Añadir huésped</button><button class="btn sm">Guardar lista</button></div></form>`;
      if (k === 'contract') body += `<p class="small">Fírmalo con la firma electrónica: lo lees, firmas con el dedo o el ratón y confirmas con tu contraseña. Recibes el contrato firmado en PDF.</p><button type="button" class="btn sm bdc-go">Firmar el contrato</button>`;
    }
    return `<li class="bd"><div class="row" style="justify-content:space-between"><b>${DOCS[k]}</b>${state}</div>${body}</li>`;
  };
  const dep = Number(b.deposit_amount) > 0 ? `<h4>Fianza: ${eur(b.deposit_amount)}</h4>
    <p>${st(b.deposit_status === 'held' ? 'paid' : b.deposit_status === 'charged' ? 'cancelled' : b.deposit_status === 'released' ? 'completed' : 'requested', { paid: DEPST.held, cancelled: DEPST.charged, completed: DEPST.released, requested: DEPST[b.deposit_status] })}
      ${b.deposit_method ? ` <span class="mut small">${b.deposit_method === 'stripe' ? 'Retención en tarjeta' : 'Registrada a mano'}${b.deposit_expires_at && b.deposit_status === 'held' ? ` · <span>caduca el</span> ${esc(fdate(b.deposit_expires_at))}` : ''}</span>` : ''}</p>
    ${b.deposit_status === 'charged' ? `<p class="small"><span>Cargo por daños:</span> <b>${eur(b.deposit_charged)}</b> · ${esc(b.deposit_reason || '')}</p>` : ''}
    ${client && b.deposit_status === 'pending' ? `<p class="mut small">No es un cargo: el importe se retiene en tu tarjeta y se libera después de la devolución si no hay daños. Se deja en los 6 días anteriores al servicio, con la reserva pagada.</p>
      ${b.status === 'paid' && new Date(b.starts_at) - Date.now() <= 6 * 864e5 ? '<button class="btn sm" type="button" id="dep-hold">Dejar la fianza con tarjeta</button>' : ''}` : ''}
    ${staff && b.deposit_status === 'pending' ? `<button class="btn ghost sm" type="button" id="dep-manual">Registrar fianza recibida (efectivo o transferencia)</button>` : ''}
    ${staff && b.deposit_status === 'held' ? `<div class="row" style="align-items:flex-end"><button class="btn sm" type="button" id="dep-rel">Liberar la fianza</button>
      <label style="margin:0">Daños (€)<input type="number" id="dep-amt" min="1" max="${Number(b.deposit_amount)}" step="1" style="max-width:120px"></label>
      <label style="margin:0;flex:1;min-width:200px">Motivo<input id="dep-why" placeholder="Rayón en la puerta, falta combustible…"></label><button class="btn ghost sm bad" type="button" id="dep-chg">Cobrar daños</button></div>` : ''}` : '';
  const hrow = ph => { const h = hand.find(x => x.phase === ph); const lbl = ph === 'delivery' ? 'Entrega' : 'Devolución';
    return `<li class="bd"><div class="row" style="justify-content:space-between"><b>${lbl}</b>${h ? `<span class="mut small">${esc(fdt(h.created_at))}</span>` : '<span class="mut small">Sin registrar</span>'}</div>
      ${h ? `<p class="small">${h.km != null ? `<span>Km:</span> ${h.km} · ` : ''}${h.fuel_pct != null ? `<span>Combustible:</span> ${h.fuel_pct} %` : ''}${h.notes ? `<br>${esc(h.notes)}` : ''}</p>${h.photos.length ? `<p class="row">${h.photos.map((f, i) => `<button class="btn ghost sm" type="button" data-bdo="${esc(f)}"><span>Foto</span> ${i + 1}</button>`).join('')}</p>` : ''}` : ''}
      ${staff && ['paid', 'completed'].includes(b.status) && (ph === 'delivery' || hand.some(x => x.phase === 'delivery')) ? `<details class="small"${h ? '' : ' open'}><summary>${h ? 'Corregir' : 'Registrar'}</summary><form class="form bdh" data-ph="${ph}" style="max-width:none"><div class="grid2">
        <label>Km<input type="number" min="0" name="km" value="${h?.km ?? ''}"></label><label>Combustible<select name="fuel"><option value="">—</option>${FUEL.map(f => `<option value="${f}"${h?.fuel_pct === f ? ' selected' : ''}>${f} %</option>`).join('')}</select></label></div>
        <label>Notas (estado, daños, faltas)<textarea name="notes" maxlength="2000">${esc(h?.notes || '')}</textarea></label><label>Fotos<input type="file" name="photos" accept="image/*" multiple></label><button class="btn sm">Guardar</button></form></details>` : ''}</li>`; };
  const showHand = staff || hand.length;
  return `<div class="box" id="docs-box" style="margin-top:20px"><h3 style="margin-top:0">Documentos y fianza</h3>
    ${(b.required_docs || []).length ? `<ul class="bdl">${b.required_docs.map(docRow).join('')}</ul>` : ''}
    ${dep}
    ${showHand && ['paid', 'completed'].includes(b.status) ? `<h4>Entrega y devolución</h4><ul class="bdl">${hrow('delivery')}${hrow('return')}</ul>` : ''}</div>`;
}
// ===== Registro de viajeros (Real Decreto 933/2021, SES.HOSPEDAJES) =====
const ACC_CATS = ['villas', 'hotels'];
// Países (ISO 3166 alfa-3 → alfa-2 para mostrar el nombre en el idioma de la web)
const ISO3 = { ESP: 'ES', GBR: 'GB', DEU: 'DE', FRA: 'FR', ITA: 'IT', NLD: 'NL', BEL: 'BE', CHE: 'CH', AUT: 'AT', IRL: 'IE', PRT: 'PT', SWE: 'SE', NOR: 'NO', DNK: 'DK', FIN: 'FI', ISL: 'IS', POL: 'PL', CZE: 'CZ',
  SVK: 'SK', HUN: 'HU', ROU: 'RO', BGR: 'BG', GRC: 'GR', CYP: 'CY', MLT: 'MT', HRV: 'HR', SVN: 'SI', SRB: 'RS', EST: 'EE', LVA: 'LV', LTU: 'LT', LUX: 'LU', MCO: 'MC', AND: 'AD', UKR: 'UA', RUS: 'RU', TUR: 'TR', ISR: 'IL',
  ARE: 'AE', SAU: 'SA', QAT: 'QA', KWT: 'KW', BHR: 'BH', OMN: 'OM', LBN: 'LB', EGY: 'EG', MAR: 'MA', DZA: 'DZ', TUN: 'TN', ZAF: 'ZA', NGA: 'NG', KEN: 'KE', USA: 'US', CAN: 'CA', MEX: 'MX', BRA: 'BR', ARG: 'AR',
  CHL: 'CL', COL: 'CO', PER: 'PE', URY: 'UY', VEN: 'VE', ECU: 'EC', CUB: 'CU', DOM: 'DO', PRY: 'PY', BOL: 'BO', CRI: 'CR', PAN: 'PA', GTM: 'GT', CHN: 'CN', JPN: 'JP', KOR: 'KR', IND: 'IN', SGP: 'SG', HKG: 'HK',
  TWN: 'TW', THA: 'TH', IDN: 'ID', MYS: 'MY', PHL: 'PH', VNM: 'VN', AUS: 'AU', NZL: 'NZ', KAZ: 'KZ', GEO: 'GE', ARM: 'AM', AZE: 'AZ', PAK: 'PK', IRN: 'IR', JOR: 'JO' };
let _regN = null;
const countryName = c => { try { _regN = _regN?.l === loc() ? _regN : { l: loc(), f: new Intl.DisplayNames([loc()], { type: 'region' }) }; return _regN.f.of(ISO3[c]) || c; } catch (e) { return c; } };
const countryOpts = sel => { const l = Object.keys(ISO3).map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], loc()));
  return `<option value="">—</option>${l.map(([c, n]) => `<option value="${c}"${sel === c ? ' selected' : ''} translate="no">${esc(n)}</option>`).join('')}`; };
const GDOC = { NIF: 'DNI español', NIE: 'NIE', PAS: 'Pasaporte', OTRO: 'Otro documento' };
const GSEX = { H: 'Hombre', M: 'Mujer', O: 'Otro' };
const GKIN = { HJ: 'Hijo o hija', NI: 'Nieto o nieta', SB: 'Sobrino o sobrina', HR: 'Hermano o hermana', OT: 'Otro parentesco' };
const gName = g => g.first_name ? [g.first_name, g.surname1, g.surname2].filter(Boolean).join(' ') : (g.name || '');
const guestRow = (g = {}) => `<fieldset class="gr"><legend>Huésped</legend><div class="grid3">
  <label>Nombre<input name="first_name" value="${esc(g.first_name || '')}" required autocomplete="off"></label>
  <label>Primer apellido<input name="surname1" value="${esc(g.surname1 || '')}" required></label>
  <label>Segundo apellido<input name="surname2" value="${esc(g.surname2 || '')}"></label>
  <label>Sexo<select name="sex" required><option value="">—</option>${Object.entries(GSEX).map(([k, t]) => `<option value="${k}"${g.sex === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  <label>Fecha de nacimiento<input type="date" name="birth_date" data-dp="birth" min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${esc(g.birth_date || '')}" required></label>
  <label>Nacionalidad<select name="nationality" required>${countryOpts(g.nationality)}</select></label>
  <label>Documento<select name="doc_type"><option value="">—</option>${Object.entries(GDOC).map(([k, t]) => `<option value="${k}"${g.doc_type === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  <label>Número de documento<input name="doc_number" value="${esc(g.doc_number || '')}"></label>
  <label>Número de soporte (DNI o NIE)<input name="doc_support" value="${esc(g.doc_support || '')}"></label>
  <label>Dirección de residencia<input name="address" value="${esc(g.address || '')}" required></label>
  <label>Localidad<input name="city" value="${esc(g.city || '')}" required></label>
  <label>Código postal<input name="postal_code" value="${esc(g.postal_code || '')}"></label>
  <label>País de residencia<select name="country" required>${countryOpts(g.country)}</select></label>
  <label>Teléfono<input type="tel" name="phone" value="${esc(g.phone || '')}"></label>
  <label>Email<input type="email" name="email" value="${esc(g.email || '')}"></label>
  <label>Parentesco (solo menores)<select name="kinship"><option value="">—</option>${Object.entries(GKIN).map(([k, t]) => `<option value="${k}"${g.kinship === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
  <button type="button" class="linkb small" data-gdel>Quitar huésped</button></fieldset>`;
// Fecha y hora en Madrid con el formato de SES.HOSPEDAJES
const madParts = d => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
  .formatToParts(new Date(d)).map(x => [x.type, x.value]));
const sesDate = (d, t) => { const p = madParts(d); return `${p.year}-${p.month}-${p.day}${t ? `T${p.hour}:${p.minute}:${p.second}` : ''}`; };
const xe = v => String(v ?? '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);
const xt = (tag, v) => v === undefined || v === null || v === '' ? '' : `<${tag}>${xe(v)}</${tag}>`;
// Fichero XML de alta para SES.HOSPEDAJES: PV = parte de viajeros (alojamiento); RH = reserva de hospedaje (V Concierge como intermediario)
function sesXml(kind, b, svc, guests) {
  const lead = guests.find(g => g.phone || g.email) || {};
  const persona = (g, rol) => `<persona>${xt('rol', rol)}${xt('nombre', g.first_name)}${xt('apellido1', g.surname1)}${xt('apellido2', g.surname2)}${g.doc_type ? xt('tipoDocumento', g.doc_type) + xt('numeroDocumento', String(g.doc_number || '').toUpperCase().replace(/\s/g, '')) + xt('soporteDocumento', g.doc_support) : ''}${xt('fechaNacimiento', g.birth_date)}${xt('nacionalidad', g.nationality)}${xt('sexo', g.sex)}${g.address ? `<direccion>${xt('direccion', g.address)}${xt('nombreMunicipio', g.city)}${xt('codigoPostal', g.postal_code)}${xt('pais', g.country)}</direccion>` : ''}${xt('telefono', g.phone || (g.email ? '' : lead.phone))}${xt('correo', g.email || (g.phone ? '' : lead.email))}${xt('parentesco', g.kinship)}</persona>`;
  const contrato = `<contrato>${xt('referencia', b.ref)}${xt('fechaContrato', sesDate(b.created_at))}${xt('fechaEntrada', sesDate(b.starts_at, true))}${xt('fechaSalida', sesDate(b.ends_at || b.starts_at, true))}${xt('numPersonas', kind === 'PV' ? guests.length : (b.guests || guests.length || 1))}<pago>${xt('tipoPago', 'PLATF')}${b.paid_at ? xt('fechaPago', sesDate(b.paid_at)) : ''}</pago></contrato>`;
  if (kind === 'PV') return `<?xml version="1.0" encoding="UTF-8"?>\n<alt:peticion xmlns:alt="http://www.neg.hospedajes.mir.es/altaParteHospedaje"><solicitud>${xt('codigoEstablecimiento', svc.ses_code)}<comunicacion>${contrato}${guests.map(g => persona(g, 'VI')).join('')}</comunicacion></solicitud></alt:peticion>\n`;
  const [n1, ...rest] = String(b.client_name || '').trim().split(/\s+/);
  const titular = `<persona>${xt('rol', 'TI')}${xt('nombre', n1)}${xt('apellido1', rest.join(' ') || n1)}${xt('telefono', b.client_phone)}${xt('correo', b.client_email)}</persona>`;
  const est = svc.ses_code ? `<establecimiento>${xt('codigo', svc.ses_code)}</establecimiento>` : `<establecimiento><datosEstablecimiento>${xt('tipo', svc.category_id === 'hotels' ? 'HOTEL' : 'VIVIENDA')}${xt('nombre', svc.title_es)}<direccion>${xt('direccion', svc.zone || 'Ibiza')}${xt('nombreMunicipio', 'Eivissa')}${xt('pais', 'ESP')}</direccion></datosEstablecimiento></establecimiento>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<alt:peticion xmlns:alt="http://www.neg.hospedajes.mir.es/altaReservaHospedaje"><solicitud><comunicacion>${est}${contrato}${titular}${guests.map(g => persona(g, 'VI')).join('')}</comunicacion></solicitud></alt:peticion>\n`;
}
function downloadText(name, text, type = 'application/xml') {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
const sesState = (comms, kind) => { const c = comms.filter(x => x.kind === kind).sort((a, b) => a.communicated_at < b.communicated_at ? 1 : -1)[0];
  return c ? `<span class="st completed">Comunicado</span> <span class="mut small">${esc(fdt(c.communicated_at))}${c.lote ? ` · <span>lote</span> ${esc(c.lote)}` : ''}</span>` : '<span class="st awaiting_payment">Sin comunicar</span>'; };
const sesBox = (kind, id) => `<div class="row" style="margin-top:6px"><button type="button" class="btn ghost sm" data-sesx="${kind}" data-b="${esc(id)}">${kind === 'PV' ? 'Descargar parte de viajeros (XML)' : 'Descargar comunicación de la reserva (XML)'}</button>
  <input data-seslote="${kind}${esc(id)}" placeholder="Nº de lote (opcional)" style="max-width:180px;margin:0" aria-label="Número de lote"><button type="button" class="btn sm" data-sesm="${kind}" data-b="${esc(id)}">Marcar como comunicado</button></div>`;

function bindDocsBox(b) {
  const box = $('#docs-box'); if (!box) return;
  const done = m => { toast(m); render(); };
  box.querySelectorAll('[data-bdo]').forEach(x => x.onclick = () => openBdoc(x.dataset.bdo));
  box.querySelectorAll('.bdf').forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const btn = f.querySelector('.btn'); btn.disabled = true;
    try { const path = await upBdoc(b, f.dataset.k, f.querySelector('input[type=file]').files[0]);
      await q(sb.rpc('submit_booking_document', { p_booking: b.id, p_kind: f.dataset.k, p_path: path, p_issued: f.querySelector('input[type=date]')?.value || null })); done('Documento enviado'); }
    catch (er) { fail(er); btn.disabled = false; }
  });
  box.querySelector('[data-gadd]')?.addEventListener('click', () => { const gl = box.querySelector('.gl'); gl.insertAdjacentHTML('beforeend', guestRow()); gl.lastElementChild.querySelector('input')?.focus(); });
  box.addEventListener('click', e => { const x = e.target.closest('[data-gdel]'); if (x && box.querySelectorAll('.gr').length > 1) x.closest('.gr').remove(); });
  box.querySelectorAll('[data-sesx]').forEach(x => x.onclick = () => { const gl = (S.bdocs || []).filter(d => d.kind === 'guest_list').pop();
    downloadText(`${x.dataset.sesx}-${b.ref}.xml`, sesXml(x.dataset.sesx, b, S.bsvc || {}, gl?.data.guests || [])); });
  box.querySelectorAll('[data-sesm]').forEach(x => x.onclick = async () => { try { await q(sb.rpc('ses_mark', { p_booking: b.id, p_kind: x.dataset.sesm, p_lote: box.querySelector(`[data-seslote="${x.dataset.sesm}${b.id}"]`)?.value || null })); done('Marcado como comunicado'); } catch (er) { fail(er); } });
  box.querySelector('.bdg')?.addEventListener('submit', async e => {
    e.preventDefault();
    const guests = [...box.querySelectorAll('.gr')].map(r => Object.fromEntries([...r.querySelectorAll('[name]')].map(i => [i.name, i.value.trim()])));
    try { await q(sb.rpc('submit_booking_document', { p_booking: b.id, p_kind: 'guest_list', p_data: { guests } })); done('Lista de huéspedes guardada'); } catch (er) { fail(er); }
  });
  box.querySelector('.bdc-go')?.addEventListener('click', () => signDialog({ kind: 'rental', id: b.id, onDone: () => render() }));
  bindSigDl(box);
  box.querySelectorAll('[data-dok]').forEach(x => x.onclick = async () => { try { await q(sb.rpc('review_booking_document', { p_doc: x.dataset.dok, p_ok: true })); done('Documento validado'); } catch (er) { fail(er); } });
  box.querySelectorAll('[data-dko]').forEach(x => x.onclick = async () => { try { await q(sb.rpc('review_booking_document', { p_doc: x.dataset.dko, p_ok: false, p_reason: box.querySelector(`[data-drn="${x.dataset.dko}"]`).value })); done('Documento rechazado'); } catch (er) { fail(er); } });
  box.querySelectorAll('.bdh').forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const btn = f.querySelector('.btn'); btn.disabled = true;
    try {
      const photos = []; for (const file of f.photos.files) photos.push(await upBdoc(b, 'entrega', file));
      const prev = (S.hand || []).find(x => x.phase === f.dataset.ph);
      await q(sb.rpc('record_handover', { p_booking: b.id, p_phase: f.dataset.ph, p_km: f.km.value === '' ? null : Number(f.km.value), p_fuel: f.fuel.value === '' ? null : Number(f.fuel.value), p_notes: f.notes.value || null, p_photos: [...(prev?.photos || []), ...photos] }));
      done(f.dataset.ph === 'delivery' ? 'Entrega registrada' : 'Devolución registrada');
    } catch (er) { fail(er); btn.disabled = false; }
  });
  const fn = async (body, okMsg) => {
    if (payBlocked()) throw new Error(NOPAY);
    const { data, error } = await sb.functions.invoke('stripe-deposit', { body: { booking_id: b.id, lang: getLang(), ...body } });
    if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
    if (data?.url) location.href = data.url; else done(okMsg);
  };
  $('#dep-hold')?.addEventListener('click', async e => { e.currentTarget.disabled = true; try { await fn({ action: 'hold' }); } catch (er) { fail(er); e.target.disabled = false; } });
  $('#dep-manual')?.addEventListener('click', async () => { try { await q(sb.rpc('deposit_action', { p_booking: b.id, p_action: 'manual_held' })); done('Fianza registrada'); } catch (er) { fail(er); } });
  const act = async (action, extra) => {
    if (b.deposit_method === 'stripe') return fn({ action, ...extra }, action === 'release' ? 'Fianza liberada' : 'Daños cobrados');
    await q(sb.rpc('deposit_action', { p_booking: b.id, p_action: action, p_amount: extra.amount ?? null, p_reason: extra.reason ?? null })); done(action === 'release' ? 'Fianza liberada' : 'Daños cobrados');
  };
  $('#dep-rel')?.addEventListener('click', async e => { const x = e.currentTarget; if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = '¿Seguro? Pulsa otra vez'; return; } try { await act('release', {}); } catch (er) { fail(er); } });
  $('#dep-chg')?.addEventListener('click', async e => { const x = e.currentTarget; if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = '¿Seguro? Pulsa otra vez'; return; }
    try { await act('charge', { amount: Number($('#dep-amt').value), reason: $('#dep-why').value }); } catch (er) { fail(er); x.dataset.sure = ''; } });
}

// ===== Cancelar y deshacer desde las tablas de reservas (proveedor, empresa y plataforma) =====
const undoCancel = async (id, btn) => {
  if (btn) btn.disabled = true;
  try { await q(sb.rpc('undo_booking_cancel', { p_booking: id })); toast('Cancelación deshecha. Hemos avisado al cliente.'); render(); }
  catch (e) { fail(e); if (btn) btn.disabled = false; }
};
// Opciones de devolución para el cliente: saldo sin gastos o tarjeta con el gasto de devolución descontado
const refundOptsHtml = (r, two) => `<div style="margin:8px 0">
  ${two ? `<p style="margin:6px 0"><b><span>A tu saldo V Concierge</span>: ${eur(r.card_back)}</b> · <span>sin gastos</span>. <span class="mut small">El saldo de una devolución se usa en cualquier reserva y no se reembolsa en dinero.</span></p>` : ''}
  <p style="margin:6px 0"><b><span>A tu tarjeta</span>: ${eur(r.payer === 'client' ? r.net : r.card_back)}</b>${r.payer === 'client' && Number(r.fee) ? ` · <span>gasto de devolución</span> ${eur(r.fee)}${r.estimated ? ` (<span>aproximado</span>)` : ''}. <span class="mut small">Es lo que nos cobra la entidad de pago por devolver el dinero.</span>` : ''}</p></div>`;
const offerUndo = id => toastAct('Reserva cancelada. ¿Ha sido un error?', 'Deshacer', () => undoCancel(id));
const bookActCell = (b, who) => {
  const out = [];
  if (['requested', 'awaiting_payment'].includes(b.status) || (who === 'company' && b.status === 'paid' && !b.cancel_locked_at && new Date(b.starts_at) > new Date())) out.push(`<button class="btn ghost sm bad" data-bx="${esc(b.id)}" data-paid="${b.paid_at ? 1 : ''}">${who === 'provider' && b.status === 'requested' ? 'Rechazar' : 'Cancelar'}</button>`);
  if (b.status === 'cancelled') out.push(`<button class="btn ghost sm" data-bu="${esc(b.id)}">Deshacer</button>`);
  return `<td class="n">${out.join(' ')}</td>`;
};
function bindBookActs(who) {
  const note = { provider: 'Cancelada por el proveedor', company: 'Cancelada por la empresa', admin: 'Cancelada por V Concierge' }[who];
  $$('[data-bx]').forEach(x => x.onclick = async () => {
    if (x.dataset.sure !== '1') {
      x.dataset.sure = '1'; x.textContent = '¿Seguro? Pulsa otra vez';
      if (who === 'company') try { const [c] = await q(sb.rpc('cancel_quote', { p_booking: x.dataset.bx })); if (Number(c?.fee)) x.innerHTML = `<span>Gastos de cancelación</span>: ${eur(c.fee)} · <span>¿Seguro? Pulsa otra vez</span>`; } catch (e) { /* sin simulación */ }
      return;
    }
    x.disabled = true;
    try {
      await q(sb.rpc('set_booking_status', { p_booking_id: x.dataset.bx, p_status: 'cancelled', p_note: note }));
      if (x.dataset.paid && who !== 'admin') sb.functions.invoke('stripe-refund', { body: { booking_id: x.dataset.bx } }).catch(() => null);
      await render(); offerUndo(x.dataset.bx);
    }
    catch (e) { fail(e); x.disabled = false; }
  });
  $$('[data-bu]').forEach(x => x.onclick = () => undoCancel(x.dataset.bu, x));
}

// ===== Reserva: detalle, cambios de estado y mensajes (cliente, proveedor y plataforma) =====
// PDF de la reserva: lo genera el servidor solo para quien puede ver la reserva
async function downloadBookingPdf(b, btn) {
  btn.disabled = true;
  try {
    const { data } = await sb.auth.getSession();
    if (DEMO) throw new Error(DEMO_MSG);
    const r = await fetch(`${SUPABASE_URL}/functions/v1/booking-pdf`, { method: 'POST',
      headers: { Authorization: `Bearer ${data.session?.access_token || ''}`, apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: b.id, lang: getLang() }) });
    if (!r.ok) { let m = 'No se ha podido generar el PDF'; try { m = (await r.json()).error || m; } catch (e) { /* respuesta sin JSON */ } throw new Error(m); }
    const url = URL.createObjectURL(await r.blob()), a = document.createElement('a');
    a.href = url; a.download = `${b.ref}.pdf`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
    toast('PDF descargado');
  } catch (e) { fail(e); } finally { btn.disabled = false; }
}
async function viewBooking(id, seq) {
  if (needLogin()) return;
  const b = await q(sb.from('bookings').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!b) { app.innerHTML = '<h1>Reserva no encontrada</h1>'; return; }
  const [ev, msgs, svc, cred] = await Promise.all([
    q(sb.from('booking_events').select('*').eq('booking_id', id).order('created_at')),
    q(sb.from('messages').select('*').eq('booking_id', id).order('created_at')),
    q(sb.from('services').select('title_es,title_en,i18n,provider_id,category_id,ses_code,zone,exclusive').eq('id', b.service_id).maybeSingle()),
    b.client_id === S.user.id && b.status === 'awaiting_payment' ? q(sb.from('member_credit').select('amount').eq('user_id', S.user.id)) : []]);
  if (seq !== renderSeq) return;
  const prov = S.orgs.some(o => o.id === b.provider_id), mine = b.client_id === S.user.id, adm = isAdmin();
  const compM = !!b.company_id && S.orgs.some(o => o.id === b.company_id);
  const myRv = mine && b.status === 'completed' ? ((await q(sb.from('reviews').select('*').eq('booking_id', b.id)))[0] || null) : null;
  const needDocs = (b.required_docs || []).length || Number(b.deposit_amount) > 0;
  const [bdocs, hand, provOrg, comms] = needDocs ? await Promise.all([q(sb.from('booking_documents').select('*').eq('booking_id', b.id).order('created_at')),
    q(sb.from('booking_handover').select('*').eq('booking_id', b.id)), q(sb.from('organizations').select('trade_name').eq('id', b.provider_id).maybeSingle()),
    q(sb.from('ses_communications').select('*').eq('booking_id', b.id)).catch(() => [])]) : [[], [], null, []];
  S.hand = hand; S.bdocs = bdocs; S.bsvc = svc || {};
  const arr = ['awaiting_payment', 'paid', 'completed'].includes(b.status) ? ((await q(sb.rpc('booking_arrival', { p_booking: b.id })).catch(() => []))[0] || null) : null;
  const tel = (arr?.contact_phone || '').replace(/[^0-9+]/g, '');
  const arrBox = arr ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Cómo llegar</h3>
      ${arr.address ? `<div class="tot"><span>Dónde</span><span>${esc(arr.address)}</span></div>` : ''}
      ${arr.maps_url ? `<p><a class="btn sm" href="${esc(arr.maps_url)}" target="_blank" rel="noopener">Abrir en el mapa</a></p>` : ''}
      ${arr.how_to_get ? `<p class="small" style="white-space:pre-line">${esc(arr.how_to_get)}</p>` : ''}
      ${arr.contact_name || tel ? `<div class="tot"><span>Te recibe</span><span>${esc([arr.contact_name, arr.contact_role].filter(Boolean).join(' · '))}</span></div>` : ''}
      ${tel ? `<p class="row"><a class="btn ghost sm" href="tel:${esc(tel)}">Llamar</a><a class="btn ghost sm" href="https://wa.me/${esc(tel.replace(/^\+/, ''))}" target="_blank" rel="noopener">WhatsApp</a></p>` : ''}
      ${arr.notes ? `<p class="small" style="white-space:pre-line"><b>Detalles</b><br>${esc(arr.notes)}</p>` : ''}
      ${arr.full_info ? '' : '<p class="mut small">El contacto de quien te recibe y los detalles de llegada aparecen al confirmar el pago.</p>'}</div>` : '';
  // En tus propias reservas ves y haces lo mismo que cualquier cliente, aunque seas administrador
  const side = prov ? 'provider' : (mine || compM) ? 'client' : adm ? 'admin' : null;
  const undo = b.status === 'cancelled' && (prov || compM || adm) ? ((await q(sb.rpc('booking_undo_check', { p_booking: b.id })))[0] || null) : null;
  if (seq !== renderSeq) return;
  const due = Math.round((Number(b.total) - Number(b.credit_used || 0)) * 100) / 100;
  const bal = Math.round(cred.reduce((a, c) => a + Number(c.amount), 0) * 100) / 100;
  // Retención en la tarjeta mientras el proveedor confirma (reservas sueltas, pago con tarjeta; con el banco se paga al confirmar)
  const canHold = mine && b.status === 'requested' && !b.trip_id && !b.company_id && due > 0 && (b.hold_status || 'none') === 'none'
    && (await q(sb.rpc('pay_gateway')).catch(() => 'stripe')) !== 'redsys';
  if (seq !== renderSeq) return;
  const compName = b.company_id ? (S.orgs.find(o => o.id === b.company_id)?.trade_name || '') : '';
  // Suplemento del hotel (17 dic): el proveedor ve su precio sin el suplemento; la empresa y la plataforma lo ven aparte
  const mkA = Number(b.hotel_markup) || 0, mkSee = mkA > 0 && !mine && (adm || !!compName);
  const pf = mkA > 0 && prov && !adm && !mine ? 1 + Number(b.hotel_markup_pct) / 100 : 1;
  const pb = pf > 1 ? { ...b, unit_price: Math.round(b.unit_price / pf * 100) / 100, extras_total: Math.round(b.extras_total / pf * 100) / 100, total: Number(b.commission_amount) + Number(b.provider_amount) } : b;
  const acts = [];
  if (prov && b.status === 'requested') acts.push(['awaiting_payment', 'Aceptar reserva', ''], ['cancelled', 'Rechazar', 'bad']);
  if (prov && b.status === 'awaiting_payment') acts.push(['cancelled', 'Cancelar', 'bad']);
  if (prov && b.status === 'paid' && new Date(b.starts_at) <= new Date()) acts.push(['completed', 'Marcar como completada', '']);
  const future = new Date(b.starts_at) > new Date();
  if (compM && !prov && !b.cancel_locked_at && ['requested', 'awaiting_payment', 'paid'].includes(b.status) && future) acts.push(['cancelled', 'Cancelar reserva', 'bad']);
  else if (mine && !prov && !b.cancel_locked_at && ['requested', 'awaiting_payment', 'paid'].includes(b.status) && future) acts.push(['cancelled', 'Cancelar mi reserva', 'bad']);
  const cardDue = Math.max(0, Number(b.refund_amount || 0) - Number(b.credit_used || 0));
  const back = prov ? '#/panel/reservas' : compM ? '#/empresa/reservas' : adm && !mine ? '#/admin/reservas' : '#/mis-reservas';
  app.innerHTML = `<p><a href="${back}">← Volver</a></p>
  <div class="cols"><div>
    <span class="mut">Reserva ${esc(b.ref)}</span><h1>${esc(tl(svc) || 'Servicio')}</h1>
    <p class="row" style="gap:12px;align-items:center">${st(b.status, BST)}<button type="button" class="btn ghost sm" id="bk-pdf">Descargar PDF</button>${['ar', 'he', 'zh', 'ja', 'ko'].includes(getLang()) ? '<span class="mut small">El PDF se descarga en inglés.</span>' : ''}</p>
    ${b.cancel_locked_at && (mine || compM) && ['paid', 'completed'].includes(b.status) ? `<p class="note"><b>${AG_LOCK}</b></p>` : ''}
    ${b.trip_id ? `<p class="note"><span>Esta reserva forma parte de un viaje a medida y se paga con el viaje.</span> <a href="#/viaje/${esc(b.trip_id)}">Ver el viaje</a></p>` : ''}
    ${b.status === 'awaiting_payment' && mine && due > 0 && !b.trip_id ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Reserva confirmada: falta el pago</h3>
      ${svc?.exclusive && new Date(b.starts_at) - Date.now() < 30 * 864e5 ? `<p class="note"><span>Para asegurar la plaza es necesario realizar el pago lo antes posible. Hasta que no se paga, la plaza sigue libre: si otro cliente paga antes, podrías perder la reserva.</span></p>` : ''}
      ${PAYSAFE}
      <p class="mut small">La página de pago se mantiene abierta 5 minutos.</p>
      <p class="mut small">${REFUND_TERMS} <a href="/condiciones/" target="_blank" rel="noopener">Condiciones generales de reserva</a></p>
      ${JET_CATS.has(svc?.category_id) ? `<p class="note"><span>Los vuelos privados se pagan por transferencia bancaria o con el TPV de nuestro banco. Tu concierge te envía los datos de pago y la referencia de tu reserva.</span></p>
      <div class="row"><button class="btn" type="button" id="jet-pay">Pedir los datos de pago</button>${bal > 0 ? `<button class="btn ghost" id="use-credit">Usar mi saldo (${eur(Math.min(bal, due))})</button>` : ''}</div></div>` : `<div class="row"><button class="btn" id="pay">Pagar ${eur(due)}</button>${bal > 0 ? `<button class="btn ghost" id="use-credit">Usar mi saldo (${eur(Math.min(bal, due))})</button>` : ''}</div></div>`}` : ''}
    ${adm && b.status === 'awaiting_payment' && JET_CATS.has(svc?.category_id) ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Registrar pago del vuelo</h3><p class="mut small">Cuando llegue la transferencia o el cobro por el TPV del banco, márcalo aquí con su referencia. La reserva pasa a pagada y se avisa al cliente y al operador.</p>
      <div class="row"><select id="jb-m" aria-label="Medio de pago"><option value="transferencia">Transferencia</option><option value="tpv">TPV del banco</option></select><input id="jb-r" placeholder="Referencia del pago" maxlength="80"><button class="btn sm" type="button" id="jb-go">Marcar como pagado</button></div></div>` : ''}
    ${b.status === 'paid' && mine ? `<p class="note">Pago recibido. Gracias: tu reserva está pagada.</p>` : ''}
    ${arrBox}
    ${(mine || compM) && ['paid', 'completed'].includes(b.status) ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">¿Te preparamos el resto del viaje?</h3><p class="mut small">Tu concierge puede diseñarte un plan a medida: mesas, barcos, noche, traslados y experiencias privadas. Te envía una propuesta en menos de 24 horas.</p><p><a class="btn sm" href="#/a-medida">Pedir un plan a medida</a></p></div>` : ''}
    ${b.status === 'cancelled' && mine && /Plaza ocupada/i.test(b.cancel_reason || '') ? `<div class="box" id="lost-box" style="margin-bottom:18px"><h3 style="margin-top:0">Otro cliente ha pagado antes esta fecha</h3>
      <p class="mut small">No se te ha cobrado nada. Te proponemos opciones parecidas que siguen libres esas fechas.</p><div id="lost-alts"><p class="mut small">Buscando alternativas…</p></div>
      <div class="row"><button class="btn" type="button" id="lost-talk">Hablar con mi concierge</button></div></div>` : ''}
    ${b.status === 'requested' && mine ? `<p class="note">Estamos esperando la confirmación del proveedor. Te avisaremos en cuanto responda.</p>` : ''}
    ${b.hold_status === 'held' && ['requested', 'awaiting_payment'].includes(b.status) ? `<div class="box hold-box" style="margin-bottom:18px"><h3 style="margin-top:0">${mine ? 'Importe retenido en tu tarjeta' : 'Importe retenido en la tarjeta del cliente'}</h3>
      <p class="mut small"><span>Retenido:</span> <b>${eur(b.hold_amount)}</b>. <span>No es un cobro: se cobra solo cuando el proveedor confirma y, si no confirma, se libera sin coste.</span></p></div>` : ''}
    ${canHold ? `<div class="box hold-box" style="margin-bottom:18px"><h3 style="margin-top:0">Asegura tu reserva mientras el proveedor confirma</h3>
      <p class="mut small"><span>Retenemos</span> ${eur(due)} <span>en tu tarjeta, sin cobrarlos. Si el proveedor confirma, se cobran al momento y la reserva queda pagada sin que tengas que hacer nada más. Si no confirma o cancelas, la retención se libera.</span></p>
      <p class="mut small">Se admiten tarjeta, Apple Pay, Google Pay, PayPal y Link. Si prefieres pagar después, no hagas nada: te avisaremos cuando confirme.</p>
      ${PAYSAFE}
      <div class="row"><button class="btn" id="hold-go"><span>Retener</span> ${eur(due)} <span>en mi tarjeta</span></button></div></div>` : ''}
    <div class="box">
      <div class="tot"><span>Fechas</span><span>${esc(fdt(b.starts_at))} – ${esc(fdt(b.ends_at))}</span></div>
      <div class="tot"><span>Personas</span><span>${b.guests}</span></div>
      ${b.trip_id && !prov && !adm ? `<div class="tot"><span>Importe</span><span>Incluido en el total del viaje</span></div>` : `
      <div class="tot"><span>${eur(pb.unit_price)} × ${Number(b.quantity)} ${esc(uq(b.price_unit, b.quantity))}</span><span>${eur(pb.unit_price * b.quantity)}</span></div>
      ${Number(pb.extras_total) ? `<div class="tot"><span>Extras</span><span>${eur(pb.extras_total)}</span></div>` : ''}
      ${Number(b.discount_amount) ? `<div class="tot"><span>Descuento${b.promo_code ? ' (código ' + esc(b.promo_code) + ')' : ''}</span><span>−${eur(b.discount_amount)}</span></div>` : ''}
      <div class="tot big"><span>Total</span><span>${eur(pb.total)}</span></div>${(mine || compM) && !prov ? vatBreak([b]) : ''}
      ${mkSee ? `<div class="tot"><span>Incluye suplemento de ${esc(compName || 'la empresa')} (${Number(b.hotel_markup_pct)} %)</span><span>${eur(mkA)}</span></div>` : ''}`}
      ${Number(b.credit_used) ? `<div class="tot"><span>Pagado con saldo V Concierge</span><span>−${eur(b.credit_used)}</span></div>${b.status === 'awaiting_payment' ? `<div class="tot"><span>Pendiente</span><span>${eur(Math.max(0, due))}</span></div>` : ''}` : ''}
      <div class="tot"><span>Política de cancelación</span><span>${esc(POL[b.cancel_policy || 'standard'])}</span></div>
      ${['cancelled', 'refunded'].includes(b.status) && b.refund_amount != null ? `
        ${Number(b.cancel_fee) ? `<div class="tot"><span>Gastos de cancelación (${Number(b.cancel_fee_pct)} %)</span><span>${eur(b.cancel_fee)}</span></div>` : ''}
        ${Number(b.cancel_fee) && (prov || adm) && !mine ? `<div class="tot"><span>Gastos para el proveedor</span><span>${eur(b.fee_provider)}</span></div>` : ''}
        ${Number(b.fee_hotel) && mkSee ? `<div class="tot"><span>Gastos para ${esc(compName || 'la empresa')} (suplemento)</span><span>${eur(b.fee_hotel)}</span></div>` : ''}
        ${Number(b.cancel_fee_platform) && adm && !mine ? `<div class="tot"><span>Gastos para V Concierge</span><span>${eur(b.cancel_fee_platform)}</span></div>` : ''}
        <div class="tot"><span>Devolución</span><span>${eur(b.refund_amount)}</span></div>
        ${cardDue > 0 ? `<div class="tot"><span>Reembolso a la tarjeta</span><span>${eur(cardDue)} · ${b.refund_done_at ? `<span>Hecho</span> ${esc(fdate(b.refund_done_at))}` : '<span>Pendiente</span>'}</span></div>` : ''}
        ${b.refund_method === 'credit' ? `<div class="tot"><span>Devuelto a tu saldo V Concierge, sin gastos</span><span>${eur(cardDue)}</span></div>` : ''}
        ${Number(b.refund_fee) && (b.refund_fee_payer === 'client' || !mine) ? `<div class="tot"><span>${b.refund_fee_payer === 'client' ? 'Gasto de devolución descontado' : b.refund_fee_payer === 'provider' ? 'Gasto de devolución a cargo del proveedor' : 'Gasto de devolución a cargo de V Concierge'}</span><span>${eur(b.refund_fee)}</span></div>` : ''}` : ''}
      ${b.company_id && (adm || compName) ? `<div class="tot"><span>Reservada por empresa</span><span>${esc(compName || 'Empresa')}${Number(b.referral_amount) ? ' · comisión ' + eur(b.referral_amount) : ''}</span></div>` : ''}
      ${adm && Number(b.co_referral_amount) ? `<div class="tot"><span>Concierge externo (reparto en tercios)</span><span>${eur(b.co_referral_amount)}</span></div>` : ''}
      ${(prov || adm) && !mine ? `<div class="tot"><span><span>Comisión V Concierge</span> (${Number(b.commission_pct)} % <span>sobre</span> ${eur(Math.round((Number(pb.total) - Number(b.hotel_markup && pf === 1 ? b.hotel_markup : 0) + Number(b.discount_amount || 0)) / (1 + Number(b.vat_pct ?? 21) / 100) * 100) / 100)} <span>sin IVA</span>)</span><span>${eur(b.commission_amount)}</span></div><div class="tot"><span><span>IVA de la comisión</span> (21 %)</span><span>${eur(Math.round(Number(b.commission_amount) * 21) / 100)}</span></div><div class="tot"><span>Para el proveedor</span><span>${eur(b.provider_amount)}</span></div>` : ''}
      ${prov || adm ? `<div class="tot"><span>Cliente</span><span>${esc(b.client_name)} · ${esc(b.client_email)}${b.client_phone ? ' · ' + esc(b.client_phone) : ''}</span></div>` : ''}
      ${b.notes ? `<p style="margin-top:12px"><b>Notas:</b> ${esc(b.notes)}</p>` : ''}
    </div>
    ${undo ? `<div class="note" id="undo-box" style="margin-top:16px">${undo.ok
      ? `<b>¿Ha sido un error?</b> <span>Puedes deshacer la cancelación: la reserva volverá a «</span>${esc(BST[undo.prev])}<span>» y avisaremos al cliente.</span>
         <div style="margin-top:10px"><button class="btn sm" id="undo-go">Deshacer cancelación</button></div>`
      : `<span class="mut">No se puede deshacer la cancelación:</span> <span>${esc(undo.reason)}</span>`}</div>` : ''}
    ${mine && !adm && b.status === 'cancelled' && cardDue > 0 && !b.refund_done_at && ['client'].includes(b.cancelled_by) && !b.company_id ? `<div class="box" id="rf-choice" style="margin-top:16px"><h3 style="margin-top:0">¿Cómo quieres recibir la devolución?</h3><div id="rf-opts"><p class="mut small">Calculando…</p></div></div>` : ''}
    ${adm && b.status === 'cancelled' && cardDue > 0 && !b.refund_done_at ? `<div class="box" style="margin-top:16px"><label>Gasto de devolución a cargo de<select id="rf-payer"><option value="">Según quién canceló (${esc({ client: 'cliente', company: 'cliente', provider: 'proveedor', admin: 'V Concierge' }[b.cancelled_by] || 'V Concierge')})</option><option value="client">Cliente (se descuenta de su devolución)</option><option value="provider">Proveedor</option><option value="platform">V Concierge</option></select></label>
      <p class="mut small" id="rf-est"></p>
      <div class="row"><button class="btn sm" id="rf-go">Reembolsar al cliente</button>${b.client_id && !b.company_id ? '<button class="btn ghost sm" id="rf-credit">Devolver al saldo V Concierge (sin gastos)</button>' : ''}<button class="btn ghost sm" id="rf-mark">Marcar reembolso hecho</button></div></div>` : ''}
    <div id="cq"></div>
    ${needDocs && side ? docsBox(b, { side, docs: bdocs, hand, svcName: tl(svc) || 'Servicio', provName: provOrg?.trade_name, acc: ACC_CATS.includes(svc?.category_id), sesCode: svc?.ses_code, comms }) : ''}
    ${mine && b.status === 'completed' ? reviewForm(b, myRv) : ''}
    ${acts.length ? `<div class="row" style="margin-top:16px">${acts.map(([s, t, c]) => `<button class="btn ${c}" data-st="${s}">${t}</button>`).join('')}</div>` : ''}
    ${adm ? `<div class="row" style="margin-top:16px"><label style="margin:0">Cambiar estado (plataforma)<select id="adm-st">${Object.entries(BST).map(([k, t]) => `<option value="${k}"${k === b.status ? ' selected' : ''}>${t}</option>`).join('')}</select></label><button class="btn ghost sm" id="adm-go">Aplicar</button></div>` : ''}
    <h3 style="margin-top:28px">Historial</h3>
    <ul class="mut small">${ev.map(e => `<li>${esc(fdt(e.created_at))} · ${esc(BST[e.status])}${e.note ? ' · ' + esc(e.note.replace(/^Documento entregado: (\w+)$/, (m, k) => 'Documento entregado: ' + (DOCS[k] || k))) : ''}</li>`).join('')}</ul>
  </div>
  <div class="box"><h2>Mensajes</h2>
    <div class="msgs" id="msgs">${msgs.length ? msgs.map(m => `<div class="msg${m.sender_id === S.user.id ? ' me' : ''}"><small>${esc(fdt(m.created_at))}</small>${esc(m.body)}</div>`).join('') : '<p class="mut small">Aún no hay mensajes.</p>'}</div>
    <form id="mf"><label>Escribe un mensaje<textarea id="mb" required maxlength="4000"></textarea></label><button class="btn sm">Enviar</button></form>
  </div></div>`;
  const ms = $('#msgs'); ms.scrollTop = ms.scrollHeight;
  const change = async (to, btn, sure) => {
    const note = to === 'cancelled' ? (prov ? 'Cancelada por el proveedor' : compM ? 'Cancelada por la empresa' : mine ? 'Cancelada por el cliente' : 'Cancelada por V Concierge') : null;
    // El cliente (o la empresa) ve antes los gastos y lo que se le devuelve
    if (to === 'cancelled' && !prov && !adm && (mine || compM) && !sure) {
      try {
        const [[c], [rq]] = await Promise.all([q(sb.rpc('cancel_quote', { p_booking: b.id })), q(sb.rpc('refund_fee_quote', { p_booking: b.id })).catch(() => [null])]);
        const two = mine && !compM && rq && Number(rq.card_back) > 0 && rq.credit_ok;
        $('#cq').innerHTML = `<div class="note" style="margin-top:16px"><b>¿Cancelar la reserva?</b>
          <p style="margin:6px 0"><span>Política</span> <span>${esc(POL[c.policy])}</span>: <span>${POLTXT[c.policy]}</span></p>
          ${Number(c.fee) ? `<p style="margin:6px 0"><span>Gastos de cancelación</span> (${Number(c.pct)} %): <b>${eur(c.fee)}</b></p>` : '<p style="margin:6px 0"><b>Sin gastos de cancelación.</b></p>'}
          ${Number(c.paid) ? `<p style="margin:6px 0"><span>Te devolvemos</span> <b>${eur(c.refund)}</b>${Number(c.credit_back) ? ` · <span>a tu saldo</span> ${eur(c.credit_back)}` : ''}${Number(c.card_back) ? ` · <span>a tu tarjeta</span> ${eur(c.card_back)}` : ''}</p>` : '<p style="margin:6px 0">No has pagado nada todavía.</p>'}
          ${rq && Number(rq.card_back) > 0 ? refundOptsHtml(rq, two) : ''}
          <div class="row">${two ? `<button class="btn bad sm" id="cq-credit">Cancelar y devolver a mi saldo</button><button class="btn bad sm" id="cq-go">Cancelar y devolver a mi tarjeta</button>` : '<button class="btn bad sm" id="cq-go">Confirmar cancelación</button>'}<button class="btn ghost sm" id="cq-no">Volver</button></div></div>`;
        $('#cq-go').onclick = e => change('cancelled', e.currentTarget, 'card');
        $('#cq-credit')?.addEventListener('click', e => change('cancelled', e.currentTarget, 'credit'));
        $('#cq-no').onclick = () => { $('#cq').innerHTML = ''; };
      } catch (e) { fail(e); }
      return;
    }
    if (btn) btn.disabled = true;
    try {
      await q(sb.rpc('set_booking_status', { p_booking_id: b.id, p_status: to, p_note: note }));
      // Devolución: el cliente ya ha elegido saldo o tarjeta; el proveedor y la empresa, a la tarjeta; V Concierge la hace desde su panel
      if (to === 'cancelled' && b.paid_at && !adm) {
        if (sure === 'credit') await q(sb.rpc('refund_to_credit', { p_booking: b.id })).catch(er => fail(er));
        else if (sure === 'card' || prov || compM) await sb.functions.invoke('stripe-refund', { body: { booking_id: b.id } }).catch(() => null); // si aún no está activado, V Concierge lo hace a mano
      }
      await render();
      if (to === 'cancelled' && (prov || compM || adm)) offerUndo(b.id); else toast(to === 'cancelled' ? 'Reserva cancelada' : 'Reserva actualizada');
    }
    catch (e) { fail(e); if (btn) btn.disabled = false; }
  };
  $('#rf-go')?.addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      const { data, error } = await sb.functions.invoke('stripe-refund', { body: { booking_id: b.id, payer: $('#rf-payer')?.value || undefined } });
      if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
      toast(data?.manual ? 'Esta reserva no se pagó con Stripe: devuélvelo a mano y márcalo como hecho' : 'Reembolso hecho'); render();
    } catch (er) { fail(er); btn.disabled = false; }
  });
  const rfEst = async () => {
    const el = $('#rf-est'); if (!el) return;
    try {
      const [r] = await q(sb.rpc('refund_fee_quote', { p_booking: b.id, p_payer: $('#rf-payer').value || null }));
      el.textContent = r ? `Gasto de devolución${r.estimated ? ' (estimado)' : ''}: ${eur(r.fee)} · el cliente recibe ${eur(r.net)} en la tarjeta` : '';
    } catch (er) { el.textContent = ''; }
  };
  $('#rf-payer')?.addEventListener('change', rfEst); rfEst();
  const toCredit = async (btn) => {
    if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = '¿Seguro? Pulsa otra vez'; return; }
    btn.disabled = true;
    try { await q(sb.rpc('refund_to_credit', { p_booking: b.id })); toast('Devuelto a tu saldo V Concierge'); render(); } catch (er) { fail(er); btn.disabled = false; }
  };
  $('#rf-credit')?.addEventListener('click', e => toCredit(e.currentTarget));
  // El cliente canceló y aún no ha elegido cómo recibir la devolución
  if ($('#rf-opts')) (async () => {
    try {
      const [r] = await q(sb.rpc('refund_fee_quote', { p_booking: b.id }));
      if (!r) return;
      $('#rf-opts').innerHTML = `${refundOptsHtml(r, r.credit_ok)}<div class="row">${r.credit_ok ? '<button class="btn sm" id="rfc-credit">Devolver a mi saldo</button>' : ''}<button class="btn ${r.credit_ok ? 'ghost ' : ''}sm" id="rfc-card">Devolver a mi tarjeta</button></div>`;
      $('#rfc-credit')?.addEventListener('click', e => toCredit(e.currentTarget));
      $('#rfc-card').onclick = async e => {
        const btn = e.currentTarget;
        if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = '¿Seguro? Pulsa otra vez'; return; }
        btn.disabled = true;
        try {
          const { error } = await sb.functions.invoke('stripe-refund', { body: { booking_id: b.id } });
          if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
          toast('Reembolso hecho'); render();
        } catch (er) { fail(er); btn.disabled = false; }
      };
    } catch (er) { $('#rf-opts').innerHTML = ''; }
  })();
  $('#rf-mark')?.addEventListener('click', async e => {
    const btn = e.currentTarget;
    if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = '¿Seguro? Pulsa otra vez'; return; }
    btn.disabled = true;
    try { await q(sb.rpc('mark_refund_done', { p_booking: b.id, p_note: 'Reembolso hecho a mano' })); toast('Reembolso marcado como hecho'); render(); } catch (er) { fail(er); btn.disabled = false; }
  });
  $$('[data-st]').forEach(x => x.onclick = () => change(x.dataset.st, x));
  $('#undo-go')?.addEventListener('click', e => undoCancel(b.id, e.currentTarget));
  bindReviewForm(b);
  bindDocsBox(b);
  $('#bk-pdf').onclick = e => downloadBookingPdf(b, e.currentTarget);
  $('#jet-pay')?.addEventListener('click', () => openConcierge());
  $('#jb-go')?.addEventListener('click', async () => {
    if (!confirm(`¿Marcar la reserva ${b.ref} como pagada por ${$('#jb-m').value}?`)) return;
    const { error } = await sb.rpc('mark_booking_paid_bank', { p_booking: b.id, p_method: $('#jb-m').value, p_ref: $('#jb-r').value });
    if (error) { toast(error.message, true); return; } toast('Pago registrado'); render();
  });
  $('#pay')?.addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try { await openPay({ booking_id: b.id }); } catch (er) { fail(er); btn.disabled = false; }
  });
  $('#hold-go')?.addEventListener('click', async e => { // la retención va siempre por la pasarela de tarjeta
    const btn = e.currentTarget; btn.disabled = true;
    try {
      if (payBlocked()) throw new Error(NOPAY);
      const { data, error } = await sb.functions.invoke('stripe-checkout', { body: { booking_id: b.id, hold: true, lang: getLang() } });
      if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
      if (!data?.url) throw new Error('No se ha podido abrir el pago');
      location.href = data.url;
    } catch (er) { fail(er); btn.disabled = false; }
  });
  if ($('#lost-box')) {
    $('#lost-talk').onclick = () => openConcierge();
    q(sb.rpc('similar_available', { p_booking: b.id, p_limit: 3 })).then(alts => {
      const box = $('#lost-alts'); if (!box) return;
      box.innerHTML = alts.length ? `<ul class="list" style="margin:0 0 14px">${alts.map(v => `<li><a href="#/s/${esc(v.id)}">${esc((getLang() !== 'es' && v.title_en) || v.title_es)}</a>${v.zone ? ` <span class="mut small">· ${esc(v.zone)}</span>` : ''}${v.price_from ? ` <span class="mut small">· <span>Desde</span> ${eur(v.price_from)}</span>` : ''}</li>`).join('')}</ul>`
        : '<p class="mut small">Ahora mismo no hay otra opción libre esas fechas. Tu concierge te busca una alternativa.</p>';
    }).catch(() => { const box = $('#lost-alts'); if (box) box.innerHTML = ''; });
  }
  // Enlace «Pagar ahora» del email o del aviso: abre el pago directamente (si tiene saldo, deja elegir)
  if (S.autoPay && $('#pay')) { S.autoPay = false; if (!$('#use-credit')) $('#pay').click(); else $('#pay').scrollIntoView({ block: 'center' }); }
  $('#use-credit')?.addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      const r = await q(sb.rpc('apply_credit', { p_booking_id: b.id, p_amount: Math.min(bal, due) }));
      if (r.status === 'paid') celebrate(); else toast('Saldo aplicado');
      render();
    } catch (er) { fail(er); btn.disabled = false; }
  });
  $('#adm-go')?.addEventListener('click', e => change($('#adm-st').value, e.target));
  $('#mf').onsubmit = async ev2 => {
    ev2.preventDefault();
    try { await q(sb.from('messages').insert({ booking_id: b.id, sender_id: S.user.id, body: $('#mb').value.trim() })); render(); }
    catch (e) { fail(e); }
  };
}

// ===== Visitas a las fichas (15 dic) =====
// Proveedor: sus servicios. Oficina (org = null): todos, con el proveedor. Datos de public.service_views (sin cookies).
async function visitsView(head, seq, org) {
  const ymdM = d => new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
  const now = ymdM(new Date()), dd = n => { const x = new Date(now); x.setDate(x.getDate() - n); return pYmd(x); };
  const today = dd(0), from = dd(179);
  let svq = sb.from('services').select('id,title_es,provider_id,status'); if (org) svq = svq.eq('provider_id', org);
  let bkq = sb.from('bookings').select('service_id,created_at,status').gte('created_at', from + 'T00:00:00'); if (org) bkq = bkq.eq('provider_id', org);
  const [svcs, views, bks, orgs] = await Promise.all([q(svq), q(sb.from('service_views').select('*').gte('day', from)), q(bkq),
    org ? Promise.resolve([]) : q(sb.from('organizations').select('id,trade_name').eq('kind', 'provider'))]);
  if (seq !== renderSeq) return;
  const mine = new Set(svcs.map(x => x.id)), V = views.filter(v => mine.has(v.service_id)), B = bks.filter(b => mine.has(b.service_id) && b.status !== 'cancelled');
  const sum = (arr, k, d0, d1 = today) => arr.filter(v => v.day >= d0 && v.day <= d1).reduce((a, v) => a + v[k], 0);
  const bsum = (arr, d0) => arr.filter(b => pYmd(ymdM(new Date(b.created_at))) >= d0).length;
  const pct = (b, u) => u ? `${(100 * b / u).toLocaleString(loc(), { maximumFractionDigits: 1 })} %` : '—';
  const nf = n => { try { return new Intl.NumberFormat(loc(), { useGrouping: 'always' }).format(Number(n)); } catch { return Number(n).toLocaleString(loc()); } };
  const u30 = sum(V, 'uniques', dd(29)), b30 = bsum(B, dd(29));
  // Gráfico de los últimos 30 días
  const days = Array.from({ length: 30 }, (_, i) => dd(29 - i)), per = days.map(d => sum(V, 'views', d, d)), mx = Math.max(1, ...per);
  const chart = `<div class="vchart" role="img" aria-label="Visitas por día, últimos 30 días">${days.map((d, i) => `<div class="vbar" title="${esc(fdate(d))}: ${per[i]}"><span style="height:${Math.round(100 * per[i] / mx)}%"></span></div>`).join('')}</div>
    <div class="vaxis small mut"><span>${esc(fdate(days[0]))}</span><span>${esc(fdate(today))}</span></div>`;
  // Por servicio
  const rows = svcs.map(x => { const v = V.filter(y => y.service_id === x.id), b = B.filter(y => y.service_id === x.id);
    return { x, t: sum(v, 'views', today), w: sum(v, 'views', dd(6)), m: sum(v, 'views', dd(29)), u: sum(v, 'uniques', dd(29)), b: bsum(b, dd(29)) }; })
    .sort((a, b) => b.m - a.m);
  // Por meses (últimos 6)
  const months = Array.from({ length: 6 }, (_, i) => { const x = new Date(now.getFullYear(), now.getMonth() - i, 1); return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}`; });
  const mrow = mo => ({ mo, v: V.filter(y => y.day.startsWith(mo)).reduce((a, y) => a + y.views, 0), u: V.filter(y => y.day.startsWith(mo)).reduce((a, y) => a + y.uniques, 0), b: B.filter(y => pYmd(ymdM(new Date(y.created_at))).startsWith(mo)).length });
  const mlabel = mo => new Date(mo + '-15T12:00:00').toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
  const pn = id => orgs.find(o => o.id === id)?.trade_name || '';
  app.innerHTML = head + `<p class="mut" style="max-width:760px">Visitas a las fichas de ${org ? 'tus servicios' : 'cada servicio'} en la web y la app. Un visitante único es la misma persona aunque abra la ficha varias veces el mismo día. No cuentan los robots ni las visitas ${org ? 'de tu equipo' : 'del proveedor y de V Concierge'}.</p>
    <div class="kpis"><div class="kpi"><b>${nf(sum(V, 'views', today))}</b>visitas hoy</div><div class="kpi"><b>${nf(sum(V, 'views', dd(6)))}</b>últimos 7 días</div>
      <div class="kpi"><b>${nf(sum(V, 'views', dd(29)))}</b>últimos 30 días</div><div class="kpi"><b>${nf(u30)}</b>visitantes únicos (30 días)</div>
      <div class="kpi"><b>${nf(b30)}</b>reservas (30 días)</div><div class="kpi"><b>${pct(b30, u30)}</b>de visitantes que reservan</div></div>
    <h2>Últimos 30 días</h2>${chart}
    <h2>Por servicio</h2>${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Servicio</th>${org ? '' : '<th>Proveedor</th>'}<th class="n">Hoy</th><th class="n">7 días</th><th class="n">30 días</th><th class="n">Únicos (30 días)</th><th class="n">Reservas (30 días)</th><th class="n">Conversión</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td><a href="#/s/${esc(r.x.id)}">${esc(r.x.title_es)}</a>${r.x.status !== 'published' ? ` <span class="mut small">(${esc(SST[r.x.status] || r.x.status)})</span>` : ''}</td>${org ? '' : `<td>${esc(pn(r.x.provider_id))}</td>`}<td class="n">${nf(r.t)}</td><td class="n">${nf(r.w)}</td><td class="n">${nf(r.m)}</td><td class="n">${nf(r.u)}</td><td class="n">${nf(r.b)}</td><td class="n">${pct(r.b, r.u)}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="mut">Todavía no hay servicios.</p>'}
    <h2>Por meses</h2><div class="scroll"><table class="stack"><thead><tr><th>Mes</th><th class="n">Visitas</th><th class="n">Visitantes únicos (suma por días)</th><th class="n">Reservas</th></tr></thead><tbody>
      ${months.map(mrow).map(r => `<tr><td>${esc(mlabel(r.mo))}</td><td class="n">${nf(r.v)}</td><td class="n">${nf(r.u)}</td><td class="n">${nf(r.b)}</td></tr>`).join('')}
    </tbody></table></div>
    ${org ? '<p class="mut small" style="margin-top:14px">Destacar un servicio lo pone entre los primeros del catálogo y de su categoría: puedes hacerlo en Servicios.</p>' : ''}`;
}

// ===== Panel de proveedor =====
async function viewPanel(tab, arg, seq) {
  if (needLogin()) return;
  const orgs = provOrgs();
  if (!orgs.length) return viewProviderSignup();
  const org = orgs[0];
  tab = tab || 'reservas';
  const acc = await orgAcc(org.id);
  if (seq !== renderSeq) return;
  const mgr = ['owner', 'manager'].includes(org.member_role), own = org.member_role === 'owner';
  const T = panelTabs('provider', [['reservas', 'Reservas'], ['calendario', 'Calendario'], ['visitas', 'Visitas'], ['clientes', 'Clientes'], ['opiniones', 'Opiniones'], ...(mgr ? [['servicios', 'Servicios'], ['last-minute', 'Last minute']] : []), ['eventos', 'Eventos'], ...(mgr ? [['liquidaciones', 'Liquidaciones'], ['ventas-web', 'Ventas en tu web'], ['contrato', 'Contrato'], ['empresa', 'Empresa']] : []), ...(mgr ? [['invitar', 'Invitar clientes']] : []), ['equipo', 'Equipo'], ...(own ? [['actividad', 'Registro de actividad']] : []), ['soporte', 'Soporte']], acc);
  if (!mgr && ['servicios', 'servicio', 'last-minute', 'liquidaciones', 'empresa', 'contrato'].includes(tab)) tab = 'reservas';
  if (tab === 'actividad' && !own) tab = 'reservas';
  if (!S.office && hiddenTab('provider', acc, tab)) tab = 'reservas';
  const head = `<h1>${esc(org.trade_name)}</h1>${managerLine(acc)}
    ${org.status === 'pending' ? `<p class="note">Tu empresa está pendiente de aprobación. Ya puedes preparar tus servicios; los publicaremos cuando revisemos tus datos.</p>` : ''}
    ${org.status === 'suspended' ? `<p class="note">Tu empresa está suspendida. Escríbenos para reactivarla.</p>` : ''}
    <nav class="tabs" aria-label="Panel">${T.map(([k, t]) => `<a href="#/panel/${k}"${k === tab || (tab === 'servicio' && k === 'servicios') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (tab === 'actividad') { app.innerHTML = head + '<div id="actb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return activityView($('#actb'), { org: org.id, orgName: org.trade_name }, seq); }
  if (tab === 'last-minute') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return providerLastMinute(org, head, seq); }
  if (tab === 'eventos') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return eventsManager(org.id, head, seq, mgr); }
  if (tab === 'soporte') { app.innerHTML = head + '<div id="spb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return supportBox($('#spb'), org.id, seq); }
  if (tab === 'opiniones') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return providerReviews(org, head, seq); }
  if (tab === 'visitas') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return visitsView(head, seq, org.id); }
  if (tab === 'contrato') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return orgContracts(org, head, seq, acc); }
  if (tab === 'ventas-web') { app.innerHTML = head + '<div id="xsb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return extSalesView($('#xsb'), org.id, seq); }
  if (tab === 'invitar') { app.innerHTML = head + '<div id="plb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return partnerLinkBox($('#plb'), org.id, org.trade_name); }
  if (['calendario', 'liquidaciones', 'clientes', 'equipo'].includes(tab)) { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return ({ calendario: providerCalendar, liquidaciones: providerSettlements, clientes: providerClients, equipo: providerTeam })[tab](org, head, seq, { mgr, own }); }
  if (tab === 'reservas') {
    const bks = await q(sb.from('bookings').select('*').eq('provider_id', org.id).order('starts_at', { ascending: false }));
    const svcs = await q(sb.from('services').select('id,title_es').eq('provider_id', org.id));
    if (seq !== renderSeq) return;
    const sum = k => bks.filter(b => ['paid', 'completed'].includes(b.status)).reduce((a, b) => a + Number(b[k]), 0);
    const pend = bks.filter(b => b.status === 'requested').length;
    app.innerHTML = head + `<div class="kpis">
      <div class="kpi"><b>${pend}</b>por confirmar</div><div class="kpi"><b>${bks.filter(b => ['awaiting_payment', 'paid'].includes(b.status)).length}</b>confirmadas en curso</div>
      <div class="kpi"><b>${eur(sum('total') - sum('hotel_markup'))}</b>vendido (pagado)</div><div class="kpi"><b>${eur(sum('provider_amount'))}</b>para tu empresa</div></div>
      ${bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Servicio</th><th>Fecha</th><th>Cliente</th><th>Estado</th><th class="n">Total</th><th class="n">Para ti</th><th class="n">Acciones</th></tr></thead><tbody>
      ${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(svcs.find(s => s.id === b.service_id)?.title_es)}</td><td>${esc(fdt(b.starts_at))}</td><td>${esc(b.client_name)}</td><td>${st(b.status, BST)}</td><td class="n">${eur(Number(b.total) - Number(b.hotel_markup || 0))}</td><td class="n">${eur(b.provider_amount)}</td>${bookActCell(b, 'provider')}</tr>`).join('')}
      </tbody></table></div>` : '<p class="mut">Todavía no tienes reservas.</p>'}`;
    bindBookActs('provider');
  } else if (tab === 'servicios') {
    const [svcs, fps] = await Promise.all([q(sb.from('services').select(SVC_COLS).eq('provider_id', org.id).order('created_at', { ascending: false })),
      q(sb.from('featured_purchases').select('id,service_id,total,status,starts_at,ends_at,paid_at,invoice_id').eq('org_id', org.id).eq('status', 'paid').order('paid_at', { ascending: false })).catch(() => [])]);
    const pub = svcs.find(s => s.status === 'published');
    const fqOf = (u, n) => pub ? q(sb.rpc('featured_start', { p_service: pub.id, p_unit: u, p_qty: n })).then(r => r[0], () => null) : Promise.resolve(null);
    const [fd, fw, fq] = await Promise.all([fqOf('day', 1), fqOf('week', 1), fqOf('month', 1)]);
    if (seq !== renderSeq) return;
    const featCell = s => s.featured && s.featured_until ? `<span class="feat">Destacado</span> <span class="mut small"><span>hasta</span> ${esc(fdate(s.featured_until))}</span>${s.status === 'published' ? ` <button class="btn ghost sm" data-feat="${esc(s.id)}" type="button">Ampliar</button>` : ''}`
      : s.featured ? '<span class="feat">Destacado</span>'
      : s.status === 'published' ? `<button class="btn sm" data-feat="${esc(s.id)}" type="button">Destacar</button>` : '<span class="mut small">Publícalo para destacarlo</span>';
    app.innerHTML = head + `<div class="box feat-box" style="margin-bottom:20px"><h3 style="margin-top:0"><span class="feat">Destacado</span> Pon tus anuncios los primeros</h3>
      <p style="margin:6px 0">Un anuncio destacado aparece el primero del catálogo y de su categoría, con la marca «Destacado», durante los días que elijas.</p>
      <div class="feat-prices"><div><span class="mut small">Por días</span><b>${eur(fd?.base ?? 15.17)}</b><span class="mut small">+ IVA por día</span></div>
        <div><span class="mut small">Por semanas</span><b>${eur(fw?.base ?? 98)}</b><span class="mut small">+ IVA por semana</span></div>
        <div><span class="mut small">Por meses</span><b>${eur(fq?.base ?? 350)}</b><span class="mut small">+ IVA por mes</span></div></div>
      <p class="mut small" style="margin:6px 0">Pago con tarjeta; la factura te llega a tu panel. Si el anuncio ya está destacado, el periodo nuevo empieza cuando termina el actual. No se renueva solo.</p></div>
      <p><a class="btn" href="#/panel/servicio/nuevo">Añadir servicio</a></p>
      ${svcs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Servicio</th><th>Categoría</th><th>Precio</th><th>Estado</th><th>Destacado</th><th></th></tr></thead><tbody>
      ${svcs.map(s => `<tr><td>${esc(s.title_es)}</td><td>${esc(S.cats.find(c => c.id === s.category_id)?.name_es)}</td><td>${esc(priceTxt(s))}</td><td>${st(s.status, SST)}</td><td>${featCell(s)}</td><td class="n"><a href="#/panel/servicio/${esc(s.id)}">Editar</a> · <a href="#/s/${esc(s.id)}">Ver</a></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="mut">Aún no tienes servicios. Añade el primero.</p>'}
      ${fps.length ? `<h3>Destacados pagados</h3><div class="scroll"><table class="stack"><thead><tr><th>Servicio</th><th>Periodo</th><th>Importe</th><th>Factura</th></tr></thead><tbody>
      ${fps.map(f => `<tr><td>${esc(svcs.find(s => s.id === f.service_id)?.title_es || '')}</td><td>${esc(fdate(f.starts_at))} – ${esc(fdate(f.ends_at))}</td><td>${eur(f.total)}</td><td>${f.invoice_id ? '<a href="#/panel/liquidaciones">Ver en Liquidaciones</a>' : '<span class="mut small">En preparación</span>'}</td></tr>`).join('')}
      </tbody></table></div>` : ''}`;
    // Elegir periodo (15 dic): días (1-29), semanas (1-4) o meses (1-12); el precio exacto lo da featured_start
    $$('[data-feat]').forEach(x => x.onclick = () => {
      const sid = x.dataset.feat, cell = x.parentElement;
      cell.innerHTML = `<div class="feat-pick"><select class="fp-u" aria-label="Periodo"><option value="day">Días</option><option value="week">Semanas</option><option value="month" selected>Meses</option></select>
        <input class="fp-n" type="number" min="1" max="12" value="1" aria-label="Cantidad"> <span class="fp-p mut small"></span>
        <button class="btn sm fp-go" type="button" disabled>Pagar</button> <button class="btn ghost sm fp-x" type="button">Cancelar</button></div>`;
      const u = $('.fp-u', cell), n = $('.fp-n', cell), pr = $('.fp-p', cell), go = $('.fp-go', cell);
      const MAX = { day: 29, week: 4, month: 12 };
      let tick = 0;
      const quote = async () => {
        const my = ++tick; n.max = MAX[u.value];
        const k = Math.max(1, Math.min(MAX[u.value], parseInt(n.value, 10) || 1)); n.value = k;
        go.disabled = true; pr.textContent = '…';
        const r = await q(sb.rpc('featured_start', { p_service: sid, p_unit: u.value, p_qty: k })).then(z => z[0], e => { fail(e); return null; });
        if (my !== tick || !r) return;
        pr.textContent = `${fdate(r.starts_at)} – ${fdate(r.ends_at)} · ${eur(r.base)} + IVA`;
        go.textContent = `Pagar ${eur(r.total)}`; go.disabled = false;
      };
      u.onchange = quote; n.oninput = quote; quote();
      $('.fp-x', cell).onclick = () => render();
      go.onclick = async () => {
        go.disabled = true;
        try {
          if (payBlocked()) throw new Error(NOPAY);
          const { data, error } = await sb.functions.invoke('featured-checkout', { body: { service_id: sid, unit: u.value, qty: Number(n.value) } });
          if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { /* sin detalle */ } throw new Error(m); }
          if (!data?.url) throw new Error('No se ha podido abrir el pago');
          location.href = data.url;
        } catch (e) { fail(e); go.disabled = false; }
      };
    });
  } else if (tab === 'servicio') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await serviceEditor(org, arg === 'nuevo' ? null : arg, head, seq);
  } else if (tab === 'empresa') {
    const priv = await q(sb.from('organization_private').select('*').eq('org_id', org.id).maybeSingle());
    if (seq !== renderSeq) return;
    app.innerHTML = head + orgForm(org, priv || {}) + `<p class="mut small">Comisión de V Concierge: ${priv?.commission_pct != null ? Number(priv.commission_pct) + ' %' : 'la de su categoría'}. Cobros: ${priv?.stripe_charges_enabled ? 'Stripe conectado' : 'pendiente de conectar Stripe'}.</p>`;
    $('#of').onsubmit = async ev => { ev.preventDefault(); try { await saveOrg(org.id); toast('Datos guardados'); await loadUser(); render(); } catch (e) { fail(e); } };
  }
}

function orgForm(o, p) {
  return `<form class="form" id="of">
    <fieldset><legend>Ficha pública</legend>
      <label>Nombre comercial<input id="o-name" required minlength="2" value="${esc(o.trade_name)}"></label>
      <label>Localidad<input id="o-city" value="${esc(o.city)}"></label>
      <label>Presentación (español)<textarea id="o-des">${esc(o.description_es)}</textarea></label>
      <label>Presentación (inglés)<textarea id="o-den">${esc(o.description_en)}</textarea></label></fieldset>
    <fieldset><legend>Datos fiscales y de contacto (privados)</legend><div class="grid2">
      <label>Razón social<input id="o-legal" value="${esc(p.legal_name)}"></label><label>NIF / CIF<input id="o-tax" value="${esc(p.tax_id)}"></label>
      <label>Email de facturación<input id="o-mail" type="email" value="${esc(p.billing_email)}"></label><label>Teléfono<input id="o-tel" type="tel" value="${esc(p.phone)}"></label>
      <label>Dirección<input id="o-addr" value="${esc(p.address)}"></label><label>Código postal<input id="o-cp" value="${esc(p.postal_code)}"></label>
      <label>País<select id="o-country">${COUNTRIES.map(([k, t]) => `<option value="${k}"${(p.country || 'ES') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <p class="mut small">Con estos datos te facturamos la comisión. Si tu empresa está en otro país de la UE, pon como NIF tu NIF-IVA con el código del país (por ejemplo, FR12345678901).</p></fieldset>
    <button class="btn">${o.id ? 'Guardar' : 'Dar de alta mi empresa'}</button></form>`;

}
async function saveOrg(id, kind = 'provider') {
  const v = k => $('#' + k).value.trim() || null;
  const pub = { trade_name: v('o-name'), city: v('o-city'), description_es: v('o-des'), description_en: v('o-den') };
  if (!id) id = (await q(sb.from('organizations').insert({ ...pub, kind, destination_id: DESTINATION }).select('id').single())).id;
  else await q(sb.from('organizations').update(pub).eq('id', id));
  await q(sb.from('organization_private').update({ legal_name: v('o-legal'), tax_id: v('o-tax'), billing_email: v('o-mail'), phone: v('o-tel'), address: v('o-addr'), postal_code: v('o-cp'), ...($('#o-country') ? { country: $('#o-country').value } : {}) }).eq('org_id', id));
  return id;
}
function viewProviderSignup() {
  app.innerHTML = `<h1>Trabaja con V Concierge</h1><p class="mut" style="max-width:640px">Presenta tu empresa y tus servicios a una clientela internacional de alto nivel. Revisamos cada propuesta y, una vez aprobada, tus servicios se publican en la web y en la app. Solo pagas una comisión por cada reserva.</p>` + orgForm({}, {}) + `<p class="mut small" style="margin-top:18px">¿Eres una agencia, un hotel o una empresa que reserva para sus clientes? <a href="#/empresa">Alta como empresa cliente</a>.</p>`;
  $('#of').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#of .btn'); b.disabled = true;
    try { await saveOrg(null); await loadUser(); toast('Empresa dada de alta. Ahora añade tus servicios.'); location.hash = '#/panel/servicios'; }
    catch (e) { fail(e); b.disabled = false; }
  };
}

async function serviceEditor(org, id, head, seq) {
  await loadCatalog();
  let s = { category_id: S.cats[0]?.id, open_from: S.cats[0]?.open_from, open_to: S.cats[0]?.open_to, price_unit: S.cats[0]?.default_unit || 'service', booking_mode: 'on_request', exclusive: !!S.cats[0]?.exclusive_by_default, extras: [], status: 'draft', min_units: 1 };
  let media = [], prices = [], blocks = [], arv = {};
  if (id) {
    s = await q(sb.from('services').select(SVC_COLS).eq('id', id).single());
    arv = (await q(sb.from('service_arrival').select('*').eq('service_id', id).maybeSingle()).catch(() => null)) || {};
    [media, prices, blocks] = await Promise.all([
      q(sb.from('service_media').select('*').eq('service_id', id).order('sort')),
      q(sb.from('service_prices').select('*').eq('service_id', id).order('starts_on')),
      q(sb.from('availability_blocks').select('*').eq('service_id', id).order('starts_at'))]);
  }
  if (seq !== renderSeq) return;
  const opt = (map, cur) => Object.entries(map).map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(t)}</option>`).join('');
  app.innerHTML = head + `<p><a href="#/panel/servicios">← Servicios</a></p><h2>${id ? 'Editar servicio' : 'Nuevo servicio'} ${id ? st(s.status, SST) : ''}</h2>
  <form class="form" id="sf">
    <fieldset><legend>Ficha</legend>
      <label>Categoría<select id="f-cat">${S.cats.map(c => `<option value="${esc(c.id)}"${c.id === s.category_id ? ' selected' : ''}>${esc(c.name_es)}</option>`).join('')}</select></label>
      <label>Nombre (español)<input id="f-tes" required minlength="3" maxlength="140" value="${esc(s.title_es)}"></label>
      <label>Nombre (inglés)<input id="f-ten" maxlength="140" value="${esc(s.title_en)}"></label>
      <label>Descripción (español)<textarea id="f-des">${esc(s.description_es)}</textarea></label>
      <label>Descripción (inglés)<textarea id="f-den">${esc(s.description_en)}</textarea></label>
      <p class="mut small">Al guardar, el nombre, la descripción y los extras se traducen solos a los otros 13 idiomas de la web. Si cambias el texto, se vuelven a traducir.</p>
      <label>Zona o punto de encuentro<input id="f-zone" value="${esc(s.zone)}"></label></fieldset>
    <fieldset><legend>Precio y reserva</legend><div class="grid2">
      <label>Precio desde (€)<input id="f-price" type="number" min="0" step="0.01" required value="${esc(s.price_from ?? '')}"></label>
      ${isAdmin() ? `<label>IVA del servicio<select id="f-vat"><option value="">El de la categoría</option>${[0, 4, 10, 21].map(x => `<option value="${x}"${s.vat_pct != null && Number(s.vat_pct) === x ? ' selected' : ''}>${x} %</option>`).join('')}</select></label>`
        : `<p class="mut small"><span>Precio con IVA incluido. IVA del servicio:</span> ${esc(String(s.vat_pct ?? S.cats?.find(c => c.id === s.category_id)?.vat_pct ?? 21))} % · <span>la comisión de V Concierge se calcula sobre el precio sin IVA. Si el IVA no es correcto, escríbenos.</span></p>`}
      <label>Por<select id="f-unit">${opt(UNIT, s.price_unit)}</select></label>
      <label>Mínimo de unidades<input id="f-min" type="number" min="0.5" step="0.5" value="${esc(s.min_units ?? 1)}"></label>
      <label>Capacidad máxima (personas)<input id="f-cap" type="number" min="1" value="${esc(s.capacity ?? '')}"></label>
      <label>Forma de reserva<select id="f-mode">${opt({ on_request: 'Confirmo yo cada reserva', instant: 'Reserva inmediata' }, s.booking_mode)}</select></label></div>
      <div class="grid2"><label>Reservas desde (hora)<input type="time" id="f-of" step="900" value="${esc((s.open_from || '').slice(0, 5))}"></label><label>Reservas hasta (hora)<input type="time" id="f-ot" step="900" value="${esc((s.open_to || '').slice(0, 5))}"></label></div>
      <p class="mut small" style="margin-top:-6px">Vacío: a cualquier hora. Si «hasta» es menor que «desde», el horario cruza la medianoche (por ejemplo, 22:00 – 05:00). No se aplica a servicios por noche o por día.</p>
      <label class="chk"><input type="checkbox" id="f-fix"${Array.isArray(s.start_times) && s.start_times.length ? ' checked' : ''}>Hora de inicio fija por programación (el cliente no elige la hora)</label>
      <label id="f-fixw" ${Array.isArray(s.start_times) && s.start_times.length ? '' : 'hidden'}>Horas de inicio (separadas por comas)<input id="f-fixt" placeholder="10:00, 16:00" value="${esc((s.start_times || []).map(t => String(t).slice(0, 5)).join(', '))}"></label>
      <p class="mut small" style="margin-top:-6px">Para salidas de barco, excursiones, cenas con espectáculo… Con una sola hora, el servicio empieza siempre a esa hora; con varias, el cliente elige una de ellas. Sin marcar, el cliente elige la hora dentro del horario de reserva.</p>
      <fieldset class="small" style="margin:0 0 14px"><legend>Llegada y contacto</legend>
        <p class="mut small" style="margin-top:0">Solo lo ve el cliente con reserva: la dirección y el mapa al confirmarla; cómo llegar, quién le recibe y los detalles cuando la paga. Le llega por email, aviso en el móvil y WhatsApp, y queda en su reserva.</p>
        <label>Dirección o punto de encuentro<input id="f-ad" maxlength="300" value="${esc(arv.address || '')}" placeholder="Marina Botafoch, pantalán 4, Ibiza"></label>
        <label>Enlace del mapa (opcional)<input id="f-am" type="url" maxlength="500" value="${esc(arv.maps_url || '')}" placeholder="https://maps.app.goo.gl/…"></label>
        <label>Cómo llegar<textarea id="f-ah" maxlength="1500" placeholder="Aparcamiento, acceso, a quién preguntar al llegar…">${esc(arv.how_to_get_es || '')}</textarea></label>
        <label>Cómo llegar (inglés)<textarea id="f-ahe" maxlength="1500">${esc(arv.how_to_get_en || '')}</textarea></label>
        <div class="grid2"><label>Quién recibe al cliente<input id="f-acn" maxlength="120" value="${esc(arv.contact_name || '')}" placeholder="Nombre"></label><label>Cargo<input id="f-acr" maxlength="120" value="${esc(arv.contact_role || '')}" placeholder="Capitán, jefe de sala, anfitrión…"></label></div>
        <label>Teléfono de contacto el día del servicio<input id="f-acp" type="tel" maxlength="25" value="${esc(arv.contact_phone || '')}" placeholder="+34 600 000 000"></label>
        <label>Detalles para el cliente<textarea id="f-an" maxlength="1500" placeholder="Código de vestimenta, qué traer, hora de llegada recomendada…">${esc(arv.notes_es || '')}</textarea></label>
        <label>Detalles (inglés)<textarea id="f-ane" maxlength="1500">${esc(arv.notes_en || '')}</textarea></label></fieldset>
      ${isAdmin() ? `<fieldset class="small" style="margin:0 0 14px" id="f-xw"${s.category_id === 'vip-tables' ? '' : ' hidden'}><legend>Oficina · mesas VIP que el sitio solo vende en su web</legend>
        <label>Cómo se reserva<select id="f-xm">${opt({ '': 'En V Concierge (normal)', agent: 'Lo reserva el concierge como agencia', code: 'Enlace a su web con nuestro código', direct: 'Su propia web, con comisión (mínimo 5 %)' }, s.external_mode || '')}</select></label>
        <label>Enlace de reserva con el código de V Concierge ya incluido<input id="f-xu" type="url" placeholder="https://…?aff=…" value="${esc(s.external_url || '')}"></label>
        <label>Código de afiliado de V Concierge<input id="f-xc" maxlength="80" value="${esc(s.external_code || '')}"></label>
        <label>Comisión sobre ventas en su web (%)<input id="f-xp" type="number" min="5" max="50" step="0.5" value="${esc(s.external_commission_pct ?? 5)}"></label>
        <p class="mut small">«Su propia web»: el cliente compra en la web del proveedor y V Concierge cobra la comisión indicada (mínimo 5 %) sobre esas ventas; el proveedor las declara cada mes en su panel y se facturan. Los otros dos, solo con la comisión pactada por contrato. «Como agencia»: el cliente pide a su concierge y nunca sale de V Concierge. «Enlace con código»: cada salida queda registrada para cruzarla con la liquidación del proveedor.</p></fieldset>` : ''}
      ${!isAdmin() ? (['agent', 'code'].includes(s.external_mode) ? `<p class="note small" id="f-xw"${s.category_id === 'vip-tables' ? '' : ' hidden'}>Las reservas de este servicio las gestiona la oficina de V Concierge según vuestro contrato. Para cambiarlo, escríbenos.</p>` : `<fieldset class="small" style="margin:0 0 14px" id="f-xw"${s.category_id === 'vip-tables' ? '' : ' hidden'}><legend>Venta en tu propia web</legend>
        <label class="chk"><input type="checkbox" id="f-pd"${s.external_mode === 'direct' ? ' checked' : ''}>Mis clientes reservan o compran en mi web de entradas o reservas</label>
        <label id="f-pdw"${s.external_mode === 'direct' ? '' : ' hidden'}>Enlace de tu página de venta<input id="f-pdu" type="url" placeholder="https://…" value="${esc(s.external_mode === 'direct' ? s.external_url || '' : '')}"></label>
        <div id="f-pdx"${s.external_mode === 'direct' ? '' : ' hidden'}><p class="note small" style="margin:6px 0"><span>Mostramos tu ficha a nuestros clientes y, al pulsar «Comprar», los llevamos a tu web con un código de seguimiento. Por cada venta que venga de V Concierge pagas una comisión del</span> <b>${esc(Number(s.external_commission_pct ?? 5))} %</b> <span>(mínimo 5 %) sobre el importe vendido. Cada mes declaras esas ventas en «Ventas en tu web» y te las facturamos.</span></p>
        <label class="chk"><input type="checkbox" id="f-pdt"${s.external_terms_accepted_at ? ' checked' : ''}>Acepto la comisión de V Concierge sobre las ventas que lleguen desde la plataforma y declararlas cada mes</label></div>
        <p class="mut small">Cada cambio del enlace lo revisa la oficina antes de publicarse.</p></fieldset>`) : ''}
      <label class="chk"><input type="checkbox" id="f-exc"${s.exclusive ? ' checked' : ''}>Solo admite una reserva a la vez (villa, barco o coche concretos)</label>
      <label>Extras: uno por línea, «nombre | precio», y «| día» si se cobra por cada día<textarea id="f-ext" placeholder="Chef a bordo | 450&#10;Patrón | 250 | día&#10;Paddle surf | 60">${esc((s.extras || []).map(e => `${e.name} | ${e.price ?? 0}${e.per_day ? ' | día' : ''}`).join('\n'))}</textarea></label>
      <label>Fianza (€, 0 = sin fianza)<input id="f-dep" type="number" min="0" step="100" value="${esc(s.deposit_amount ?? (DEP_DEFAULT[s.category_id]?.[0] || 0))}"></label>
      <label>Código de establecimiento en SES.HOSPEDAJES (alojamientos)<input id="f-ses" maxlength="10" pattern="[0-9A-Za-z]{1,10}" value="${esc(s.ses_code || '')}"></label>
      <p class="mut small" style="margin-top:-6px">Te lo da el Ministerio del Interior al registrar el alojamiento en SES.HOSPEDAJES. Hace falta para el parte de viajeros.</p>
      <fieldset class="small" style="margin:0 0 14px"><legend>Documentos que pides al cliente</legend>${Object.entries(DOCS).map(([k, t]) => `<label class="chk"><input type="checkbox" class="f-doc" value="${k}"${(s.required_docs || (id ? [] : DEP_DEFAULT[s.category_id]?.[1] || [])).includes(k) ? ' checked' : ''}>${t}</label>`).join('')}
        <p class="mut small">La fianza se retiene en la tarjeta del cliente (no se cobra) en los 6 días anteriores al servicio. Validas los documentos, registras la entrega y la devolución y liberas la fianza o cobras daños desde cada reserva.</p></fieldset>
      <label>Política de cancelación<select id="f-cp">${opt({ standard: POL.standard, moderate: POL.moderate, strict: POL.strict }, s.cancel_policy || 'standard')}</select></label>
      <ul class="mut small" id="f-cp-info" style="margin-top:-6px">${['standard', 'moderate', 'strict'].map(k => `<li><b>${POL[k]}:</b> <span>${POLPROV[k]}</span></li>`).join('')}</ul><p class="mut small">Al cliente, V Concierge le aplica en todas las reservas un mínimo de gastos: 50 % con menos de 48 h y 100 % con menos de 24 h. Tú cobras según tu política; la diferencia es para V Concierge.</p>
      <p class="mut small">Se aplica sola cuando cancela el cliente y los gastos entran en tu liquidación. Si cancelas tú o V Concierge, el cliente recupera todo. Las reservas ya hechas mantienen la política con la que se hicieron.</p>
      <label>Condiciones adicionales (opcional)<textarea id="f-can" placeholder="Por ejemplo: con mal tiempo se cambia la fecha sin coste">${esc(s.cancellation_policy)}</textarea></label></fieldset>
    <label>Estado<select id="f-st">${opt({ draft: 'Borrador', pending_review: s.status === 'published' ? 'Publicado' : 'Enviar a revisión', archived: 'Archivado' }, s.status === 'published' ? 'pending_review' : s.status)}</select></label>
    <div class="row"><button class="btn" id="f-go">Guardar</button>${id ? `<button type="button" class="btn bad" id="f-del">Borrar servicio</button>` : ''}</div>
  </form>
  ${id ? `<div class="form" style="margin-top:28px">
    <fieldset><legend>Fotos y vídeo</legend><div class="thumbs">${media.map(m => `<figure>${isVid(m.storage_path) ? `<video src="${esc(pubUrl('service-media', m.storage_path))}#t=0.5" preload="metadata" muted playsinline></video><span class="vtag">▶</span>` : `<img src="${esc(pubUrl('service-media', m.storage_path))}" alt="">`}<button data-dm="${esc(m.id)}" aria-label="Quitar">×</button></figure>`).join('') || '<span class="mut small">Sin fotos todavía.</span>'}</div>
      <label>Añadir fotos o un vídeo<input type="file" id="f-img" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" multiple></label>
      <p class="mut small" style="margin-top:-6px">Fotos: JPG, PNG o WebP, hasta 8 MB. Vídeo: uno por servicio, MP4 o MOV, hasta 60 segundos y 50 MB. El vídeo sale en la ficha con la primera foto de portada y solo se descarga si el cliente lo reproduce. Si grabas con iPhone, usa el formato «Más compatible» (Ajustes › Cámara › Formatos).</p></fieldset>
    <fieldset><legend>Precios por temporada</legend>
      ${prices.map(p => `<div class="row small" style="margin-bottom:8px">${esc(fdate(p.starts_on))} – ${esc(fdate(p.ends_on))}: <b>${eur(p.price)}</b> ${esc(p.label)} <button class="btn ghost sm" data-dp="${esc(p.id)}">Quitar</button></div>`).join('') || '<p class="mut small">Sin precios especiales: se usa el precio desde.</p>'}
      <div class="grid2"><label>Desde<input type="date" id="p-a"></label><label>Hasta<input type="date" id="p-b"></label><label>Precio (€)<input type="number" id="p-v" min="0" step="0.01"></label><label>Nombre<input id="p-l" placeholder="Temporada alta"></label></div>
      <button class="btn ghost sm" id="p-add" type="button">Añadir precio</button></fieldset>
    <fieldset><legend>Calendario: fechas bloqueadas</legend>
      ${blocks.map(x => `<div class="row small" style="margin-bottom:8px">${esc(fdt(x.starts_at))} – ${esc(fdt(x.ends_at))} ${esc(x.reason)} <button class="btn ghost sm" data-db="${esc(x.id)}">Quitar</button></div>`).join('') || '<p class="mut small">No hay fechas bloqueadas.</p>'}
      <div class="grid2"><label>Desde<input type="date" id="b-a"></label><label>Hasta (incluido)<input type="date" id="b-b"></label><label>Motivo<input id="b-r" placeholder="Mantenimiento, uso propio…"></label></div>
      <button class="btn ghost sm" id="b-add" type="button">Bloquear fechas</button></fieldset></div>` : ''}`;
  $('#f-fix').onchange = e => { $('#f-fixw').hidden = !e.target.checked; };
  $('#f-cat').addEventListener('change', e => { const w = $('#f-xw'); if (w) w.hidden = e.target.value !== 'vip-tables'; });
  $('#f-pd')?.addEventListener('change', e => { $('#f-pdw').hidden = $('#f-pdx').hidden = !e.target.checked; if (e.target.checked) $('#f-pdu').focus(); });
  $('#f-cat').onchange = e => { const c = S.cats.find(x => x.id === e.target.value); if (c && !id) { $('#f-unit').value = c.default_unit; $('#f-exc').checked = c.exclusive_by_default; { const dd = DEP_DEFAULT[c.id]; $('#f-dep').value = dd?.[0] || 0; $$('.f-doc').forEach(x => { x.checked = (dd?.[1] || []).includes(x.value); }); } $('#f-of').value = (c.open_from || '').slice(0, 5); $('#f-ot').value = (c.open_to || '').slice(0, 5); } };
  $('#sf').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#f-go'); b.disabled = true;
    const v = k => $('#' + k).value.trim();
    const fixTimes = () => { if (!$('#f-fix').checked) return null; const t = [...new Set(v('f-fixt').split(/[,;\s]+/).map(x => x.replace('.', ':')).filter(x => /^([01]?\d|2[0-3]):[0-5]\d$/.test(x)).map(x => x.padStart(5, '0')))].sort();
      return t.length ? t.slice(0, 12) : 'BAD'; };
    const extras = v('f-ext').split('\n').map(l => l.split('|')).filter(p => p[0].trim()).map(([n, p, d]) => ({ name: n.trim().slice(0, 80), price: Math.max(0, Number((p || '0').replace(',', '.')) || 0), ...(/^\s*(d[ií]a|day|diario)\s*$/i.test(d || '') ? { per_day: true } : {}) }));
    const row = { provider_id: org.id, destination_id: DESTINATION, category_id: v('f-cat'), title_es: v('f-tes'), title_en: v('f-ten') || null, description_es: v('f-des') || null, description_en: v('f-den') || null,
      zone: v('f-zone') || null, price_from: Number(v('f-price')) || 0, price_unit: v('f-unit'), min_units: Number(v('f-min')) || 1, capacity: v('f-cap') ? Number(v('f-cap')) : null,
      booking_mode: v('f-mode'), exclusive: $('#f-exc').checked, extras, open_from: v('f-of') || null, open_to: v('f-ot') || null, start_times: fixTimes(), cancellation_policy: v('f-can') || null, cancel_policy: v('f-cp') || 'standard', deposit_amount: Number(v('f-dep') || 0), ses_code: v('f-ses') || null, required_docs: $$('.f-doc').filter(x => x.checked).map(x => x.value), status: v('f-st') };
    if (row.start_times === 'BAD') return toast('Escribe al menos una hora de inicio, por ejemplo 10:00', true);
    if (isAdmin() && $('#f-vat')) row.vat_pct = v('f-vat') === '' ? null : Number(v('f-vat'));
    if (isAdmin() && $('#f-xm')) { const vip = row.category_id === 'vip-tables'; row.external_mode = vip ? v('f-xm') || null : null; if (!vip) { row.external_url = null; row.external_code = null; } else { row.external_url = v('f-xu') || null; row.external_code = v('f-xc') || null;
      if (row.external_mode === 'code' && (!row.external_url || !row.external_code)) return toast('Para «enlace con código» pon el enlace y el código de V Concierge', true);
      if (row.external_mode === 'direct') { if (!row.external_url) return toast('Pon el enlace de la web de venta del proveedor', true); row.external_code = null; }
      if (row.external_url && !/^https:\/\//.test(row.external_url)) return toast('El enlace tiene que empezar por https://', true); }
      const xp = Number(v('f-xp') || 5); if (!(xp >= 5 && xp <= 50)) return toast('La comisión sobre ventas en su web va del 5 % al 50 %', true); row.external_commission_pct = xp; }
    if (!isAdmin() && $('#f-pd')) { const on = $('#f-pd').checked && row.category_id === 'vip-tables', u = v('f-pdu');
      if (on && !/^https:\/\/[^\s]+\.[^\s]+/.test(u)) return toast('Pon el enlace de tu página de venta; tiene que empezar por https://', true);
      if (on && !$('#f-pdt').checked) return toast('Para vender en tu web tienes que aceptar la comisión de V Concierge sobre esas ventas', true);
      row.external_mode = on ? 'direct' : null; row.external_url = on ? u : null; if (on) row.external_terms_accepted_at = s.external_terms_accepted_at || new Date().toISOString(); }
    if (id && s.status === 'published' && row.status === 'pending_review') row.status = 'published'; // seguir publicado al editar
    try {
      if (id) await q(sb.from('services').update(row).eq('id', id));
      else { const n = await q(sb.from('services').insert(row).select('id').single()); id = n.id; }
      const av = k => ($('#' + k)?.value || '').trim() || null;
      const arow = { service_id: id, address: av('f-ad'), maps_url: av('f-am'), how_to_get_es: av('f-ah'), how_to_get_en: av('f-ahe'), contact_name: av('f-acn'), contact_role: av('f-acr'), contact_phone: av('f-acp'), notes_es: av('f-an'), notes_en: av('f-ane'), updated_at: new Date().toISOString() };
      if (Object.entries(arow).some(([k, x]) => !['service_id', 'updated_at'].includes(k) && x) || arv.service_id) {
        try { await q(sb.from('service_arrival').upsert(arow)); } catch (er) { fail(er, 'Servicio guardado, pero revisa «Llegada y contacto»: el enlace del mapa debe empezar por https:// y el teléfono solo lleva números'); b.disabled = false; return; }
      }
      toast(row.status === 'pending_review' ? 'Guardado y enviado a revisión' : 'Servicio guardado');
      S.catalog = null; location.hash = '#/panel/servicio/' + id; render();
    } catch (e) { fail(e); b.disabled = false; }
  };
  $('#f-del')?.addEventListener('click', async e => {
    if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Pulsa otra vez para borrar'; return; }
    try { await q(sb.from('services').delete().eq('id', id)); S.catalog = null; toast('Servicio borrado'); location.hash = '#/panel/servicios'; } catch (er) { fail(er, 'No se puede borrar un servicio con reservas: archívalo'); }
  });
  $('#f-img')?.addEventListener('change', async e => {
    const files = [...e.target.files]; let n = media.length, hasVid = media.some(m => isVid(m.storage_path));
    const dur = f => new Promise(res => { const v = document.createElement('video'), u = URL.createObjectURL(f); v.preload = 'metadata';
      v.onloadedmetadata = () => { URL.revokeObjectURL(u); res(v.duration); }; v.onerror = () => { URL.revokeObjectURL(u); res(NaN); }; v.src = u; });
    for (const f of files) {
      const vid = /^video\//.test(f.type) || /\.(mp4|mov|webm)$/i.test(f.name);
      if (vid) {
        if (hasVid) { toast('Este servicio ya tiene un vídeo. Quita el anterior para subir otro.', true); continue; }
        if (f.size > 50 * 1024 * 1024) { toast(`${f.name} pesa más de 50 MB`, true); continue; }
        const d = await dur(f); if (d > 61) { toast(`${f.name} dura más de 60 segundos`, true); continue; }
        hasVid = true;
      } else if (f.size > 8 * 1024 * 1024) { toast(`${f.name} pesa más de 8 MB`, true); continue; }
      const ext = (f.name.split('.').pop() || (vid ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (vid) toast('Subiendo el vídeo…');
      const path = `${org.id}/${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      try {
        await q(sb.storage.from('service-media').upload(path, f, { contentType: f.type || (vid ? 'video/mp4' : 'image/jpeg'), upsert: false }));
        await q(sb.from('service_media').insert({ service_id: id, storage_path: path, sort: n++, alt_es: s.title_es }));
      } catch (er) { fail(er); }
    }
    S.catalog = null; render();
  });
  $$('[data-dm]').forEach(x => x.onclick = async () => {
    const m = media.find(y => y.id === x.dataset.dm);
    try { await q(sb.from('service_media').delete().eq('id', m.id)); await sb.storage.from('service-media').remove([m.storage_path]); S.catalog = null; render(); } catch (e) { fail(e); }
  });
  $('#p-add')?.addEventListener('click', async () => {
    const a = $('#p-a').value, bb = $('#p-b').value, pv = $('#p-v').value;
    if (!a || !bb || bb < a || pv === '') return toast('Indica fechas y precio', true);
    try { await q(sb.from('service_prices').insert({ service_id: id, starts_on: a, ends_on: bb, price: Number(pv), label: $('#p-l').value.trim() || null })); render(); } catch (e) { fail(e); }
  });
  $$('[data-dp]').forEach(x => x.onclick = async () => { try { await q(sb.from('service_prices').delete().eq('id', x.dataset.dp)); render(); } catch (e) { fail(e); } });
  $('#b-add')?.addEventListener('click', async () => {
    const a = $('#b-a').value, bb = $('#b-b').value;
    if (!a || !bb || bb < a) return toast('Indica las fechas', true);
    const end = new Date(bb + 'T00:00'); end.setDate(end.getDate() + 1);
    try { await q(sb.from('availability_blocks').insert({ service_id: id, starts_at: new Date(a + 'T00:00').toISOString(), ends_at: end.toISOString(), reason: $('#b-r').value.trim() || null })); render(); } catch (e) { fail(e); }
  });
  $$('[data-db]').forEach(x => x.onclick = async () => { try { await q(sb.from('availability_blocks').delete().eq('id', x.dataset.db)); render(); } catch (e) { fail(e); } });
}

// ===== Registro de actividad (17 dic) =====
// Cuentas (proveedor o empresa): lo ven el titular y su gestor comercial. Plataforma: solo el propietario, con verificación en dos pasos.
// El registro solo se añade: nadie puede cambiarlo ni borrarlo (base de datos).
const ACT_T = { org_collections: 'Colección privada', collection_services: 'Servicio de la colección', services: 'Servicio', bookings: 'Reserva', requests: 'Solicitud', invoices: 'Factura', organizations: 'Datos de la empresa', organization_private: 'Condiciones de la empresa', user_roles: 'Permisos', organization_members: 'Equipo', last_minute_offers: 'Oferta last minute', memberships: 'Membresía', member_credit: 'Saldo de cliente', concierges: 'Concierge', client_concierge: 'Concierge asignado', promo_codes: 'Código promocional', concierge_messages: 'Mensaje del concierge', payouts: 'Liquidación', events: 'Evento', ticket_orders: 'Pedido de entradas', ticket_types: 'Tipo de entrada', support_tickets: 'Soporte', sales_reps: 'Comercial', crm_contracts: 'Contrato', crm_accounts: 'Cuenta comercial', employees: 'Empleado', leave_requests: 'Ausencia', expenses: 'Gasto', reviews: 'Opinión', review_reports: 'Denuncia de opinión', booking_handover: 'Entrega o devolución', trips: 'Viaje', proposals: 'Propuesta', office_threads: 'Conversación', billing_settings: 'Facturación', service_media: 'Foto', service_prices: 'Precio por temporada', availability_blocks: 'Bloqueo de calendario', company_clients: 'Cliente', org_invites: 'Invitación', booking_documents: 'Documento de reserva', auth: 'Acceso' };
const ACT_A = { insert: 'Creó', update: 'Cambió', delete: 'Borró', login: 'Entró en la web' };
const ACT_F = { status: 'estado', price: 'precio', price_from: 'precio', total: 'total', title_es: 'título', title_en: 'título en inglés', description_es: 'descripción', description_en: 'descripción en inglés', starts_at: 'fecha', ends_at: 'fecha de fin', starts_on: 'desde', ends_on: 'hasta', guests: 'personas', notes: 'notas', extras: 'extras', capacity: 'capacidad', cancel_policy: 'cancelación', commission_pct: 'comisión', markup_pct: 'suplemento', hotel_markup: 'suplemento', member_role: 'rol', email: 'email', phone: 'teléfono', name: 'nombre', surname: 'apellidos', label: 'nombre', reason: 'motivo', reply: 'respuesta', featured: 'destacado', trade_name: 'nombre comercial', legal_name: 'razón social', tax_id: 'NIF', address: 'dirección', iban: 'IBAN', deposit_amount: 'fianza', storage_path: 'archivo', sort: 'orden', quantity: 'cantidad', room: 'habitación', reference: 'referencia', paid_at: 'pago', cancelled_at: 'cancelación', refund_amount: 'reembolso' };
const actDevice = () => { const u = navigator.userAgent;
  const b = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Navegador';
  const o = /iPhone|iPad/.test(u) ? 'iPhone o iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : '';
  return (window.Capacitor?.isNativePlatform?.() ? 'App · ' : '') + b + (o ? ' · ' + o : ''); };
const actWhat = r => { const f = (r.changed || []).map(k => ACT_F[k] ? tx(ACT_F[k]) : k.replace(/_/g, ' ')); const uniq = [...new Set(f)];
  return r.action === 'login' ? (r.label || '') : [r.label, r.action === 'update' && uniq.length ? `(${uniq.slice(0, 5).join(', ')}${uniq.length > 5 ? ` y ${uniq.length - 5} más` : ''})` : ''].filter(Boolean).join(' '); };

async function activityView(box, opt, seq) {
  // opt: { org, orgName } para una cuenta · { platform: true } para el registro completo
  const P = opt.platform;
  const st = { rows: [], before: null, done: false };
  const ppl = P ? [] : await q(sb.rpc('org_activity_people', { p_org: opt.org })).catch(() => []);
  const orgs = P ? await q(sb.from('organizations').select('id,trade_name,kind').order('trade_name')) : [];
  if (seq !== renderSeq) return;
  const tables = Object.entries(ACT_T).sort((a, b) => tx(a[1]).localeCompare(tx(b[1])));
  box.innerHTML = `<p class="mut" style="max-width:780px">${P ? 'Todo lo que se hace en V Concierge: tu equipo, proveedores, empresas y clientes. Solo tú puedes ver este registro, y nadie puede cambiarlo ni borrarlo.' : 'Lo que hace cada persona de tu cuenta en V Concierge. Solo lo ven el titular de la cuenta y su gestor en V Concierge, y nadie puede cambiarlo ni borrarlo.'}</p>
    <form class="form act-f" id="actf" novalidate><div class="grid4">
      ${P ? `<label>Quién<select id="af-scope"><option value="all">Todos</option><option value="team">Equipo de V Concierge</option><option value="orgs">Proveedores y empresas</option><option value="clients">Clientes</option><option value="system">Automático (sistema)</option></select></label>
        <label>Cuenta<select id="af-org"><option value="">Todas</option>${orgs.map(o => `<option value="${esc(o.id)}">${esc(o.trade_name)} · ${o.kind === 'provider' ? 'Proveedor' : 'Empresa'}</option>`).join('')}</select></label>`
      : `<label>Persona<select id="af-actor"><option value="">Todas</option>${ppl.map(p => `<option value="${esc(p.user_id)}">${esc(p.name)}${p.member_role === 'owner' ? ' · Titular' : ''}</option>`).join('')}</select></label>`}
      <label>Tipo<select id="af-t"><option value="">Todo</option>${tables.map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <label>Desde<input type="date" id="af-from"></label><label>Hasta<input type="date" id="af-to"></label></div>
      <p><button class="btn sm" type="submit">Ver</button> <button class="btn ghost sm" type="button" id="af-csv">Descargar CSV</button></p></form>
    <div id="act-l"><p class="mut vc-load" role="status">Cargando…</p></div>`;
  const val = id => box.querySelector(id)?.value || null;
  const params = () => { const f = val('#af-from'), t = val('#af-to');
    return { from: f ? new Date(f + 'T00:00').toISOString() : null, to: t ? new Date(new Date(t + 'T00:00').getTime() + 864e5).toISOString() : null }; };
  const load = async more => {
    const { from, to } = params(), tbl = val('#af-t');
    const rows = P
      ? await q(sb.rpc('platform_activity', { p_scope: val('#af-scope') || 'all', p_org: val('#af-org'), p_actor: null, p_table: tbl, p_from: from, p_to: to, p_limit: 300, p_before: more ? st.before : null }))
      : await q(sb.rpc('org_activity', { p_org: opt.org, p_actor: val('#af-actor'), p_from: from, p_to: to, p_limit: 300, p_before: more ? st.before : null }));
    const list = P || !tbl ? rows : rows.filter(r => r.table_name === tbl);
    st.rows = more ? st.rows.concat(list) : list; st.before = rows.length ? rows[rows.length - 1].id : st.before; st.done = rows.length < 300;
    paint();
  };
  const paint = () => {
    const L = box.querySelector('#act-l');
    if (!st.rows.length) { L.innerHTML = '<p class="note">No hay actividad con estos filtros.</p>'; return; }
    L.innerHTML = `<div class="scroll"><table class="stack act"><thead><tr><th>Fecha y hora</th><th>Persona</th>${P ? '<th>Cuenta</th>' : ''}<th>Acción</th><th>Sobre</th><th>Detalle</th></tr></thead><tbody>
      ${st.rows.map((r, i) => `<tr><td>${esc(fdt(r.at))}</td><td>${r.actor_id ? `${esc(r.actor_name || '')}${r.actor_email && r.actor_email !== r.actor_name ? `<br><span class="mut small" translate="no">${esc(r.actor_email)}</span>` : ''}` : '<span class="mut">Automático</span>'}</td>
        ${P ? `<td>${r.org_name ? esc(r.org_name) : r.team ? '<span class="mut">V Concierge</span>' : ''}</td>` : ''}
        <td><span class="act-a act-${esc(r.action)}">${esc(ACT_A[r.action] || r.action)}</span></td><td>${esc(ACT_T[r.table_name] || r.table_name)}</td>
        <td>${esc(actWhat(r))}${P && r.data ? ` <button class="btn ghost sm" type="button" data-ad="${i}">Ver datos</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div>${st.done ? '' : '<p><button class="btn ghost sm" type="button" id="af-more">Ver más</button></p>'}`;
    L.querySelector('#af-more')?.addEventListener('click', e => { e.target.disabled = true; load(true).catch(fail); });
    L.querySelectorAll('[data-ad]').forEach(b => b.onclick = () => { const r = st.rows[b.dataset.ad], tr0 = b.closest('tr');
      if (tr0.nextElementSibling?.classList.contains('act-d')) { tr0.nextElementSibling.remove(); return; }
      tr0.insertAdjacentHTML('afterend', `<tr class="act-d"><td colspan="6"><pre>${esc(JSON.stringify(r.data, null, 2))}</pre></td></tr>`); });
  };
  box.querySelector('#actf').onsubmit = ev => { ev.preventDefault(); box.querySelector('#act-l').innerHTML = '<p class="mut vc-load" role="status">Cargando…</p>'; load(false).catch(fail); };
  box.querySelector('#af-csv').onclick = () => downloadCsv(`actividad-${P ? 'plataforma' : (opt.orgName || 'cuenta').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`,
    ['Fecha y hora', 'Persona', 'Email', ...(P ? ['Cuenta'] : []), 'Acción', 'Sobre', 'Detalle'],
    st.rows.map(r => [fdt(r.at), r.actor_id ? r.actor_name : 'Automático', r.actor_email || '', ...(P ? [r.org_name || (r.team ? 'V Concierge' : '')] : []), tx(ACT_A[r.action] || r.action), tx(ACT_T[r.table_name] || r.table_name), actWhat(r)]));
  try { await load(false); } catch (e) { box.querySelector('#act-l').innerHTML = `<p class="err">${esc(tx(e.message || String(e)))}</p>`; }
}

// ===== Panel de plataforma (V Concierge) =====
async function viewAdmin(tab, seq) {
  if (needLogin()) return;
  if (hasAdminRole() && !isAdmin()) { app.innerHTML = '<h1>Activa la verificación en dos pasos</h1><p class="mut" style="max-width:640px">Por seguridad, el panel de Plataforma solo funciona con la verificación en dos pasos activada. Actívala en un minuto con una app de autenticación en tu móvil.</p><p><a class="btn" href="#/cuenta/seguridad">Activar ahora</a></p>'; return; }
  if (!isAdmin()) { app.innerHTML = '<h1>Acceso restringido</h1><p class="mut">Esta zona es solo para el equipo de V Concierge.</p>'; return; }
  tab = tab || 'resumen';
  const T = [['resumen', 'Resumen'], ['cifras', 'Cifras'], ['visitas', 'Visitas'], ['solicitudes', 'Solicitudes'], ['lista-espera', 'Lista de espera'], ['chat', 'Chat'], ['reservas', 'Reservas'], ['proveedores', 'Proveedores'], ['revision', 'Servicios en revisión'], ['membresias', 'Membresías'], ['concierges', 'Concierges'], ['empresas', 'Empresas clientes'], ['codigos', 'Códigos promocionales'], ['conversaciones', 'Conversaciones'], ['liquidaciones', 'Liquidaciones'], ['facturacion', 'Facturación'], ['viajeros', 'Registro de viajeros'], ['eventos', 'Eventos y entradas'], ['opiniones', 'Opiniones'], ['last-minute', 'Last minute'], ['soporte', 'Soporte'], ['mensajes', 'Mensajes por ciudad'], ['comercial', 'Departamento comercial'], ['personas', 'Personas (RRHH)'], ['empleo', 'Trabaja con nosotros'], ['ventas-web', 'Ventas en webs externas'], ['alarmas', 'Alarmas'], ...(S.roles.includes('owner') ? [['actividad', 'Registro de actividad']] : [])];
  if (tab === 'comercial') { location.hash = '#/comercial'; return; }
  if (tab === 'personas') { location.hash = '#/empleado/personas'; return; }
  const head = `<h1>Plataforma</h1><nav class="tabs" aria-label="Plataforma">${T.map(([k, t]) => `<a href="#/admin/${k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (tab === 'actividad') { if (!S.roles.includes('owner')) { app.innerHTML = head + '<p class="note">El registro de actividad de la plataforma solo lo puede ver el propietario de V Concierge.</p>'; return; } app.innerHTML = head + '<div id="actb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return activityView($('#actb'), { platform: true }, seq); }
  if (tab === 'chat') return adminChat(head, seq);
  if (tab === 'empleo') return adminJobs(head, seq);
  if (tab === 'alarmas') return adminAlarms(head, seq);
  if (tab === 'ventas-web') { app.innerHTML = head + '<div id="xsb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return extSalesView($('#xsb'), null, seq); }
  if (tab === 'lista-espera') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return adminWaitlist(head, seq); }
  if (tab === 'visitas') { app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>'; return visitsView(head, seq, null); }
  if (tab === 'resumen') {
    const [bks, reqs, orgs, rev] = await Promise.all([
      q(sb.from('bookings').select('status,total,commission_amount')),
      q(sb.from('requests').select('status')),
      q(sb.from('organizations').select('status').eq('kind', 'provider')),
      q(sb.from('services').select('id').eq('status', 'pending_review'))]);
    if (seq !== renderSeq) return;
    const paid = bks.filter(b => ['paid', 'completed'].includes(b.status));
    app.innerHTML = head + `<div class="kpis">
      <div class="kpi"><b>${eur(paid.reduce((a, b) => a + Number(b.total), 0))}</b>vendido (pagado)</div>
      <div class="kpi"><b>${eur(paid.reduce((a, b) => a + Number(b.commission_amount), 0))}</b>comisión de V Concierge</div>
      <div class="kpi"><b>${bks.filter(b => b.status === 'requested').length}</b>reservas sin confirmar</div>
      <div class="kpi"><b>${reqs.filter(r => r.status === 'new').length}</b>solicitudes nuevas</div>
      <div class="kpi"><b>${orgs.filter(o => o.status === 'pending').length}</b>proveedores por aprobar</div>
      <div class="kpi"><b>${rev.length}</b>servicios en revisión</div></div>`;
  } else if (tab === 'solicitudes') {
    const reqs = await q(sb.from('requests').select('*').order('created_at', { ascending: false }).limit(200));
    const TR = await loadTiers(reqs.map(r => r.client_id));
    if (seq !== renderSeq) return;
    app.innerHTML = head + `<p class="mut small">Orden de atención: V Beyond, V Black, V Corporate, V Select y, después, clientes sin suscripción. Dentro de cada grupo, lo urgente y lo más antiguo primero.</p>` + (reqs.length ? reqOrder(reqs, TR).map(r => `<details class="box" style="margin-bottom:12px"><summary class="row" style="cursor:pointer"><b>${esc(r.ref)}</b> ${st(r.status, RST)}${reqTag(r, TR)} <span>${esc(r.name)}</span><span class="mut small">${esc(fdt(r.created_at))}</span></summary>
      <p style="white-space:pre-line;margin-top:12px">${esc(r.summary)}</p>${agRule(r)}<p class="mut small">${esc(r.email)}${r.phone ? ' · ' + esc(r.phone) : ''} · ${esc(r.kind)}</p>
      <p><a class="btn ghost sm" href="#/solicitud/${esc(r.id)}">Propuesta y viaje</a></p>
      <form class="grid2" data-rq="${esc(r.id)}"><label>Estado<select name="status">${Object.entries(RST).map(([k, t]) => `<option value="${k}"${k === r.status ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Precio final (€)<input name="final_price" type="number" step="0.01" value="${esc(r.final_price ?? '')}"></label>
      <label>% V Concierge<input name="commission_pct" type="number" step="0.5" value="${esc(r.commission_pct ?? 20)}"></label>
      <label>Notas internas<textarea name="internal_notes">${esc(r.internal_notes)}</textarea></label>
      <div class="row"><button class="btn sm">Guardar</button><label class="chk"><input type="checkbox" name="mine"${r.assigned_to === S.user.id ? ' checked' : ''}>Asignada a mí</label></div></form></details>`).join('') : '<p class="mut">No hay solicitudes.</p>');
    $$('[data-rq]').forEach(f => f.onsubmit = async ev => {
      ev.preventDefault(); const d = new FormData(f);
      try { await q(sb.from('requests').update({ status: d.get('status'), final_price: d.get('final_price') ? Number(d.get('final_price')) : null, commission_pct: d.get('commission_pct') ? Number(d.get('commission_pct')) : null, internal_notes: d.get('internal_notes') || null, assigned_to: d.get('mine') ? S.user.id : null }).eq('id', f.dataset.rq)); toast('Solicitud guardada'); }
      catch (e) { fail(e); }
    });
  } else if (tab === 'reservas') {
    const [bks, svcs, orgs] = await Promise.all([q(sb.from('bookings').select('*').order('created_at', { ascending: false }).limit(300)), q(sb.from('services').select('id,title_es')), q(sb.from('organizations').select('id,trade_name'))]);
    if (seq !== renderSeq) return;
    app.innerHTML = head + (bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Servicio</th><th>Proveedor</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th class="n">Total</th><th class="n">Comisión</th><th class="n">Acciones</th></tr></thead><tbody>
      ${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(svcs.find(s => s.id === b.service_id)?.title_es)}</td><td>${esc(orgs.find(o => o.id === b.provider_id)?.trade_name)}</td><td>${esc(b.client_name)}</td><td>${esc(fdate(b.starts_at))}</td><td>${st(b.status, BST)}</td><td class="n">${eur(b.total)}</td><td class="n">${eur(b.commission_amount)}</td>${bookActCell(b, 'admin')}</tr>`).join('')}
      </tbody></table></div>` : '<p class="mut">No hay reservas.</p>');
    bindBookActs('admin');
  } else if (tab === 'proveedores') {
    const [orgs, privs, svcs] = await Promise.all([q(sb.from('organizations').select('*').eq('kind', 'provider').order('created_at', { ascending: false })), q(sb.from('organization_private').select('*')), q(sb.from('services').select('id,title_es,provider_id,category_id,status').neq('status', 'archived').order('title_es'))]);
    const com = await q(sb.rpc('admin_commissions')); svcs.forEach(v => { v.commission_pct = com.services?.[v.id] ?? null; });
    const cats = await q(sb.from('categories').select('id,name_es,vat_pct,sort').order('sort'));
    const svat = await q(sb.from('services').select('id,vat_pct').in('id', svcs.map(v => v.id))).catch(() => []);
    if (seq !== renderSeq) return;
    const catOf = id => cats.find(c => c.id === id);
    app.innerHTML = head + `<h2 style="margin-top:0">Comisión e IVA por categoría</h2>
      <p class="mut small">Todas las comisiones, de V Concierge y de los colaboradores, se calculan sobre el precio sin IVA: precio ÷ (1 + IVA del servicio) × comisión. Después se suma el 21 % de IVA de la factura de comisión. Los tipos de IVA son orientativos: confírmalos con la gestoría. Solo afectan a reservas nuevas.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Categoría</th><th>Comisión por defecto %</th><th>IVA del servicio</th></tr></thead><tbody>
      ${cats.map(c => `<tr><td>${esc(c.name_es)}</td><td><input type="number" min="0" max="60" step="0.5" style="width:90px" data-ccom="${esc(c.id)}" value="${esc(com.categories?.[c.id] ?? '')}" aria-label="Comisión de ${esc(c.name_es)}"></td>
        <td><select data-cvat="${esc(c.id)}" aria-label="IVA de ${esc(c.name_es)}">${[0, 4, 10, 21].map(x => `<option value="${x}"${Number(c.vat_pct) === x ? ' selected' : ''}>${x} %</option>`).join('')}</select></td></tr>`).join('')}
      </tbody></table></div>
      <h2 style="margin-top:28px">Proveedores</h2><div class="scroll"><table class="stack"><thead><tr><th>Empresa</th><th>NIF</th><th>Contacto</th><th>Estado</th><th>Comisión %</th><th>Rappel anual %</th><th></th></tr></thead><tbody>
      ${orgs.map(o => { const p = privs.find(x => x.org_id === o.id) || {}; return `<tr><td>${esc(o.trade_name)}<br><span class="mut small">${esc(o.city)}</span></td><td>${esc(p.tax_id)}</td><td>${esc(p.billing_email)} ${esc(p.phone)}</td><td>${st(o.status, OST)}</td>
        <td><input type="number" min="0" max="60" step="0.5" style="width:90px" data-com="${esc(o.id)}" value="${esc(p.commission_pct ?? '')}" placeholder="20" aria-label="Comisión de ${esc(o.trade_name)}"></td>
        <td><input type="number" min="0" max="30" step="0.5" style="width:90px" data-rap="${esc(o.id)}" value="${esc(p.rappel_pct ?? '')}" placeholder="1–3" title="Vacío: escala 1 % desde 50.000 €, 2 % desde 150.000 € y 3 % desde 300.000 €. Un % fijo solo como excepción pactada." aria-label="Rappel de ${esc(o.trade_name)}"></td>
        <td class="n">${o.status !== 'active' ? `<button class="btn sm" data-os="${esc(o.id)}" data-v="active">Aprobar</button>` : `<button class="btn bad sm" data-os="${esc(o.id)}" data-v="suspended">Suspender</button>`}</td></tr>`; }).join('')}
      </tbody></table></div><p class="mut small">La comisión vacía usa la de cada categoría (por defecto: vuelos privados, restaurantes y tiendas 10 %; barcos, villas, hoteles, mesas VIP, coches, chófer y seguridad 15 %; bienestar y actividades 20 %). Rappel anual: vacío = escala estándar sobre las ventas netas del año (sin IVA ni devoluciones): 1 % desde 50.000 €, 2 % desde 150.000 € y 3 % desde 300.000 €. Un % fijo (por ejemplo 5 %) solo como excepción pactada; si la empresa tiene un contrato firmado con escala de rappel, manda la escala del contrato. Se guardan al salir del campo.</p>
      <h2 style="margin-top:28px">Comisión por servicio</h2>
      <p class="mut small">Prioridad: comisión del servicio → comisión del proveedor → comisión de la categoría. Vacío = hereda. Solo afecta a reservas nuevas.</p>
      ${svcs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Servicio</th><th>Proveedor</th><th>Categoría</th><th>Hereda</th><th>Comisión %</th><th>IVA</th></tr></thead><tbody>
      ${svcs.map(v => { const op = privs.find(x => x.org_id === v.provider_id)?.commission_pct; const inh = op != null ? Number(op) : 20; return `<tr><td>${esc(v.title_es)}</td><td>${esc(orgs.find(o => o.id === v.provider_id)?.trade_name)}</td><td>${esc(v.category_id)}</td><td>${esc(inh)} %${op != null ? ' (proveedor)' : ''}</td>
        <td><input type="number" min="0" max="60" step="0.5" style="width:90px" data-scom="${esc(v.id)}" value="${esc(v.commission_pct ?? '')}" placeholder="${esc(inh)}" aria-label="Comisión de ${esc(v.title_es)}"></td>
        <td><select data-svat="${esc(v.id)}" aria-label="IVA de ${esc(v.title_es)}"><option value="">${esc(String(catOf(v.category_id)?.vat_pct ?? 21))} % (categoría)</option>${[0, 4, 10, 21].map(x => { const cur = svat.find(z => z.id === v.id)?.vat_pct; return `<option value="${x}"${cur != null && Number(cur) === x ? ' selected' : ''}>${x} %</option>`; }).join('')}</select></td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="mut">No hay servicios.</p>'}`;
    $$('[data-ccom]').forEach(x => x.onchange = async () => { if (x.value === '') return toast('Pon un porcentaje', true); try { await q(sb.from('categories').update({ default_commission_pct: Number(x.value) }).eq('id', x.dataset.ccom)); toast('Comisión de la categoría guardada'); } catch (e) { fail(e); } });
    $$('[data-cvat]').forEach(x => x.onchange = async () => { try { await q(sb.from('categories').update({ vat_pct: Number(x.value) }).eq('id', x.dataset.cvat)); S.catalog = null; toast('IVA de la categoría guardado'); } catch (e) { fail(e); } });
    $$('[data-svat]').forEach(x => x.onchange = async () => { try { await q(sb.from('services').update({ vat_pct: x.value === '' ? null : Number(x.value) }).eq('id', x.dataset.svat)); S.catalog = null; toast('IVA del servicio guardado'); } catch (e) { fail(e); } });
    $$('[data-scom]').forEach(x => x.onchange = async () => { try { await q(sb.from('services').update({ commission_pct: x.value === '' ? null : Number(x.value) }).eq('id', x.dataset.scom)); toast('Comisión del servicio guardada'); } catch (e) { fail(e); } });
    $$('[data-os]').forEach(x => x.onclick = async () => { try { await q(sb.from('organizations').update({ status: x.dataset.v }).eq('id', x.dataset.os)); S.catalog = null; toast('Proveedor actualizado'); render(); } catch (e) { fail(e); } });
    $$('[data-rap]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_private').update({ rappel_pct: x.value === '' ? null : Number(x.value) }).eq('org_id', x.dataset.rap)); toast('Rappel guardado'); } catch (e) { fail(e); } });
    $$('[data-com]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_private').update({ commission_pct: x.value === '' ? null : Number(x.value) }).eq('org_id', x.dataset.com)); toast('Comisión guardada'); } catch (e) { fail(e); } });
  } else if (tab === 'membresias') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminMemberships(head, seq);
  } else if (tab === 'concierges') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminConcierges(head, seq);
    await adminConciergeMarket(seq);
  } else if (tab === 'empresas') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminCompanies(head, seq);
  } else if (tab === 'codigos') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminPromos(head, seq);
  } else if (tab === 'conversaciones') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminChats(head, seq);
  } else if (tab === 'liquidaciones') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminSettlements(head, seq);
  } else if (tab === 'facturacion') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminBilling(head, seq);
  } else if (tab === 'viajeros') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminTravelers(head, seq);
  } else if (tab === 'eventos') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await eventsManager(null, head, seq, true);
  } else if (tab === 'last-minute') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminLastMinute(head, seq);
  } else if (tab === 'cifras') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminFigures(head, seq);
  } else if (tab === 'soporte') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminSupport(head, seq);
  } else if (tab === 'mensajes') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminCityMessages(head, seq);
  } else if (tab === 'opiniones') {
    app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
    await adminReviews(head, seq);
  } else if (tab === 'revision') {
    const [svcs, orgs] = await Promise.all([q(sb.from('services').select(SVC_COLS).eq('status', 'pending_review').order('updated_at')), q(sb.from('organizations').select('id,trade_name,status'))]);
    if (seq !== renderSeq) return;
    app.innerHTML = head + (svcs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Servicio</th><th>Proveedor</th><th>Precio</th><th></th></tr></thead><tbody>
      ${svcs.map(s => { const o = orgs.find(x => x.id === s.provider_id); return `<tr><td><a href="#/s/${esc(s.id)}">${esc(s.title_es)}</a></td><td>${esc(o?.trade_name)} ${o?.status !== 'active' ? st(o?.status, OST) : ''}</td><td>${esc(priceTxt(s))}</td>
        <td class="n"><button class="btn sm" data-pub="${esc(s.id)}">Publicar</button> <button class="btn ghost sm" data-draft="${esc(s.id)}">Devolver a borrador</button></td></tr>`; }).join('')}
      </tbody></table></div><p class="mut small">Un servicio publicado solo aparece en la web cuando su proveedor está aprobado.</p>` : '<p class="mut">No hay servicios pendientes de revisión.</p>');
    $$('[data-pub],[data-draft]').forEach(x => x.onclick = async () => {
      try { await q(sb.from('services').update({ status: x.dataset.pub ? 'published' : 'draft' }).eq('id', x.dataset.pub || x.dataset.draft)); S.catalog = null; toast('Servicio actualizado'); render(); } catch (e) { fail(e); }
    });
  }
}

// ===== Last minute =====
async function loadOffers() {
  const [offers, list] = await Promise.all([
    q(sb.from('last_minute_offers').select('*').eq('status', 'active').gt('expires_at', new Date().toISOString()).order('starts_at')),
    loadCatalog()]);
  return offers.map(o => ({ ...o, s: list.find(x => x.id === o.service_id) })).filter(o => o.s);
}
const legLabel = o => o.kind === 'empty_leg' ? (o.s?.category_id === 'private-jets' ? 'Vuelo en vacío' : 'Trayecto en vacío') : 'Last minute';
const offerTitle = o => o.kind === 'empty_leg' && o.from_place && o.to_place ? `${o.from_place} → ${o.to_place}` : tl(o.s);
const offerNote = o => (getLang() !== 'es' && o.note_en) || o.note_es || '';
const pctOff = o => o.was_price && Number(o.was_price) > Number(o.price) ? Math.round((1 - o.price / o.was_price) * 100) : 0;
function offerCard(o) {
  const cat = S.cats.find(c => c.id === o.s.category_id), off = pctOff(o);
  const img = photos(o.s)[0] ? `<img src="${esc(pubUrl('service-media', photos(o.s)[0].storage_path))}" alt="${esc(tl(o.s))}" loading="lazy">` : esc((cat?.name_es || 'V')[0]);
  return `<a class="card" href="#/lm/${esc(o.id)}"><div class="ph">${img}${hasVid(o.s) ? VBADGE : ''}</div><div class="cb">
    <span class="mut small">${esc(cat?.name_es)} · ${legLabel(o)}</span>
    <h3>${esc(offerTitle(o))}</h3>
    ${o.kind === 'empty_leg' ? `<span class="small">${esc(tl(o.s))}</span>` : ''}
    <span class="small">${esc(fdt(o.starts_at))} – ${esc(fdt(o.ends_at))}</span>
    <span class="price">${eur(o.price)}${off ? ` <s class="mut">${eur(o.was_price)}</s> <span class="st paid">-${off} %</span>` : ''}</span>
    <span class="mut small">Disponible hasta ${esc(fdt(o.expires_at))}</span></div></a>`;
}
async function viewLastMinute(seq) {
  const offers = await loadOffers();
  if (seq !== renderSeq) return;
  app.innerHTML = `<h1>Last minute</h1>
  <p class="mut" style="max-width:680px">Oportunidades exclusivas por tiempo limitado: noches libres en villas, yates y vuelos privados en vacío a precio preferente. Fechas y precio ya confirmados por el proveedor.</p>
  ${offers.length ? `<div class="cards">${offers.map(offerCard).join('')}</div>` : '<p class="note">Ahora mismo no hay ofertas last minute. Los proveedores publican nuevas a menudo: vuelve pronto.</p>'}
  <div id="lma"></div>`;
  await lmAlertsBox(seq);
}
async function viewOffer(id, seq) {
  const offers = await loadOffers();
  if (seq !== renderSeq) return;
  const o = offers.find(x => x.id === id);
  if (!o) { app.innerHTML = '<h1>Esta oferta ya no está disponible</h1><p><a href="#/last-minute">Ver otras ofertas</a></p>'; return; }
  const s = o.s, cat = S.cats.find(c => c.id === s.category_id), off = pctOff(o);
  app.innerHTML = `<p><a href="#/last-minute">← Last minute</a></p>
  <div class="cols"><div>
    ${galHtml(s, cat)}
    <span class="mut">${esc(cat?.name_es)} · ${legLabel(o)}${s.provider ? ' · ' + esc(s.provider) : ''}</span>
    <h1>${esc(offerTitle(o))}</h1>
    ${o.kind === 'empty_leg' ? `<p><b>${esc(tl(s))}</b></p>` : ''}
    ${offerNote(o) ? `<p class="note">${esc(offerNote(o))}</p>` : ''}
    <p class="desc">${esc(dl(s))}</p>
    ${s.capacity ? `<p class="mut">Hasta ${s.capacity} personas.</p>` : ''}
  </div>
  <form class="box" id="lf2"><h2>Reservar</h2>
    <div class="tot"><span>Fechas</span><span>${esc(fdt(o.starts_at))} – ${esc(fdt(o.ends_at))}</span></div>
    ${off ? `<div class="tot"><span>Precio habitual</span><span><s>${eur(o.was_price)}</s></span></div>` : ''}
    <div class="tot big"><span>Total</span><span>${eur(o.price)}</span></div>
    <p class="mut small" style="margin-top:8px">Disponible hasta ${esc(fdt(o.expires_at))}</p>
    <label>Personas<input type="number" id="gs" min="1" ${s.capacity ? `max="${s.capacity}"` : ''} value="2" required></label>
    <label>Notas para el proveedor<textarea id="nt" maxlength="2000"></textarea></label>
    <p class="mut small">${WD[wdRule(s, cat)]}</p>
    ${termsChecks(wdRule(s, cat))}
    <button class="btn" id="bk">Reservar ahora</button>
    <p class="mut small" style="margin-top:10px">Fechas y precio cerrados: el proveedor ya ha aprobado la oferta. Después te enviamos el enlace de pago.</p>
  </form></div>`;
  $('#lf2').onsubmit = async ev => {
    ev.preventDefault();
    if (needLogin()) return;
    const b = $('#bk'); b.disabled = true;
    try {
      const r = await q(sb.rpc('create_booking', { p_service_id: s.id, p_starts_at: o.starts_at, p_ends_at: o.ends_at, p_guests: Number($('#gs').value) || 1, p_notes: $('#nt').value.trim() || null, p_extras: [], p_source: 'web', p_offer_id: o.id }));
      toast('Reserva enviada. Referencia ' + r.ref);
      location.hash = '#/r/' + r.id;
    } catch (e) { fail(e); b.disabled = false; }
  };
}

// ===== Membresía =====
const MST = { pending: 'Pendiente', active: 'Activa', cancelled: 'Cancelada', rejected: 'Rechazada' };
function planPerks(p) {
  const L = [`Crédito del ${Number(p.credit_pct)} % de cada reserva en tu saldo`];
  if (p.transfers) L.push(`${p.transfers} traslados aeropuerto ${p.transfers_period === 'month' ? 'al mes' : 'al año'}`);
  if (p.extra_members) L.push(p.extra_members === 1 ? '1 miembro adicional' : `${p.extra_members} miembros adicionales`);
  if (p.corporate) L.push(`Hasta ${p.seats} plazas para tu equipo`);
  if (p.id === 'beyond') L.push('Acceso exclusivo a los mejores eventos y servicios de cada país', 'Atención personalizada directa, sin intermediarios', '«Lo que necesites»: pide cualquier cosa, con confidencialidad absoluta');
  else if (p.id === 'black') L.push('«Lo que necesites»: pide cualquier cosa, con confidencialidad absoluta');
  L.push('Concierge personal y atención prioritaria');
  if (p.invite_only) L.push('Solo por invitación');
  return L;
}
// ===== Planes recomendados: días y noches organizados por los concierges para quien no sabe por dónde empezar =====
const PLAN_TAGS = [['ciudad', 'Ciudad'], ['formentera', 'Formentera'], ['barcos', 'Barcos'], ['discotecas', 'Discotecas'], ['fiestas-dia', 'Fiestas de día'], ['beach-clubs', 'Beach clubs'], ['fiestas-privadas', 'Fiestas privadas'], ['coches', 'Coches de lujo'], ['gastronomia', 'Gastronomía'], ['naturaleza', 'Naturaleza y deporte'], ['cultura', 'Cultura'], ['bienestar', 'Bienestar'], ['romantico', 'Romántico'], ['familia', 'En familia'], ['aventura', 'Aventura'], ['compras', 'Tiendas y moda'], ['ejecutivo', 'V Executive'], ['invierno', 'Planes de invierno']];
// Textos de los planes en el idioma del cliente: su traducción (i18n) si la hay; si no, inglés; en español, el original
const pt = (p, f) => { const l = getLang(); return (l !== 'es' && (p.i18n?.[l]?.[f] || p[f + '_en'])) || p[f + '_es'] || ''; };
const stepTxt = x => { const l = getLang(); return (l !== 'es' && (x[l] || x.en)) || x.es || ''; };
async function loadPlans() {
  if (!S.plans) S.plans = await q(sb.from('curated_plans').select('*').eq('published', true).order('sort'));
  return S.plans;
}
const planCard = p => `<a class="card" href="#/plan/${esc(p.id)}"><div class="cb">
  <span class="mut small">${p.tags.map(t => esc((PLAN_TAGS.find(x => x[0] === t) || [t, t])[1])).join(' · ')}</span>
  <div class="ttl" style="margin:6px 0"><h3>${esc(pt(p, 'title'))}</h3>${favBtn('plan:' + p.id)}</div><p class="mut small" style="margin:0 0 8px">${esc(pt(p, 'intro'))}</p>
  <span class="small"><b>${p.steps.length}</b> <span>paradas</span> · <span>${esc(pt(p, 'season'))}</span></span></div></a>`;
async function viewPlans(tag, seq) {
  const ps = await loadPlans();
  if (seq !== renderSeq) return;
  const used = PLAN_TAGS.filter(([k]) => ps.some(p => p.tags.includes(k)));
  const isW = p => p.tags.includes('invierno');
  const all = tag ? ps.filter(p => p.tags.includes(tag)) : ps;
  const isF = p => p.tags.includes('familia') && !isW(p);
  // Sin filtro, los planes en familia van en su propio apartado (15 dic): tres destacados y «Ver los N»
  const fam = tag ? [] : all.filter(isF), FAMTOP = ['familia-acuatica-monitor', 'familia-acuatica-libre', 'familia-canguro'];
  const famTop = [...FAMTOP.map(id => fam.find(p => p.id === id)).filter(Boolean), ...fam.filter(p => !FAMTOP.includes(p.id))].slice(0, 3);
  const list = tag === 'invierno' ? all : all.filter(p => !isW(p) && (tag || !isF(p))), winter = tag === 'invierno' ? [] : all.filter(isW);
  app.innerHTML = `<p class="eyebrow">Planes</p><h1>¿No sabes por dónde empezar?</h1>
    <p class="mut" style="max-width:720px">Días y noches pensados por nuestros concierges: playa, barco, cena y fiesta, en el orden justo. Elige uno, dinos la fecha y nos ocupamos de todas las reservas y los traslados. Si quieres cambiar algo, lo adaptamos.</p>
    <div class="chips" role="group" aria-label="Tipos de plan"><a class="chip" href="#/planes" aria-pressed="${!tag}">Todos</a>${used.map(([k, t]) => `<a class="chip" href="#/planes/${k}" aria-pressed="${tag === k}">${t}</a>`).join('')}</div>
    ${tag === 'invierno' ? '<p class="mut" style="max-width:720px">De noviembre a marzo, Ibiza cambia de ritmo: pueblos tranquilos, almendros en flor, mercados de Navidad, fiestas de pueblo y restaurantes con chimenea.</p>' : ''}
    <div class="cards">${list.length ? list.map(planCard).join('') : (winter.length ? '' : '<p class="mut">No hay planes en esta sección.</p>')}</div>
    ${famTop.length ? `<section class="box famsec"><div class="famhd"><svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="10" cy="8" r="4.5"/><circle cx="38" cy="8" r="4.5"/><circle cx="24" cy="14" r="3.6"/><path d="M2 30v-6a8 8 0 0 1 16 0v6M30 30v-6a8 8 0 0 1 16 0v6M17 30v-3.5a7 7 0 0 1 14 0V30"/></svg>
      <div><h2>Planes en familia</h2><p class="mut">Pensados para viajar con niños: aguas tranquilas, monitores titulados, horarios cómodos y canguro para que también tengáis vuestra noche.</p></div>
      <a class="btn ghost sm" href="#/planes/familia"><span>Ver los</span> ${fam.length}</a></div><div class="cards">${famTop.map(planCard).join('')}</div></section>` : ''}
    ${winter.length ? `<h2 style="margin-top:36px">Planes de invierno</h2><p class="mut" style="max-width:720px">De noviembre a marzo, Ibiza cambia de ritmo: pueblos tranquilos, almendros en flor, mercados de Navidad, fiestas de pueblo y restaurantes con chimenea.</p><div class="cards">${winter.map(planCard).join('')}</div>` : ''}
    <p class="mut small" style="margin-top:20px">¿Buscas otra cosa? <a href="#/a-medida">Diseñamos tu estancia a medida</a>.</p>`;
}
// Entradas, zona VIP y mesas en los clubs de cada plan (15 dic 2026, pedido del usuario)
const CLUBS = ['[UNVRS]', 'Pacha', 'Amnesia', 'DC10', 'Ushuaïa', 'Hï Ibiza', 'Eden', 'Es Paradís', 'Cova Santa', 'Blue Marlin', 'Lío', 'Akasha', 'Destino', 'O Beach', 'Ocean Beach', 'Nassau', 'Café del Mar', 'Bambuddha', 'Beachouse', 'Cala Bassa Beach Club', 'Nikki Beach'];
const clubOf = x => CLUBS.find(c => (x.es || '').toLowerCase().includes(c.toLowerCase())) || null;
const NIGHT_OPTS = { tickets: 'Entradas', area: 'Zona VIP', table: 'Mesa VIP', bed: 'Cama balinesa', none: 'No, gracias' };
const nightOpts = x => /cama|balines/i.test(x.es || '') ? ['bed', 'table', 'none'] : ['tickets', 'area', 'table', 'none'];
const nightDefault = x => { const t = x.es || ''; return /cama|balines/i.test(t) ? 'bed' : /mesa vip/i.test(t) ? 'table' : /zona vip/i.test(t) ? 'area' : /entradas/i.test(t) ? 'tickets' : 'table'; };
const TABLE_BUDGET = ['Hasta 1.000 €', 'De 1.000 a 3.000 €', 'De 3.000 a 6.000 €', 'Más de 6.000 €'];
// ===== Reserva en canales propios del proveedor (16 dic 2026, decisión del usuario) =====
// agent: el cliente no sale de V Concierge; su concierge reserva como agencia con nuestra referencia.
// code: el cliente reserva en la web oficial con el enlace y el código de afiliado de V Concierge (queda registrado para la liquidación).
// 19 dic: en las reservas como agencia (mesas VIP y entradas de sitios que solo venden en su web) se cobra antes al cliente
// 19 dic: desglose del IVA incluido por tipo (base y cuota de cada tipo), como exige la ley cuando hay varios tipos
const vatBreak = list => {
  const g = {};
  list.filter(b => !['cancelled', 'refunded'].includes(b.status) && Number(b.total) > 0).forEach(b => { const r = Number(b.vat_pct ?? 21); g[r] = (g[r] || 0) + Number(b.total); });
  const ks = Object.keys(g).map(Number).sort((a, b) => a - b);
  if (!ks.length) return '';
  return `<div class="mut small" style="margin-top:6px">${ks.map(r => { const tot = g[r], base = Math.round(tot / (1 + r / 100) * 100) / 100;
    return r ? `<div class="tot"><span><span>IVA incluido</span> ${r} % · <span>base</span> ${eur(base)}</span><span>${eur(Math.round((tot - base) * 100) / 100)}</span></div>` : `<div class="tot"><span><span>Exento de IVA</span></span><span>${eur(tot)}</span></div>`; }).join('')}</div>`;
};
const agRule = r => r?.payload?.modo === 'agencia' ? `<p class="note small"><b>${'Reserva como agencia: primero cobra al cliente (propuesta pagada) y solo después paga la mesa o las entradas al establecimiento. Si el cliente cancela antes de pagar, V Concierge no habrá adelantado nada.'}</b></p>` : '';
// 19 dic: al empezar a pagar al establecimiento se bloquea la cancelación del cliente (lo comprueba también la base de datos)
const AG_LOCK = 'Estamos procesando tu solicitud. En cuanto tu mesa o tus entradas estén confirmadas, te llegarán todos los datos de tu reserva y los códigos QR para presentarlos en la puerta. Desde este momento la reserva ya no se puede cancelar.';
const agLock = r => r?.agency_paying_at ? `<p class="note"><b>${AG_LOCK}</b></p>` : '';
const agPayBox = r => r?.payload?.modo !== 'agencia' ? '' : r.agency_paying_at
  ? `<p class="note small"><span>Pago al establecimiento en curso desde el</span> ${esc(fdt(r.agency_paying_at))}. <span>El cliente ya no puede cancelar.</span></p>`
  : `<div class="box" style="margin:12px 0"><p class="small" style="margin-top:0">Cuando el cliente haya pagado la propuesta, pulsa aquí antes de pagar la mesa o las entradas. Desde ese momento el cliente ya no podrá cancelar y verá que su reserva se está procesando.</p><button type="button" class="btn sm" id="ag-pay">Empezar a pagar al establecimiento</button></div>`;
function extBooking(s, isEvent) {
  const bf = $(isEvent ? '#tf' : '#bf'); if (!bf) return;
  bf.hidden = true;
  const pr = S.profile;
  const agentForm = `<form class="box form" id="xa"${s.external_mode === 'code' || s.external_mode === 'direct' ? ' hidden' : ''}><h2>Reservar</h2>
    <p class="note small" style="margin-top:0"><span>Este establecimiento solo acepta reservas de agencias. Tu concierge lo reserva por ti en nombre de V Concierge y te confirma la disponibilidad y el precio antes de pagar.</span></p>
    ${isEvent ? `<p class="small"><b>${esc(etl(s))}</b> · ${esc(fdt(s.starts_at))}</p>` : `<div class="grid2"><label>Fecha<input type="date" id="xa-d" required min="${today()}"></label><label>Hora<input type="time" id="xa-t" step="900"></label></div>`}
    <label>Personas<input type="number" id="xa-g" min="1" max="200" value="2" required></label>
    <label>¿Algo que debamos saber?<textarea id="xa-n" maxlength="2000" placeholder="Ocasión, gustos, cambios en el plan, presupuesto…"></textarea></label>
    <div class="grid2"><label>Nombre<input id="xa-name" required value="${esc(pr?.full_name)}"></label><label>Email<input id="xa-mail" type="email" required value="${esc(S.user?.email)}"></label></div>
    <label>Teléfono o WhatsApp<input id="xa-tel" type="tel" value="${esc(pr?.phone)}"></label>
    <label class="chk"><input type="checkbox" required><span>Acepto que V Concierge use estos datos para preparar mi propuesta.</span></label>
    <button class="btn">Pedir a mi concierge</button>
    <p class="mut small" style="margin-top:10px">No se cobra nada ahora. Te enviamos una propuesta con el precio de todo y la pagas solo si te convence.</p></form>`;
  const codeBox = s.external_mode === 'code' ? `<div class="box" id="xc"><h2>Reservar</h2>
    <p><span>Este establecimiento gestiona sus reservas en su web oficial. Reservando desde nuestro enlace, tu reserva queda vinculada a V Concierge y tu concierge puede ayudarte si lo necesitas.</span></p>
    <p class="small"><span>Código V Concierge</span>: <b translate="no">${esc(s.external_code)}</b> <span class="mut">(si la web te lo pide, escríbelo)</span></p>
    <p class="row"><button class="btn" type="button" id="xc-go">Reservar en la web oficial</button></p>
    <p class="mut small">Se abre en una pestaña nueva.</p>
    <p class="small"><button class="btn ghost sm" type="button" id="xc-conc">Prefiero que lo reserve mi concierge</button></p></div>` : '';
  // Venta redirigida (18 dic 2026): el proveedor vende en su propia web; el cliente solo ve «Comprar» y sale con un código de seguimiento.
  // V Concierge cobra external_commission_pct (mínimo 5 %) de lo vendido; el proveedor lo declara cada mes y se factura.
  const directBox = s.external_mode === 'direct' ? `<div class="box" id="xc"><h2>${isEvent ? 'Entradas' : 'Reservar'}</h2>
    <p class="row"><button class="btn" type="button" id="xc-go">${isEvent ? 'Comprar entradas' : 'Reservar'}</button></p>
    <p class="mut small"><span>La compra se completa en la web oficial, que se abre en una pestaña nueva.</span></p></div>` : '';
  bf.insertAdjacentHTML('beforebegin', codeBox + directBox + agentForm);
  $('#xc-go')?.addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    const w = window.open('', '_blank'); if (w) w.opener = null;
    try { const url = await q(sb.rpc('track_referral', isEvent ? { p_event: s.id } : { p_service: s.id })); if (w) w.location.href = url; else location.href = url; }
    catch (er) { w?.close(); fail(er); }
    b.disabled = false;
  });
  $('#xc-conc')?.addEventListener('click', () => { $('#xc').hidden = true; $('#xa').hidden = false; ($('#xa-d') || $('#xa-g')).focus(); });
  $('#xa').onsubmit = async ev => {
    ev.preventDefault();
    const v = k => ($('#' + k)?.value || '').trim(), b = ev.submitter || $('#xa button'); b.disabled = true;
    const ref = newRef();
    const when = isEvent ? fdt(s.starts_at) : `${v('xa-d')}${v('xa-t') ? ' ' + v('xa-t') : ''}`;
    const summary = [isEvent ? `Entradas como agencia: ${s.title_es}${s.venue ? ' · ' + s.venue : ''}` : `Mesa VIP como agencia: ${tl(s)}${s.provider ? ' · ' + s.provider : ''}`, `Fecha: ${when}`, `Personas: ${v('xa-g')}`,
      'El establecimiento solo acepta reservas de agencias: reservar en su web con la cuenta de V Concierge y nuestra referencia.', v('xa-n')].filter(Boolean).join('\n');
    try {
      await q(sb.from('requests').insert({ ref, kind: 'custom', destination_id: DESTINATION, name: v('xa-name'), email: v('xa-mail'), phone: v('xa-tel') || null, lang: getLang(), summary,
        payload: { ...(isEvent ? { evento: s.id, fecha: s.starts_at } : { servicio: s.id, fecha: v('xa-d'), hora: v('xa-t') || null }), modo: 'agencia', personas: +v('xa-g'), notas: v('xa-n') }, source: 'web' }));
      $('#xa').innerHTML = `<h2>Pedido a tu concierge</h2><p><span>Tu referencia es</span> <b>${esc(ref)}</b>. <span>Tu concierge lo reserva en nombre de V Concierge y te confirma la disponibilidad y el precio antes de pagar.</span></p>`;
    } catch (e) { fail(e); b.disabled = false; }
  };
}

// Pasos de un plan que no se pudieron reservar o que el proveedor rechazó (15 dic 2026, pedido del usuario):
// 1) otro proveedor de las mismas características, 2) otra hora del mismo servicio, 3) que el concierge lo confirme al día siguiente
const hhmm = d => new Date(d).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
function planFixHTML(blocks) {
  if (!blocks.length) return '';
  return `<section class="box plan-fix"><h2 style="margin-top:0">Ajustes de tu plan</h2>${blocks.map((k, bi) => `<div class="pfix" id="pfix-${bi}">
    <p style="margin:0 0 6px"><b>${esc(k.title)}</b> <span class="mut small">· ${esc(k.when)}</span><br><span class="small">${esc(k.why)}</span></p>
    ${k.providers?.length ? `<p class="small" style="margin:6px 0 4px"><span>Otro establecimiento de las mismas características, a la misma hora. Solo lo reservamos si lo eliges:</span></p><div class="row">${k.providers.map((o, oi) => `<button class="btn sm" type="button" data-pfix="${bi}" data-kind="providers" data-o="${oi}"><b>${esc(o.provider || o.title)}</b> · ${eur(o.total)}</button>`).join('')}</div>` : ''}
    ${k.times?.length ? `<p class="small" style="margin:8px 0 4px"><span>Otra hora el mismo día. Solo la reservamos si la eliges:</span></p><div class="row">${k.times.map((o, oi) => `<button class="btn ghost sm" type="button" data-pfix="${bi}" data-kind="times" data-o="${oi}">${esc(hhmm(o.starts_at))} · ${eur(o.total)}</button>`).join('')}</div>` : ''}
    <p class="small" style="margin:8px 0 0"><button class="btn ghost sm" type="button" data-pfix="${bi}" data-kind="concierge">Que mi concierge me lo confirme</button> <span class="mut">${k.providers?.length || k.times?.length ? '<span>Hablamos con el establecimiento y te confirmamos durante el día siguiente.</span>' : '<span>No hay otra opción libre ahora mismo: hablamos con el establecimiento y te confirmamos durante el día siguiente.</span>'}</span></p></div>`).join('')}</section>`;
}
function bindPlanFix(blocks, onPick) {
  $$('[data-pfix]').forEach(x => x.onclick = async () => {
    const k = blocks[+x.dataset.pfix], box = $('#pfix-' + x.dataset.pfix); if (!k || !box) return;
    box.querySelectorAll('button').forEach(y => y.disabled = true);
    try {
      if (x.dataset.kind === 'concierge') { if (k.rescue) await q(sb.rpc('plan_rescue_concierge', { p_rescue: k.rescue })); box.innerHTML = `<p class="note" style="margin:0"><b>${esc(k.title)}</b> · <span>Tu concierge habla con el establecimiento y te lo confirma durante el día siguiente.</span></p>`; return; }
      const o = k[x.dataset.kind][+x.dataset.o];
      await onPick(k, o);
      box.innerHTML = `<p class="note" style="margin:0"><b>${esc(o.provider || k.title)}</b> · ${esc(hhmm(o.starts_at))} · <span>Reserva enviada.</span></p>`;
    } catch (e) { fail(e); box.querySelectorAll('button').forEach(y => y.disabled = false); }
  });
}
// Planes de varios días (16 dic 2026, pedido del usuario): se muestran todos los días del plan. Los pasos que se repiten
// («Cada mañana», «Noches», «Comidas»…) salen en cada día, la estancia y lo que dura todo el viaje salen una vez arriba,
// y el cliente puede cambiar el proveedor de cada parada, dejarla al concierge o quitarla antes de pedir el plan.
const WDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const NUMW = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7 };
const isRecurring = t => /^\s*(cada\b|mañanas|tardes|noches|comidas|cenas|desayunos)/i.test(t || '');
const isSpan = x => /^\s*(estancia|todo el|toda la|traslados|alojamiento)/i.test(x.t || '') || ['villas', 'hotels'].includes(x.cat);
function planDays(p) {
  let n = 1; const wd = [];
  for (const x of p.steps) {
    const t = String(x.t || ''), d = /(?:D[ií]a|Noche)\s*(\d+)/i.exec(t); if (d) n = Math.max(n, +d[1]);
    const w = WDAYS.findIndex(z => new RegExp('^\\s*' + z, 'i').test(t)); if (w >= 0) wd.push(w);
  }
  if (wd.length) n = Math.max(n, ((wd[wd.length - 1] - wd[0] + 7) % 7) + 1);
  const m = /\b(\d+|un|una|dos|tres|cuatro|cinco|seis|siete)\s+(d[ií]as|noches)\b/i.exec(`${p.title_es || ''} ${p.intro_es || ''}`);
  if (m) n = Math.max(n, +m[1] || NUMW[m[1].toLowerCase()] || 1);
  return Math.min(n, 14);
}
const planByNights = p => p.steps.some(x => /^\s*noche\s*\d/i.test(x.t || ''));
// Filas del plan: { k, i (paso de la plantilla), x, day (null = todo el viaje), hm, first }
function planRows(p) {
  const days = planDays(p), rows = [], seen = new Set(); let w0 = null;
  p.steps.forEach((x, i) => {
    const t = String(x.t || ''), w = stepWhen(t), add = day => { rows.push({ k: `${i}-${day ?? 'all'}`, i, x, day, hm: w.hm, first: !seen.has(i) }); seen.add(i); };
    const wd = WDAYS.findIndex(z => new RegExp('^\\s*' + z, 'i').test(t));
    if (days > 1 && isSpan(x)) add(null);
    else if (days > 1 && isRecurring(t)) for (let d = 0; d < days; d++) add(d);
    else if (wd >= 0) { if (w0 === null) w0 = wd; add((wd - w0 + 7) % 7); }
    else add(/^\s*noche\s*(\d+)/i.test(t) ? +/(\d+)/.exec(t)[1] - 1 : w.day);
  });
  if (days < 2) return { days, rows };
  // Dentro de cada día, por hora (la madrugada va al final); un paso sin hora va detrás del paso anterior de la plantilla
  const mins = h => { const v = +h.slice(0, 2) * 60 + +h.slice(3, 5); return v < 360 ? v + 1440 : v; }; let last = 0;
  const keyed = rows.map((r, n) => { if (r.hm) last = mins(r.hm); return { r, n, k: (r.day === null ? -1 : r.day) * 3000 + (r.hm ? mins(r.hm) : last) }; });
  return { days, rows: keyed.sort((a, b) => a.k - b.k || a.n - b.n).map(o => o.r) };
}
const rowWhen = r => { const t = String(r.x.t || '');
  if (r.day === null) return /^\s*(d[ií]a|noche)\s*\d/i.test(t) || !t ? 'Toda la estancia' : t;
  return isRecurring(t) || /^\s*(noche|d[ií]a)\s*\d/i.test(t) ? (r.hm || 'Durante el día') : t; };
// Pasos de un plan que hace uno de nuestros proveedores (15 dic 2026, pedido del usuario): enlace fijo puesto por la oficina
// (paso.svc) o, si no lo hay, un servicio publicado de la misma categoría cuyo proveedor aparece en el texto del paso
const planSvc = x => { const cat = S.catalog || [];
  if (x.svc) return cat.find(s => s.id === x.svc) || null;
  if (x.svc === '') return null; // la oficina dijo «ninguno»
  const t = (x.es || '').toLowerCase();
  return cat.find(s => s.category_id === x.cat && s.provider && s.provider.length >= 4 && t.includes(s.provider.toLowerCase())) || null; };
// Fecha y hora de cada paso para la reserva: día del plan + «Día N» + la hora del paso; la duración según cómo cobra el servicio
function planSlot(date, x, s, row, plan) {
  const w = stepWhen(x.t); if (row) w.day = row.day ?? 0;
  const span = row && row.day === null && plan ? planDays(plan) : 0, fx = Array.isArray(s.start_times) && s.start_times.length ? s.start_times.map(t => String(t).slice(0, 5)) : null, m = h => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  const want = w.hm || '12:00', hm = fx && !['night', 'day'].includes(s.price_unit) ? fx.reduce((a, b) => Math.abs(m(b) - m(want)) < Math.abs(m(a) - m(want)) ? b : a) : want;
  const d0 = new Date(`${date}T${hm}:00`); d0.setDate(d0.getDate() + w.day);
  const d1 = new Date(d0), n = Math.max(1, Number(s.min_units) || 1, span ? (s.price_unit === 'night' ? (planByNights(plan) ? span : span - 1) : s.price_unit === 'day' ? span : 0) : 0);
  if (s.price_unit === 'hour') d1.setHours(d1.getHours() + n);
  else if (s.price_unit === 'night') { d0.setHours(15, 0, 0, 0); d1.setTime(d0.getTime()); d1.setDate(d1.getDate() + n); d1.setHours(11, 0, 0, 0); }
  else if (s.price_unit === 'day') { d1.setDate(d1.getDate() + n - 1); d1.setHours(Math.max(d0.getHours() + 1, 20), 0, 0, 0); }
  else if (span > 1) { d1.setDate(d1.getDate() + span - 1); d1.setHours(20, 0, 0, 0); }
  else d1.setHours(d1.getHours() + 3);
  return [d0, d1];
}
async function viewCuratedPlan(id, seq) {
  const ps = await loadPlans(), p = ps.find(x => x.id === id);
  await loadCatalog().catch(() => null);
  const PR = p ? planRows(p) : { days: 1, rows: [] }, days = PR.days, rows = PR.rows;
  const nights = rows.filter(r => r.x.cat === 'vip-tables').map(r => ({ x: r.x, i: r.k, r, club: clubOf(r.x) }));
  const evs = nights.some(o => o.club) ? await q(sb.from('events').select('id,title_es,venue,starts_at').eq('status', 'published').eq('destination_id', DESTINATION).gt('starts_at', new Date().toISOString()).order('starts_at').limit(200)).catch(() => []) : [];
  const evOf = club => club ? evs.filter(e => `${e.venue || ''} ${e.title_es || ''}`.toLowerCase().includes(club.toLowerCase())) : [];
  // Recibimiento en el aeropuerto por su concierge (15 dic 2026, pedido del usuario): miembros V Black y V Corporate, y cualquier cliente en los planes V Executive
  const [mem] = S.user ? await q(sb.rpc('my_membership')).catch(() => []) : [];
  const memAct = mem?.status === 'active' ? mem.plan_id : null;
  const airTag = memAct === 'beyond' ? 'V Beyond' : memAct === 'black' ? 'V Black' : memAct === 'corp' ? 'V Corporate' : p?.tags?.includes('ejecutivo') ? 'V Executive' : null;
  const black = !!airTag;
  // V Black y V Corporate: incluido en la membresía; planes V Executive sin esa membresía: 120 € + IVA (15 dic 2026, pedido del usuario)
  const AIR_PRICE = 120, airFree = ['beyond', 'black', 'corp'].includes(memAct);
  if (seq !== renderSeq) return;
  if (!p) { app.innerHTML = '<h1>Plan no encontrado</h1><p><a href="#/planes">Ver todos los planes</a></p>'; return; }
  const pr = S.profile, adm = isAdmin();
  // Elección del cliente en cada parada: id de servicio, '' (lo organiza el concierge) o 'none' (quitada)
  const pick = new Map(rows.map(r => [r.k, planSvc(r.x)?.id || '']));
  const svcById = id => (S.catalog || []).find(c => c.id === id) || null;
  const directNow = () => rows.filter(r => pick.get(r.k) && pick.get(r.k) !== 'none').map(r => ({ x: r.x, i: r.k, r, s: svcById(pick.get(r.k)) })).filter(o => o.s && !o.s.external_mode);
  const dayName = d => d === null ? 'Todo el plan' : `Día ${d + 1}`;
  const rowHTML = r => { const n = nights.find(o => o.i === r.k), ev = n ? evOf(n.club) : [], x = r.x, i = r.i;
      const ch = pick.get(r.k), cs = ch && ch !== 'none' ? svcById(ch) : null, opts = (S.catalog || []).filter(c => c.category_id === x.cat);
      const dd = planSvc(x), aopts = adm ? opts : [];
      const dTag = cs?.external_mode === 'direct' ? `<div class="plan-svc"><span class="feat">Compra en la web oficial</span> <a href="#/s/${esc(cs.id)}">${esc(cs.provider || tl(cs))}</a></div>` : cs?.external_mode ? `<div class="plan-svc"><span class="feat">Lo reserva tu concierge</span> <a href="#/s/${esc(cs.id)}">${esc(cs.provider || tl(cs))}</a> <span class="mut small">· <span>como agencia, en nombre de V Concierge</span></span></div>` : cs ? `<div class="plan-svc"><span class="feat">Reserva directa</span> <a href="#/s/${esc(cs.id)}">${esc(cs.provider || tl(cs))}</a>${cs.booking_mode === 'instant' ? ' <span class="mut small">· <span>reserva inmediata</span></span>' : ' <span class="mut small">· <span>confirma el establecimiento</span></span>'}</div>` : '';
      const cSel = `<label class="plan-link small"><span class="mut">Tu elección para esta parada</span><select data-pick="${esc(r.k)}">${opts.map(c => `<option value="${esc(c.id)}" ${ch === c.id ? 'selected' : ''}>${esc([c.provider ? tx(c.provider) : '', tl(c), c.price_from != null || c.price != null ? tx(priceTxt(c)) : ''].filter(Boolean).join(' · '))}</option>`).join('')}<option value="" ${ch === '' ? 'selected' : ''}>Que lo organice mi concierge</option><option value="none" ${ch === 'none' ? 'selected' : ''}>Quitar esta parada</option></select></label>`;
      const aSel = adm && x.cat && r.first ? `<label class="plan-link small"><span class="mut">Oficina · servicio de este paso${days > 1 ? ' (en todos los días)' : ''}</span><select data-plink="${i}"><option value="auto" ${x.svc === undefined ? 'selected' : ''}>Automático${dd && x.svc === undefined ? ' (' + esc(dd.provider || tl(dd)) + ')' : ''}</option><option value="" ${x.svc === '' ? 'selected' : ''}>Ninguno (lo reserva el concierge)</option>${aopts.map(c => `<option value="${esc(c.id)}" ${x.svc === c.id ? 'selected' : ''}>${esc((c.provider ? c.provider + ' · ' : '') + tl(c))}</option>`).join('')}</select></label>` : '';
      return `<li class="${ch === 'none' ? 'plan-off' : ''}" data-row="${esc(r.k)}"><b>${esc(days > 1 ? rowWhen(r) : x.t || '')}</b> <span>${esc(stepTxt(x))}</span>${dTag}${cSel}${aSel}${n && ch !== 'none' ? `<div class="night-cta"><button class="btn sm" type="button" data-night="${esc(r.k)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg><span>${/cama|balines/i.test(x.es || '') ? 'Reservar cama o mesa' : 'Entradas y mesas VIP'}</span></button>${ev.slice(0, 2).map(e => `<a class="btn ghost sm" href="#/ev/${esc(e.id)}"><span>Comprar entradas</span> · ${esc(fdate(e.starts_at))}</a>`).join('')}</div>` : ''}</li>`; };
  const groups = days > 1 ? [null, ...Array.from({ length: days }, (_, d) => d)].map(d => ({ d, rs: rows.filter(r => r.day === d) })).filter(g => g.rs.length || g.d !== null) : [{ d: 0, rs: rows }];
  const stepsHTML = () => groups.map(g => `${days > 1 ? `<h3 class="plan-day">${esc(dayName(g.d))}<span class="mut small" data-pday="${g.d}"></span></h3>` : ''}<ol class="plan-steps">${g.rs.length ? g.rs.map(rowHTML).join('') : '<li class="mut small">Día libre. Pide lo que quieras en «¿Algo que debamos saber?» o añádelo desde Explorar.</li>'}</ol>`).join('');
  app.innerHTML = `<p><a href="#/planes">← Planes</a></p><div class="cols"><div>
    <span class="mut">${p.tags.map(t => esc((PLAN_TAGS.find(x => x[0] === t) || [t, t])[1])).join(' · ')}</span><div class="ttl"><h1>${esc(pt(p, 'title'))}</h1>${favBtn('plan:' + p.id)}</div>
    <p>${esc(pt(p, 'intro'))}</p><p class="mut small"><span>Temporada</span>: <span>${esc(pt(p, 'season'))}</span></p>
    ${days > 1 ? `<p class="note small" style="margin:0 0 10px"><span>Este plan dura</span> <b>${days} <span>días</span></b>. <span>Revisa cada día: puedes cambiar el proveedor de cualquier parada, dejarla en manos de tu concierge o quitarla antes de pedir el plan.</span></p>` : `<p class="mut small" style="margin:0 0 10px">Puedes cambiar el proveedor de cualquier parada, dejarla en manos de tu concierge o quitarla antes de pedir el plan.</p>`}
    <div id="plan-days">${stepsHTML()}</div>
    <p class="mut small">Los horarios son orientativos y dependen de la disponibilidad de cada sitio. Tu concierge te confirma cada reserva y el precio final antes de pagar.</p>
    <p class="row" style="align-items:center"><button class="btn ghost" type="button" id="p-trip">Añadir a mi viaje</button><span class="mut small">Pasa sus paradas a tu planificador, día a día. No reserva nada.</span></p></div>
    <form class="box form" id="pq"><h2>Quiero este plan</h2>
      <div class="grid2"><label>Fecha<input type="date" id="pq-d" required min="${today()}"></label><label>Personas<input type="number" id="pq-g" min="1" max="200" value="2" required></label></div>
      ${nights.length ? `<fieldset class="night-box" id="pq-night"><legend>Tu noche: entradas y mesas VIP</legend>
        <p class="mut small" style="margin:0 0 10px">Elige qué quieres en cada club. Lo reservamos junto con el resto del plan y te confirmamos precio y disponibilidad antes de pagar.</p>
        ${nights.map(o => `<div class="night-row" id="pq-nr-${o.i}"><p class="night-name"><b>${o.club ? `<span translate="no">${esc(o.club)}</span>` : esc(stepTxt(o.x))}</b> <span class="mut small">${esc(days > 1 ? dayName(o.r.day) + ' · ' + rowWhen(o.r) : o.x.t || '')}</span></p>
          <div class="seg" role="radiogroup">${nightOpts(o.x).map(k => `<label><input type="radio" name="pq-nt-${o.i}" value="${k}" ${k === nightDefault(o.x) ? 'checked' : ''}><span>${NIGHT_OPTS[k]}</span></label>`).join('')}</div>
          <label class="night-bud" ${nightDefault(o.x) === 'table' || nightDefault(o.x) === 'bed' ? '' : 'hidden'}>Presupuesto para la mesa (consumo mínimo)<select id="pq-nb-${o.i}">${TABLE_BUDGET.map((t, k) => `<option value="${k}" ${k === 1 ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>`).join('')}
      </fieldset>` : ''}
      ${black ? `<fieldset class="night-box air-box" id="pq-air"><legend><span class="feat">${airTag}</span> Llegada a Ibiza</legend>
        <label class="chk"><input type="checkbox" id="pq-air-on">Quiero que mi concierge me reciba en el aeropuerto</label>
        <p class="small" style="margin:2px 0 0 28px">${airFree ? `<b><span>Incluido en tu membresía</span> ${airTag}</b>` : `<b>${AIR_PRICE} € + <span>IVA</span></b> <span class="mut">· ${eur(AIR_PRICE * 1.21)} <span>con IVA</span> · <span>Se suma a la propuesta del plan.</span></span>`}</p>
        <div id="pq-air-f" hidden><p class="mut small" style="margin:4px 0 10px">Tu concierge te espera a la salida con tu nombre, te ayuda con el equipaje y te acompaña al coche hasta tu alojamiento.</p>
          <div class="grid2"><label>Número de vuelo<input id="pq-air-fl" maxlength="20" placeholder="IB1234, vuelo privado…"></label><label>Llegada<input type="datetime-local" id="pq-air-at"></label></div>
          <div class="grid2"><label>Aeropuerto<select id="pq-air-ap"><option>Aeropuerto de Ibiza (IBZ)</option><option>Terminal de aviación privada (FBO) de Ibiza</option><option>Puerto de Ibiza</option></select></label><label>Personas que llegan<input type="number" id="pq-air-n" min="1" max="200"></label></div></div>
      </fieldset>` : ''}
      <fieldset class="night-box direct-box" id="pq-direct"${directNow().length ? '' : ' hidden'}><legend>Reserva directa con nuestros proveedores</legend>
        <p class="small" style="margin:0 0 8px"><span>Estos establecimientos trabajan con V Concierge. Al pedir el plan les enviamos la reserva automáticamente:</span></p>
        <ul class="small direct-list" id="pq-direct-list"></ul>
        <label class="chk"><input type="checkbox" id="pq-direct-on" checked><span><span>Reservar ya estos</span> <b id="pq-direct-n">0</b> <span>servicios</span></span></label>
        <p class="mut small" style="margin:6px 0 0">Los servicios de reserva inmediata se pagan al momento. Los que necesitan la confirmación del establecimiento se retienen en tu tarjeta, sin cobrarse, y solo se cobran cuando el establecimiento confirma; si no confirma, la retención se libera. Las paradas que no reservamos directamente las organiza tu concierge, que te confirma cada una y su precio antes de pagar.${S.user ? '' : ' <b>Inicia sesión para reservarlo directamente.</b>'}</p>
      </fieldset>
      <label>¿Algo que debamos saber?<textarea id="pq-n" maxlength="2000" placeholder="Ocasión, gustos, cambios en el plan, presupuesto…"></textarea></label>
      <div class="grid2"><label>Nombre<input id="pq-name" required value="${esc(pr?.full_name)}"></label><label>Email<input id="pq-mail" type="email" required value="${esc(S.user?.email)}"></label></div>
      <label>Teléfono o WhatsApp<input id="pq-tel" type="tel" value="${esc(pr?.phone)}"></label>
      <label class="chk"><input type="checkbox" required>Acepto que V Concierge use estos datos para preparar mi propuesta.</label>
      <input id="pq-hp" tabindex="-1" autocomplete="off" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);opacity:0;pointer-events:none" aria-hidden="true">
      <button class="btn">Pedir este plan</button>
      <p class="mut small" style="margin-top:10px">No se cobra nada ahora. Te enviamos una propuesta con el precio de todo y la pagas solo si te convence.</p>
    </form></div>`;
  $('#p-trip').onclick = () => addToTrip({ name: pt(p, 'title'),
    entries: rows.filter(r => pick.get(r.k) !== 'none').map(r => { const cs = svcById(pick.get(r.k)); return { day: r.day ?? 0, hm: r.hm, kind: kindOf(r.x.cat), title: stepTxt(r.x) + (cs ? ` · ${cs.provider || tl(cs)}` : ''), details: `${pt(p, 'title')} · ${location.origin}${location.pathname}#/plan/${p.id}` }; }) });
  const drawDirect = () => {
    const box = $('#pq-direct'); if (!box) return; const d = directNow();
    box.hidden = !d.length; $('#pq-direct-n').textContent = d.length;
    $('#pq-direct-list').innerHTML = d.map(o => `<li><b>${esc(o.s.provider || tl(o.s))}</b> <span class="mut">· ${esc(days > 1 ? dayName(o.r.day) + ' · ' + rowWhen(o.r) : o.x.t || '')} · ${o.s.booking_mode === 'instant' ? '<span>reserva inmediata: se paga al momento</span>' : '<span>se retiene en tu tarjeta hasta que el establecimiento confirma</span>'}</span></li>`).join('');
    nights.forEach(o => { const nr = $('#pq-nr-' + CSS.escape(o.i)); if (nr) nr.hidden = pick.get(o.i) === 'none'; });
  };
  const bindRows = () => {
    $$('[data-pick]').forEach(sel => sel.onchange = () => { pick.set(sel.dataset.pick, sel.value); $('#plan-days').innerHTML = stepsHTML(); bindRows(); drawDirect(); });
    $$('[data-plink]').forEach(sel => sel.onchange = async () => {
      const i = +sel.dataset.plink, steps = p.steps.map((x, k) => { if (k !== i) return x; const y = { ...x }; if (sel.value === 'auto') delete y.svc; else y.svc = sel.value; return y; });
      try { await q(sb.from('curated_plans').update({ steps }).eq('id', p.id)); S.plans = null; toast('Servicio del paso guardado'); render(); } catch (e) { fail(e); }
    });
    $$('[data-night]').forEach(x => x.onclick = () => {
      const row = $('#pq-nr-' + CSS.escape(x.dataset.night)); if (!row) return;
      row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
      if (!$('#pq-d').value) setTimeout(() => $('#pq-d').focus({ preventScroll: true }), 600);
    });
    const d0 = $('#pq-d')?.value;
    $$('[data-pday]').forEach(x => { const d = x.dataset.pday; x.textContent = d0 && d !== 'null' ? ' · ' + fday(pYmd(new Date(new Date(d0 + 'T12:00:00').getTime() + d * 864e5))) : ''; });
  };
  bindRows(); drawDirect();
  $('#pq-d').addEventListener('change', bindRows);
  nights.forEach(o => {
    const row = $('#pq-nr-' + CSS.escape(o.i)), bud = row.querySelector('.night-bud');
    row.querySelectorAll('input[type=radio]').forEach(r => r.onchange = () => { bud.hidden = !['table', 'bed'].includes(r.value); });
  });
  if (black) $('#pq-air-on').onchange = e => { $('#pq-air-f').hidden = !e.target.checked; if (e.target.checked) { if (!$('#pq-air-n').value) $('#pq-air-n').value = $('#pq-g').value; if (!$('#pq-air-at').value && $('#pq-d').value) $('#pq-air-at').value = $('#pq-d').value + 'T12:00'; } };
  $('#pq').onsubmit = async ev => {
    ev.preventDefault();
    if ($('#pq-hp').value) return;
    const v = k => $('#' + k).value.trim(), b = ev.submitter || $('#pq button'); b.disabled = true;
    const ref = newRef();
    const noche = nights.map(o => { const k = $(`input[name="pq-nt-${o.i}"]:checked`)?.value || 'none', bud = ['table', 'bed'].includes(k) ? TABLE_BUDGET[+$('#pq-nb-' + CSS.escape(o.i)).value] : null;
      return { paso: o.i, hora: days > 1 ? `${dayName(o.r.day)} · ${rowWhen(o.r)}` : o.x.t || '', sitio: o.club || o.x.es, quiere: pick.get(o.i) === 'none' ? 'none' : k, presupuesto: bud }; });
    const nocheTxt = noche.filter(n => n.quiere !== 'none').map(n => `Noche · ${n.sitio} (${n.hora}): ${NIGHT_OPTS[n.quiere]} para ${v('pq-g')} personas${n.presupuesto ? `, presupuesto ${n.presupuesto}` : ''}`);
    const air = black && $('#pq-air-on').checked ? { vuelo: v('pq-air-fl'), llegada: v('pq-air-at'), lugar: v('pq-air-ap'), personas: +v('pq-air-n') || +v('pq-g'), via: airTag, precio: airFree ? 0 : AIR_PRICE, iva_incluido: false } : null;
    const airTxt = air ? `${airTag} · Recibimiento en el aeropuerto por su concierge: ${air.lugar}${air.vuelo ? `, vuelo ${air.vuelo}` : ''}${air.llegada ? `, llegada ${air.llegada.replace('T', ' ')}` : ''}, ${air.personas} personas · ${airFree ? 'incluido en la membresía' : `${AIR_PRICE} € + IVA`}` : '';
    const summary = () => [`Plan: ${p.title_es}`, `Fecha: ${v('pq-d')}`, `Personas: ${v('pq-g')}`, airTxt, bookTxt, ...rows.map(r => { const ch = pick.get(r.k), cs = svcById(ch); return `· ${days > 1 ? dayName(r.day) + ' · ' : ''}${rowWhen(r) || ''} ${r.x.es}${ch === 'none' ? ' — QUITADO por el cliente' : cs ? ` — ${cs.provider || tl(cs)}${planSvc(r.x)?.id !== cs.id ? ' (cambiado por el cliente)' : ''}` : ' — lo organiza el concierge'}`; }), ...nocheTxt, v('pq-n')].filter(Boolean).join('\n');
    // Reserva automática con nuestros proveedores (sin sesión o mientras no se puede cobrar, se lo pasamos al concierge)
    let booked = null, bookErr = null;
    const direct = directNow(), wantDirect = direct.length && $('#pq-direct-on')?.checked && S.user;
    if (wantDirect && !payBlocked()) {
      const items = direct.filter(o => { const n = noche.find(z => z.paso === o.i); return !n || n.quiere !== 'none'; }).map(o => {
        const [a0, a1] = planSlot(v('pq-d'), o.x, o.s, o.r, p), n = noche.find(z => z.paso === o.i);
        return { service_id: o.s.id, starts_at: a0.toISOString(), ends_at: a1.toISOString(), guests: +v('pq-g') || 1,
          notes: [`Plan «${p.title_es}» · ${days > 1 ? dayName(o.r.day) + ' · ' : ''}${rowWhen(o.r) || ''}`, n ? `${NIGHT_OPTS[n.quiere]}${n.presupuesto ? `, presupuesto ${n.presupuesto}` : ''}` : '', v('pq-n')].filter(Boolean).join(' · ') }; });
      if (items.length) { try { booked = await q(sb.rpc('plan_book', { p_plan: p.id, p_items: items })); } catch (e) { bookErr = e.message; } }
    }
    const bookTxt = booked?.trip_id ? `Reserva directa enviada a los proveedores: ${booked.ref || booked.trip_id}${booked.failed?.length ? ` (no se pudieron reservar: ${booked.failed.map(f => f.title).join(', ')})` : ''}`
      : wantDirect ? `Reserva directa pedida (${direct.map(o => o.s.provider || tl(o.s)).join(', ')}): ${bookErr || booked?.failed?.map(f => `${f.title}: ${f.error}`).join('; ') || 'pendiente de cobro: la gestiona el concierge'}` : '';
    try {
      await q(sb.from('requests').insert({ ref, kind: 'custom', destination_id: DESTINATION, name: v('pq-name'), email: v('pq-mail'), phone: v('pq-tel') || null, lang: getLang(), summary: summary(),
        payload: { plan: p.id, fecha: v('pq-d'), personas: +v('pq-g'), notas: v('pq-n'), noche, dias: days, paradas: rows.map(r => ({ paso: r.i, dia: r.day === null ? 'todo' : r.day + 1, hora: r.hm, texto: r.x.es, eleccion: pick.get(r.k) === 'none' ? 'quitada' : pick.get(r.k) || 'concierge' })), aeropuerto: air, reserva_directa: booked?.trip_id ? { trip_id: booked.trip_id, ref: booked.ref, fallidos: booked.failed } : null }, source: 'web' }));
      const fixes = (booked?.failed || []).map(f => ({ title: f.title, when: fdate(v('pq-d')), why: `No se ha podido reservar: ${f.error}`, times: f.times || [], providers: f.providers || [], item: f }));
      if ((booked?.substituted?.length || fixes.length) && (booked?.trip_id || fixes.some(k => k.times.length || k.providers.length))) {
        let trip = booked?.trip_id ? booked : null;
        const payBtn = () => trip?.trip_id ? `<p style="margin-top:18px">${trip.status === 'awaiting_payment' && (Number(trip.total) > 0 || Number(trip.hold_total) > 0) ? `<button class="btn" id="pf-pay"><span>Continuar al pago</span></button> ` : ''}<a class="btn ghost" href="#/viaje/${esc(trip.trip_id)}">Ver mi plan</a></p>` : '';
        app.innerHTML = `<h1>Tu plan está en marcha</h1><p><span>Referencia de la solicitud</span> <b>${esc(ref)}</b>${trip ? ` · <span>reservas</span> <b>${esc(trip.ref || '')}</b>` : ''}.</p>
          ${(booked?.substituted || []).map(x => `<p class="note"><b>${esc(x.from)}</b> <span>no estaba disponible a esa hora. Lo hemos reservado en</span> <b>${esc(x.to)}</b>, <span>un establecimiento de las mismas características.</span></p>`).join('')}
          ${planFixHTML(fixes)}<div id="pf-end">${payBtn()}</div>`;
        const bindPay = () => $('#pf-pay')?.addEventListener('click', async e => { e.currentTarget.disabled = true; try { const pz = await openPay({ trip_id: trip.trip_id }); if (pz?.skipped) location.hash = '#/viaje/' + trip.trip_id; } catch (er) { fail(er); location.hash = '#/viaje/' + trip.trip_id; } });
        bindPay();
        bindPlanFix(fixes, async (k, o) => {
          const it = { service_id: o.service_id, starts_at: o.starts_at, ends_at: o.ends_at, guests: k.item.guests, notes: k.item.notes };
          if (trip) { const r = await q(sb.rpc('plan_add', { p_trip: trip.trip_id, p_service: it.service_id, p_starts: it.starts_at, p_ends: it.ends_at, p_guests: it.guests, p_notes: it.notes })); trip = { ...trip, ...r }; }
          else { const r = await q(sb.rpc('plan_book', { p_plan: p.id, p_items: [it] })); if (!r?.trip_id) throw new Error(r?.failed?.[0]?.error || 'No se ha podido reservar'); trip = r; }
          $('#pf-end').innerHTML = payBtn(); bindPay();
        });
        return;
      }
      if (booked?.trip_id) {
        if (booked.status === 'awaiting_payment' && (Number(booked.total) > 0 || Number(booked.hold_total) > 0)) {
          try { const pz = await openPay({ trip_id: booked.trip_id }); if (!pz?.skipped) return; } catch (er) { toast(er.message, true); }
        }
        location.hash = '#/viaje/' + booked.trip_id; return;
      }
      app.innerHTML = `<h1>Plan pedido</h1><p><span>Tu referencia es</span> <b>${esc(ref)}</b>. <span>Tu concierge está comprobando la disponibilidad de cada sitio y te enviará una propuesta con el precio de todo.</span></p><p><a class="btn ghost" href="#/planes">Ver más planes</a></p>`;
    } catch (e) { fail(e); b.disabled = false; }
  };
}

// ===== V Black · Lo que necesites: el miembro pide cualquier cosa y su concierge hace todo lo posible por conseguirlo =====
async function viewBlack(seq) {
  if (needLogin()) return;
  const [mine] = await q(sb.rpc('my_membership')).catch(() => []);
  const black = ['black', 'beyond'].includes(mine?.plan_id) && mine?.status === 'active';
  const reqs = black ? await q(sb.from('requests').select('id,ref,status,summary,priority,concierge_only,created_at').eq('client_id', S.user.id).eq('kind', 'black').order('created_at', { ascending: false }).limit(30)) : [];
  if (seq !== renderSeq) return;
  const intro = `<p class="eyebrow">V Black</p><h1>Lo que necesites</h1>
    <p class="mut" style="max-width:680px">Una mesa en el restaurante que no tiene sitio, un regalo a medianoche, un médico en la villa, un helicóptero a Formentera o algo que nadie te ha sabido conseguir. Pídelo y tu concierge hará todo lo posible por resolverlo, a cualquier hora.</p>`;
  if (!black) {
    app.innerHTML = intro + `<div class="box feat-box" style="max-width:680px"><p style="margin-top:0"><span class="feat">Exclusivo V Black</span></p>
      <p>Este servicio es solo para los miembros V Black, que entran por invitación. Incluye además un concierge personal, 2 traslados al mes y un 5 % de crédito en cada reserva.</p>
      <p style="margin-bottom:0"><a class="btn" href="#/membresia">Conocer V Black</a></p></div>`;
    return;
  }
  app.innerHTML = intro + `<p class="note" style="max-width:680px"><b>Siéntete libre de pedir cualquier cosa.</b> <span>Tu concierge hará todo lo posible por ayudarte, con confidencialidad absoluta.</span></p>
    <div class="cols"><form class="box form" id="bk-f">
      <label>¿Qué necesitas?<textarea id="bk-need" required maxlength="3000" rows="5" placeholder="Cuéntanoslo con todo el detalle que quieras"></textarea></label>
      <div class="grid2"><label>¿Para cuándo?<input id="bk-when" maxlength="120" placeholder="Esta noche, el sábado a las 21 h…"></label>
      <label>¿Dónde?<input id="bk-where" maxlength="160" placeholder="Mi villa, Ibiza ciudad, Formentera…"></label></div>
      <label>Presupuesto orientativo<select id="bk-budget"><option value="">Sin límite / a valorar</option><option>Hasta 500 €</option><option>Hasta 2.000 €</option><option>Hasta 10.000 €</option><option>Más de 10.000 €</option></select></label>
      <fieldset><legend>Prioridad</legend>
        <label class="chk"><input type="radio" name="bk-pr" value="normal" checked><span>Normal</span></label>
        <label class="chk"><input type="radio" name="bk-pr" value="urgent"><span>Urgente: lo necesito lo antes posible</span></label></fieldset>
      <fieldset><legend>¿Quién recibe tu petición?</legend>
        <label class="chk"><input type="radio" name="bk-to" value="both" checked><span>Mi concierge y la oficina, para que te atiendan aunque tu concierge no esté disponible</span></label>
        <label class="chk"><input type="radio" name="bk-to" value="concierge"><span>Solo mi concierge: el equipo de la oficina no verá lo que pides</span></label>
        <p class="mut small" style="margin:4px 0 0">Si todavía no tienes concierge asignado, la recibe la oficina. La dirección de V Concierge puede revisar todas las peticiones para garantizar la calidad y la seguridad del servicio.</p></fieldset>
      <button class="btn">Enviar a mi concierge</button>
      <p class="mut small" style="margin-top:10px">Tu concierge te contesta con una propuesta. No se cobra nada hasta que la aceptes. Lo que dependa de terceros (disponibilidad, permisos, normas del lugar) se intenta, pero no siempre se puede garantizar.</p>
    </form>
    <div><div class="box"><h3 style="margin-top:0">¿Prefieres hablarlo?</h3><p class="mut">Escribe a tu concierge por chat o WhatsApp.</p><button class="btn ghost" type="button" id="bk-talk">Hablar con mi concierge</button></div>
      <h3>Tus peticiones</h3>${reqs.length ? `<ul class="list">${reqs.map(r => `<li><a href="#/solicitud/${esc(r.id)}"><b>${esc(r.ref)}</b></a> ${st(r.status, RST)}${r.priority === 'urgent' ? ' <span class="st cancelled">Urgente</span>' : ''}${r.concierge_only ? ' <span class="st">Solo mi concierge</span>' : ''}<br><span class="mut small">${esc(fdt(r.created_at))} · ${esc((r.summary || '').split('\n')[0].slice(0, 90))}</span></li>`).join('')}</ul>` : '<p class="mut">Todavía no has pedido nada. Pide lo primero.</p>'}</div></div>`;
  $('#bk-talk').onclick = () => openConcierge();
  $('#bk-f').onsubmit = async ev => {
    ev.preventDefault();
    const btn = ev.submitter || $('#bk-f button'); btn.disabled = true;
    const need = $('#bk-need').value.trim(), when = $('#bk-when').value.trim(), where = $('#bk-where').value.trim(), budget = $('#bk-budget').value;
    const pr = $('input[name="bk-pr"]:checked')?.value === 'urgent' ? 'urgent' : 'normal';
    const onlyCon = $('input[name="bk-to"]:checked')?.value === 'concierge';
    const summary = [need, when && `Cuándo: ${when}`, where && `Dónde: ${where}`, budget && `Presupuesto: ${budget}`, pr === 'urgent' && 'URGENTE'].filter(Boolean).join('\n');
    try {
      await q(sb.from('requests').insert({ kind: 'black', priority: pr, concierge_only: onlyCon, destination_id: DESTINATION, name: S.profile?.full_name || S.user.email, email: S.user.email, phone: S.profile?.phone || null,
        lang: getLang(), summary, payload: { need, when, where, budget }, source: 'web' }));
      toast('Petición enviada. Tu concierge ya está en ello.'); render();
    } catch (e) { fail(e); btn.disabled = false; }
  };
}

async function viewMembership(seq) {
  const plans = await q(sb.from('membership_plans').select('*').eq('active', true).order('sort'));
  let mine = null, credit = [];
  if (S.user) {
    mine = (await q(sb.rpc('my_membership')))[0] || null;
    if (mine) credit = await q(sb.from('member_credit').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }).limit(20));
  }
  if (seq !== renderSeq) return;
  const per = 'year'; // 19 dic: solo cuota anual
  const draw = () => {
    app.innerHTML = `<h1>Membresía V Concierge</h1>
    <p class="mut" style="max-width:680px">Un círculo privado para quienes vuelven a Ibiza: crédito en cada reserva, traslados incluidos y un concierge que ya conoce tus preferencias.</p>
    ${mine ? memberBox(mine, credit) : ''}
    <p class="mut small">Cuota anual.</p>
    <div class="cards">${plans.map(p => `<div class="card"><div class="cb">
      <span class="mut small">${p.corporate ? 'Empresas' : p.invite_only ? 'Por invitación' : 'Particulares'}</span>
      <h3>${esc(p.name)}</h3>
      <span class="price" style="margin:4px 0 0">${eur(p.price_year)} al año</span>
      <ul class="small" style="padding-inline-start:18px;margin:10px 0 14px">${planPerks(p).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${mine ? '' : `<button class="btn${p.invite_only ? ' ghost' : ''}" data-join="${esc(p.id)}" style="margin-top:auto">${p.invite_only ? 'Solicitar invitación' : 'Hacerme miembro'}</button>`}
    </div></div>`).join('')}</div>
    <div id="joinbox" style="margin-top:24px"></div>`;
    $$('[data-join]').forEach(b => b.onclick = () => { if (needLogin()) return; joinForm(plans.find(p => p.id === b.dataset.join), per); });
    $('#mt')?.addEventListener('submit', async ev => {
      ev.preventDefault();
      const when = new Date($('#mt-d').value + 'T' + ($('#mt-h').value || '12:00'));
      try {
        const ref = await q(sb.rpc('request_member_transfer', { p_when: when.toISOString(), p_from: $('#mt-a').value.trim(), p_to: $('#mt-b').value.trim(), p_guests: Number($('#mt-p').value) || 1, p_notes: $('#mt-n').value.trim() || null }));
        toast('Traslado solicitado. Referencia ' + ref); render();
      } catch (e) { fail(e); }
    });
    $('#m-withdraw')?.addEventListener('click', async () => {
      try { await q(sb.from('memberships').update({ status: 'cancelled' }).eq('id', mine.membership_id)); toast('Solicitud retirada'); render(); } catch (e) { fail(e); }
    });
  };
  draw();
}
function memberBox(m, credit) {
  const left = Math.max(0, m.transfers_total - m.transfers_used);
  return `<div class="box" style="margin-bottom:28px"><span class="mut small">Tu membresía</span>
    <h2 style="margin-top:4px">${esc(m.plan_name)} ${st(m.status, MST)}</h2>
    ${m.status === 'pending' ? `<p class="note">Hemos recibido tu solicitud. Te escribimos para activarla y enviarte el pago.</p><button class="btn ghost sm" id="m-withdraw">Retirar solicitud</button>` : `
    <div class="kpis">
      <div class="kpi"><b>${eur(m.credit_balance)}</b>saldo de crédito</div>
      <div class="kpi"><b>${Number(m.credit_pct)} %</b>de cada reserva completada</div>
      ${m.transfers_total ? `<div class="kpi"><b>${left} / ${m.transfers_total}</b>traslados disponibles</div>` : ''}
      <div class="kpi"><b>${esc(fdate(m.renews_on))}</b>renovación</div></div>
    ${left ? `<form id="mt" class="form"><fieldset><legend>Pedir un traslado incluido</legend><div class="grid2">
      <label>Fecha<input type="date" id="mt-d" required min="${today()}"></label><label>Hora<input type="time" id="mt-h" value="12:00" required></label>
      <label>Desde<input id="mt-a" required placeholder="Aeropuerto de Ibiza"></label><label>Hasta<input id="mt-b" required placeholder="Tu villa u hotel"></label>
      <label>Personas<input type="number" id="mt-p" min="1" value="2"></label></div>
      <label>Notas<textarea id="mt-n" placeholder="Número de vuelo, equipaje, silla de niño…"></textarea></label>
      <button class="btn sm">Pedir traslado</button></fieldset></form>` : ''}
    ${credit.length ? `<h3>Movimientos de crédito</h3><div class="scroll"><table><tbody>${credit.map(c => `<tr><td>${esc(fdate(c.created_at))}</td><td>${esc(c.reason)}</td><td class="n">${eur(c.amount)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <p class="mut small" style="margin-top:12px">Para cambiar de plan o darte de baja, escríbenos y lo gestionamos.</p>`}
  </div>`;
}
function joinForm(p, per) {
  $('#joinbox').innerHTML = `<form class="form box" id="jf"><h2>${esc(p.name)}</h2>
    <p><b>${eur(p.price_year)} al año</b></p>
    ${p.corporate ? `<div class="grid2"><label>Empresa<input id="j-co" required></label><label>Plazas<input type="number" id="j-seats" min="1" max="${p.seats}" value="${p.seats}"></label></div>` : ''}
    <label>${p.invite_only ? 'Cuéntanos por qué te interesa' : 'Comentarios'}<textarea id="j-note" maxlength="2000"></textarea></label>
    <label class="chk"><input type="checkbox" required>Acepto que V Concierge me contacte para activar la membresía y enviarme el pago.</label>
    <button class="btn" id="j-go">${p.invite_only ? 'Solicitar invitación' : 'Enviar solicitud'}</button>
    <p class="mut small" style="margin-top:10px">No se cobra nada ahora. Te escribimos para confirmarla y enviarte el pago.</p></form>`;
  $('#jf').scrollIntoView({ behavior: 'smooth' });
  $('#jf').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#j-go'); b.disabled = true;
    const period = 'year', co = $('#j-co')?.value.trim() || null, seats = $('#j-seats') ? Number($('#j-seats').value) : null, note = $('#j-note').value.trim() || null;
    try {
      await q(sb.from('memberships').insert({ user_id: S.user.id, plan_id: p.id, period, company_name: co, seats, note }));
      const price = p.price_year;
      await q(sb.from('requests').insert({ kind: 'membership', destination_id: DESTINATION, name: S.profile?.full_name || S.user.email, email: S.user.email, phone: S.profile?.phone || null, lang: getLang(), source: 'web',
        summary: [`Membresía: ${p.name}`, `Periodo: anual · ${price} €`, co ? `Empresa: ${co} · ${seats} plazas` : '', p.invite_only ? 'Solicitud de invitación' : '', note].filter(Boolean).join('\n'),
        payload: { plan: p.id, periodo: period, empresa: co, plazas: seats } }));
      toast(p.invite_only ? 'Solicitud de invitación enviada' : 'Solicitud enviada'); render();
    } catch (e) { fail(e); b.disabled = false; }
  };
}

// ===== Panel de proveedor: last minute =====
const LST = { active: 'Activa', review: 'En revisión', rejected: 'Rechazada', booked: 'Reservada', withdrawn: 'Retirada', expired: 'Caducada' };
async function providerLastMinute(org, head, seq) {
  let rules = null; try { rules = await q(sb.from('lm_rules').select('*').maybeSingle()); } catch (e) { /* sin reglas */ }
  const [offers, svcs] = await Promise.all([
    q(sb.from('last_minute_offers').select('*').eq('provider_id', org.id).order('starts_at', { ascending: false })),
    q(sb.from('services').select('id,title_es,category_id,status,price_unit').eq('provider_id', org.id).order('title_es'))]);
  if (seq !== renderSeq) return;
  const now = new Date();
  const state = o => o.status === 'active' && new Date(o.expires_at) <= now ? 'expired' : o.status;
  const cls = { active: 'active', review: 'requested', rejected: 'cancelled', booked: 'paid', withdrawn: 'archived', expired: 'cancelled' };
  app.innerHTML = head + `<p class="mut" style="max-width:720px">Publica huecos libres o vuelos en vacío a precio especial. Aparecen en la sección Last minute de la web hasta la fecha límite o hasta que se reservan. Al publicar, apruebas las fechas y el precio: la reserva entra directamente como confirmada. Si la oferta cumple las reglas (descuento real entre el ${Number(rules?.min_discount_pct ?? 10)} % y el ${Number(rules?.max_discount_pct ?? 80)} % sobre el precio del catálogo y al menos ${Number(rules?.min_lead_hours ?? 2)} h de antelación) se publica al momento; si no, la revisa V Concierge.</p>
  ${offers.length ? `<div class="scroll" style="margin-bottom:28px"><table class="stack"><thead><tr><th>Oferta</th><th>Fechas</th><th class="n">Precio</th><th>Visible hasta</th><th>Estado</th><th></th></tr></thead><tbody>
    ${offers.map(o => { const s = svcs.find(x => x.id === o.service_id), k = state(o); return `<tr><td>${esc(o.kind === 'empty_leg' && o.from_place ? `${o.from_place} → ${o.to_place || ''}` : s?.title_es)}<br><span class="mut small">${esc(s?.title_es)}</span></td>
      <td>${esc(fdt(o.starts_at))} – ${esc(fdt(o.ends_at))}</td><td class="n">${eur(o.price)}${o.was_price ? `<br><s class="mut small">${eur(o.was_price)}</s>` : ''}</td><td>${esc(fdt(o.expires_at))}</td>
      <td><span class="st ${cls[k]}">${esc(LST[k])}</span>${k === 'review' && o.review_reasons?.length ? `<br><span class="mut small">${o.review_reasons.map(esc).join('<br>')}</span>` : ''}${k === 'rejected' && o.rejected_reason ? `<br><span class="small err">${esc(o.rejected_reason)}</span>` : ''}${k === 'active' && o.reminded_at ? '<br><span class="small" style="color:var(--warn)">No se ha vendido y cierra pronto</span>' : ''}</td>
      <td class="n">${['review', 'rejected'].includes(k) ? `<div class="row" style="justify-content:flex-end;margin-bottom:6px"><input type="number" min="0" step="0.01" data-fp="${esc(o.id)}" value="${esc(o.price)}" style="width:100px;margin:0" aria-label="Precio last minute"><input type="number" min="0" step="0.01" data-fw="${esc(o.id)}" value="${esc(o.was_price ?? '')}" style="width:100px;margin:0" aria-label="Precio habitual"><button class="btn sm" data-fix="${esc(o.id)}">Corregir y reenviar</button></div>` : ''}${k === 'active' && o.reminded_at ? `<button class="btn sm" data-drop="${esc(o.id)}" data-v="${Math.round(o.price * (1 - (rules?.suggest_drop_pct ?? 10) / 100))}">Bajar a ${eur(Math.round(o.price * (1 - (rules?.suggest_drop_pct ?? 10) / 100)))}</button> ` : ''}${k === 'active' ? `<button class="btn ghost sm" data-wd="${esc(o.id)}">Retirar</button>` : ''}${k === 'withdrawn' && new Date(o.expires_at) > now ? `<button class="btn ghost sm" data-rp="${esc(o.id)}">Volver a publicar</button>` : ''}${o.booking_id ? `<a href="#/r/${esc(o.booking_id)}">Ver reserva</a>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div>` : '<p class="note">Todavía no has publicado ofertas last minute.</p>'}
  <form class="form" id="lmf"><fieldset><legend>Publicar oferta last minute</legend>
    <label>Servicio<select id="lm-s" required>${svcs.map(s => `<option value="${esc(s.id)}">${esc(s.title_es)}${s.status !== 'published' ? ' (' + esc(SST[s.status]) + ')' : ''}</option>`).join('')}</select></label>
    <label>Tipo<select id="lm-k"><option value="offer">Oferta (hueco libre)</option><option value="empty_leg">Vuelo o trayecto en vacío</option></select></label>
    <div class="grid2"><label>Origen (solo trayectos)<input id="lm-from" placeholder="Ibiza"></label><label>Destino (solo trayectos)<input id="lm-to" placeholder="Madrid"></label>
    <label>Empieza<input type="date" id="lm-d0" required min="${today()}"></label><label>Hora<input type="time" id="lm-t0" value="10:00" required></label>
    <label>Termina<input type="date" id="lm-d1" required min="${today()}"></label><label>Hora<input type="time" id="lm-t1" value="18:00" required></label>
    <label>Precio total (€)<input type="number" id="lm-p" min="0" step="0.01" required></label><label>Precio habitual (€)<input type="number" id="lm-w" min="0" step="0.01"></label>
    <label>Visible hasta (fecha)<input type="date" id="lm-xd" required min="${today()}"></label><label>Hora<input type="time" id="lm-xt" value="20:00" required></label></div>
    <label>Nota para el cliente (español)<textarea id="lm-ne" placeholder="Incluye combustible y tasas; plazas para 8 personas"></textarea></label>
    <label>Nota para el cliente (inglés)<textarea id="lm-nn"></textarea></label>
    <button class="btn">Publicar oferta</button>
    ${svcs.some(s => s.status !== 'published') ? '<p class="mut small" style="margin-top:10px">Las ofertas de servicios no publicados no se ven en la web hasta que publiquemos el servicio.</p>' : ''}
  </fieldset></form>`;
  $('#lmf').onsubmit = async ev => {
    ev.preventDefault();
    const v = k => $('#' + k).value.trim();
    const a = new Date(v('lm-d0') + 'T' + v('lm-t0')), b = new Date(v('lm-d1') + 'T' + v('lm-t1')), x = new Date(v('lm-xd') + 'T' + v('lm-xt'));
    if (!(b > a)) return toast('La oferta debe terminar después de empezar', true);
    if (x > b) return toast('La fecha límite no puede ser posterior al final de la oferta', true);
    if (x <= new Date()) return toast('La fecha límite ya ha pasado', true);
    try {
      const r = await q(sb.from('last_minute_offers').insert({ service_id: v('lm-s'), provider_id: org.id, kind: v('lm-k'), from_place: v('lm-from') || null, to_place: v('lm-to') || null,
        starts_at: a.toISOString(), ends_at: b.toISOString(), price: Number(v('lm-p')), was_price: v('lm-w') ? Number(v('lm-w')) : null, expires_at: x.toISOString(), note_es: v('lm-ne') || null, note_en: v('lm-nn') || null }).select('status').single());
      toast(r.status === 'active' ? 'Oferta publicada' : 'Oferta enviada a revisión'); render();
    } catch (e) { fail(e); }
  };
  $$('[data-fix]').forEach(x => x.onclick = async () => {
    const id = x.dataset.fix, p = Number($(`[data-fp="${id}"]`).value), w = $(`[data-fw="${id}"]`).value;
    try { const r = await q(sb.from('last_minute_offers').update({ price: p, was_price: w === '' ? null : Number(w) }).eq('id', id).select('status').single()); toast(r.status === 'active' ? 'Oferta publicada' : 'Enviada a revisión'); render(); } catch (e) { fail(e); }
  });
  $$('[data-drop]').forEach(x => x.onclick = async () => { try { await q(sb.from('last_minute_offers').update({ price: Number(x.dataset.v) }).eq('id', x.dataset.drop)); toast('Precio actualizado'); render(); } catch (e) { fail(e); } });
  $$('[data-wd],[data-rp]').forEach(x => x.onclick = async () => {
    try { await q(sb.from('last_minute_offers').update({ status: x.dataset.wd ? 'withdrawn' : 'active' }).eq('id', x.dataset.wd || x.dataset.rp)); toast(x.dataset.wd ? 'Oferta retirada' : 'Oferta enviada'); render(); } catch (e) { fail(e); }
  });
}

// ===== Plataforma: membresías =====
async function adminMemberships(head, seq) {
  const [mems, plans, profs, credit] = await Promise.all([
    q(sb.from('memberships').select('*').order('created_at', { ascending: false })),
    q(sb.from('membership_plans').select('*').order('sort')),
    q(sb.from('profiles').select('id,full_name,phone')),
    q(sb.from('member_credit').select('user_id,amount'))]);
  if (seq !== renderSeq) return;
  const bal = u => credit.filter(c => c.user_id === u).reduce((a, c) => a + Number(c.amount), 0);
  const act = mems.filter(m => m.status === 'active');
  const mrr = act.reduce((a, m) => { const p = plans.find(x => x.id === m.plan_id); return a + (p ? (m.period === 'year' ? p.price_year / 12 : Number(p.price_month)) : 0); }, 0);
  const PER = { month: 'Mensual', year: 'Anual' };
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${act.length}</b>miembros activos</div><div class="kpi"><b>${mems.filter(m => m.status === 'pending').length}</b>solicitudes pendientes</div>
    <div class="kpi"><b>${eur(mrr)}</b>ingreso mensual recurrente</div><div class="kpi"><b>${eur(credit.reduce((a, c) => a + Number(c.amount), 0))}</b>crédito en saldos</div></div>
  ${mems.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Miembro</th><th>Plan</th><th>Periodo</th><th>Estado</th><th>Renovación</th><th class="n">Saldo</th><th></th></tr></thead><tbody>
    ${mems.map(m => { const pr = profs.find(x => x.id === m.user_id); const pl = plans.find(x => x.id === m.plan_id); return `<tr><td>${esc(pr?.full_name || '')}<br><span class="mut small">${esc(m.email)}${m.company_name ? ' · ' + esc(m.company_name) + ' (' + esc(m.seats) + ')' : ''}</span>${m.note ? `<br><span class="small">${esc(m.note)}</span>` : ''}</td>
      <td>${esc(pl?.name || m.plan_id)}</td><td>${esc(PER[m.period])}</td><td>${st(m.status, MST)}</td><td>${esc(fdate(m.renews_on))}</td><td class="n">${eur(bal(m.user_id))}</td>
      <td class="n">${m.status === 'pending' ? `<button class="btn sm" data-ma="${esc(m.id)}">Activar</button> <button class="btn ghost sm" data-mr="${esc(m.id)}">Rechazar</button>` : ''}
        ${m.status === 'active' ? `<div class="row" style="justify-content:flex-end"><input type="number" step="1" style="width:90px;margin:0" data-gv="${esc(m.user_id)}" placeholder="€" aria-label="Crédito a regalar"><button class="btn ghost sm" data-gift="${esc(m.user_id)}">Regalar crédito</button><button class="btn bad sm" data-mc="${esc(m.id)}">Dar de baja</button></div>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div>` : '<p class="mut">Todavía no hay miembros.</p>'}
  <h2 style="margin-top:32px">Planes y precios</h2>
  <div class="scroll"><table><thead><tr><th>Plan</th><th>Mensual (€)</th><th>Anual (€)</th><th>Crédito %</th><th>Traslados</th><th></th></tr></thead><tbody>
    ${plans.map(p => `<tr data-plan="${esc(p.id)}"><td>${esc(p.name)}</td><td><input type="number" step="1" name="price_month" value="${esc(p.price_month)}" style="width:100px;margin:0"></td><td><input type="number" step="1" name="price_year" value="${esc(p.price_year)}" style="width:110px;margin:0"></td>
      <td><input type="number" step="0.5" name="credit_pct" value="${esc(p.credit_pct)}" style="width:80px;margin:0"></td><td><input type="number" step="1" name="transfers" value="${esc(p.transfers)}" style="width:80px;margin:0"> <span class="mut small">${p.transfers_period === 'month' ? 'al mes' : 'al año'}</span></td>
      <td class="n"><button class="btn ghost sm" data-sp="${esc(p.id)}">Guardar</button></td></tr>`).join('')}
  </tbody></table></div>`;
  const addPeriod = (d, per) => { const x = new Date(d); if (per === 'year') x.setFullYear(x.getFullYear() + 1); else x.setMonth(x.getMonth() + 1); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  $$('[data-ma]').forEach(x => x.onclick = async () => { const m = mems.find(y => y.id === x.dataset.ma); try { await q(sb.from('memberships').update({ status: 'active', starts_on: today(), renews_on: addPeriod(new Date(), m.period) }).eq('id', m.id)); toast('Membresía activada'); render(); } catch (e) { fail(e); } });
  $$('[data-mr]').forEach(x => x.onclick = async () => { try { await q(sb.from('memberships').update({ status: 'rejected' }).eq('id', x.dataset.mr)); toast('Solicitud rechazada'); render(); } catch (e) { fail(e); } });
  $$('[data-mc]').forEach(x => x.onclick = async () => {
    if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Pulsa otra vez para confirmar'; return; }
    try { await q(sb.from('memberships').update({ status: 'cancelled' }).eq('id', x.dataset.mc)); toast('Membresía dada de baja'); render(); } catch (e) { fail(e); }
  });
  $$('[data-gift]').forEach(x => x.onclick = async () => {
    const amt = Number($(`[data-gv="${x.dataset.gift}"]`).value);
    if (!amt) return toast('Indica el importe', true);
    try { await q(sb.from('member_credit').insert({ user_id: x.dataset.gift, amount: amt, reason: amt > 0 ? 'Regalo de V Concierge' : 'Ajuste de V Concierge' })); toast('Crédito actualizado'); render(); } catch (e) { fail(e); }
  });
  $$('[data-sp]').forEach(x => x.onclick = async () => {
    const row = $(`tr[data-plan="${x.dataset.sp}"]`), g = n => Number($(`[name=${n}]`, row).value);
    try { await q(sb.from('membership_plans').update({ price_month: g('price_month'), price_year: g('price_year'), credit_pct: g('credit_pct'), transfers: g('transfers') }).eq('id', x.dataset.sp)); toast('Plan guardado'); } catch (e) { fail(e); }
  });
}

// ===== Mis viajes (planificador) =====
// El viaje lo crea el cliente (título y fechas). Sus reservas, entradas y viajes a medida de esas fechas aparecen solos;
// además añade planes propios. Se comparte con un enlace de solo lectura y se exporta al calendario (.ics).
const PK = { flight: 'Vuelo', stay: 'Alojamiento', transfer: 'Traslado', restaurant: 'Restaurante', activity: 'Actividad', note: 'Nota' };
const pad2 = n => String(n).padStart(2, '0');
const pYmd = d => { const x = new Date(d); return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`; };
const pHm = d => { const x = new Date(d); return `${pad2(x.getHours())}:${pad2(x.getMinutes())}`; };
const dayList = (a, b) => { const out = []; const d = new Date(a + 'T12:00:00'), e = new Date(b + 'T12:00:00'); while (d <= e && out.length < 62) { out.push(pYmd(d)); d.setDate(d.getDate() + 1); } return out; };
const fday = s => new Date(s + 'T12:00:00').toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
const fshort = s => new Date(s + 'T12:00:00').toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' });
const mapsUrl = qy => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(qy);
const shareUrl = tk => `${location.origin}${location.pathname}#/compartido/${tk}`;

// ===== «Añadir a mi viaje» (15 dic) =====
// Desde un plan o un servicio se pasan sus paradas al planificador (Mis viajes), al día que elija el cliente.
// Solo organiza: no reserva nada. Las horas de cada parada salen del plan («21:00», «Día 2, tarde»…).
const CAT_KIND = { restaurants: 'restaurant', 'private-jets': 'flight', chauffeur: 'transfer', cars: 'transfer', villas: 'stay', hotels: 'stay' };
const kindOf = c => CAT_KIND[c] || 'activity';
function stepWhen(t) {
  t = String(t || '');
  const d = /D[ií]a\s*(\d+)/i.exec(t), m = /(\d{1,2}):(\d{2})/.exec(t);
  let hm = m ? `${pad2(+m[1])}:${m[2]}` : null;
  if (!hm) hm = /mañana/i.test(t) ? '10:00' : /mediod[ií]a|comida/i.test(t) ? '14:00' : /tarde/i.test(t) ? '17:00' : /noche|cena/i.test(t) ? '21:00' : /llegada/i.test(t) ? '12:00' : null;
  return { day: d ? Math.max(0, +d[1] - 1) : 0, hm };
}
async function addToTrip({ name, entries, askTime }) {
  if (needLogin()) return;
  let trips = [];
  try { trips = await q(sb.from('planner_trips').select('id,title,starts_on,ends_on').eq('owner_id', S.user.id).gte('ends_on', today()).order('starts_on')); } catch (e) { return fail(e); }
  const span = Math.max(1, ...entries.map(x => x.day + 1));
  document.getElementById('att')?.remove();
  const dlg = document.createElement('dialog'); dlg.id = 'att'; dlg.className = 'att';
  dlg.innerHTML = `<form method="dialog" class="form" id="att-f"><h2 style="margin-top:0">Añadir a mi viaje</h2><p class="mut small"><b>${esc(name)}</b><br><span>Solo para organizarte: no se reserva nada.</span></p>
    <label>Viaje<select id="att-t">${trips.map(t => `<option value="${esc(t.id)}">${esc(t.title)} · ${esc(fshort(t.starts_on))} – ${esc(fshort(t.ends_on))}</option>`).join('')}<option value="">+ Nuevo viaje</option></select></label>
    <div id="att-new" class="grid2"${trips.length ? ' hidden' : ''}><label style="grid-column:1/-1">Nombre del viaje<input id="att-n" maxlength="120" placeholder="Por ejemplo: Ibiza en familia"></label>
      <label>Desde<input type="date" id="att-a" min="${today()}" value="${today()}"></label><label>Hasta<input type="date" id="att-b" min="${today()}" value="${today()}"></label></div>
    <div class="grid2"><label>${span > 1 ? '<span>Primer día</span>' : '<span>Día</span>'}<select id="att-d"></select></label>${askTime ? '<label>Hora<input type="time" id="att-h" value="12:00" step="900"></label>' : '<span></span>'}</div>
    ${span > 1 ? `<p class="mut small"><span>Este plan dura</span> ${span} <span>días: las paradas se reparten desde el día que elijas.</span></p>` : ''}
    <div class="row" style="margin-top:12px"><button class="btn" value="ok" id="att-ok">Añadir</button><button class="btn ghost" value="cancel" formnovalidate>Cancelar</button></div></form>`;
  document.body.append(dlg);
  const sel = $('#att-t'), dsel = $('#att-d');
  const days = () => { if (sel.value) { const t = trips.find(x => x.id === sel.value); return dayList(t.starts_on, t.ends_on); } const a = $('#att-a').value, b = $('#att-b').value; return a && b && b >= a ? dayList(a, b) : (a ? [a] : []); };
  const fillDays = () => { const ds = days(); dsel.innerHTML = ds.map(d => `<option value="${d}">${esc(fday(d))}</option>`).join(''); };
  sel.onchange = () => { $('#att-new').hidden = !!sel.value; if (!sel.value) $('#att-n').focus(); fillDays(); };
  $('#att-a').onchange = () => { if ($('#att-b').value < $('#att-a').value) $('#att-b').value = $('#att-a').value; fillDays(); };
  $('#att-b').onchange = fillDays;
  if (!trips.length) sel.value = '';
  fillDays();
  dlg.addEventListener('close', () => dlg.remove());
  $('#att-ok').onclick = async ev => {
    ev.preventDefault();
    const b = ev.currentTarget; b.disabled = true;
    try {
      let tripId = sel.value, all = days();
      if (!tripId) {
        const t = $('#att-n').value.trim(), a = $('#att-a').value, z = $('#att-b').value;
        if (!t || !a || !z || z < a) { b.disabled = false; return toast('Pon el nombre y las fechas del viaje', true); }
        tripId = (await q(sb.from('planner_trips').insert({ title: t, starts_on: a, ends_on: z, destination_id: DESTINATION }).select('id').single())).id;
      }
      const d0 = dsel.value, i0 = Math.max(0, all.indexOf(d0)), last = all.length - 1;
      const SLOTS = ['10:00', '13:30', '17:00', '20:30', '23:30'];
      let free = 0;
      const rows = entries.map(x => {
        const day = all[Math.min(last, i0 + x.day)] || d0;
        const hm = askTime ? ($('#att-h').value || '12:00') : (x.hm || SLOTS[Math.min(SLOTS.length - 1, free++)]);
        return { plan_id: tripId, kind: x.kind, title: x.title.slice(0, 160), starts_at: new Date(`${day}T${hm}`).toISOString(), details: x.details || null };
      });
      await q(sb.from('planner_items').insert(rows));
      dlg.close();
      toastAct(rows.length > 1 ? `Añadido a tu viaje: ${rows.length} paradas` : 'Añadido a tu viaje', 'Ver mi viaje', () => { location.hash = '#/viajes/' + tripId; });
    } catch (e) { fail(e); b.disabled = false; }
  };
  dlg.showModal();
}

// Todo lo del viaje en una lista: reservas, entradas, planes propios. Las estancias de varios días tienen entrada y salida.
function planEntries(plan, items, bks, evs, shared, cart = []) {
  const days = dayList(plan.starts_on, plan.ends_on), E = [];
  const add = (start, end, o) => {
    const d0 = pYmd(start), d1 = end ? pYmd(end) : d0;
    if (d1 !== d0) {
      if (days.includes(d0)) E.push({ ...o, day: d0, at: start, time: pHm(start), phase: 'in', until: end });
      if (days.includes(d1)) E.push({ ...o, day: d1, at: end, time: pHm(end), phase: 'out' });
      if (!days.includes(d0) && !days.includes(d1) && d0 < days[0] && d1 > days[days.length - 1]) E.push({ ...o, day: days[0], at: start, time: '', phase: 'on' });
    } else if (days.includes(d0)) E.push({ ...o, day: d0, at: start, time: pHm(start), until: end });
  };
  for (const b of bks) {
    const s = shared ? b : (S.catalog || []).find(x => x.id === b.service_id);
    const title = tl(s) || 'Servicio';
    add(b.starts_at, b.ends_at, { src: 'booking', id: b.id, title, status: b.status, sub: s?.zone || '',
      map: `${title} ${s?.zone || ''} Ibiza`, trip: b.trip_id });
  }
  for (const c of cart) {
    const s = (S.catalog || []).find(x => x.id === c.service_id), title = tl(s) || 'Servicio';
    add(c.starts_at, c.ends_at, { src: 'cart', id: c.id, title, sub: s?.zone || '', map: `${title} ${s?.zone || ''} Ibiza` });
  }
  for (const e of evs) {
    const title = (getLang() !== 'es' && e.title_en) || e.title_es || 'Evento';
    add(e.starts_at, e.ends_at && pYmd(e.ends_at) !== pYmd(e.starts_at) && new Date(e.ends_at) - new Date(e.starts_at) > 20 * 3600e3 ? e.ends_at : null,
      { src: 'event', id: e.order_id || e.id, title, sub: [e.venue, e.address].filter(Boolean).join(' · '), map: [e.venue, e.address].filter(Boolean).join(', ') || title });
  }
  for (const i of items) add(i.starts_at, i.ends_at, { src: 'item', id: i.id, kind: i.kind, title: i.title, sub: [i.location, i.confirmation ? `#${i.confirmation}` : ''].filter(Boolean).join(' · '), details: i.details, map: i.location, raw: i });
  return E.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : (a.time || '') < (b.time || '') ? -1 : (a.time || '') > (b.time || '') ? 1 : 0);
}
const PHASE = { in: 'Empieza', out: 'Termina', on: 'Durante todo el viaje' };
function entryHtml(x, shared) {
  const label = x.src === 'booking' ? 'Reserva' : x.src === 'cart' ? 'En el carrito' : x.src === 'event' ? 'Evento' : PK[x.kind] || 'Plan propio';
  const title = !shared && x.src === 'cart' ? `<a href="#/carrito">${esc(x.title)}</a>` : !shared && x.src === 'booking' ? `<a href="#/r/${esc(x.id)}">${esc(x.title)}</a>` : !shared && x.src === 'event' && x.id ? `<a href="#/pedido/${esc(x.id)}">${esc(x.title)}</a>` : esc(x.title);
  return `<li class="pent ${esc(x.src)}"><span class="pt">${x.time ? esc(x.time) : '—'}</span><div><span class="pk">${esc(label)}</span>${x.phase ? ` <span class="pk">${esc(PHASE[x.phase])}</span>` : ''}
    <b>${title}</b>${x.status ? ` ${st(x.status, BST)}` : ''}${x.trip ? ' <span class="mut small">Viaje a medida</span>' : ''}
    ${x.sub ? `<span class="mut small pd">${esc(x.sub)}</span>` : ''}${x.until && x.phase === 'in' ? `<span class="mut small pd"><span>Hasta</span> ${esc(fdt(x.until))}</span>` : ''}
    ${x.details && x.phase !== 'out' ? `<span class="small pd" style="white-space:pre-line">${esc(x.details)}</span>` : ''}
    <span class="pact">${x.map ? `<a class="small" href="${esc(mapsUrl(x.map))}" target="_blank" rel="noopener">Ver en el mapa</a>` : ''}
      ${!shared && x.src === 'item' && x.phase !== 'out' ? `<button type="button" class="linkb small" data-pedit="${esc(x.id)}">Editar</button><button type="button" class="linkb small" data-pdel="${esc(x.id)}">Borrar</button>` : ''}</span></div></li>`;
}
// Ideas para un día libre: servicios del catálogo de categorías que aún no están en el viaje, distintas cada día
function freeIdeas(list, used, n) {
  const pool = list.filter(s => s.price_unit !== 'night' && !used.has(s.category_id));
  const src = pool.length >= 3 ? pool : list.filter(s => s.price_unit !== 'night');
  if (!src.length) return [];
  return [0, 1, 2].map(k => src[(n * 3 + k) % src.length]).filter((s, i, a) => a.indexOf(s) === i);
}
function daysHtml(plan, E, shared, list) {
  const used = new Set((S.catalog || []).filter(s => E.some(x => x.src === 'booking' && x.title === tl(s))).map(s => s.category_id));
  return dayList(plan.starts_on, plan.ends_on).map((d, n) => {
    const es = E.filter(x => x.day === d);
    const ideas = !es.length && !shared && list?.length ? freeIdeas(list, used, n) : [];
    return `<section class="pday" aria-label="${esc(fday(d))}"><h3><span class="pdn">Día ${n + 1}</span> <span class="pdd">${esc(fday(d))}</span></h3>
      ${es.length ? `<ul class="plist">${es.map(x => entryHtml(x, shared)).join('')}</ul>` : `<p class="mut small" style="margin:0">Día libre.</p>`}
      ${ideas.length ? `<div class="pideas"><span class="small mut">Ideas para este día:</span> ${ideas.map(s => `<a class="chip" href="#/s/${esc(s.id)}"><span>${esc(tl(s))}</span> · <span>${esc(priceTxt(s))}</span></a>`).join('')}</div>` : ''}
      ${!shared ? `<button type="button" class="linkb small" data-padd="${esc(d)}">+ Añadir un plan este día</button>` : ''}</section>`;
  }).join('');
}
// Calendario (.ics): cada reserva, entrada y plan del viaje
function icsText(plan, E) {
  const z = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const tx = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
  const fold = l => { const o = []; let s = l; while (s.length > 74) { o.push(s.slice(0, 74)); s = ' ' + s.slice(74); } o.push(s); return o.join('\r\n'); };
  const seen = new Set(), ev = [];
  for (const x of E) {
    if (x.phase === 'out' || x.src === 'cart' || seen.has(x.src + x.id)) continue; seen.add(x.src + x.id);
    const st0 = new Date(x.at), en = x.until ? new Date(x.until) : new Date(st0.getTime() + 3600e3);
    ev.push(['BEGIN:VEVENT', `UID:${x.src}-${x.id}@vconcierge`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(st0)}`, `DTEND:${z(en)}`,
      `SUMMARY:${tx(x.title)}`, x.map ? `LOCATION:${tx(x.map)}` : '', `DESCRIPTION:${tx([x.sub, x.details].filter(Boolean).join('\n'))}`, 'END:VEVENT'].filter(Boolean).map(fold).join('\r\n'));
  }
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//V Concierge//Mis viajes//ES', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${tx(plan.title)}`, ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
function downloadIcs(plan, E) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([icsText(plan, E)], { type: 'text/calendar;charset=utf-8' }));
  a.download = (plan.title || 'viaje').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 40) + '.ics';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
async function planData(plan) {
  const d0 = new Date(plan.starts_on + 'T00:00:00'); d0.setDate(d0.getDate() - 1);
  const d1 = new Date(plan.ends_on + 'T23:59:59'); d1.setDate(d1.getDate() + 1);
  const [items, bks, os] = await Promise.all([
    q(sb.from('planner_items').select('*').eq('plan_id', plan.id).order('starts_at')),
    q(sb.from('bookings').select('*').eq('client_id', S.user.id).in('status', ['requested', 'awaiting_payment', 'paid', 'completed']).lt('starts_at', d1.toISOString()).gt('ends_at', d0.toISOString()).order('starts_at')),
    q(sb.from('ticket_orders').select('id,event_id,status').eq('buyer_id', S.user.id).eq('status', 'paid'))]);
  const cart = await q(sb.from('cart_items').select('id,service_id,starts_at,ends_at').lt('starts_at', d1.toISOString()).gt('ends_at', d0.toISOString()).order('starts_at')).catch(() => []);
  const evs = os.length ? await q(sb.from('events').select('id,title_es,title_en,i18n,venue,address,starts_at,ends_at').in('id', [...new Set(os.map(o => o.event_id))])) : [];
  return { items, bks, cart, evs: evs.filter(e => new Date(e.starts_at) < d1 && new Date(e.ends_at || e.starts_at) > d0).map(e => ({ ...e, order_id: os.find(o => o.event_id === e.id)?.id })) };
}

// Itinerario automático (15 dic, pedido del usuario): todo lo reservado y lo que hay en el carrito, por fecha y hora,
// con la misma línea dorada que los planes. Las estancias de varios días salen el día de entrada y el de salida.
async function itineraryData(bks, cart, tos) {
  const ids = [...new Set([...bks, ...cart].map(x => x.service_id))].filter(id => !(S.catalog || []).some(s => s.id === id));
  const extra = ids.length ? await q(sb.from('services').select(SVC_COLS).in('id', ids)).catch(() => []) : [];
  const svc = id => (S.catalog || []).find(s => s.id === id) || extra.find(s => s.id === id);
  const evs = tos.length ? await q(sb.from('events').select('id,title_es,title_en,i18n,venue,starts_at').in('id', [...new Set(tos.map(o => o.event_id))]).gt('starts_at', new Date(Date.now() - 864e5).toISOString())).catch(() => []) : [];
  const E = [];
  const push = (x, s, src) => {
    const multi = ['night', 'day'].includes(s?.price_unit) && pYmd(x.ends_at) !== pYmd(x.starts_at);
    const o = { src, id: x.id, title: tl(s) || 'Servicio', cat: s?.category_id, status: x.status, href: src === 'cart' ? '#/carrito' : '#/r/' + x.id };
    E.push({ ...o, at: x.starts_at, phase: multi ? 'in' : '' });
    if (multi) E.push({ ...o, at: x.ends_at, phase: 'out' });
  };
  bks.forEach(b => push(b, svc(b.service_id), 'booking'));
  cart.forEach(c => push(c, svc(c.service_id), 'cart'));
  evs.forEach(e => E.push({ src: 'event', id: e.id, title: etl(e) || 'Evento', at: e.starts_at, phase: '', sub: e.venue, href: '#/pedido/' + (tos.find(o => o.event_id === e.id)?.id || '') }));
  return E.filter(x => new Date(x.at) > new Date(Date.now() - 864e5)).sort((a, b) => new Date(a.at) - new Date(b.at));
}
function itineraryHtml(E) {
  if (!E.length) return `<section class="box itin"><h2>Tu itinerario</h2><p class="mut" style="margin:0">Aún no tienes nada reservado ni en el carrito. Lo que reserves o añadas al carrito aparecerá aquí, por orden de fecha y hora.</p></section>`;
  const days = [...new Set(E.map(x => pYmd(x.at)))];
  const PH = { in: 'Llegada', out: 'Salida' };
  const row = x => {
    const cat = x.cat && S.cats?.find(c => c.id === x.cat);
    const tag = x.src === 'cart' ? '<span class="st itin-cart">En el carrito</span>' : x.src === 'booking' ? st(x.status, BST) : '';
    return `<li class="${esc(x.src)}"><b>${esc(pHm(x.at))}</b> ${x.phase ? `<span class="pk">${esc(PH[x.phase])}</span> ` : ''}<a href="${esc(x.href)}">${esc(x.title)}</a>${cat ? ` <a class="mut small" href="#/c/${esc(cat.id)}">${esc(cat.name_es)}</a>` : ''}${x.sub ? ` <span class="mut small">${esc(x.sub)}</span>` : ''} ${tag}</li>`;
  };
  const nCart = E.filter(x => x.src === 'cart' && x.phase !== 'out').length;
  return `<section class="box itin"><h2>Tu itinerario</h2>
    <p class="mut small" style="margin-top:0">Lo que has reservado y lo que tienes en el carrito, por orden de fecha y hora. Se actualiza solo.</p>
    ${days.map(d => `<h3 class="itin-d">${esc(fday(d))}</h3><ol class="plan-steps">${E.filter(x => pYmd(x.at) === d).map(row).join('')}</ol>`).join('')}
    ${nCart ? `<p style="margin:6px 0 0"><a class="btn sm" href="#/carrito">Reservar lo del carrito</a></p>` : ''}</section>`;
}

async function viewPlanner(seq) {
  if (needLogin()) return;
  const [plans, bks, list, cart, tos] = await Promise.all([
    q(sb.from('planner_trips').select('*').eq('owner_id', S.user.id).order('starts_on', { ascending: false })),
    q(sb.from('bookings').select('id,service_id,starts_at,ends_at,status,trip_id').eq('client_id', S.user.id).in('status', ['requested', 'awaiting_payment', 'paid']).gt('ends_at', new Date().toISOString()).order('starts_at')),
    loadCatalog(),
    q(sb.from('cart_items').select('id,service_id,starts_at,ends_at,guests').gt('ends_at', new Date().toISOString()).order('starts_at')).catch(() => []),
    q(sb.from('ticket_orders').select('id,event_id').eq('buyer_id', S.user.id).eq('status', 'paid')).catch(() => [])]);
  if (seq !== renderSeq) return;
  const itin = await itineraryData(bks, cart, tos);
  if (seq !== renderSeq) return;
  const items = plans.length ? await q(sb.from('planner_items').select('id,plan_id').in('plan_id', plans.map(p => p.id))) : [];
  if (seq !== renderSeq) return;
  // Reservas próximas que no caen en ningún viaje: se propone crear uno con esas fechas
  const loose = bks.filter(b => !plans.some(p => pYmd(b.starts_at) <= p.ends_on && pYmd(b.ends_at) >= p.starts_on));
  const sug = loose.length ? { a: pYmd(loose[0].starts_at), b: pYmd(loose.reduce((m, b) => b.ends_at > m ? b.ends_at : m, loose[0].ends_at)) } : null;
  if (sug && dayList(sug.a, sug.b).length > 15) sug.b = dayList(sug.a, sug.b)[14];
  const up = plans.filter(p => p.ends_on >= today()), past = plans.filter(p => p.ends_on < today());
  const cardP = p => `<a class="box pcard" href="#/viajes/${esc(p.id)}"><b>${esc(p.title)}</b><span class="mut small">${esc(fshort(p.starts_on))} – ${esc(fshort(p.ends_on))}</span>
    <span class="small">${items.filter(i => i.plan_id === p.id).length} <span>planes propios</span>${p.share_token ? ' · <span>Compartido</span>' : ''}</span></a>`;
  app.innerHTML = `<p><a href="#/cuenta">← Mi cuenta</a></p><h1>Mis viajes</h1>
    <p class="mut" style="max-width:680px">Organiza tu viaje día a día: tus reservas y entradas aparecen solas, y puedes añadir vuelos, alojamiento, traslados, restaurantes o notas. Compártelo con quien viaja contigo y llévalo a tu calendario.</p>
    ${itineraryHtml(itin)}
    ${sug ? `<div class="box" style="margin:0 0 18px;border-color:var(--gold)"><p style="margin:0 0 10px"><span>Reservas próximas que no están en ningún viaje:</span> <b>${loose.length}</b></p>
      <button class="btn sm" id="pl-sug" data-a="${esc(sug.a)}" data-b="${esc(sug.b)}"><span>Crear un viaje con esas fechas</span> (${esc(fshort(sug.a))} – ${esc(fshort(sug.b))})</button></div>` : ''}
    ${up.length ? `<h2>Próximos</h2><div class="pcards">${up.map(cardP).join('')}</div>` : ''}
    <details class="box" style="margin:18px 0"${plans.length ? '' : ' open'}><summary style="cursor:pointer"><b>Nuevo viaje</b></summary>
      <form id="pl-new" class="grid2" style="margin-top:14px"><label style="grid-column:1/-1">Nombre del viaje<input id="pl-t" required maxlength="120" placeholder="Por ejemplo: Ibiza en familia"></label>
        <label>Desde<input id="pl-a" type="date" required min="${esc(today())}" value="${esc(today())}"></label><label>Hasta<input id="pl-b" type="date" required min="${esc(today())}" value="${esc(today())}"></label>
        <div style="grid-column:1/-1"><button class="btn">Crear viaje</button> <span class="mut small">Hasta 15 días. Después puedes añadir días o semanas desde el viaje.</span></div></form></details>
    ${past.length ? `<h2>Anteriores</h2><div class="pcards">${past.map(cardP).join('')}</div>` : ''}
    ${!plans.length && !sug ? '<p class="note">Aún no tienes viajes. Crea uno con las fechas de tu estancia.</p>' : ''}`;
  const create = async (title, a, b) => {
    if (b < a) return toast('La fecha de fin no puede ser anterior a la de inicio', true);
    if (dayList(a, b).length > 15) return toast('Crea el viaje con 15 días como máximo. Después puedes añadir días o semanas desde el viaje.', true);
    try { const p = await q(sb.from('planner_trips').insert({ title, starts_on: a, ends_on: b, destination_id: DESTINATION }).select('*').single()); location.hash = '#/viajes/' + p.id; } catch (e) { fail(e); }
  };
  $('#pl-new').onsubmit = ev => { ev.preventDefault(); create($('#pl-t').value.trim(), $('#pl-a').value, $('#pl-b').value); };
  $('#pl-a').onchange = () => { if ($('#pl-b').value < $('#pl-a').value) $('#pl-b').value = $('#pl-a').value; };
  const sg = $('#pl-sug'); if (sg) sg.onclick = () => create(({ en: 'My trip to Ibiza', de: 'Meine Reise nach Ibiza', fr: 'Mon voyage à Ibiza', it: 'Il mio viaggio a Ibiza', pt: 'A minha viagem a Ibiza', nl: 'Mijn reis naar Ibiza', sv: 'Min resa till Ibiza', nb: 'Min reise til Ibiza', da: 'Min rejse til Ibiza', ar: 'رحلتي إلى إيبيزا', he: 'הטיול שלי לאיביסה', zh: '我的伊维萨之旅', ja: 'イビサ旅行', ko: '나의 이비사 여행' })[getLang()] || 'Mi viaje a Ibiza', sg.dataset.a, sg.dataset.b);
}

async function viewPlan(id, seq) {
  if (needLogin()) return;
  const plan = await q(sb.from('planner_trips').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!plan) { app.innerHTML = '<h1>Viaje no encontrado</h1><p><a href="#/viajes">Volver a Mis viajes</a></p>'; return; }
  const [dt, list] = await Promise.all([planData(plan), loadCatalog()]);
  if (seq !== renderSeq) return;
  const E = planEntries(plan, dt.items, dt.bks, dt.evs, false, dt.cart);
  const days = dayList(plan.starts_on, plan.ends_on);
  const nb = new Set(E.filter(x => x.src === 'booking').map(x => x.id)).size;
  app.innerHTML = `<p><a href="#/viajes">← Mis viajes</a></p><h1>${esc(plan.title)}</h1>
    <p class="mut">${esc(fshort(plan.starts_on))} – ${esc(fshort(plan.ends_on))} · ${days.length} <span>${days.length === 1 ? 'día' : 'días'}</span> · ${nb} <span>${nb === 1 ? 'reserva' : 'reservas'}</span></p>
    ${plan.notes ? `<p style="white-space:pre-line;max-width:720px">${esc(plan.notes)}</p>` : ''}
    <div class="row" style="gap:10px;flex-wrap:wrap;margin:0 0 18px"><button class="btn" id="pl-add" type="button">Añadir un plan</button>
      <button class="btn ghost" id="pl-ics" type="button">Exportar al calendario</button><button class="btn ghost" id="pl-shr" type="button" aria-expanded="false">Compartir</button>
      <button class="btn ghost" id="pl-edit" type="button" aria-expanded="false">Editar el viaje</button></div>
    ${days.length < 61 ? `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin:-6px 0 18px"><span class="small mut">Añadir al final del viaje:</span>
      <button class="btn ghost sm" type="button" data-addd="1">+1 día</button>${days.length <= 54 ? '<button class="btn ghost sm" type="button" data-addd="7">+1 semana</button>' : ''}${days.length <= 47 ? '<button class="btn ghost sm" type="button" data-addd="14">+2 semanas</button>' : ''}</div>` : ''}
    <div id="pl-shbox" class="box" style="margin:0 0 18px" hidden></div>
    <form id="pl-ed" class="box grid2" style="margin:0 0 18px" hidden><label style="grid-column:1/-1">Nombre del viaje<input name="title" required maxlength="120" value="${esc(plan.title)}"></label>
      <label>Desde<input name="a" type="date" required value="${esc(plan.starts_on)}"></label><label>Hasta<input name="b" type="date" required value="${esc(plan.ends_on)}"></label>
      <label style="grid-column:1/-1">Notas del viaje<textarea name="notes" rows="3" maxlength="4000">${esc(plan.notes || '')}</textarea></label>
      <div style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap"><button class="btn">Guardar</button><button class="btn bad" type="button" id="pl-del">Borrar el viaje</button></div></form>
    <form id="pl-it" class="box grid2" style="margin:0 0 18px" hidden><h3 style="grid-column:1/-1;margin:0" id="pl-itt">Nuevo plan</h3>
      <label>Tipo<select name="kind">${Object.entries(PK).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      <label>Título<input name="title" required maxlength="160" placeholder="Por ejemplo: Vuelo IB 1234 Madrid → Ibiza"></label>
      <label>Día<input name="d" type="date" required min="${esc(plan.starts_on)}" max="${esc(plan.ends_on)}"></label><label>Hora<input name="t" type="time" value="10:00"></label>
      <label>Hasta el día (opcional)<input name="d2" type="date" min="${esc(plan.starts_on)}"></label><label>Hasta la hora<input name="t2" type="time"></label>
      <label>Lugar o dirección<input name="location" maxlength="300" placeholder="Para verlo en el mapa"></label><label>Código de reserva<input name="confirmation" maxlength="80"></label>
      <label style="grid-column:1/-1">Detalles<textarea name="details" rows="2" maxlength="2000"></textarea></label>
      <div style="grid-column:1/-1;display:flex;gap:10px"><button class="btn">Guardar el plan</button><button class="btn ghost" type="button" id="pl-itx">Cancelar</button></div></form>
    <div class="pdays">${daysHtml(plan, E, false, list)}</div>
    ${days.length > 15 ? `<p style="margin-top:14px"><button class="btn ghost" type="button" id="pl-more"><span>Ver los días siguientes</span> (${days.length - 15})</button></p>` : ''}`;
  // Vista de 15 días; el resto se muestra al pulsar «Ver los días siguientes» (15 dic)
  const secs = $$('.pdays .pday'), more = $('#pl-more');
  const showAll = () => { secs.forEach(x => { x.hidden = false; }); more?.parentElement.remove(); S.planAll = plan.id; };
  if (S.planAll === plan.id) showAll(); else secs.forEach((x, i) => { if (i >= 15) x.hidden = true; });
  if (more) more.onclick = showAll;
  $$('[data-addd]').forEach(b => b.onclick = async () => {
    const n = Number(b.dataset.addd), e = new Date(plan.ends_on + 'T12:00:00'); e.setDate(e.getDate() + n);
    const end = pYmd(e);
    if (dayList(plan.starts_on, end).length > 61) return toast('Un viaje puede durar como máximo 60 días', true);
    try { await q(sb.from('planner_trips').update({ ends_on: end }).eq('id', plan.id)); S.planAll = plan.id; toast(n === 1 ? 'Añadido 1 día al viaje' : n === 7 ? 'Añadida 1 semana al viaje' : 'Añadidas 2 semanas al viaje'); render(); } catch (er) { fail(er); }
  });
  const itf = $('#pl-it');
  const openForm = (it, day) => {
    itf.hidden = false; itf.dataset.edit = it?.id || ''; $('#pl-itt').textContent = it ? 'Editar el plan' : 'Nuevo plan';
    const f = itf.elements; f.kind.value = it?.kind || 'activity'; f.title.value = it?.title || ''; f.location.value = it?.location || ''; f.confirmation.value = it?.confirmation || ''; f.details.value = it?.details || '';
    f.d.value = it ? pYmd(it.starts_at) : day || (days.includes(today()) ? today() : plan.starts_on); f.t.value = it ? pHm(it.starts_at) : '10:00';
    f.d2.value = it?.ends_at ? pYmd(it.ends_at) : ''; f.t2.value = it?.ends_at ? pHm(it.ends_at) : '';
    itf.scrollIntoView({ block: 'start' }); f.title.focus();
  };
  $('#pl-add').onclick = () => openForm(null);
  $('#pl-itx').onclick = () => { itf.hidden = true; };
  $$('[data-padd]').forEach(b => b.onclick = () => openForm(null, b.dataset.padd));
  $$('[data-pedit]').forEach(b => b.onclick = () => openForm(dt.items.find(i => i.id === b.dataset.pedit)));
  $$('[data-pdel]').forEach(b => b.onclick = async () => {
    const it = dt.items.find(i => i.id === b.dataset.pdel);
    try { await q(sb.from('planner_items').delete().eq('id', it.id)); render(); toastAct('Plan borrado', 'Deshacer', async () => {
      try { const { id: _x, created_at: _c, updated_at: _u, ...rest } = it; await q(sb.from('planner_items').insert(rest)); render(); } catch (e) { fail(e); } }); } catch (e) { fail(e); }
  });
  itf.onsubmit = async ev => {
    ev.preventDefault(); const f = itf.elements;
    const s = new Date(`${f.d.value}T${f.t.value || '00:00'}`);
    const e = f.d2.value || f.t2.value ? new Date(`${f.d2.value || f.d.value}T${f.t2.value || f.t.value || '00:00'}`) : null;
    if (e && e < s) return toast('El final no puede ser anterior al inicio', true);
    const row = { kind: f.kind.value, title: f.title.value.trim(), starts_at: s.toISOString(), ends_at: e ? e.toISOString() : null,
      location: f.location.value.trim() || null, confirmation: f.confirmation.value.trim() || null, details: f.details.value.trim() || null };
    try {
      if (itf.dataset.edit) await q(sb.from('planner_items').update(row).eq('id', itf.dataset.edit));
      else await q(sb.from('planner_items').insert({ ...row, plan_id: plan.id }));
      toast('Plan añadido al viaje'); render();
    } catch (er) { fail(er); }
  };
  $('#pl-ics').onclick = () => { downloadIcs(plan, E); toast('Calendario descargado: ábrelo para añadirlo a tu calendario'); };
  const tog = (btn, el) => { el.hidden = !el.hidden; btn.setAttribute('aria-expanded', String(!el.hidden)); };
  $('#pl-edit').onclick = () => tog($('#pl-edit'), $('#pl-ed'));
  $('#pl-ed').onsubmit = async ev => {
    ev.preventDefault(); const f = ev.target.elements;
    if (f.b.value < f.a.value) return toast('La fecha de fin no puede ser anterior a la de inicio', true);
    if (dayList(f.a.value, f.b.value).length > 61) return toast('Un viaje puede durar como máximo 60 días', true);
    try { await q(sb.from('planner_trips').update({ title: f.title.value.trim(), starts_on: f.a.value, ends_on: f.b.value, notes: f.notes.value.trim() || null }).eq('id', plan.id)); toast('Viaje guardado'); render(); } catch (e) { fail(e); }
  };
  $('#pl-del').onclick = async ev => {
    const b = ev.currentTarget;
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez para borrar'; toast('Se borrarán el viaje y sus planes propios. Tus reservas y entradas no se tocan.'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Borrar el viaje'; } }, 6000); return; }
    try { await q(sb.from('planner_trips').delete().eq('id', plan.id)); toast('Viaje borrado'); location.hash = '#/viajes'; } catch (e) { fail(e); }
  };
  const shb = $('#pl-shbox');
  const drawShare = tk => {
    shb.innerHTML = tk ? `<p style="margin:0 0 10px">Quien tenga este enlace verá el viaje día a día, sin precios ni datos de pago.</p>
        <label>Enlace para tus acompañantes<input id="pl-link" readonly value="${esc(shareUrl(tk))}"></label>
        <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" type="button" id="pl-copy">Copiar el enlace</button>
          <a class="btn ghost sm" href="https://wa.me/?text=${esc(encodeURIComponent(plan.title + ' · ' + shareUrl(tk)))}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
          <button class="btn ghost sm" type="button" id="pl-new-link">Cambiar el enlace</button><button class="btn bad sm" type="button" id="pl-off">Dejar de compartir</button></div>`
      : `<p style="margin:0 0 10px">Comparte el viaje con quien viaja contigo: verán el plan día a día, sin precios ni datos de pago. Puedes dejar de compartirlo cuando quieras.</p>
        <button class="btn sm" type="button" id="pl-on">Crear un enlace</button>`;
    const set = async on => { try { const t = await q(sb.rpc('planner_share', { p_plan: plan.id, p_on: on })); plan.share_token = t; drawShare(t); toast(on ? 'Enlace listo' : 'Ya no se comparte'); } catch (e) { fail(e); } };
    $('#pl-on', shb)?.addEventListener('click', () => set(true));
    $('#pl-new-link', shb)?.addEventListener('click', () => set(true));
    $('#pl-off', shb)?.addEventListener('click', () => set(false));
    $('#pl-copy', shb)?.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#pl-link').value); toast('Enlace copiado'); } catch (e) { $('#pl-link').select(); toast('Selecciona el enlace y cópialo'); } });
  };
  $('#pl-shr').onclick = () => { tog($('#pl-shr'), shb); if (!shb.hidden) drawShare(plan.share_token); };
}

// Vista para acompañantes (sin sesión): solo lectura
async function viewSharedPlan(token, seq) {
  let d;
  try { d = await q(sb.rpc('planner_shared', { p_token: token })); } catch (e) {
    if (seq !== renderSeq) return;
    app.innerHTML = `<h1>Viaje compartido</h1><p class="note">${esc(e.message || 'Este enlace ya no está activo')}</p><p><a href="#/">Descubre V Concierge</a></p>`; return;
  }
  if (seq !== renderSeq) return;
  const plan = d.plan, E = planEntries(plan, d.items, d.bookings, d.events, true);
  app.innerHTML = `<p class="mut small">Viaje compartido contigo</p><h1>${esc(plan.title)}</h1><p class="mut">${esc(fshort(plan.starts_on))} – ${esc(fshort(plan.ends_on))}</p>
    ${plan.notes ? `<p style="white-space:pre-line;max-width:720px">${esc(plan.notes)}</p>` : ''}
    <p><button class="btn ghost" id="pl-ics" type="button">Exportar al calendario</button></p>
    <div class="pdays">${daysHtml(plan, E, true, null)}</div>
    <p class="mut small" style="margin-top:24px">Organizado con <a href="#/">V Concierge</a>.</p>`;
  $('#pl-ics').onclick = () => downloadIcs(plan, E);
}

// ===== Chat con la oficina =====
// Botón flotante para clientes, proveedores y empresas. Un hilo por persona y lado (cliente, o cada empresa).
// La oficina responde desde Plataforma → Chat. Llegan al momento (tiempo real) y, por si acaso, se revisa cada 30 s.
const CSIDE = { client: 'Cliente', provider: 'Proveedor', company: 'Empresa cliente' };
const CH = { open: false, side: 'client', org: null, threads: [], timer: null };
const chatSides = () => [['client', null, 'Como cliente'],
  ...S.orgs.filter(o => ['provider', 'company'].includes(o.kind) && o.status !== 'suspended').map(o => [o.kind, o.id, o.trade_name])];
const myThread = t => t.user_id === S.user?.id;
function bubble(m, mine) {
  return `<div class="cmsg${mine ? ' me' : ''}"><div>${esc(m.body)}</div><span>${mine ? '' : m.from_office ? '<b>V Concierge</b> · ' : ''}${esc(fdt(m.created_at))}</span></div>`;
}
async function chatBadge() {
  const fab = $('#chatfab'); if (!fab || !S.user) return;
  try {
    let n = 0;
    if (isAdmin()) n = (await q(sb.from('office_threads').select('id').eq('status', 'open').gt('office_unread', 0))).length;
    else { CH.threads = (await q(sb.from('office_threads').select('*'))).filter(myThread); n = CH.threads.reduce((a, t) => a + (t.user_unread || 0), 0); }
    const b = $('b', fab); b.textContent = n > 9 ? '9+' : String(n); b.hidden = !n;
  } catch (e) { /* sin conexión: se reintenta */ }
}
function chatFab() {
  let fab = $('#chatfab');
  const hide = !S.user || location.hash.startsWith('#/admin/chat') || location.hash.startsWith('#/compartido/');
  if (hide) { fab?.remove(); $('#chatbox')?.remove(); CH.open = false; clearInterval(CH.timer); CH.timer = null; return; }
  if (!fab) {
    fab = document.createElement('button'); fab.id = 'chatfab'; fab.type = 'button'; fab.className = 'chatfab';
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/></svg><span>Chat</span><b hidden>0</b>'; fab.setAttribute('aria-label', 'Chat con V Concierge');
    fab.onclick = () => { if (isAdmin()) { location.hash = '#/admin/chat'; return; } CH.open ? chatClose() : chatOpen(); };
    document.body.appendChild(fab);
  }
  if (!CH.timer) CH.timer = setInterval(() => { chatBadge(); if (CH.open) chatLoad(true); }, 30000);
  chatBadge();
}
function chatClose() { CH.open = false; $('#chatbox')?.remove(); $('#chatfab')?.setAttribute('aria-expanded', 'false'); $('#chatfab')?.focus(); }
// Concierge del cliente: su página si tiene uno asignado; si no, el chat con la oficina de V Concierge
async function openConcierge() {
  if (!S.user) { sessionStorage.setItem('vc_back', '#/cuenta/concierge'); location.hash = '#/entrar'; return; }
  try {
    const a = await q(sb.from('client_concierge').select('concierge_id').eq('client_id', S.user.id).maybeSingle());
    if (a) { location.hash = '#/cuenta/concierge'; return; }
  } catch (e) { console.warn(e); }
  CH.open || chatOpen();
}
async function chatOpen() {
  CH.open = true; $('#chatfab').setAttribute('aria-expanded', 'true');
  const sides = chatSides();
  if (!sides.some(([k, o]) => k === CH.side && o === CH.org)) { CH.side = 'client'; CH.org = null; }
  const box = document.createElement('section'); box.id = 'chatbox'; box.className = 'chatbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat con V Concierge');
  box.innerHTML = `<header><div><b>Chat con V Concierge</b><span class="small mut">Te respondemos aquí mismo</span></div><button type="button" class="linkb" id="ch-x" aria-label="Cerrar el chat">×</button></header>
    ${sides.length > 1 ? `<label class="small" style="padding:8px 14px 0">Escribo<select id="ch-side">${sides.map(([k, o, n], i) => `<option value="${i}"${k === CH.side && o === CH.org ? ' selected' : ''}>${k === 'client' ? 'Como cliente' : `${esc(n)} · ${esc(CSIDE[k])}`}</option>`).join('')}</select></label>` : ''}
    <div class="cmsgs" id="ch-msgs" aria-live="polite"><p class="mut small vc-load" role="status">Cargando…</p></div>
    <form id="ch-f"><label><span class="sr">Tu mensaje</span><textarea id="ch-t" rows="2" maxlength="4000" placeholder="Escribe tu mensaje" required></textarea></label><button class="btn sm">Enviar</button></form>`;
  $('#chatbox')?.remove(); document.body.appendChild(box);
  $('#ch-x').onclick = chatClose;
  box.addEventListener('keydown', e => { if (e.key === 'Escape') chatClose(); });
  $('#ch-side')?.addEventListener('change', e => { const [k, o] = sides[Number(e.target.value)]; CH.side = k; CH.org = o; chatLoad(); });
  $('#ch-t').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#ch-f').requestSubmit(); } });
  $('#ch-f').onsubmit = async ev => {
    ev.preventDefault(); const t = $('#ch-t'), body = t.value.trim(); if (!body) return;
    t.disabled = true;
    try { await q(sb.rpc('office_send', { p_side: CH.side, p_org: CH.org, p_body: body })); t.value = ''; await chatLoad(); } catch (e) { fail(e); }
    t.disabled = false; t.focus();
  };
  await chatLoad(); $('#ch-t')?.focus();
}
async function chatLoad(quiet) {
  const el = $('#ch-msgs'); if (!el) return;
  try {
    const th = (await q(sb.from('office_threads').select('*').eq('side', CH.side).eq('user_id', S.user.id))).find(t => (CH.org ? t.org_id === CH.org : !t.org_id));
    const ms = th ? await q(sb.from('office_messages').select('*').eq('thread_id', th.id).order('created_at')) : [];
    if (!$('#ch-msgs')) return;
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    el.innerHTML = ms.length ? ms.map(m => bubble(m, !m.from_office && m.sender_id === S.user.id) ).join('') + (th.status === 'resolved' ? '<p class="mut small" style="text-align:center">Conversación resuelta. Si escribes, la reabrimos.</p>' : '')
      : `<p class="mut small">${CH.side !== 'client' ? 'Escríbenos lo que necesites: una reserva, un cambio, una duda sobre un pago o sobre tu panel. El equipo de V Concierge te responde en este chat.' : 'Escríbenos lo que necesites: una reserva, un cambio, una duda sobre un pago. El equipo de V Concierge te responde en este chat.'}</p>`;
    if (!quiet || atEnd) el.scrollTop = el.scrollHeight;
    if (th?.user_unread) { await q(sb.rpc('office_read', { p_thread: th.id })); chatBadge(); }
  } catch (e) { if (!quiet) el.innerHTML = `<p class="err small">${esc(e.message || 'No se ha podido cargar el chat')}</p>`; }
}

// Plataforma → Chat
async function adminChat(head, seq) {
  const F = [['open', 'Abiertas'], ['unread', 'Sin leer'], ['mine', 'Mías'], ['free', 'Sin asignar'], ['resolved', 'Resueltas'], ['all', 'Todas']];
  S.chatF = S.chatF || 'open';
  const [ths, staff, qr] = await Promise.all([q(sb.from('office_threads').select('*').order('last_message_at', { ascending: false }).limit(300)), q(sb.rpc('office_staff')), q(sb.from('office_quick_replies').select('*').order('sort'))]);
  if (seq !== renderSeq) return;
  const uids = [...new Set(ths.map(t => t.user_id))], oids = [...new Set(ths.map(t => t.org_id).filter(Boolean))];
  const [pros, orgs] = await Promise.all([uids.length ? q(sb.from('profiles').select('id,full_name,email,phone').in('id', uids)) : [], oids.length ? q(sb.from('organizations').select('id,trade_name,kind').in('id', oids)) : []]);
  if (seq !== renderSeq) return;
  const who = t => { const p = pros.find(x => x.id === t.user_id); return p?.full_name || p?.email || 'Usuario'; };
  const orgN = t => orgs.find(o => o.id === t.org_id)?.trade_name || '';
  const stN = id => staff.find(s => s.id === id)?.name || '';
  const match = t => ({ open: t.status === 'open', unread: t.office_unread > 0, mine: t.assigned_to === S.user.id && t.status === 'open', free: !t.assigned_to && t.status === 'open', resolved: t.status === 'resolved', all: true }[S.chatF]);
  const srch = (S.chatQ || '').toLowerCase();
  const TC = await loadTiers(ths.filter(t => t.side === 'client').map(t => t.user_id));
  if (seq !== renderSeq) return;
  const list = byPriority(ths.filter(match).filter(t => !srch || [t.ref, who(t), orgN(t), pros.find(x => x.id === t.user_id)?.email].join(' ').toLowerCase().includes(srch)),
    { open: t => t.status === 'open' && (t.office_unread > 0 || !t.assigned_to), tier: t => tierOf(TC, t.user_id), urgent: () => false, at: t => t.last_message_at });
  if (S.chatSel && !ths.some(t => t.id === S.chatSel)) S.chatSel = null;
  const cnt = k => ths.filter(t => ({ open: t.status === 'open', unread: t.office_unread > 0, mine: t.assigned_to === S.user.id && t.status === 'open', free: !t.assigned_to && t.status === 'open', resolved: t.status === 'resolved', all: true }[k])).length;
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${cnt('open')}</b>abiertas</div><div class="kpi"><b>${cnt('unread')}</b>sin leer</div><div class="kpi"><b>${cnt('free')}</b>sin asignar</div></div>
    <div class="chips" role="group" aria-label="Filtrar conversaciones">${F.map(([k, t]) => `<button type="button" class="chip" data-cf="${k}" aria-pressed="${S.chatF === k}">${t} (${cnt(k)})</button>`).join('')}</div>
    <label style="max-width:420px;margin-bottom:14px">Buscar<input id="cq" type="search" value="${esc(S.chatQ || '')}" placeholder="Nombre, email, empresa o referencia"></label>
    <div class="chatadm"><div class="chlist" id="chlist">${list.length ? list.map(t => `<button type="button" class="chitem${t.id === S.chatSel ? ' sel' : ''}" data-th="${esc(t.id)}">
      <span class="row" style="justify-content:space-between"><b>${esc(t.org_id ? orgN(t) : who(t))}${t.side === 'client' ? tierTag(TC, t.user_id) : ''}</b>${t.office_unread ? `<span class="cbadge">${t.office_unread}</span>` : ''}</span>
      <span class="small mut">${esc(CSIDE[t.side])}${t.org_id ? ' · ' + esc(who(t)) : ''} · ${esc(t.ref)}</span>
      <span class="small mut">${esc(fdt(t.last_message_at))}${t.assigned_to ? ' · ' + esc(stN(t.assigned_to)) : ' · sin asignar'}${t.status === 'resolved' ? ' · resuelta' : ''}</span></button>`).join('') : '<p class="mut">No hay conversaciones con este filtro.</p>'}</div>
    <div class="chdet box" id="chdet">${S.chatSel ? '<p class="mut vc-load" role="status">Cargando…</p>' : '<p class="mut">Elige una conversación.</p>'}</div></div>
    <details class="box" style="margin-top:18px"><summary style="cursor:pointer"><b>Respuestas rápidas</b> <span class="mut small">(${qr.length})</span></summary>
      <div class="scroll" style="margin-top:12px"><table><tbody>${qr.map(r => `<tr><td><b>${esc(r.title)}</b></td><td class="small">${esc(r.body)}</td><td class="n"><button class="btn bad sm" type="button" data-qrdel="${esc(r.id)}">Quitar</button></td></tr>`).join('')}</tbody></table></div>
      <form id="qr-f" class="grid2" style="margin-top:12px"><label>Título<input name="title" required maxlength="60"></label><label style="grid-column:1/-1">Texto<textarea name="body" required maxlength="2000" rows="2"></textarea></label>
        <div><button class="btn sm">Añadir respuesta rápida</button></div></form></details>`;
  $$('[data-cf]').forEach(b => b.onclick = () => { S.chatF = b.dataset.cf; render(); });
  $('#cq').oninput = e => { S.chatQ = e.target.value; clearTimeout(adminChat.t); adminChat.t = setTimeout(() => { render().then(() => { const i = $('#cq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 300); };
  $$('[data-th]').forEach(b => b.onclick = () => { S.chatSel = b.dataset.th; $$('.chitem').forEach(x => x.classList.toggle('sel', x === b)); drawThread(); });
  $$('[data-qrdel]').forEach(b => b.onclick = async () => { const r = qr.find(x => x.id === b.dataset.qrdel);
    try { await q(sb.from('office_quick_replies').delete().eq('id', r.id)); render(); toastAct('Respuesta quitada', 'Deshacer', async () => { try { await q(sb.from('office_quick_replies').insert({ title: r.title, body: r.body, sort: r.sort })); render(); } catch (e) { fail(e); } }); } catch (e) { fail(e); } });
  $('#qr-f').onsubmit = async ev => { ev.preventDefault(); const f = ev.target.elements;
    try { await q(sb.from('office_quick_replies').insert({ title: f.title.value.trim(), body: f.body.value.trim(), sort: qr.length + 1 })); toast('Respuesta rápida añadida'); render(); } catch (e) { fail(e); } };

  async function drawThread(quiet) {
    const box = $('#chdet'); if (!box || !S.chatSel) return;
    const t = (await q(sb.from('office_threads').select('*').eq('id', S.chatSel).maybeSingle())); if (!t || !$('#chdet')) return;
    const p = pros.find(x => x.id === t.user_id) || (await q(sb.from('profiles').select('id,full_name,email,phone').eq('id', t.user_id).maybeSingle())) || {};
    const [ms, bks] = await Promise.all([q(sb.from('office_messages').select('*').eq('thread_id', t.id).order('created_at')),
      q((t.side === 'provider' ? sb.from('bookings').select('*').eq('provider_id', t.org_id) : t.side === 'company' ? sb.from('bookings').select('*').eq('company_id', t.org_id) : sb.from('bookings').select('*').eq('client_id', t.user_id)).order('starts_at', { ascending: false }).limit(8))]);
    if (!$('#chdet') || S.chatSel !== t.id) return;
    const cat = await loadCatalog();
    const draft = $('#cr-t')?.value || '';
    const msEl = $('#cr-msgs'), atEnd = !msEl || msEl.scrollHeight - msEl.scrollTop - msEl.clientHeight < 40;
    if (quiet && msEl) { msEl.innerHTML = ms.map(m => bubble(m, m.from_office)).join(''); if (atEnd) msEl.scrollTop = msEl.scrollHeight; }
    else {
      box.innerHTML = `<div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3 style="margin:0">${esc(t.org_id ? orgN(t) + ' · ' : '')}${esc(p.full_name || p.email || 'Usuario')}</h3>
          <p class="mut small" style="margin:2px 0 0">${esc(CSIDE[t.side])} · ${esc(t.ref)}${p.email ? ` · <a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}${p.phone ? ' · ' + esc(p.phone) : ''}</p></div>
        <div class="row"><label class="small" style="margin:0">Asignada a<select id="cr-as" style="margin-top:2px"><option value="">Sin asignar</option>${staff.map(s => `<option value="${esc(s.id)}"${s.id === t.assigned_to ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
          <button type="button" class="btn ghost sm" id="cr-st">${t.status === 'open' ? 'Marcar resuelta' : 'Reabrir'}</button></div></div>
        <div class="cmsgs adm" id="cr-msgs">${ms.map(m => bubble(m, m.from_office)).join('')}</div>
        <form id="cr-f"><div class="row" style="margin-bottom:6px"><select id="cr-qr" aria-label="Respuesta rápida" style="max-width:260px;margin:0"><option value="">Respuesta rápida…</option>${qr.map(r => `<option value="${esc(r.id)}">${esc(r.title)}</option>`).join('')}</select></div>
          <label style="margin:0"><span class="sr">Respuesta</span><textarea id="cr-t" rows="3" maxlength="4000" required placeholder="Escribe la respuesta"></textarea></label>
          <div class="row" style="margin-top:8px"><button class="btn sm">Enviar</button><span class="mut small">Intro para enviar · Mayús + Intro para salto de línea</span></div></form>
        <h4 style="margin:18px 0 6px">${t.side === 'client' ? 'Reservas del cliente' : t.side === 'provider' ? 'Reservas del proveedor' : 'Reservas de la empresa'}</h4>
        ${bks.length ? `<div class="scroll"><table class="stack"><tbody>${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(tl(cat.find(s => s.id === b.service_id)) || 'Servicio')}</td><td>${esc(fdate(b.starts_at))}</td><td>${st(b.status, BST)}</td><td class="n">${eur(b.total)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin reservas.</p>'}`;
      const m2 = $('#cr-msgs'); m2.scrollTop = m2.scrollHeight;
      $('#cr-t').value = (S.chatDraft || {})[t.id] || draft;
      $('#cr-t').oninput = e => { (S.chatDraft ||= {})[t.id] = e.target.value; };
      $('#cr-qr').onchange = e => { const r = qr.find(x => x.id === e.target.value); if (r) { const ta = $('#cr-t'); ta.value = (ta.value ? ta.value + '\n' : '') + r.body; ta.focus(); } e.target.value = ''; };
      $('#cr-t').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#cr-f').requestSubmit(); } });
      $('#cr-f').onsubmit = async ev => { ev.preventDefault(); const ta = $('#cr-t'), body = ta.value.trim(); if (!body) return; ta.disabled = true;
        try { await q(sb.rpc('office_reply', { p_thread: t.id, p_body: body })); ta.value = ''; if (S.chatDraft) delete S.chatDraft[t.id]; ta.disabled = false; await drawThread(); refreshList(); } catch (e) { ta.disabled = false; fail(e); } };
      $('#cr-as').onchange = async e => { try { await q(sb.rpc('office_set', { p_thread: t.id, p_status: null, p_assign: true, p_assigned_to: e.target.value || null })); toast('Conversación asignada'); refreshList(); } catch (er) { fail(er); } };
      $('#cr-st').onclick = async () => { try { await q(sb.rpc('office_set', { p_thread: t.id, p_status: t.status === 'open' ? 'resolved' : 'open', p_assign: false, p_assigned_to: null })); toast(t.status === 'open' ? 'Conversación resuelta' : 'Conversación reabierta'); render(); } catch (e) { fail(e); } };
    }
    if (t.office_unread) { await q(sb.rpc('office_read', { p_thread: t.id })); refreshList(); chatBadge(); }
  }
  // Actualiza la lista sin tocar lo que se está escribiendo
  async function refreshList() {
    const fresh = await q(sb.from('office_threads').select('id,office_unread,assigned_to,status,last_message_at'));
    for (const f of fresh) { const b = $(`[data-th="${f.id}"]`); const t = ths.find(x => x.id === f.id); if (t) Object.assign(t, f);
      if (b) { const c = $('.cbadge', b); if (f.office_unread) { if (c) c.textContent = f.office_unread; else $('span', b).insertAdjacentHTML('beforeend', `<span class="cbadge">${Number(f.office_unread)}</span>`); } else c?.remove(); } }
    if (fresh.some(f => !ths.some(t => t.id === f.id))) render();
  }
  adminChat.refresh = () => { if (location.hash === '#/admin/chat') { refreshList(); if (S.chatSel) drawThread(true); } };
  clearInterval(adminChat.iv); adminChat.iv = setInterval(() => { if (location.hash !== '#/admin/chat') { clearInterval(adminChat.iv); return; } adminChat.refresh(); }, 15000);
  if (S.chatSel) drawThread();
}

// ===== Firma electrónica =====
// La firma la hace el servidor (función `esign`): vuelve a comprobar la contraseña, genera el PDF firmado
// con la hoja de pruebas y lo guarda. Aquí: ventana de firma, descarga del firmado y verificación pública.
async function esignCall(body) {
  const { data, error } = await sb.functions.invoke('esign', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
  return data;
}
async function downloadSigned(sigId, ref) {
  try {
    const { data, error } = await sb.storage.from('signed-docs').download(`${sigId}.pdf`);
    if (error) throw error;
    const url = URL.createObjectURL(data), a = document.createElement('a');
    a.href = url; a.download = `${ref || 'documento-firmado'}.pdf`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  } catch (e) { fail(e); }
}
const sigLine = s => `<span class="small"><span>Firmado electrónicamente por</span> <b>${esc(s.signer_name)}</b> · ${esc(fdt(s.signed_at))} · ${esc(s.ref)}</span>
  <button type="button" class="btn ghost sm" data-sgdl="${esc(s.id)}" data-sgref="${esc(s.ref)}">Descargar firmado</button>`;
const bindSigDl = (root = document) => root.querySelectorAll('[data-sgdl]').forEach(b => b.onclick = () => downloadSigned(b.dataset.sgdl, b.dataset.sgref));

async function signDialog({ kind, id, openDoc: openFn, onDone }) {
  const lang = getLang() === 'es' ? 'es' : 'en';
  let pv; try { pv = await esignCall({ action: 'preview', kind, id, lang }); } catch (e) { fail(e); return; }
  const back = document.activeElement;
  const dlg = document.createElement('div'); dlg.className = 'sigdlg';
  dlg.innerHTML = `<form class="sigcard" id="sg-f" role="dialog" aria-modal="true" aria-labelledby="sg-t">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2 id="sg-t" style="margin:0">Firma electrónica</h2><p class="mut small" style="margin:4px 0 0">${esc(pv.title)}</p></div>
      <button type="button" class="linkb" id="sg-x" aria-label="Cerrar" style="font-size:26px;text-decoration:none">×</button></div>
    ${pv.has_pdf ? `<p><button type="button" class="btn ghost sm" id="sg-open">Abrir el documento</button> <span class="mut small">Léelo antes de firmar.</span></p>` : `<pre class="sigtext" translate="no" tabindex="0">${esc(pv.text)}</pre>`}
    <label>Nombre completo<input id="sg-n" required minlength="3" maxlength="120" autocomplete="name" value="${esc(S.profile?.full_name || '')}"></label>
    <div><div class="row" style="justify-content:space-between"><span class="small">Firma con el dedo o el ratón (opcional)</span><button type="button" class="linkb small" id="sg-clr">Borrar</button></div>
      <canvas id="sg-pad" class="sigpad" width="640" height="180" role="img" aria-label="Recuadro para dibujar la firma"></canvas></div>
    <label class="chk"><input type="checkbox" id="sg-ok" required> <span>He leído el documento y lo firmo electrónicamente</span></label>
    <label>Para confirmar que eres tú, escribe la contraseña de tu cuenta<input id="sg-p" type="password" required autocomplete="current-password"></label>
    <p class="mut small">Guardamos el documento firmado con la fecha y la hora, tu IP y tu navegador como prueba de la firma. Podrás descargarlo en PDF.</p>
    <div class="row"><button class="btn" id="sg-go">Firmar</button><button type="button" class="btn ghost" id="sg-c">Cancelar</button></div></form>`;
  document.body.appendChild(dlg); document.body.classList.add('noscroll');
  const close = () => { dlg.remove(); document.body.classList.remove('noscroll'); back?.focus?.(); };
  $('#sg-x', dlg).onclick = close; $('#sg-c', dlg).onclick = close;
  dlg.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  $('#sg-open', dlg)?.addEventListener('click', () => openFn?.());
  // Recuadro de firma
  const cv = $('#sg-pad', dlg), cx = cv.getContext('2d'); let drawing = false, drawn = false, last = null;
  cx.lineWidth = 3.2; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#1a1408';
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener('pointerdown', e => { drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pt(e); cx.beginPath(); cx.moveTo(...last); cx.lineTo(...p); cx.stroke(); last = p; drawn = true; });
  const up = () => { drawing = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('#sg-clr', dlg).onclick = () => { cx.clearRect(0, 0, cv.width, cv.height); drawn = false; };
  $('#sg-n', dlg).focus();
  $('#sg-f', dlg).onsubmit = async ev => {
    ev.preventDefault(); const btn = $('#sg-go', dlg); btn.disabled = true;
    try {
      const r = await esignCall({ action: 'sign', kind, id, lang, name: $('#sg-n', dlg).value.trim(), password: $('#sg-p', dlg).value, accept: $('#sg-ok', dlg).checked, drawing: drawn ? cv.toDataURL('image/png') : null });
      close(); toastAct('Documento firmado', 'Descargar', () => downloadSigned(r.id, r.ref)); onDone?.(r);
    } catch (e) { btn.disabled = false; $('#sg-p', dlg).value = ''; fail(e); }
  };
}

// Verificación pública de un documento firmado (sin sesión)
async function viewVerify(ref, seq) {
  app.innerHTML = `<h1>Verificar un documento firmado</h1>
    <p class="mut" style="max-width:680px">Sube el PDF firmado en V Concierge para comprobar que es auténtico y que no se ha modificado desde la firma. El archivo no sale de tu dispositivo: solo se compara su huella digital.</p>
    <div class="box" style="max-width:680px"><label>Documento firmado (PDF)<input type="file" id="vf-file" accept="application/pdf"></label><div id="vf-out" aria-live="polite"></div></div>
    ${ref ? `<div class="box" style="max-width:680px;margin-top:16px" id="vf-ref"><p class="mut"><span>Comprobando la firma</span> ${esc(ref)}…</p></div>` : ''}`;
  if (ref) {
    try {
      const [r] = await q(sb.rpc('esign_verify', { p_ref: ref, p_hash: null }));
      if (seq !== renderSeq) return;
      $('#vf-ref').innerHTML = r ? `<p><span class="st completed">Firma registrada</span></p><p><span>La firma</span> <b>${esc(r.ref)}</b> <span>existe y se hizo el</span> ${esc(fdt(r.signed_at))}.</p><p class="mut small">Para comprobar que tu copia no se ha modificado, sube el PDF.</p>`
        : `<p><span class="st cancelled">No encontrada</span></p><p class="mut">No hay ninguna firma con esa referencia.</p>`;
    } catch (e) { fail(e); }
  }
  $('#vf-file').onchange = async e => {
    const f = e.target.files[0], out = $('#vf-out'); if (!f) return;
    if (f.size > 25 * 1024 * 1024) { out.innerHTML = '<p class="err">El archivo es demasiado grande.</p>'; return; }
    out.innerHTML = '<p class="mut">Comprobando…</p>';
    try {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('');
      const [r] = await q(sb.rpc('esign_verify', { p_ref: null, p_hash: h }));
      const K = { rental: 'Contrato de alquiler', partner: 'Contrato de colaboración', employee: 'Documento de empresa' };
      out.innerHTML = r ? `<p><span class="st completed">Documento auténtico</span></p>
          <div class="tot"><span>Documento</span><span>${esc(r.document_title || K[r.kind])}</span></div><div class="tot"><span>Firmado por</span><span>${esc(r.signer)}</span></div>
          <div class="tot"><span>Fecha</span><span>${esc(fdt(r.signed_at))}</span></div><div class="tot"><span>Referencia</span><span>${esc(r.ref)}</span></div>
          <p class="mut small">El archivo es exactamente el que se firmó: no se ha modificado.</p>`
        : `<p><span class="st cancelled">No coincide</span></p><p>Este archivo no coincide con ningún documento firmado en V Concierge. Puede que se haya modificado o que no se firmara aquí.</p>`;
    } catch (er) { out.innerHTML = ''; fail(er); }
  };
}

// ===== Mi cuenta =====
const ACC = [['inicio', 'Mi cuenta'], ['reservas', 'Mis reservas'], ['viajes', 'Mis viajes'], ['entradas', 'Mis entradas'], ['pagos', 'Pagos'], ['saldo', 'Saldo V Concierge'], ['membresia', 'Membresía'],
  ['favoritos', 'Favoritos'], ['concierge', 'Mi concierge'], ['datos', 'Datos personales'], ['preferencias', 'Notificaciones e idioma'],
  ['seguridad', 'Contraseña y seguridad'], ['invita', 'Invita a un amigo'], ['ayuda', 'Ayuda'], ['soporte', 'Soporte e incidencias'], ['privacidad', 'Privacidad y datos']];
async function sendInternal(kind, title, text, payload) {
  return q(sb.from('requests').insert({ kind: 'custom', destination_id: DESTINATION, name: S.profile?.full_name || S.user.email, email: S.user.email, phone: S.profile?.phone || null,
    lang: getLang(), source: 'cuenta', summary: `${title}\n${text}`, payload: { tipo: kind, ...(payload || {}) } }));
}
async function viewAccount(sec, seq) {
  if (needLogin()) return;
  if (sec === 'error') sec = 'soporte';
  sec = ACC.some(a => a[0] === sec) ? sec : 'inicio';
  if (sec === 'reservas') { location.hash = '#/mis-reservas'; return; }
  if (sec === 'viajes') { location.hash = '#/viajes'; return; }
  if (sec === 'membresia') { location.hash = '#/membresia'; return; }
  const menu = `<nav class="accnav" aria-label="Mi cuenta">${ACC.map(([k, t]) => `<a href="#/cuenta/${k}"${k === sec ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<button id="acc-out" class="accout">Cerrar sesión</button></nav>`;
  const frame = body => { app.innerHTML = `<div class="accwrap">${menu}<section class="accbody">${body}</section></div>`; $('#acc-out').onclick = async () => { await sb.auth.signOut(); location.hash = '#/'; }; };
  frame('<p class="mut vc-load" role="status">Cargando…</p>');
  const p = S.profile || {};
  if (sec === 'inicio') {
    const [mem, bks] = await Promise.all([q(sb.rpc('my_membership')), q(sb.from('bookings').select('*').eq('client_id', S.user.id).order('starts_at'))]);
    if (seq !== renderSeq) return;
    const m = mem[0], next = bks.filter(b => ['requested', 'awaiting_payment', 'paid'].includes(b.status) && new Date(b.ends_at) > new Date());
    const due = bks.filter(b => b.status === 'awaiting_payment' && Number(b.total) > 0);
    const list = await loadCatalog();
    frame(`<h1>Hola${p.full_name ? ', ' + esc(p.full_name.split(' ')[0]) : ''}</h1><p class="mut">${esc(S.user.email)}</p>
      ${isIOS() && !standalone() ? '<p class="note">Instala V Concierge en tu iPhone: pulsa Compartir y después «Añadir a pantalla de inicio».</p>' : ''}
      <div class="kpis">
        <div class="kpi"><b>${next.length}</b>próximas reservas</div>
        <div class="kpi"><b>${due.length}</b>pagos pendientes</div>
        <div class="kpi"><b>${eur(m?.credit_balance || 0)}</b>saldo V Concierge</div>
        <div class="kpi"><b>${m ? esc(m.plan_name) : '—'}</b>${m ? esc(MST[m.status]) : 'sin membresía'}</div></div>
      <p class="row"><a class="btn ghost" href="#/viajes">Mis viajes</a><span class="mut small">Tu viaje día a día, para compartir y llevar al calendario.</span></p>
      ${next.length ? `<h2>Próximas reservas</h2><div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Servicio</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>
        ${next.slice(0, 6).map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(tl(list.find(s => s.id === b.service_id)) || 'Servicio')}</td><td>${esc(fdate(b.starts_at))}</td><td>${st(b.status, BST)}</td></tr>`).join('')}</tbody></table></div>` :
        '<p class="note">No tienes reservas próximas. <a href="#/">Explora el catálogo</a> o <a href="#/a-medida">pide un plan a medida</a>.</p>'}`);
  } else if (sec === 'pagos') {
    const bks = await q(sb.from('bookings').select('*').eq('client_id', S.user.id).in('status', ['awaiting_payment', 'paid', 'completed', 'refunded']).order('created_at', { ascending: false }));
    if (seq !== renderSeq) return;
    const list = await loadCatalog();
    const paid = bks.filter(b => ['paid', 'completed'].includes(b.status)).reduce((a, b) => a + Number(b.total), 0);
    frame(`<h1>Pagos</h1><div class="kpis"><div class="kpi"><b>${eur(paid)}</b>pagado</div><div class="kpi"><b>${eur(bks.filter(b => b.status === 'awaiting_payment').reduce((a, b) => a + Number(b.total), 0))}</b>pendiente de pago</div></div>
      ${bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Servicio</th><th>Fecha</th><th>Estado</th><th class="n">Importe</th><th></th></tr></thead><tbody>
      ${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(tl(list.find(s => s.id === b.service_id)) || 'Servicio')}</td><td>${esc(fdate(b.paid_at || b.created_at))}</td><td>${st(b.status, BST)}</td><td class="n">${eur(b.total)}</td>
        <td class="n">${b.status === 'awaiting_payment' && Number(b.total) > 0 ? `<a class="btn sm" href="#/r/${esc(b.id)}">Pagar</a>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Todavía no tienes pagos.</p>'}
      ${PAYSAFE}`);
  } else if (sec === 'saldo') {
    const [mem, credit] = await Promise.all([q(sb.rpc('my_membership')), q(sb.from('member_credit').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }))]);
    if (seq !== renderSeq) return;
    const bal = credit.reduce((a, c) => a + Number(c.amount), 0), m = mem[0];
    frame(`<h1>Saldo V Concierge</h1><div class="kpis"><div class="kpi"><b>${eur(bal)}</b>saldo disponible</div>${m ? `<div class="kpi"><b>${Number(m.credit_pct)} %</b>de cada reserva completada</div>` : ''}</div>
      <p class="mut" style="max-width:640px">${m ? 'Cada reserva completada suma a tu saldo el porcentaje de tu membresía.' : 'Con una membresía, cada reserva completada suma a tu saldo entre el 2 % y el 5 %.'} Para usar tu saldo, abre una reserva pendiente de pago y pulsa «Usar mi saldo».</p>
      ${m ? '' : '<p><a class="btn ghost" href="#/membresia">Ver membresías</a></p>'}
      ${credit.length ? `<h2>Movimientos</h2><div class="scroll"><table><tbody>${credit.map(c => `<tr><td>${esc(fdate(c.created_at))}</td><td>${esc(c.reason)}</td><td class="n">${eur(c.amount)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Todavía no hay movimientos.</p>'}`);
  } else if (sec === 'entradas') {
    const os = await q(sb.from('ticket_orders').select('*').eq('buyer_id', S.user.id).order('created_at', { ascending: false }));
    const evs = os.length ? await q(sb.from('events').select('id,title_es,title_en,i18n,starts_at,venue').in('id', [...new Set(os.map(o => o.event_id))])) : [];
    if (seq !== renderSeq) return;
    frame(`<h1>Mis entradas</h1>${os.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Pedido</th><th>Evento</th><th>Fecha</th><th>Estado</th><th class="n">Total</th></tr></thead><tbody>
      ${os.map(o => { const e = evs.find(x => x.id === o.event_id); return `<tr><td><a href="#/pedido/${esc(o.id)}">${esc(o.ref)}</a></td><td>${esc(etl(e))}</td><td>${esc(fdt(e?.starts_at))}</td><td>${st2(o.status, OSTAT)}</td><td class="n">${eur(o.total)}</td></tr>`; }).join('')}</tbody></table></div>` :
      '<p class="note">Todavía no tienes entradas. <a href="#/eventos">Mira los próximos eventos</a>.</p>'}
      ${Object.keys(savedTickets()).length ? '<p class="mut small" style="margin-top:14px">Tus entradas pagadas se guardan en este dispositivo para verlas sin conexión: <a href="#/entradas-guardadas">entradas guardadas</a>.</p>' : ''}`);
  } else if (sec === 'favoritos') {
    const [fav, list, pf, ps] = await Promise.all([q(sb.from('favorites').select('service_id').eq('user_id', S.user.id)), loadCatalog(),
      q(sb.from('plan_favorites').select('plan_id').eq('user_id', S.user.id)).catch(() => []),
      S.plans ? Promise.resolve(S.plans) : q(sb.from('curated_plans').select('*').eq('published', true).order('sort'))]);
    if (seq !== renderSeq) return;
    S.plans = ps;
    const items = list.filter(s => fav.some(f => f.service_id === s.id)), plans = ps.filter(p => pf.some(f => f.plan_id === p.id));
    frame(`<h1>Favoritos</h1>${!items.length && !plans.length ? '<p class="note">Aún no tienes favoritos. Pulsa el corazón junto al nombre de cualquier servicio o plan.</p>' : ''}
      ${plans.length ? `<h2>Planes</h2><div class="cards">${plans.map(planCard).join('')}</div>` : ''}
      ${items.length ? `<h2${plans.length ? ' style="margin-top:32px"' : ''}>Servicios</h2><div class="cards">${items.map(card).join('')}</div>` : ''}`);
  } else if (sec === 'concierge') {
    const a = await q(sb.from('client_concierge').select('concierge_id').eq('client_id', S.user.id).maybeSingle());
    const c = a ? await q(sb.from('concierges').select('*').eq('id', a.concierge_id).maybeSingle()) : null;
    if (seq !== renderSeq) return;
    const LN = { es: 'Español', en: 'English', de: 'Deutsch', fr: 'Français', it: 'Italiano', ru: 'Русский', nl: 'Nederlands', pt: 'Português', ar: 'العربية', zh: '中文' };
    const bio = c && ((getLang() !== 'es' && c.bio_en) || c.bio_es), ttl = c && ((getLang() !== 'es' && c.title_en) || c.title_es);
    frame(`<h1>Mi concierge</h1><p class="mut" style="max-width:640px">Tu concierge personal se ocupa de todo durante tu estancia: reservas imposibles, cambios de última hora, traslados y cualquier petición especial. Escríbenos y te responderemos a la mayor brevedad.</p>
      ${c ? `<div class="box conc" style="margin-bottom:18px">${avatar(c)}<div><h2 style="margin-bottom:4px">${esc(c.name)}</h2>${ttl ? `<p class="mut" style="margin-bottom:8px">${esc(ttl)}</p>` : ''}
        ${c.languages?.length ? `<p class="small" style="margin-bottom:4px"><b>Idiomas:</b> ${esc(c.languages.map(l => LN[l] || l).join(', '))}</p>` : ''}
        ${c.schedule ? `<p class="small" style="margin-bottom:4px"><b>Horario:</b> ${esc(c.schedule)}</p>` : ''}
        ${c.zones ? `<p class="small" style="margin-bottom:4px"><b>Zonas:</b> ${esc(c.zones)}</p>` : ''}
        ${bio ? `<p style="margin-top:10px">${esc(bio)}</p>` : ''}</div></div>` : ''}
      ${!c && (CONTACT.email || CONTACT.whatsapp) ? `<div class="box" style="margin-bottom:18px">${CONTACT.whatsapp ? `<p><b>WhatsApp:</b> <a href="https://wa.me/${esc(CONTACT.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(CONTACT.whatsapp)}</a></p>` : ''}${CONTACT.email ? `<p style="margin:0"><b>Email:</b> <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></p>` : ''}</div>` : ''}
      ${c ? `<div class="box"><h2>Conversación con ${esc(c.name.split(' · ')[0])}</h2><div id="chat"><p class="mut small vc-load" role="status">Cargando…</p></div></div>` :
      `<form class="form" id="cg"><label>Tu mensaje<textarea id="cg-m" required maxlength="4000" placeholder="¿En qué podemos ayudarte?"></textarea></label><button class="btn">Enviar a mi concierge</button></form>`}`);
    if (c) await chatBox($('#chat'), S.user.id, c.id, 'client');
    else $('#cg').onsubmit = async ev => { ev.preventDefault(); try { await sendInternal('mensaje_concierge', 'Mensaje para el concierge', $('#cg-m').value.trim()); toast('Mensaje enviado. Te responderemos a la mayor brevedad.'); $('#cg-m').value = ''; } catch (e) { fail(e); } };
  } else if (sec === 'datos') {
    frame(`<h1>Datos personales</h1><form class="form" id="pd">
      <label>Nombre y apellidos<input id="pd-n" required value="${esc(p.full_name)}" autocomplete="name"></label>
      <label>Teléfono<input id="pd-t" type="tel" value="${esc(p.phone)}" autocomplete="tel"></label>
      <button class="btn">Guardar</button></form>
      <form class="form" id="pe" style="margin-top:28px"><fieldset><legend>Email</legend>
      <label>Email de la cuenta<input id="pe-m" type="email" required value="${esc(S.user.email)}" autocomplete="email"></label>
      <button class="btn ghost sm">Cambiar email</button><p class="mut small" style="margin-top:8px">Te enviaremos un enlace al email nuevo para confirmarlo.</p></fieldset></form>`);
    $('#pd').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('profiles').update({ full_name: $('#pd-n').value.trim(), phone: $('#pd-t').value.trim() || null }).eq('id', S.user.id)); await loadUser(); toast('Datos guardados'); } catch (e) { fail(e); } };
    $('#pe').onsubmit = async ev => { ev.preventDefault(); const m = $('#pe-m').value.trim(); if (m === S.user.email) return; try { await q(sb.auth.updateUser({ email: m }, { emailRedirectTo: location.origin + location.pathname })); toast('Revisa tu email nuevo para confirmar el cambio'); } catch (e) { fail(e); } };
  } else if (sec === 'preferencias') {
    frame(`<h1>Notificaciones e idioma</h1><form class="form" id="pf">
      <label>Idioma<select id="pf-l">${LANGS.map(([k, n]) => `<option value="${k}"${k === getLang() ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="pf-e"${p.notify_email !== false ? ' checked' : ''}>Avisos por email de mis reservas y pagos</label>
      <label class="chk"><input type="checkbox" id="pf-w"${p.notify_whatsapp ? ' checked' : ''}>Recibir por WhatsApp los datos de mis reservas pagadas (al teléfono de mis datos personales)</label>
      <label class="chk"><input type="checkbox" id="pf-m"${p.marketing_ok ? ' checked' : ''}>Quiero recibir ofertas, last minute y novedades</label>
      <button class="btn">Guardar</button></form>
      <div class="box form" style="margin-top:28px" id="pf-push"></div>`);
    const pp = $('#pf-push');
    const drawPush = async () => {
      if (!pushOK()) { pp.innerHTML = '<h3 style="margin-top:0">Avisos en este dispositivo</h3><p class="mut small">Este navegador no admite avisos. En iPhone, añade primero V Concierge a la pantalla de inicio y ábrela desde ahí.</p>'; return; }
      const perm = await pushPerm(), on = perm === 'granted' && !!(await pushSub());
      pp.innerHTML = `<h3 style="margin-top:0">Avisos en este dispositivo</h3><p class="mut small">Reserva confirmada, pago recibido, cancelaciones y mensajes de tu concierge o de nuestra oficina, al momento.</p>
        ${perm === 'denied' ? '<p class="small err">Los avisos están bloqueados para esta web. Actívalos en los ajustes del navegador o del móvil.</p>' : `<button class="btn ${on ? 'ghost' : ''} sm" type="button" id="pf-pb">${on ? 'Desactivar avisos' : 'Activar avisos'}</button>`}`;
      const b = $('#pf-pb'); if (b) b.onclick = async () => { b.disabled = true; try { if (on) { await pushDisable(); toast('Avisos desactivados en este dispositivo'); } else { await pushEnable(); toast('Avisos activados en este dispositivo'); } } catch (e) { fail(e); } drawPush(); };
    };
    drawPush();
    $('#pf').onsubmit = async ev => {
      ev.preventDefault(); const l = $('#pf-l').value;
      try {
        await q(sb.from('profiles').update({ lang: l, notify_email: $('#pf-e').checked, notify_whatsapp: $('#pf-w').checked, marketing_ok: $('#pf-m').checked }).eq('id', S.user.id));
        await loadUser(); saveLang(l); startI18n(l); toast('Preferencias guardadas'); render();
      } catch (e) { fail(e); }
    };
  } else if (sec === 'seguridad') {
    frame(`<h1>Contraseña y seguridad</h1><form class="form" id="ps">
      <label>Nueva contraseña<input id="ps-1" type="password" required minlength="8" autocomplete="new-password"></label>
      <label>Repite la contraseña<input id="ps-2" type="password" required minlength="8" autocomplete="new-password"></label>
      <button class="btn">Cambiar contraseña</button></form>
      <div class="box form" style="margin-top:28px" id="mfa"></div>
      <div class="box form" style="margin-top:28px"><h3 style="margin-top:0">Sesiones</h3><p class="mut small">Si has entrado desde un dispositivo que ya no usas, cierra la sesión en todos.</p><button class="btn bad sm" id="ps-all">Cerrar sesión en todos los dispositivos</button></div>`);
    $('#ps').onsubmit = async ev => {
      ev.preventDefault();
      if ($('#ps-1').value !== $('#ps-2').value) return toast('Las contraseñas no coinciden', true);
      try { await q(sb.auth.updateUser({ password: $('#ps-1').value })); $('#ps').reset(); toast('Contraseña cambiada'); } catch (e) { fail(e); }
    };
    $('#ps-all').onclick = async () => { await sb.auth.signOut({ scope: 'global' }); location.hash = '#/'; };
    mfaBox($('#mfa'));
  } else if (sec === 'invita') {
    const [r] = await q(sb.rpc('my_referral'));
    if (seq !== renderSeq) return;
    const link = `${location.origin}${location.pathname}?ref=${r.code}`;
    frame(`<h1>Invita a un amigo</h1><p class="mut" style="max-width:640px">Comparte tu enlace. Cuando tus amigos se registren con él, quedarán asociados a tu cuenta y tu concierge te tendrá en cuenta para regalos y ventajas.</p>
      <div class="box form"><label>Tu enlace<input id="rf" readonly value="${esc(link)}"></label><div class="row"><button class="btn sm" id="rf-c">Copiar enlace</button><span class="mut small">Código ${esc(r.code)}</span></div></div>
      <div class="kpis" style="margin-top:20px"><div class="kpi"><b>${r.invited}</b>amigos registrados</div></div>`);
    $('#rf-c').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Enlace copiado'); } catch (e) { $('#rf').select(); } };
  } else if (sec === 'ayuda') {
    const F = [['¿Cuándo se cobra una reserva?', 'Nada se cobra al pedirla. Cuando el proveedor la confirma, te aparece el botón «Pagar» en la reserva y te avisamos por email.'],
      ['¿Queda asegurada mi reserva cuando el proveedor la confirma?', 'Si faltan más de 30 días, la fecha queda guardada para ti hasta que falte un mes para el servicio. A partir de ese momento, y en las reservas para dentro de menos de un mes, la plaza solo se asegura con el pago: si otro cliente paga antes la misma fecha, tu reserva se cancela sin ningún coste. Por eso te avisamos al momento y te recordamos el pago.'],
      ['¿Puedo cancelar?', 'Mientras la reserva esté solicitada o pendiente de pago, puedes cancelarla desde la propia reserva. Si ya está pagada, se aplica la política de cancelación del servicio: escríbenos y lo gestionamos.'],
      ['¿Cómo recibo la devolución si cancelo?', 'Puedes elegir: en tu saldo V Concierge, sin gastos (se usa en cualquier reserva y no se reembolsa en dinero), o en tu tarjeta o medio de pago, descontando el gasto de la devolución, que es lo que nos cobra la entidad de pago por esa operación. Si cancela el proveedor o V Concierge, te devolvemos todo sin gastos.'],
      ['¿Qué es Last minute?', 'Huecos libres y trayectos en vacío que los proveedores publican a precio especial, con fechas y precio cerrados.'],
      ['¿Cómo uso mi saldo V Concierge?', 'Cuando una reserva esté pendiente de pago, ábrela y pulsa «Usar mi saldo». Si el saldo cubre el total, la reserva queda pagada; si no, pagas el resto con tarjeta o Bizum.'],
      ['¿Cómo uso un código promocional?', 'Escríbelo en «Código promocional» al reservar y pulsa «Aplicar». Verás el descuento antes de enviar la reserva.'],
      ['¿Qué métodos de pago aceptáis?', 'Tarjeta (Visa, Mastercard, American Express), Apple Pay, Google Pay y Bizum, según tu dispositivo y tu banco. El pago es seguro y cifrado, y V Concierge no guarda los datos de tu tarjeta.']];
    frame(`<h1>Ayuda</h1>${F.map(([qq, a]) => `<details class="box" style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:600">${qq}</summary><p style="margin:10px 0 0">${a}</p></details>`).join('')}
      <p class="mut">¿No encuentras la respuesta? <a href="#/cuenta/concierge">Escribe a tu concierge</a> o <a href="#/cuenta/soporte">abre una incidencia</a>.</p>`);
  } else if (sec === 'soporte') {
    frame('<h1>Soporte e incidencias</h1><p class="mut" style="max-width:640px">¿Algo no va bien con una reserva, un pago o la web? Abre una incidencia y te respondemos aquí mismo.</p><div id="spb"></div>');
    await supportBox($('#spb'), null, seq);
  } else if (sec === 'privacidad') {
    frame(`<h1>Privacidad y datos</h1><p class="mut" style="max-width:640px">Usamos tus datos solo para gestionar tus reservas, pagos y membresía. Puedes descargar una copia o pedir que borremos tu cuenta.</p><p class="small"><a href="/privacidad/">Política de privacidad</a> · <a href="/eliminar-cuenta/">Eliminar mi cuenta</a></p>
      <div class="row"><button class="btn ghost" id="pv-d">Descargar mis datos</button><button class="btn bad" id="pv-x">Solicitar borrado de mi cuenta</button></div>`);
    $('#pv-d').onclick = async () => {
      try {
        const [pr, bk, rq, mem, cr, fv] = await Promise.all([q(sb.from('profiles').select('*').eq('id', S.user.id)), q(sb.from('bookings').select('*').eq('client_id', S.user.id)), q(sb.from('requests').select('*').eq('client_id', S.user.id)),
          q(sb.from('memberships').select('*').eq('user_id', S.user.id)), q(sb.from('member_credit').select('*').eq('user_id', S.user.id)), q(sb.from('favorites').select('*').eq('user_id', S.user.id))]);
        const blob = new Blob([JSON.stringify({ email: S.user.email, perfil: pr[0], reservas: bk, solicitudes: rq, membresias: mem, saldo: cr, favoritos: fv }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mis-datos-v-concierge.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } catch (e) { fail(e); }
    };
    $('#pv-x').onclick = async e => {
      const b = e.currentTarget;
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez para confirmar'; return; }
      try { await sendInternal('borrado_cuenta', 'Solicitud de borrado de cuenta', `El cliente ${S.user.email} pide borrar su cuenta y sus datos.`); toast('Solicitud enviada. Te confirmamos el borrado por email.'); b.disabled = true; } catch (er) { fail(er); }
    };
  }
}

// ===== Trabaja con nosotros (18 dic 2026): ofertas, candidaturas con CV y plantillas de respuesta (RGPD) =====
const JST = { received: 'Recibida', reviewing: 'En revisión', interview: 'Entrevista', rejected: 'No seleccionada', hired: 'Seleccionada', withdrawn: 'Retirada' };
const JAREAS = ['Concierge y atención al cliente', 'Comercial', 'Operaciones', 'Marketing y redes', 'Tecnología', 'Administración', 'Otra'];
async function viewJobs(token, seq) {
  if (token) {
    app.innerHTML = '<p class="mut vc-load" role="status">Cargando…</p>';
    const ok = await q(sb.rpc('job_withdraw', { p_token: token })).catch(() => false);
    if (seq !== renderSeq) return;
    app.innerHTML = ok ? '<h1>Candidatura retirada</h1><p class="mut" style="max-width:640px">Hemos retirado tu candidatura y borrado tus datos y tu CV. Gracias por tu interés en V Concierge.</p><p><a class="btn ghost" href="#/empleo">Ver ofertas</a></p>'
      : '<h1>Enlace no válido</h1><p class="mut" style="max-width:640px">Esta candidatura ya no existe o ya se retiró. Si necesitas algo, escríbenos a <a href="mailto:info@vconcierge.es">info@vconcierge.es</a>.</p>';
    return;
  }
  const ops = await q(sb.from('job_openings').select('*').eq('active', true).order('created_at', { ascending: false })).catch(() => []);
  if (seq !== renderSeq) return;
  const card = o => `<div class="box" style="margin-bottom:14px"><h3 style="margin:0 0 6px" translate="no">${esc(o.title)}</h3>
    <p class="mut small" style="margin:0 0 8px">${[o.area, o.location, o.contract].filter(Boolean).map(x => `<span translate="no">${esc(x)}</span>`).join(' · ')}</p>
    ${o.description ? `<p style="white-space:pre-line" translate="no">${esc(o.description)}</p>` : ''}${o.requirements ? `<p class="small" style="white-space:pre-line"><b>Buscamos:</b> <span translate="no">${esc(o.requirements)}</span></p>` : ''}
    <p><button class="btn sm" data-job="${esc(o.id)}">Presentarme a esta oferta</button></p></div>`;
  app.innerHTML = `<h1>Trabaja con nosotros</h1>
    <p class="mut" style="max-width:700px">Buscamos personas que disfruten haciendo fácil lo difícil: concierges, comerciales y perfiles de operaciones con trato exquisito e idiomas. Si no ves tu puesto, envíanos tu candidatura espontánea.</p>
    <div class="kpis" style="margin:18px 0"><div class="kpi"><b>1</b>Envías tu CV en un minuto, sin crear cuenta</div><div class="kpi"><b>2</b>Te confirmamos por email que lo hemos recibido</div><div class="kpi"><b>3</b>Lo revisamos en 15 días y te contamos el resultado</div></div>
    <h2>Ofertas abiertas</h2>${ops.length ? ops.map(card).join('') : '<p class="mut">Ahora mismo no hay ofertas abiertas. Puedes enviarnos tu candidatura espontánea.</p>'}
    <h2 id="job-form-h">Envía tu candidatura</h2>
    <form class="form" id="jb-f" style="max-width:760px">
      <label>Puesto<select id="jb-op"><option value="">Candidatura espontánea</option>${ops.map(o => `<option value="${esc(o.id)}" translate="no">${esc(o.title)}</option>`).join('')}</select></label>
      <label id="jb-area-l">Área que te interesa<select id="jb-area">${JAREAS.map(a => `<option>${esc(a)}</option>`).join('')}</select></label>
      <div class="grid2"><label>Nombre y apellidos<input id="jb-name" required maxlength="120" autocomplete="name"></label>
      <label>Email<input id="jb-mail" type="email" required maxlength="160" autocomplete="email"></label>
      <label>Teléfono<input id="jb-tel" type="tel" maxlength="40" autocomplete="tel"></label>
      <label>Ciudad donde vives<input id="jb-city" maxlength="80"></label>
      <label>Idiomas<input id="jb-lang" maxlength="120" placeholder="Español, inglés…"></label>
      <label>LinkedIn <span class="mut small">(opcional)</span><input id="jb-in" type="url" maxlength="300" placeholder="https://"></label></div>
      <label>Cuéntanos por qué quieres trabajar con nosotros <span class="mut small">(opcional)</span><textarea id="jb-msg" maxlength="3000"></textarea></label>
      <label>Tu CV <span class="mut small">(PDF o Word, 5 MB como máximo)</span><input type="file" id="jb-cv" required accept="application/pdf,.pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>
      <p class="note small">No hace falta que incluyas foto, fecha de nacimiento, estado civil ni datos de salud: no los necesitamos para valorar tu candidatura. En V Concierge seleccionamos sin discriminación por origen, sexo, edad, orientación sexual, religión, discapacidad o cualquier otra circunstancia personal.</p>
      <details class="box small"><summary style="cursor:pointer"><b>Información sobre protección de datos</b></summary>
        <p><b>Responsable.</b> <span>V Concierge</span> · <a href="mailto:info@vconcierge.es">info@vconcierge.es</a></p>
        <p><b>Finalidad.</b> <span>Gestionar tu candidatura y, si lo aceptas, tenerte en cuenta para futuras vacantes.</span></p>
        <p><b>Base legal.</b> <span>Tu consentimiento, que puedes retirar cuando quieras.</span></p>
        <p><b>Conservación.</b> <span>Hasta terminar el proceso, con un máximo de 6 meses; 12 meses si aceptas futuras vacantes.</span></p>
        <p><b>Destinatarios.</b> <span>No cedemos tus datos. Los tratan nuestros proveedores de alojamiento y de email, con contrato de encargado del tratamiento.</span></p>
        <p><b>Derechos.</b> <span>Acceso, rectificación, supresión, oposición, limitación y portabilidad: escríbenos o retira la candidatura con el enlace del email que te enviaremos. Puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</span></p>
        <p><a href="/privacidad/">Política de privacidad</a></p></details>
      <label class="chk"><input type="checkbox" id="jb-ok" required><span>He leído la información sobre protección de datos y acepto que V Concierge trate mis datos para este proceso de selección.</span></label>
      <label class="chk"><input type="checkbox" id="jb-fut"><span>Acepto que guardéis mi CV durante 12 meses para tenerme en cuenta en futuras vacantes (opcional).</span></label>
      <p><button class="btn" type="submit">Enviar candidatura</button></p></form>`;
  const tog = () => { $('#jb-area-l').style.display = $('#jb-op').value ? 'none' : ''; };
  $('#jb-op').onchange = tog; tog();
  $$('[data-job]').forEach(b => b.onclick = () => { $('#jb-op').value = b.dataset.job; tog(); $('#job-form-h').scrollIntoView({ behavior: 'smooth' }); });
  $('#jb-f').onsubmit = async e => {
    e.preventDefault(); const btn = $('#jb-f button[type=submit]'); btn.disabled = true;
    try {
      const f = $('#jb-cv').files[0];
      if (!f) throw new Error('Adjunta tu CV');
      if (f.size > 5 * 1024 * 1024) throw new Error('El CV puede ocupar 5 MB como máximo');
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!['pdf', 'doc', 'docx'].includes(ext)) throw new Error('El CV tiene que ser PDF o Word');
      const path = `nuevos/${crypto.randomUUID()}.${ext}`;
      const ct = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }[ext];
      const { error } = await sb.storage.from('cv').upload(path, f, { contentType: ct, upsert: false }); if (error) throw error;
      const v = id => $('#' + id).value.trim();
      const consent = 'Acepto que V Concierge trate mis datos para este proceso de selección.' + ($('#jb-fut').checked ? ' Acepto que guarden mi CV 12 meses para futuras vacantes.' : '');
      const r = await q(sb.rpc('job_apply', { p: { opening_id: v('jb-op') || null, area: v('jb-op') ? null : v('jb-area'), full_name: v('jb-name'), email: v('jb-mail'), phone: v('jb-tel'), city: v('jb-city'),
        languages: v('jb-lang'), linkedin: v('jb-in'), message: v('jb-msg'), cv_path: path, lang: getLang() === 'es' ? 'es' : 'en',
        consent_process: $('#jb-ok').checked, consent_future: $('#jb-fut').checked, consent_text: consent } }));
      app.innerHTML = `<h1>¡Candidatura enviada!</h1><p style="max-width:640px"><span>Referencia</span> <b translate="no">${esc(r.ref)}</b>.</p>
        <p class="mut" style="max-width:640px">Te hemos enviado un email de confirmación con los siguientes pasos y un enlace para retirar tu candidatura cuando quieras. Si no lo ves en unos minutos, revisa la carpeta de correo no deseado.</p>
        <p><a class="btn ghost" href="#/">Volver al inicio</a></p>`;
      window.scrollTo(0, 0);
    } catch (er) { fail(er); btn.disabled = false; }
  };
}

const ALK = { web_down: 'Web caída', server_errors: 'Fallos del servidor', cron_failed: 'Tareas automáticas', staff: 'Aviso del equipo', test: 'Prueba' };
async function adminAlarms(head, seq) {
  const rows = await q(sb.from('ops_alerts').select('*').order('created_at', { ascending: false }).limit(100));
  if (seq !== renderSeq) return;
  const unset = rows.some(r => /sin configurar/.test(r.send_error || ''));
  app.innerHTML = head + `<h2>Alarmas de emergencia</h2>
    <p class="mut" style="max-width:760px">Llegan al móvil de dirección con Pushover y se repiten cada minuto, durante una hora, hasta confirmarlas en la app. Saltan solas si la web deja de responder, si fallan varias funciones del servidor o tareas automáticas, y cuando alguien del equipo pulsa «Avisar a dirección».</p>
    ${unset || !rows.length ? `<div class="note"><b>Para activarla</b> (una sola vez): instala Pushover en el móvil, crea una aplicación en pushover.net y guarda en Supabase (Edge Functions › Secrets) <code>PUSHOVER_APP_TOKEN</code> y <code>PUSHOVER_USER_KEY</code>. En la app, activa «Alertas críticas» para que suene en silencio. Después pulsa «Enviar alarma de prueba».</div>` : ''}
    <p><button class="btn" type="button" id="al-test">Enviar alarma de prueba</button></p>
    ${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Fecha</th><th>Tipo</th><th>Aviso</th><th>Estado</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${esc(fdt(r.created_at))}</td><td>${esc(ALK[r.kind] || r.kind)}</td><td><b>${esc(r.title)}</b><br><span class="small">${esc(r.message)}</span></td>
      <td>${r.send_error ? `<span class="st cancelled">No enviada</span><br><span class="small mut">${esc(r.send_error)}</span>` : r.receipt ? st('active', { active: 'Enviada al móvil' }) : r.sent_at ? st('pending', { pending: 'Enviando…' }) : st('pending', { pending: 'Pendiente' })}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="note">Todavía no ha saltado ninguna alarma.</p>'}`;
  $('#al-test').onclick = async ev => { ev.currentTarget.disabled = true; try { await q(sb.rpc('test_alert')); toast('Alarma de prueba enviada'); setTimeout(() => { if (seq === renderSeq) adminAlarms(head, seq); }, 4000); } catch (er) { fail(er); } };
}

// ===== Ventas en la web del proveedor (venta redirigida) =====
// El proveedor ve los clientes que le enviamos cada mes y declara lo vendido; la oficina lo confirma y emite la factura de comisión (serie E).
async function extSalesView(box, org, seq) {
  const P = !org, rows = await q(sb.rpc('external_sales_summary', { p_org: org, p_months: 6 }));
  if (seq !== renderSeq) return;
  const XS = { declared: 'Declarada', confirmed: 'Confirmada', invoiced: 'Facturada' };
  const months = [...new Set(rows.map(r => r.period))];
  const mname = m => new Date(m + 'T12:00:00').toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
  const due = rows.filter(r => r.status === 'confirmed').reduce((a, r) => a + Number(r.commission_amount || 0), 0);
  box.innerHTML = `<h2>${P ? 'Ventas en webs externas' : 'Ventas en tu web'}</h2>
    <p class="mut" style="max-width:760px">${P ? 'Fichas y eventos que se compran en la web del proveedor. Cada clic en «Comprar» sale con un código de seguimiento (vc_ref). El proveedor declara lo vendido cada mes; tú lo confirmas o corriges y emites la factura de comisión.' : 'Estos son los clientes que V Concierge te ha enviado a tu web de venta. Antes del día 5 de cada mes, declara lo que vendiste el mes anterior a esos clientes (busca el código «vc_ref» en tus pedidos o los pedidos con origen vconcierge). Pon 0 si no hubo ventas. Te facturamos la comisión pactada sobre ese importe.'}</p>
    ${P && due ? `<p class="note">Pendiente de facturar: <b>${eur(due)}</b> de comisión confirmada.</p>` : ''}
    ${rows.length ? months.map(m => {
      const rs = rows.filter(r => r.period === m);
      return `<h3 style="text-transform:capitalize">${esc(mname(m))}</h3>
      <div class="scroll"><table class="stack"><thead><tr>${P ? '<th>Proveedor</th>' : ''}<th>Ficha</th><th class="n">Clientes enviados</th><th class="n">Comisión</th><th class="n">Vendido</th><th class="n">A pagar</th><th>Estado</th><th></th></tr></thead><tbody>
      ${rs.map(r => { const k = r.service_id || r.event_id, lock = r.status === 'invoiced';
        return `<tr data-xs="${esc(k)}" data-ev="${r.event_id ? 1 : ''}" data-m="${esc(m)}" data-id="${esc(r.sale_id || '')}">${P ? `<td>${esc(r.org_name)}</td>` : ''}<td>${esc(r.title)}</td><td class="n">${esc(r.clicks)}</td><td class="n">${esc(Number(r.commission_pct))} %</td>
          <td class="n">${lock ? eur(r.gross_amount) : `<input type="number" min="0" step="0.01" style="max-width:120px" aria-label="Importe vendido" value="${r.gross_amount ?? ''}" placeholder="0,00">`}</td>
          <td class="n">${r.commission_amount != null ? eur(r.commission_amount) : '—'}</td><td>${r.status ? st(r.status === 'invoiced' ? 'active' : 'pending', { active: XS[r.status], pending: XS[r.status] }) : '<span class="mut small">Sin declarar</span>'}</td>
          <td>${lock ? '' : `<button class="btn sm" type="button" data-xsave>${P ? (r.status === 'declared' ? 'Confirmar' : 'Guardar y confirmar') : (r.status ? 'Corregir' : 'Declarar')}</button>`}</td></tr>`; }).join('')}
      </tbody></table></div>
      ${P && rs.some(r => r.status === 'confirmed') ? `<p><button class="btn ghost sm" type="button" data-xinv="${esc(m)}">Emitir facturas de comisión de ${esc(mname(m))}</button></p>` : ''}`; }).join('')
    : `<p class="note">${P ? 'Todavía no hay fichas ni eventos con venta en la web del proveedor.' : 'No tienes fichas ni eventos con venta en tu web. Actívalo en cada servicio de mesas VIP o en cada evento («Venta en tu propia web»).'}</p>`}`;
  box.querySelectorAll('[data-xsave]').forEach(b => b.onclick = async () => {
    const tr = b.closest('tr'), val = tr.querySelector('input').value;
    if (val === '' || Number(val) < 0) return toast('Pon el importe vendido (0 si no hubo ventas)', true);
    b.disabled = true;
    try {
      if (P && tr.dataset.id) await q(sb.rpc('confirm_external_sale', { p_id: tr.dataset.id, p_amount: Number(val) }));
      else await q(sb.rpc('declare_external_sale', { p_period: tr.dataset.m, p_service: tr.dataset.ev ? null : tr.dataset.xs, p_event: tr.dataset.ev ? tr.dataset.xs : null, p_amount: Number(val) }));
      toast(P ? 'Venta confirmada' : 'Venta declarada'); extSalesView(box, org, seq);
    } catch (er) { b.disabled = false; fail(er); }
  });
  box.querySelectorAll('[data-xinv]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { const r = await q(sb.rpc('issue_external_sales_invoices', { p_period: b.dataset.xinv }));
      const ok = r.filter(x => x.code), ko = r.filter(x => x.error);
      toast(ok.length ? `${ok.length} factura(s) emitida(s)` : (ko[0]?.error || 'Nada que facturar'), !ok.length && ko.length > 0); extSalesView(box, org, seq);
    } catch (er) { b.disabled = false; fail(er); }
  });
}

async function adminJobs(head, seq, sub) {
  sub = ['candidaturas', 'ofertas', 'plantillas'].includes(sub) ? sub : 'candidaturas';
  const nav = `<nav class="tabs" aria-label="Trabaja con nosotros" style="margin-top:4px">${[['candidaturas', 'Candidaturas'], ['ofertas', 'Ofertas'], ['plantillas', 'Plantillas de respuesta']].map(([k, t]) => `<a href="#/admin/empleo" data-js="${k}"${k === sub ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <p class="mut small">Página pública: <a href="#/empleo">vconcierge.es/#/empleo</a>. Cada candidatura recibe un email automático con los pasos y un enlace para retirarla. Los datos se borran solos: 6 meses sin consentimiento para futuras vacantes, 12 meses con él, y en un mes si se envía «No seleccionado» a quien no dio ese consentimiento.</p>`;
  app.innerHTML = head + nav + '<div id="jbx"><p class="mut vc-load" role="status">Cargando…</p></div>';
  $$('[data-js]').forEach(a => a.onclick = ev => { ev.preventDefault(); adminJobs(head, seq, a.dataset.js); });
  const box = $('#jbx');
  if (sub === 'ofertas') {
    const ops = await q(sb.from('job_openings').select('*').order('created_at', { ascending: false }));
    if (seq !== renderSeq) return;
    const form = (o = {}) => `<form class="form box" data-op="${esc(o.id || '')}" style="max-width:none;margin-bottom:14px">
      <div class="grid2"><label>Puesto<input name="title" required maxlength="120" value="${esc(o.title || '')}"></label><label>Área<input name="area" maxlength="80" value="${esc(o.area || '')}"></label>
      <label>Lugar<input name="location" maxlength="80" value="${esc(o.location || 'Ibiza')}"></label><label>Contrato y jornada<input name="contract" maxlength="120" value="${esc(o.contract || '')}" placeholder="Fijo discontinuo, jornada completa…"></label></div>
      <label>Descripción<textarea name="description" maxlength="4000">${esc(o.description || '')}</textarea></label>
      <label>Qué buscamos<textarea name="requirements" maxlength="3000">${esc(o.requirements || '')}</textarea></label>
      <p class="mut small">Describe el puesto y los requisitos sin mencionar edad, sexo, aspecto físico ni otras condiciones personales que no tengan que ver con el trabajo.</p>
      <div class="row"><label class="chk"><input type="checkbox" name="active"${o.id ? (o.active ? ' checked' : '') : ' checked'}>Publicada</label><button class="btn sm">${o.id ? 'Guardar' : 'Crear oferta'}</button>${o.id ? `<button type="button" class="btn ghost sm" data-del="${esc(o.id)}">Borrar</button>` : ''}</div></form>`;
    box.innerHTML = `<h2>Nueva oferta</h2>${form()}<h2>Ofertas</h2>${ops.map(form).join('') || '<p class="mut">Aún no hay ofertas.</p>'}`;
    $$('[data-op]').forEach(f => f.onsubmit = async ev => {
      ev.preventDefault(); const d = new FormData(f);
      const row = { title: d.get('title'), area: d.get('area') || null, location: d.get('location') || null, contract: d.get('contract') || null, description: d.get('description') || null, requirements: d.get('requirements') || null, active: !!d.get('active'), updated_at: new Date().toISOString() };
      try { if (f.dataset.op) await q(sb.from('job_openings').update(row).eq('id', f.dataset.op)); else await q(sb.from('job_openings').insert(row)); toast('Oferta guardada'); adminJobs(head, seq, 'ofertas'); } catch (er) { fail(er); }
    });
    $$('[data-del]').forEach(b => b.onclick = async () => { if (!confirm('¿Borrar esta oferta? Las candidaturas se conservan como espontáneas.')) return; try { await q(sb.from('job_openings').delete().eq('id', b.dataset.del)); adminJobs(head, seq, 'ofertas'); } catch (er) { fail(er); } });
    return;
  }
  if (sub === 'plantillas') {
    const tp = await q(sb.from('job_templates').select('*').order('sort'));
    if (seq !== renderSeq) return;
    box.innerHTML = `<p class="mut small">Puedes usar: {nombre} (nombre de pila), {puesto}, {ref}, {retirar} (enlace para retirar la candidatura), {futuros} y {futuros_rechazo} (frases sobre cuánto tiempo guardamos el CV, según lo que aceptó). La versión en inglés se envía a quien no usa la web en español.</p>` +
      tp.map(t => `<form class="form box" data-tp="${esc(t.key)}" style="max-width:none;margin-bottom:14px"><h3 style="margin:0 0 8px">${esc(t.name)}${t.auto ? ' <span class="mut small">· se envía sola</span>' : ''}</h3>
        <div class="grid2"><label>Asunto (español)<input name="subject_es" required value="${esc(t.subject_es)}"></label><label>Asunto (inglés)<input name="subject_en" required value="${esc(t.subject_en)}"></label>
        <label>Texto (español)<textarea name="body_es" rows="10" required>${esc(t.body_es)}</textarea></label><label>Texto (inglés)<textarea name="body_en" rows="10" required>${esc(t.body_en)}</textarea></label></div>
        <p><button class="btn sm">Guardar plantilla</button></p></form>`).join('');
    $$('[data-tp]').forEach(f => f.onsubmit = async ev => {
      ev.preventDefault(); const d = new FormData(f);
      if (!/\{retirar\}/.test(d.get('body_es')) && f.dataset.tp === 'received') { toast('La plantilla automática debe incluir {retirar}: es el enlace para que el candidato retire sus datos'); return; }
      try { await q(sb.from('job_templates').update({ subject_es: d.get('subject_es'), subject_en: d.get('subject_en'), body_es: d.get('body_es'), body_en: d.get('body_en'), updated_at: new Date().toISOString() }).eq('key', f.dataset.tp)); toast('Plantilla guardada'); } catch (er) { fail(er); }
    });
    return;
  }
  const [apps, ops, tp, mails] = await Promise.all([q(sb.from('job_applications').select('*').order('created_at', { ascending: false }).limit(500)), q(sb.from('job_openings').select('id,title')),
    q(sb.from('job_templates').select('key,name,auto').order('sort')), q(sb.from('job_mail_queue').select('application_id,template_key,to_office,notified_at,error,created_at').order('created_at', { ascending: false }).limit(2000))]);
  if (seq !== renderSeq) return;
  const tName = k => tp.find(t => t.key === k)?.name || (k === 'office' ? 'Aviso a la oficina' : k);
  const pos = a => ops.find(o => o.id === a.opening_id)?.title || (a.area ? `Espontánea · ${a.area}` : 'Espontánea');
  box.innerHTML = `<div class="kpis"><div class="kpi"><b>${apps.filter(a => a.status === 'received').length}</b>sin revisar</div><div class="kpi"><b>${apps.filter(a => a.status === 'interview').length}</b>en entrevista</div><div class="kpi"><b>${apps.length}</b>candidaturas guardadas</div></div>
    <div class="row" style="margin:10px 0"><label>Estado<select id="jb-fs"><option value="">Todos</option>${Object.entries(JST).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label><label>Buscar<input id="jb-fq" placeholder="Nombre, email, puesto, ciudad"></label></div>
    <div id="jb-list">${apps.map(a => `<details class="box" style="margin-bottom:10px" data-app="${esc(a.id)}" data-st="${esc(a.status)}" data-txt="${esc([a.full_name, a.email, pos(a), a.city, a.ref].join(' ').toLowerCase())}">
      <summary class="row" style="cursor:pointer"><b>${esc(a.full_name)}</b> <span class="mut small">${esc(pos(a))} · ${esc(fdate(a.created_at))} · ${esc(a.ref)}</span><span style="margin-inline-start:auto">${st(a.status, JST)}</span></summary>
      <p class="small"><a href="mailto:${esc(a.email)}">${esc(a.email)}</a>${a.phone ? ' · ' + esc(a.phone) : ''}${a.city ? ' · ' + esc(a.city) : ''}${a.languages ? ' · ' + esc(a.languages) : ''}${a.linkedin ? ` · <a href="${esc(a.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}</p>
      ${a.message ? `<p style="white-space:pre-line">${esc(a.message)}</p>` : ''}
      <p class="mut small">Consentimiento: ${a.consent_future ? 'proceso y futuras vacantes (12 meses)' : 'solo este proceso'} · Se borra el ${esc(fdate(a.delete_after))}</p>
      <p class="row"><button class="btn ghost sm" data-cv="${esc(a.cv_path)}">Ver CV</button>${tp.filter(t => !t.auto).map(t => `<button class="btn sm" data-send="${esc(a.id)}" data-k="${esc(t.key)}">Enviar: ${esc(t.name)}</button>`).join('')}<button class="btn bad sm" data-rm="${esc(a.id)}" data-cvp="${esc(a.cv_path)}">Borrar ya</button></p>
      <form class="grid2" data-jn="${esc(a.id)}"><label>Estado<select name="status">${Object.entries(JST).filter(([k]) => k !== 'withdrawn').map(([k, t]) => `<option value="${k}"${k === a.status ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>Notas internas <span class="mut small">(solo hechos sobre el puesto: nada de opiniones personales)</span><textarea name="notes" maxlength="3000">${esc(a.notes || '')}</textarea></label><div><button class="btn sm">Guardar</button></div></form>
      <p class="mut small">Emails: ${mails.filter(m => m.application_id === a.id).map(m => `${esc(tName(m.template_key))} (${m.error ? 'error' : m.notified_at ? 'enviado ' + esc(fdt(m.notified_at)) : 'pendiente'})`).join(' · ') || '—'}</p></details>`).join('') || '<p class="mut">Aún no hay candidaturas.</p>'}</div>`;
  const filt = () => { const s = $('#jb-fs').value, t = $('#jb-fq').value.trim().toLowerCase(); $$('[data-app]').forEach(d => { d.style.display = (!s || d.dataset.st === s) && (!t || d.dataset.txt.includes(t)) ? '' : 'none'; }); };
  $('#jb-fs').onchange = filt; $('#jb-fq').oninput = filt;
  $$('[data-cv]').forEach(b => b.onclick = async () => { try { const { data, error } = await sb.storage.from('cv').createSignedUrl(b.dataset.cv, 300); if (error) throw error; window.open(data.signedUrl, '_blank', 'noopener'); } catch (er) { fail(er); } });
  $$('[data-send]').forEach(b => b.onclick = async () => {
    if (!confirm(`¿Enviar «${tName(b.dataset.k)}» al candidato?`)) return; b.disabled = true;
    try { await q(sb.rpc('job_send_template', { p_app: b.dataset.send, p_key: b.dataset.k })); toast('Email enviado'); adminJobs(head, seq, 'candidaturas'); } catch (er) { fail(er); b.disabled = false; }
  });
  $$('[data-jn]').forEach(f => f.onsubmit = async ev => { ev.preventDefault(); const d = new FormData(f); try { await q(sb.from('job_applications').update({ status: d.get('status'), notes: d.get('notes') || null, updated_at: new Date().toISOString() }).eq('id', f.dataset.jn)); toast('Guardado'); } catch (er) { fail(er); } });
  $$('[data-rm]').forEach(b => b.onclick = async () => {
    if (!confirm('¿Borrar ya esta candidatura y su CV? No se puede deshacer.')) return;
    try { await sb.storage.from('cv').remove([b.dataset.cvp]); await q(sb.from('job_applications').delete().eq('id', b.dataset.rm)); toast('Candidatura borrada'); adminJobs(head, seq, 'candidaturas'); } catch (er) { fail(er); }
  });
}

// ===== Concierges externos (18 dic 2026): alta abierta con revisión, ofertas por ciudad =====
const CSTAT = { pending: 'En revisión', approved: 'Aprobado', rejected: 'Rechazado', suspended: 'Suspendido' };
const CEARN = { proposal: 'Preparando la propuesta', awaiting_payment: 'Pendiente de pago del cliente', due: 'Cobrada: te la pagamos', paid: 'Pagada', cancelled: 'Cancelada' };
const COFFST = { sent: 'Enviada', accepted: 'Aceptada', rejected: 'No elegida', withdrawn: 'Retirada' };
const cLangs = c => (c.languages || []).map(x => String(x).toUpperCase()).join(' · ');
async function viewConciergeJoin(seq) {
  const intro = `<h1>Trabaja como concierge con V Concierge</h1>
    <p class="mut" style="max-width:680px">Si eres concierge en tu ciudad, regístrate y recibe las solicitudes de nuestros clientes en ella. Envía tu propuesta con tu propia tarifa: el cliente compara y elige. V Concierge se queda una comisión de cada reserva.</p>
    <div class="kpis" style="margin:18px 0"><div class="kpi"><b>1</b>Te registras y subes tus documentos</div><div class="kpi"><b>2</b>Revisamos tu alta</div><div class="kpi"><b>3</b>Recibes las solicitudes de tu ciudad y envías ofertas</div></div>
    <p class="mut small">Si en tu ciudad aún no operamos, regístrate igualmente: la ciudad queda propuesta y te avisamos cuando la abramos.</p>`;
  if (!S.user) { app.innerHTML = intro + `<p><a class="btn" href="#/entrar" id="cj-in">Crea tu cuenta o entra para registrarte</a></p>`; $('#cj-in').onclick = () => sessionStorage.setItem('vc_back', '#/concierges'); return; }
  const [me, dests] = await Promise.all([q(sb.from('concierges').select('*').eq('user_id', S.user.id).maybeSingle()), q(sb.from('destinations').select('id,name,country,active,pending').order('sort'))]);
  const pv = me ? await q(sb.from('concierge_private').select('*').eq('concierge_id', me.id).maybeSingle()).catch(() => null) : null;
  if (seq !== renderSeq) return;
  if (me && ['approved', 'suspended'].includes(me.status)) {
    app.innerHTML = intro + (me.status === 'approved' ? `<p class="note">Tu ficha de concierge está aprobada.</p><p><a class="btn" href="#/concierge/ofertas">Ir a mi portal</a></p>` : `<p class="note"><span>Tu ficha de concierge está suspendida. Escríbenos a</span> <a href="mailto:${esc(CONTACT?.email || 'info@vconcierge.es')}">${esc(CONTACT?.email || 'info@vconcierge.es')}</a></p>`); return;
  }
  const c = me || {}, p = pv || {};
  const open = dests.filter(d => d.active || d.pending);
  const stBox = me ? `<div class="box" style="margin:14px 0"><b>Estado de tu alta:</b> ${st(me.status, CSTAT)} <span class="mut small">· <span>enviada el</span> ${esc(fdate(me.applied_at))}</span>
    ${me.status === 'rejected' && me.review_note ? `<p class="small" style="margin:8px 0 0"><b>Motivo:</b> ${esc(me.review_note)}</p><p class="small" style="margin:4px 0 0">Puedes corregirlo y enviarla de nuevo.</p>` : me.status === 'pending' ? '<p class="mut small" style="margin:8px 0 0">La estamos revisando. Te escribiremos al email que nos diste. Si quieres cambiar algo, corrígelo abajo y vuelve a enviarla.</p>' : ''}</div>` : '';
  const doc = (k, label, req) => `<label>${label}${req ? '' : ' <span class="mut small">(opcional)</span>'}<input type="file" id="cj-${k}" accept="application/pdf,image/jpeg,image/png,image/webp"${req && !p[k + '_doc_path'] ? ' required' : ''}>${p[k + '_doc_path'] ? '<span class="mut small">Ya subido. Sube otro solo si quieres cambiarlo.</span>' : ''}</label>`;
  app.innerHTML = intro + stBox + `<form class="form" id="cj-f" style="max-width:760px">
    <h2>Tus datos</h2>
    <div class="grid2"><label>Nombre visible para los clientes<input id="cj-name" required maxlength="120" value="${esc(c.name || S.profile?.full_name || '')}"></label>
    <label>Email profesional<input id="cj-mail" type="email" required value="${esc(c.email || S.user.email)}"></label>
    <label>Teléfono<input id="cj-tel" type="tel" required maxlength="40" value="${esc(c.phone || '')}"></label>
    <label>WhatsApp <span class="mut small">(opcional)</span><input id="cj-wa" type="tel" maxlength="40" value="${esc(c.whatsapp || '')}"></label></div>
    <h2>Tu ciudad</h2>
    <label>Ciudad donde trabajas<select id="cj-dest">${open.map(d => `<option value="${esc(d.id)}"${c.destination_id === d.id ? ' selected' : ''}>${esc(d.name)}${d.country ? ' · ' + esc(d.country) : ''}${d.active ? '' : ' (próximamente)'}</option>`).join('')}<option value=""${me && !c.destination_id ? ' selected' : ''}>Otra ciudad (la propongo)</option></select></label>
    <div class="grid2" id="cj-new"><label>Ciudad<input id="cj-city" maxlength="60"></label><label>País<input id="cj-country" maxlength="60" value="${esc(c.country || '')}"></label></div>
    <div class="grid2"><label>Idiomas que hablas <span class="mut small">(códigos separados por comas: es, en, fr…)</span><input id="cj-lang" value="${esc((c.languages || ['es', 'en']).join(', '))}"></label>
    <label>Zonas que cubres <span class="mut small">(opcional)</span><input id="cj-zones" maxlength="300" value="${esc(c.zones || '')}"></label></div>
    <label>Presentación para los clientes<textarea id="cj-bio" maxlength="2000" required>${esc(c.bio_es || '')}</textarea></label>
    <label>Experiencia <span class="mut small">(solo la ve V Concierge: dónde has trabajado, especialidades, referencias)</span><textarea id="cj-exp" maxlength="3000">${esc(p.experience || '')}</textarea></label>
    <h2>Datos fiscales</h2>
    <div class="grid2"><label>Trabajas como<select id="cj-ent"><option value="freelance"${p.entity !== 'company' ? ' selected' : ''}>Autónomo</option><option value="company"${p.entity === 'company' ? ' selected' : ''}>Empresa</option></select></label>
    <label>Nombre fiscal o razón social<input id="cj-legal" required maxlength="200" value="${esc(p.legal_name || '')}"></label>
    <label>NIF, NIE o número fiscal de tu país<input id="cj-tax" required maxlength="30" value="${esc(p.tax_id || '')}"></label>
    <label>Dirección fiscal<input id="cj-addr" maxlength="300" value="${esc(p.address || '')}"></label>
    <label>IBAN para tus pagos <span class="mut small">(solo guardamos los 4 últimos dígitos)</span><input id="cj-iban" maxlength="40" placeholder="${p.iban_last4 ? '···· ' + esc(p.iban_last4) : ''}"></label></div>
    <h2>Documentos</h2>
    <p class="mut small">PDF o foto, de 10 MB como máximo. Solo los ve V Concierge.</p>
    ${doc('id', 'Documento de identidad o pasaporte', true)}${doc('activity', 'Alta de autónomo o escritura de la empresa', true)}${doc('insurance', 'Seguro de responsabilidad civil profesional', false)}
    <label class="chk"><input type="checkbox" id="cj-ok" required><span>Acepto las condiciones para concierges de V Concierge: trato directo con el cliente a través de la plataforma, mi tarifa en cada oferta, la comisión de V Concierge en cada reserva y la confidencialidad de los datos de los clientes.</span></label>
    <p><button class="btn" type="submit">${me ? 'Enviar de nuevo' : 'Enviar mi alta'}</button></p></form>`;
  const tog = () => { $('#cj-new').style.display = $('#cj-dest').value ? 'none' : ''; };
  $('#cj-dest').onchange = tog; tog();
  $('#cj-f').onsubmit = async e => {
    e.preventDefault(); const btn = e.submitter || $('#cj-f button[type=submit]'); btn.disabled = true;
    try {
      const up = async k => {
        const f = $('#cj-' + k).files[0]; if (!f) return p[k + '_doc_path'] || null;
        if (f.size > 10 * 1024 * 1024) throw new Error('Cada documento puede ocupar 10 MB como máximo');
        const ext = (f.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'pdf';
        const path = `${S.user.id}/${Date.now()}-${k}.${ext}`;
        const { error } = await sb.storage.from('concierge-docs').upload(path, f, { contentType: f.type, upsert: false }); if (error) throw error; return path;
      };
      const [idp, act, ins] = [await up('id'), await up('activity'), await up('insurance')];
      const v = id => $('#' + id).value.trim();
      await q(sb.rpc('concierge_apply', { p: { name: v('cj-name'), email: v('cj-mail'), phone: v('cj-tel'), whatsapp: v('cj-wa'), destination_id: v('cj-dest') || null,
        city: v('cj-city'), country: v('cj-country'), languages: v('cj-lang'), zones: v('cj-zones'), bio: v('cj-bio'), experience: v('cj-exp'),
        entity: v('cj-ent'), legal_name: v('cj-legal'), tax_id: v('cj-tax'), address: v('cj-addr'), iban: v('cj-iban'),
        id_doc_path: idp, activity_doc_path: act, insurance_doc_path: ins, accept_contract: $('#cj-ok').checked } }));
      toast('Alta enviada. Te escribiremos cuando la revisemos.'); render();
    } catch (er) { fail(er); btn.disabled = false; }
  };
}

// Portal del concierge: solicitudes abiertas de su ciudad y sus ofertas
async function conciergeMarket(head, c, seq) {
  const [rows, mine, dest] = await Promise.all([q(sb.rpc('concierge_open_requests')), q(sb.from('concierge_offers').select('*').eq('concierge_id', c.id).order('updated_at', { ascending: false }).limit(200)),
    c.destination_id ? q(sb.from('destinations').select('name,active,concierge_market').eq('id', c.destination_id).maybeSingle()) : null]);
  const earn = await q(sb.rpc('concierge_earnings')).catch(() => []);
  const pct = c.offer_fee_pct ?? (await q(sb.from('billing_settings').select('concierge_offer_pct').limit(1).maybeSingle()).catch(() => null))?.concierge_offer_pct;
  if (seq !== renderSeq) return;
  const det = d => Object.entries(d || {}).filter(([, x]) => x !== null && x !== '' && typeof x !== 'object').slice(0, 12).map(([k, x]) => `<span class="mut small">${esc(k)}:</span> ${esc(x)}`).join(' · ');
  const won = mine.filter(o => o.status === 'accepted');
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${rows.length}</b><span>solicitudes abiertas en</span> <span translate="no">${esc(dest?.name || '')}</span></div><div class="kpi"><b>${mine.filter(o => o.status === 'sent').length}</b>ofertas enviadas</div>
      <div class="kpi"><b>${won.length}</b>ofertas aceptadas</div><div class="kpi"><b>${eur(earn.filter(e => e.state === 'due').reduce((a, e) => a + Number(e.net), 0))}</b>pendiente de cobrar</div><div class="kpi"><b>${eur(earn.filter(e => e.state === 'paid').reduce((a, e) => a + Number(e.net), 0))}</b>cobrado</div></div>
    ${!dest?.concierge_market ? '<p class="note">En tu ciudad las solicitudes todavía no se reparten por ofertas. Te avisaremos cuando se abra.</p>' : ''}
    <p class="mut small"><span>Los datos de contacto del cliente se ven cuando acepta tu oferta.</span> <span>Tu tarifa es lo que cobras por gestionarlo todo.</span>${pct != null ? ` <span>Comisión de V Concierge sobre cada tarifa aceptada:</span> ${esc(Number(pct))} %.` : ''} <span>Los servicios se reservan y se pagan a través de la plataforma.</span></p>
    ${rows.length ? rows.map(r => `<details class="box" style="margin-bottom:12px"${r.my_offer_status ? '' : ' open'}><summary class="row" style="cursor:pointer"><b>${esc(r.ref)}</b> <span class="mut small">${esc(fdt(r.created_at))} · ${esc((r.lang || 'es').toUpperCase())}</span>
        <span style="margin-inline-start:auto">${r.my_offer_status ? st(r.my_offer_status, COFFST) : '<span class="st pending">Sin tu oferta</span>'} <span class="mut small"><span>Ofertas recibidas:</span> ${r.offers}</span></span></summary>
      <p style="white-space:pre-line">${esc(r.summary || '')}</p>${det(r.details) ? `<p class="small">${det(r.details)}</p>` : ''}
      <form class="form" data-of="${esc(r.id)}" style="max-width:none"><div class="grid2"><label>Tu tarifa (€, IVA incluido)<input name="fee" type="number" min="0" step="1" required value="${esc(r.my_fee ?? '')}"></label>
        <label>Coste estimado de los servicios (€, opcional)<input name="svc" type="number" min="0" step="1" value="${esc(r.my_services ?? '')}"></label>
        <label>Válida durante<select name="days">${[1, 3, 7, 14].map(d => `<option value="${d}"${d === 3 ? ' selected' : ''}>${d === 1 ? '1 día' : d + ' días'}</option>`).join('')}</select></label></div>
        <label>Tu propuesta para el cliente<textarea name="msg" required minlength="10" maxlength="3000" placeholder="Qué le organizas, cómo y qué incluye tu tarifa">${esc(r.my_message || '')}</textarea></label>
        <div class="row"><button class="btn" type="submit">${r.my_offer_status === 'sent' ? 'Actualizar mi oferta' : 'Enviar mi oferta'}</button>${r.my_offer_status === 'sent' ? `<button class="btn ghost" type="button" data-ow="${esc(r.my_offer_id)}">Retirar</button>` : ''}</div></form></details>`).join('')
      : '<p class="note">Ahora no hay solicitudes abiertas en tu ciudad. Te avisamos por email cuando llegue una.</p>'}
    ${earn.length ? `<h2>Tus tarifas</h2><p class="mut small">Tu tarifa va en la propuesta como honorarios de gestión. El cliente la paga con el viaje y V Concierge te paga tu parte cuando está cobrada.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Solicitud</th><th>Aceptada</th><th class="n">Tarifa</th><th class="n">V Concierge</th><th class="n">Para ti</th><th>Estado</th></tr></thead><tbody>
      ${earn.map(e => `<tr><td><a href="#/solicitud/${esc(e.request_id)}">${esc(e.request_ref)}</a></td><td>${esc(fdate(e.accepted_at))}</td><td class="n">${eur(e.fee)}</td><td class="n">${eur(e.vc_amount)} <span class="mut small">(${esc(Number(e.vc_pct))} %)</span></td><td class="n"><b>${eur(e.net)}</b></td>
        <td>${st(e.state, CEARN)}${e.paid_at ? ` <span class="mut small">${esc(fdate(e.paid_at))}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  $$('[data-of]').forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('button[type=submit]'); b.disabled = true;
    try { await q(sb.rpc('concierge_send_offer', { p_request: f.dataset.of, p_fee: Number(f.fee.value), p_message: f.msg.value.trim(), p_services: f.svc.value === '' ? null : Number(f.svc.value), p_days: Number(f.days.value) }));
      toast('Oferta enviada al cliente'); render(); } catch (er) { fail(er); b.disabled = false; }
  });
  $$('[data-ow]').forEach(b => b.onclick = async () => { try { await q(sb.rpc('concierge_withdraw_offer', { p_offer: b.dataset.ow })); toast('Oferta retirada'); render(); } catch (er) { fail(er); } });
}

// Solicitud del cliente: propuestas de los concierges de la ciudad
async function offersBlock(r) {
  const offs = await q(sb.from('concierge_offers').select('*').eq('request_id', r.id).in('status', ['sent', 'accepted']).order('fee')).catch(() => []);
  if (!offs.length) return { html: '', bind: () => {} };
  const cons = await q(sb.from('concierges').select('id,name,photo_path,languages,bio_es,bio_en,title_es,title_en').in('id', [...new Set(offs.map(o => o.concierge_id))])).catch(() => []);
  const acc = offs.find(o => o.status === 'accepted');
  const lst = acc ? [acc] : offs;
  const now = Date.now();
  const html = `<h2>${acc ? 'Tu concierge para esta solicitud' : 'Propuestas de concierges'}</h2>${acc ? '' : '<p class="mut small">Compara y elige la que prefieras. Al aceptar una, ese concierge se ocupa de todo y te envía la propuesta final con las reservas.</p>'}
    ${lst.map(o => { const c = cons.find(x => x.id === o.concierge_id) || { name: 'Concierge' }; const live = o.status === 'sent' && new Date(o.valid_until).getTime() > now;
      return `<div class="box" style="margin-bottom:12px"><div class="row">${avatar(c, 1)}<div><b>${esc(c.name)}</b><br><span class="mut small">${esc(cLangs(c))}</span></div>
        <div style="margin-inline-start:auto;text-align:end"><b style="font-size:1.2em">${eur(o.fee)}</b><br><span class="mut small">tarifa del concierge</span></div></div>
        ${o.services_estimate != null ? `<p class="small"><span>Coste estimado de los servicios:</span> <b>${eur(o.services_estimate)}</b></p>` : ''}
        <p style="white-space:pre-line">${esc(o.message)}</p>${(getLang() === 'es' ? c.bio_es : c.bio_en || c.bio_es) ? `<details><summary class="mut small" style="cursor:pointer"><span>Sobre</span> <span translate="no">${esc(c.name)}</span></summary><p class="small" style="white-space:pre-line">${esc(getLang() === 'es' ? c.bio_es : c.bio_en || c.bio_es)}</p></details>` : ''}
        ${acc ? st('accepted', COFFST) : live ? `<p class="row"><span class="mut small"><span>Válida hasta</span> ${esc(fdt(o.valid_until))}</span> <button class="btn" data-oa="${esc(o.id)}" style="margin-inline-start:auto">Elegir esta propuesta</button></p>` : '<p class="mut small">Esta propuesta ha caducado.</p>'}</div>`; }).join('')}`;
  const bind = () => $$('[data-oa]').forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez para confirmar'; return; }
    b.disabled = true; try { await q(sb.rpc('accept_concierge_offer', { p_offer: b.dataset.oa })); toast('Propuesta elegida. Tu concierge se pondrá en contacto contigo.'); render(); } catch (er) { fail(er); b.disabled = false; }
  });
  return { html, bind };
}

// Plataforma → Concierges: altas pendientes y ciudades
async function adminConciergeMarket(seq) {
  const [apps, pvs, dests, bs, offs] = await Promise.all([
    q(sb.from('concierges').select('*').eq('self_registered', true).order('applied_at', { ascending: false })),
    q(sb.from('concierge_private').select('*')), q(sb.from('destinations').select('*').order('sort')),
    q(sb.from('billing_settings').select('id,concierge_offer_pct').limit(1).maybeSingle()),
    q(sb.from('concierge_offers').select('concierge_id,status,fee,vc_amount'))]);
  const earn = await q(sb.rpc('concierge_earnings')).catch(() => []);
  if (seq !== renderSeq) return;
  const pv = id => pvs.find(p => p.concierge_id === id) || {};
  const dn = id => dests.find(d => d.id === id);
  const pend = apps.filter(a => a.status === 'pending');
  const acc = offs.filter(o => o.status === 'accepted');
  const box = document.createElement('section');
  box.innerHTML = `<h2 style="margin-top:28px">Concierges externos <span class="mut small">· registro abierto en <a href="#/concierges">#/concierges</a></span></h2>
    <div class="kpis"><div class="kpi"><b>${pend.length}</b>altas por revisar</div><div class="kpi"><b>${apps.filter(a => a.status === 'approved').length}</b>externos aprobados</div>
      <div class="kpi"><b>${acc.length}</b>ofertas aceptadas</div><div class="kpi"><b>${eur(acc.reduce((a, o) => a + Number(o.vc_amount || 0), 0))}</b>comisión V Concierge</div></div>
    <form class="form row" id="cm-pct" style="max-width:none;align-items:end"><label style="max-width:320px">Comisión general sobre la tarifa de los concierges (%)<input type="number" min="0" max="100" step="0.5" name="pct" value="${esc(bs?.concierge_offer_pct ?? 15)}"></label><button class="btn ghost" type="submit">Guardar</button><span class="mut small">A estipular. Cada concierge puede tener la suya al aprobarlo.</span></form>
    <h3>Altas</h3>${apps.length ? apps.map(a => { const p = pv(a.id), d = dn(a.destination_id);
      return `<details class="box" style="margin-bottom:10px"${a.status === 'pending' ? ' open' : ''}><summary class="row" style="cursor:pointer"><b>${esc(a.name)}</b> <span class="mut small">${esc(d?.name || a.destination_id || '')}${d?.pending ? ' (ciudad propuesta)' : ''} · ${esc(fdate(a.applied_at))}</span> <span style="margin-inline-start:auto">${st(a.status, CSTAT)}</span></summary>
        <p class="small">${esc(a.email)} · ${esc(a.phone || '')}${a.whatsapp ? ' · WhatsApp ' + esc(a.whatsapp) : ''} · ${esc(cLangs(a))}${a.zones ? ' · ' + esc(a.zones) : ''}</p>
        <p class="small"><b>${p.entity === 'company' ? 'Empresa' : 'Autónomo'}</b> · ${esc(p.legal_name || '')} · ${esc(p.tax_id || '')}${p.address ? ' · ' + esc(p.address) : ''}${p.iban_last4 ? ' · IBAN ···· ' + esc(p.iban_last4) : ''}</p>
        ${a.bio_es ? `<p class="small" style="white-space:pre-line"><b>Presentación:</b> ${esc(a.bio_es)}</p>` : ''}${p.experience ? `<p class="small" style="white-space:pre-line"><b>Experiencia:</b> ${esc(p.experience)}</p>` : ''}
        <p class="row">${[['id', 'Identidad', 'Sin documento de identidad'], ['activity', 'Alta o escritura', 'Sin alta ni escritura'], ['insurance', 'Seguro de RC', 'Sin seguro de RC']].map(([k, t, n]) => p[k + '_doc_path'] ? `<button class="btn ghost" type="button" data-cdoc="${esc(p[k + '_doc_path'])}">${t}</button>` : `<span class="mut small">${n}</span>`).join(' ')}</p>
        <form class="form" data-crev="${esc(a.id)}" style="max-width:none"><div class="grid2"><label>Comisión de V Concierge para este concierge (%) <span class="mut small">(vacío = la general)</span><input name="pct" type="number" min="0" max="100" step="0.5" value="${esc(a.offer_fee_pct ?? '')}"></label>
          <label>Nota <span class="mut small">(obligatoria para rechazar; la ve el concierge)</span><input name="note" maxlength="500" value="${esc(a.review_note || '')}"></label></div>
          <div class="row">${a.status !== 'approved' ? '<button class="btn" type="submit" value="approved">Aprobar</button>' : ''}${a.status !== 'rejected' ? '<button class="btn ghost" type="submit" value="rejected">Rechazar</button>' : ''}${a.status === 'approved' ? '<button class="btn ghost" type="submit" value="suspended">Suspender</button><button class="btn ghost" type="submit" value="approved">Guardar comisión</button>' : ''}</div></form></details>`; }).join('') : '<p class="mut">Todavía no se ha registrado ningún concierge externo.</p>'}
    <h3>Pagos a concierges</h3>${(() => { const due = earn.filter(e => e.state === 'due'); const byC = [...new Set(due.map(e => e.concierge_id))];
      return byC.length ? byC.map(cid => { const L = due.filter(e => e.concierge_id === cid); return `<form class="box form" data-cpay="${esc(cid)}" style="max-width:none;margin-bottom:10px"><b>${esc(L[0].concierge_name)}</b>
        <ul class="list">${L.map(e => `<li><label class="chk"><input type="checkbox" name="o" value="${esc(e.offer_id)}" checked><span>${esc(e.request_ref)} · <span>tarifa</span> ${eur(e.fee)} − V Concierge ${eur(e.vc_amount)} = <b>${eur(e.net)}</b></span></label></li>`).join('')}</ul>
        <div class="row" style="align-items:end"><label style="max-width:320px">Referencia de la transferencia<input name="ref" maxlength="80"></label><button class="btn" type="submit">Marcar pagado</button></div></form>`; }).join('')
        : '<p class="mut">No hay tarifas cobradas pendientes de pagar a concierges.</p>'; })()}
    ${earn.some(e => e.state === 'paid') ? `<details><summary class="mut small" style="cursor:pointer">Tarifas ya pagadas</summary><ul class="list">${earn.filter(e => e.state === 'paid').map(e => `<li>${esc(e.concierge_name)} · ${esc(e.request_ref)} · <b>${eur(e.net)}</b> <span class="mut small">${esc(fdate(e.paid_at))}</span></li>`).join('')}</ul></details>` : ''}
    <h3>Ciudades</h3><div class="scroll"><table class="stack"><thead><tr><th>Ciudad</th><th>Estado</th><th class="n">Concierges</th><th>Solicitudes por ofertas</th><th></th></tr></thead><tbody>
    ${dests.map(d => `<tr><td>${esc(d.name)}${d.country ? ' · ' + esc(d.country) : ''}</td><td>${d.active ? '<span class="st active">Abierta</span>' : d.pending ? '<span class="st pending">Propuesta</span>' : '<span class="st">Cerrada</span>'}</td>
      <td class="n">${apps.filter(a => a.destination_id === d.id && a.status === 'approved').length} / ${apps.filter(a => a.destination_id === d.id).length}</td>
      <td><label class="chk"><input type="checkbox" data-dmk="${esc(d.id)}"${d.concierge_market ? ' checked' : ''}><span>${d.concierge_market ? 'Sí' : 'No, la gestiona la oficina'}</span></label></td>
      <td>${!d.active ? `<button class="btn ghost" type="button" data-dop="${esc(d.id)}">Abrir ciudad</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="mut small">«Abrir ciudad» la activa en la web. Con «Solicitudes por ofertas» las peticiones de esa ciudad van a sus concierges aprobados, que envían ofertas; sin marcar, las gestiona la oficina como hasta ahora.</p>`;
  const anchor = $('.kpis'); if (anchor) anchor.after(box); else app.append(box);
  $$('[data-cpay]').forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const ids = [...f.querySelectorAll('input[name=o]:checked')].map(x => x.value);
    if (!ids.length) return toast('Marca al menos una tarifa', true);
    try { await q(sb.rpc('pay_concierge', { p_concierge: f.dataset.cpay, p_offers: ids, p_reference: f.ref.value.trim() || null })); toast('Pago al concierge registrado'); render(); } catch (er) { fail(er); }
  });
  $('#cm-pct').onsubmit = async e => { e.preventDefault(); try { await q(sb.from('billing_settings').update({ concierge_offer_pct: Number(e.target.pct.value) }).eq('id', bs.id)); toast('Comisión guardada'); } catch (er) { fail(er); } };
  $$('[data-cdoc]').forEach(b => b.onclick = async () => { try { const { data, error } = await sb.storage.from('concierge-docs').createSignedUrl(b.dataset.cdoc, 300); if (error) throw error; window.open(data.signedUrl, '_blank', 'noopener'); } catch (er) { fail(er); } });
  $$('[data-crev]').forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const dec = e.submitter?.value || 'approved';
    try { await q(sb.rpc('concierge_review', { p_id: f.dataset.crev, p_decision: dec, p_note: f.note.value.trim() || null, p_pct: f.pct.value === '' ? null : Number(f.pct.value) }));
      toast(dec === 'approved' ? 'Concierge aprobado' : dec === 'rejected' ? 'Alta rechazada' : 'Concierge suspendido'); render(); } catch (er) { fail(er); }
  });
  $$('[data-dmk]').forEach(x => x.onchange = async () => { try { await q(sb.from('destinations').update({ concierge_market: x.checked }).eq('id', x.dataset.dmk)); render(); } catch (er) { fail(er); x.checked = !x.checked; } });
  $$('[data-dop]').forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez: se verá en la web'; return; }
    try { await q(sb.from('destinations').update({ active: true, pending: false }).eq('id', b.dataset.dop)); toast('Ciudad abierta'); render(); } catch (er) { fail(er); }
  });
}

// ===== Portal del concierge =====
// «Avisar a dirección» (18 dic 2026): cualquier concierge o empleado puede despertar a dirección en una urgencia.
// La alarma llega al móvil con Pushover en prioridad de emergencia y se repite hasta confirmarla.
function sosBtn() {
  return `<div class="sos" id="sos"><button class="btn bad sm" type="button" data-sos>Avisar a dirección</button> <span class="mut small">Solo urgencias: suena en el móvil de dirección aunque esté en silencio o durmiendo.</span></div>`;
}
document.addEventListener('click', async e => {
  const open = e.target.closest?.('[data-sos]'), send = e.target.closest?.('[data-sos-send]'), cancel = e.target.closest?.('[data-sos-cancel]');
  const box = $('#sos'); if (!box) return;
  if (open) {
    box.innerHTML = `<form class="box form" id="sos-f" style="margin:0"><h2 style="margin-top:0">Avisar a dirección</h2>
      <label>¿Qué pasa? Cuéntalo en una o dos frases<textarea id="sos-m" maxlength="900" required placeholder="Ejemplo: no funcionan los pagos con tarjeta y hay un cliente esperando en recepción."></textarea></label>
      <p class="row"><button class="btn bad" type="button" data-sos-send>Enviar alarma</button> <button class="btn ghost" type="button" data-sos-cancel>Cancelar</button></p>
      <p class="mut small">Úsalo solo si no puede esperar a mañana. Para lo demás, escribe en Conversaciones.</p></form>`;
    $('#sos-m').focus();
  } else if (cancel) { box.outerHTML = sosBtn(); }
  else if (send) {
    const m = ($('#sos-m')?.value || '').trim(); if (m.length < 5) return toast('Cuenta brevemente qué pasa', true);
    send.disabled = true;
    try { await q(sb.rpc('raise_alert', { p_message: m })); box.innerHTML = '<p class="note" role="status">Alarma enviada. Dirección la recibirá en el móvil ahora mismo.</p>'; }
    catch (er) { fail(er); send.disabled = false; }
  }
});

async function viewConciergePortal(tab, seq) {
  if (needLogin()) return;
  if (!isConcierge()) { app.innerHTML = '<h1>Acceso restringido</h1><p class="mut">Esta zona es para los concierges de V Concierge.</p>'; return; }
  const c = S.conc; tab = tab || (c.kind === 'external' ? 'ofertas' : 'clientes');
  const T = [...(c.destination_id ? [['ofertas', 'Solicitudes de mi ciudad']] : []), ['clientes', 'Mis clientes'], ['mensajes', 'Mensajes'], ['solicitudes', 'Solicitudes'], ['reservas', 'Reservas'], ['ficha', 'Mi ficha']];
  const head = `<div class="row">${avatar(c, 1)}<h1 style="margin:0">${esc(c.name)}</h1></div><nav class="tabs" aria-label="Concierge">${T.map(([k, t]) => `<a href="#/concierge/${k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${sosBtn()}`;
  app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
  if (tab === 'ofertas') return conciergeMarket(head, c, seq);
  const asg = await q(sb.from('client_concierge').select('client_id,assigned_at').eq('concierge_id', c.id));
  const ids = asg.map(a => a.client_id);
  const [profs, bks, reqs, mems] = ids.length ? await Promise.all([
    q(sb.from('profiles').select('id,full_name,email,phone,lang').in('id', ids)),
    q(sb.from('bookings').select('*').in('client_id', ids).order('starts_at', { ascending: false })),
    q(sb.from('requests').select('*').or(`assigned_to.eq.${S.user.id},client_id.in.(${ids.join(',')})`).order('created_at', { ascending: false }).limit(200)),
    q(sb.from('memberships').select('user_id,status,plan_id').in('user_id', ids).eq('status', 'active'))]) :
    [[], [], await q(sb.from('requests').select('*').eq('assigned_to', S.user.id).order('created_at', { ascending: false })), []];
  if (seq !== renderSeq) return;
  const list = await loadCatalog();
  const who = id => profs.find(p => p.id === id);
  if (tab === 'mensajes') {
    const msgs = ids.length ? await q(sb.from('concierge_messages').select('client_id,body,created_at,sender_role').eq('concierge_id', c.id).order('created_at', { ascending: false }).limit(1000)) : [];
    if (seq !== renderSeq) return;
    const last = id => msgs.find(m => m.client_id === id);
    const order = [...profs].sort((a, b) => (last(b.id)?.created_at || '') .localeCompare(last(a.id)?.created_at || ''));
    const sel = S.chatWith && ids.includes(S.chatWith) ? S.chatWith : order[0]?.id;
    app.innerHTML = head + (profs.length ? `<div class="accwrap"><nav class="accnav" aria-label="Conversaciones">${order.map(p => { const l = last(p.id); return `<a href="#" data-cw="${esc(p.id)}"${p.id === sel ? ' aria-current="page"' : ''}>${esc(p.full_name || p.email)}${l ? `<br><span class="mut small">${esc(l.body.slice(0, 40))}</span>` : ''}</a>`; }).join('')}</nav>
      <section class="box"><h2>${esc(who(sel)?.full_name || who(sel)?.email || '')}</h2><div id="chat"></div></section></div>` : '<p class="note">Todavía no tienes clientes asignados. La plataforma te los asigna desde su panel.</p>');
    $$('[data-cw]').forEach(x => x.onclick = e => { e.preventDefault(); S.chatWith = x.dataset.cw; render(); });
    if (sel) await chatBox($('#chat'), sel, c.id, 'concierge');
  } else if (tab === 'clientes') {
    const up = bks.filter(b => ['requested', 'awaiting_payment', 'paid'].includes(b.status) && new Date(b.ends_at) > new Date());
    app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${ids.length}</b>clientes</div><div class="kpi"><b>${up.length}</b>reservas en curso</div><div class="kpi"><b>${reqs.filter(r => r.status === 'new').length}</b>solicitudes nuevas</div>
      <div class="kpi"><b>${eur(bks.filter(b => ['paid', 'completed'].includes(b.status)).reduce((a, b) => a + Number(b.total), 0))}</b>vendido a tus clientes</div></div>
      ${profs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Cliente</th><th>Contacto</th><th>Idioma</th><th>Membresía</th><th>Próxima reserva</th></tr></thead><tbody>
      ${profs.map(p => { const nx = up.filter(b => b.client_id === p.id).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0]; return `<tr><td>${esc(p.full_name || '—')}</td><td>${esc(p.email)}${p.phone ? '<br>' + esc(p.phone) : ''}</td><td>${esc((p.lang || 'es').toUpperCase())}</td>
        <td>${mems.some(m => m.user_id === p.id) ? st('active', { active: 'Miembro' }) : ''}</td><td>${nx ? `<a href="#/r/${esc(nx.id)}">${esc(fdate(nx.starts_at))}</a>` : ''}</td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="note">Todavía no tienes clientes asignados. La plataforma te los asigna desde su panel.</p>'}`;
  } else if (tab === 'solicitudes') {
    const TR = await loadTiers(reqs.map(r => r.client_id));
    if (seq !== renderSeq) return;
    app.innerHTML = head + `<p class="mut small">Orden de atención: V Beyond, V Black, V Corporate, V Select y, después, clientes sin suscripción.</p>` + (reqs.length ? reqOrder(reqs, TR).map(r => `<details class="box" style="margin-bottom:12px"><summary class="row" style="cursor:pointer"><b>${esc(r.ref)}</b> ${st(r.status, RST)}${reqTag(r, TR)} <span>${esc(r.name)}</span><span class="mut small">${esc(fdt(r.created_at))}</span></summary>
      <p style="white-space:pre-line;margin-top:12px">${esc(r.summary)}</p>${agRule(r)}<p class="mut small">${esc(r.email)}${r.phone ? ' · ' + esc(r.phone) : ''}</p>
      <p><a class="btn ghost sm" href="#/solicitud/${esc(r.id)}">Propuesta y viaje</a></p>
      <form class="grid2" data-rq="${esc(r.id)}"><label>Estado<select name="status">${Object.entries(RST).map(([k, t]) => `<option value="${k}"${k === r.status ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Precio final (€)<input name="final_price" type="number" step="0.01" value="${esc(r.final_price ?? '')}"></label>
      <label>Notas internas<textarea name="internal_notes">${esc(r.internal_notes)}</textarea></label>
      <div class="row"><button class="btn sm">Guardar</button></div></form></details>`).join('') : '<p class="mut">No tienes solicitudes.</p>');
    $$('[data-rq]').forEach(f => f.onsubmit = async ev => {
      ev.preventDefault(); const d = new FormData(f);
      try { await q(sb.from('requests').update({ status: d.get('status'), final_price: d.get('final_price') ? Number(d.get('final_price')) : null, internal_notes: d.get('internal_notes') || null }).eq('id', f.dataset.rq)); toast('Solicitud guardada'); }
      catch (e) { fail(e); }
    });
  } else if (tab === 'reservas') {
    app.innerHTML = head + (bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Cliente</th><th>Servicio</th><th>Fecha</th><th>Estado</th><th class="n">Total</th></tr></thead><tbody>
      ${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(who(b.client_id)?.full_name || b.client_name)}</td><td>${esc(tl(list.find(x => x.id === b.service_id)) || 'Servicio')}</td><td>${esc(fdate(b.starts_at))}</td><td>${st(b.status, BST)}</td><td class="n">${eur(b.total)}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="mut">Tus clientes todavía no tienen reservas.</p>');
  } else {
    app.innerHTML = head + `<form class="form" id="cff">
      <label>Cargo (español)<input id="cf-te" value="${esc(c.title_es)}"></label><label>Cargo (inglés)<input id="cf-tn" value="${esc(c.title_en)}"></label>
      <div class="grid2"><label>Email de contacto<input id="cf-m" type="email" value="${esc(c.email)}"></label><label>Teléfono<input id="cf-p" type="tel" value="${esc(c.phone)}"></label>
      <label>WhatsApp<input id="cf-w" type="tel" value="${esc(c.whatsapp)}"></label><label>Idiomas (separados por comas)<input id="cf-l" value="${esc((c.languages || []).join(', '))}"></label>
      <label>Zonas<input id="cf-z" value="${esc(c.zones)}"></label><label>Horario<input id="cf-h" value="${esc(c.schedule)}"></label></div>
      <label>Presentación (español)<textarea id="cf-be">${esc(c.bio_es)}</textarea></label><label>Presentación (inglés)<textarea id="cf-bn">${esc(c.bio_en)}</textarea></label>
      <button class="btn">Guardar</button><p class="mut small" style="margin-top:10px">Tus clientes ven esta ficha en «Mi concierge». Para cambiar la foto, escribe a la plataforma.</p></form>`;
    $('#cff').onsubmit = async ev => {
      ev.preventDefault(); const v = k => $('#' + k).value.trim() || null;
      try {
        await q(sb.from('concierges').update({ title_es: v('cf-te'), title_en: v('cf-tn'), email: v('cf-m'), phone: v('cf-p'), whatsapp: v('cf-w'), languages: ($('#cf-l').value || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean), zones: v('cf-z'), schedule: v('cf-h'), bio_es: v('cf-be'), bio_en: v('cf-bn') }).eq('id', c.id));
        await loadUser(); toast('Ficha guardada');
      } catch (e) { fail(e); }
    };
  }
}

// ===== Panel de empresa (agencias, hoteles y empresas que reservan para sus clientes) =====
// ----- Panel de empresa: colección privada (17 dic) -----
// Liquidaciones de la empresa (17 dic): su comisión, el suplemento de su colección y su parte de los gastos de cancelación
async function companySettlements(org, head, seq, cmgr) {
  const [bks0, pays, svcs, freq] = await Promise.all([
    q(sb.from('bookings').select('*').eq('company_id', org.id).in('status', ['paid', 'completed', 'cancelled', 'refunded']).order('starts_at')),
    q(sb.from('payouts').select('*').eq('provider_id', org.id).eq('kind', 'company')).catch(() => []),
    q(sb.from('services').select('id,title_es')).catch(() => []),
    q(sb.rpc('payout_frequency', { p_org: org.id })).catch(() => 'monthly')]);
  if (seq !== renderSeq) return;
  const svcName = id => svcs.find(x => x.id === id)?.title_es || '';
  const rows = companyRows(bks0, org.id), now = new Date();
  const open = rows.filter(r => !paidBy(pays, r) && dOf(r.starts_at.slice(0, 10)) < now);
  const wk = (freq || 'monthly') === 'weekly', nextTxt = wk ? fdate(ymd(addD(now, (3 - now.getDay() + 7) % 7))) : 'principios de ' + new Date(now.getFullYear(), now.getMonth() + 1, 1).toLocaleDateString(loc(), { month: 'long' });
  app.innerHTML = head + payAccHtml(org.id, !!cmgr) + payFreqBox(freq || 'monthly', cmgr, pays) + `<div class="kpis"><div class="kpi"><b>${eur(open.reduce((s, r) => s + r.provider_amount, 0))}</b>pendiente de cobrar (${open.length} ${open.length === 1 ? 'reserva ya realizada' : 'reservas ya realizadas'})</div>
      <div class="kpi"><b>${eur(rows.filter(r => paidBy(pays, r)).reduce((s, r) => s + r.provider_amount, 0))}</b>cobrado</div><div class="kpi"><b>${esc(nextTxt)}</b>próximo pago previsto</div></div>
    <p class="mut" style="max-width:720px">Lo que V Concierge paga a tu empresa: tu comisión por las reservas de tus clientes, el suplemento de tu colección privada y, si un cliente cancela con gastos, tu parte de esos gastos. Importes sin IVA.</p>
    ${open.length ? `<h2>Pendiente de cobrar</h2><div class="scroll"><table class="stack"><thead><tr><th>Reserva</th><th>Fecha</th><th>Servicio</th><th>Cliente</th><th class="n">Comisión</th><th class="n">Suplemento</th><th class="n">Para tu empresa</th></tr></thead><tbody>
      ${open.map(r => `<tr><td>${esc(r.ref)}</td><td>${esc(fdate(r.starts_at))}</td><td>${esc(svcName(r.service_id))}</td><td>${esc(r.client_name)}</td><td class="n">${eur(r._c)}</td><td class="n">${eur(r._mk)}</td><td class="n"><b>${eur(r.provider_amount)}</b></td></tr>`).join('')}
    </tbody></table></div>` : '<p class="note">No tienes nada pendiente de cobrar.</p>'}
    <p><button class="btn ghost sm" id="co-csv">Descargar todo en CSV</button></p>`;
  bindPayFreq(org.id);
  $('#co-csv')?.addEventListener('click', () => downloadCsv('liquidaciones-empresa.csv', CO_HEAD, coRows(rows, svcName)));
}
async function companyCollection(org, coll, collOn, cmgr, head, seq) {
  const [list, sel, fees] = await Promise.all([loadCatalog(), q(sb.from('collection_services').select('service_id,created_at,markup_pct').eq('org_id', org.id)),
    q(sb.from('collection_fees').select('*').eq('org_id', org.id).order('month', { ascending: false })).catch(() => [])]);
  const finv = fees.some(f => f.invoice_id) ? await q(sb.from('invoices').select('*').in('id', fees.filter(f => f.invoice_id).map(f => f.invoice_id))).catch(() => []) : [];
  if (seq !== renderSeq) return;
  const all = S.catalog || list;
  const own = coll.provider_org_id ? all.filter(s => s.provider_id === coll.provider_org_id) : [];
  const selIds = sel.map(x => x.service_id), picked = all.filter(s => selIds.includes(s.id));
  const slug = org.slug || org.id, link = `${location.origin}/h/${slug}`;
  const qrUrl = room => `${location.origin}/h/${slug}?q=${coll.qr_token}${room ? '&r=' + encodeURIComponent(room) : ''}`;
  const row = s => `<tr><td><a href="#/s/${esc(s.id)}">${esc(tl(s))}</a><br><span class="mut small">${esc(S.cats.find(c => c.id === s.category_id)?.name_es)} · ${esc(s.provider)}</span></td><td>${esc(priceTxt(s))}</td>`;
  app.innerHTML = head + `<div class="box" style="max-width:760px;margin-bottom:24px"><h3 style="margin-top:0">Tu colección privada ${collOn ? st('paid', { paid: 'Activa' }) : st('cancelled', { cancelled: 'Desactivada' })}</h3>
      <p class="small mut" style="margin:4px 0">${coll.active_from ? 'Desde el ' + esc(fdate(coll.active_from)) : ''}${coll.active_until ? ' · hasta el ' + esc(fdate(coll.active_until)) : ''}</p>
      <p class="small" style="margin:8px 0 0">Tus clientes invitados ven tu colección durante su estancia: tus propios servicios y los del catálogo de V Concierge que añadas aquí. Por los servicios del catálogo cobras tu comisión de colaborador, como siempre. La suscripción la activa V Concierge.</p></div>
    ${cmgr ? `<fieldset class="tgs" style="max-width:760px"><legend>Qué ven tus clientes</legend>
      <label class="tg"><input type="radio" name="csc" value="own"${coll.guest_scope !== 'own_plus' ? ' checked' : ''}><span>Solo mi colección</span></label>
      <label class="tg"><input type="radio" name="csc" value="own_plus"${coll.guest_scope === 'own_plus' ? ' checked' : ''}><span>Mi colección y todo el catálogo de V Concierge</span></label></fieldset>
      <p class="mut small" style="max-width:760px">Aunque elijas «Solo mi colección», tu recepción puede reservar cualquier servicio del catálogo para un cliente desde «Clientes → Reservar para él». En cada cliente puedes abrirle el catálogo completo.</p>` : ''}
    <h2>Tus servicios</h2>
    ${!coll.provider_org_id ? `<p class="note">Todavía no hay una cuenta de proveedor vinculada a tu colección. Publica tus servicios (spa, restaurante, traslados…) desde <a href="${provOrgs().length ? '#/panel/servicios' : '#/panel'}">${provOrgs().length ? 'tu panel de proveedor' : 'Publicar mis servicios'}</a> y avísanos para vincularla.</p>`
      : own.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Servicio</th><th>Precio</th></tr></thead><tbody>${own.map(s => row(s) + '</tr>').join('')}</tbody></table></div><p class="small"><a href="#/panel/servicios">Gestionar mis servicios</a></p>`
      : `<p class="mut">No tienes servicios publicados todavía. <a href="#/panel/servicios">Publicar un servicio</a></p>`}
    <h2>Del catálogo de V Concierge</h2>
    <div class="box" style="max-width:760px;margin-bottom:16px"><h3 style="margin-top:0">Suplemento del hotel</h3>
      <p class="small" style="margin:4px 0 10px">Puedes cobrar a tus clientes un suplemento sobre el precio de los servicios del catálogo de V Concierge, hasta el 60 %. Tus clientes ven siempre el precio final, con el suplemento incluido. V Concierge lo cobra con la reserva y te lo liquida cada mes, aparte de tu comisión de colaborador. No se aplica a tus propios servicios ni a las ofertas last minute.</p>
      ${cmgr ? `<div class="row" style="align-items:flex-end"><label style="margin:0">Suplemento general (%)<input id="mk-g" type="number" min="0" max="60" step="0.5" value="${esc(Number(coll.markup_pct || 0))}" style="width:120px;margin:0"></label> <button class="btn sm" type="button" id="mk-s">Guardar</button></div>` : `<p><b>${Number(coll.markup_pct || 0)} %</b> <span class="mut small">general</span></p>`}
      <p class="mut small" style="margin:8px 0 0">Ejemplo: con un 30 %, un yate de ${eur(1000)} se muestra a tu cliente a ${eur(1300)}; los ${eur(300)} son para el hotel. En cada servicio añadido puedes poner otro porcentaje; si lo dejas vacío, se aplica el general. Si un cliente cancela con gastos, la parte del suplemento que queda en esos gastos también es tuya.</p></div>
    ${picked.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Servicio</th><th>Precio de V Concierge</th><th>Suplemento %</th><th>Precio para tu cliente</th><th></th></tr></thead><tbody>${picked.map(s => { const own = sel.find(x => x.service_id === s.id)?.markup_pct; const p = Math.min(60, Number(own ?? coll.markup_pct ?? 0)); return row(s) + `<td>${cmgr ? `<input type="number" min="0" max="60" step="0.5" style="width:96px;margin:0" data-mks="${esc(s.id)}" value="${own != null ? esc(Number(own)) : ''}" placeholder="${esc(Number(coll.markup_pct || 0))}" aria-label="Suplemento de ${esc(tl(s))}">` : esc(p) + ' %'}</td><td>${s.price_unit === 'free' ? '—' : `<span>Desde</span> ${eur(Math.round(Number(s.price_from) * (100 + p)) / 100)}`}</td><td class="n">${cmgr ? `<button class="btn ghost sm" data-crm="${esc(s.id)}">Quitar</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="mut">Aún no has añadido servicios del catálogo.</p>'}
    ${cmgr ? `<div class="box" style="margin:16px 0;max-width:900px"><h3 style="margin-top:0">Añadir servicios del catálogo</h3>
      <div class="grid2"><label>Buscar<input id="cs-q" type="search" placeholder="Yate, chófer, mesa VIP…"></label><label>Categoría<select id="cs-c"><option value="">Todas</option>${S.cats.filter(c => all.some(s => s.category_id === c.id)).map(c => `<option value="${esc(c.id)}">${esc(c.name_es)}</option>`).join('')}</select></label></div>
      <div id="cs-r"></div></div>` : ''}
    <h2>Invitar a tus clientes</h2>
    <ol class="small" style="max-width:760px"><li>En «Clientes», guarda a tu cliente con su email y sus fechas de estancia y pulsa «Invitar».</li><li>Envíale este enlace (por WhatsApp, email o un QR en la habitación). Entra o se registra con ese mismo email.</li><li>Acepta la invitación y ve tu colección hasta el día de salida.</li></ol>
    <p class="row"><input id="cs-l" readonly value="${esc(link)}" style="max-width:420px;margin:0" aria-label="Enlace de tu colección"> <button class="btn sm" type="button" id="cs-cp">Copiar enlace</button></p>
    <h2>QR para las habitaciones</h2>
    <p class="small" style="max-width:760px">Con el QR, tus clientes ven tu colección al momento, sin registrarse. Para reservar entran con su email y confirman su habitación y su fecha de salida; desde ese momento aparecen en tus clientes y sus reservas, en tus reservas. Imprime una tarjeta por habitación o una general para recepción.</p>
    ${cmgr ? `<div class="box" style="max-width:760px"><label>Habitaciones (separadas por comas; rangos con guion, por ejemplo 101-110)<input id="qr-rooms" placeholder="101-110, 201, 202, Suite Mar"></label>
      <p class="row"><button class="btn sm" type="button" id="qr-print">Crear tarjetas para imprimir</button> <button class="btn sm ghost" type="button" id="qr-gen">Tarjeta general (sin habitación)</button> <button class="btn sm ghost" type="button" id="qr-rot">Cambiar el código de los QR</button></p>
      <p class="mut small">«Cambiar el código» invalida todas las tarjetas impresas: úsalo solo si un QR ha circulado fuera del hotel.</p></div>` : ''}
    <h2>Imagen de tu colección</h2>
    ${cmgr ? `<div class="box" style="max-width:760px"><div class="grid2"><label>Color de tu marca<input id="br-c" type="color" style="height:46px;padding:4px;cursor:pointer" value="${esc(hexOk(coll.brand_color) ? coll.brand_color : '#d4af5f')}"></label>
      <label>Logo (PNG, JPG o WEBP, máximo 1 MB)<input id="br-l" type="file" accept="image/png,image/jpeg,image/webp"></label></div>
      <div class="collhead" id="br-pv"${collStyle({ color: coll.brand_color })}>${collLogo({ logo: coll.logo_path })}<div><p class="eyebrow">Colección privada</p><h2 translate="no">${esc(org.trade_name)}</h2></div></div>
      <p class="row"><button class="btn sm" type="button" id="br-s">Guardar imagen</button>${coll.logo_path ? ' <button class="btn sm ghost" type="button" id="br-x">Quitar logo</button>' : ''}</p>
      <p class="mut small">Tus clientes ven tu logo y tu color en tu colección, en la página de invitación y en las tarjetas QR.</p></div>` : ''}
    <h2>Tu suscripción</h2>
    <p class="small">Cuota mensual: <b>${eur(coll.monthly_fee ?? 650)}</b> + IVA. La factura se emite al principio de cada mes; el primer y el último mes se cobran por los días de suscripción.</p>
    ${fees.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Mes</th><th>Periodo</th><th class="n">Cuota</th><th>Factura</th></tr></thead><tbody>${fees.map(f => { const i = finv.find(x => x.id === f.invoice_id); return `<tr><td>${esc(monthName(f.month.slice(0, 7)))}</td><td class="small">${esc(fdate(f.period_from))} – ${esc(fdate(f.period_to))}</td><td class="n">${eur(f.base)}</td><td>${i ? `${esc(i.code)} <button type="button" class="linkb small" data-ipdf="${esc(i.id)}">PDF</button>` : '<span class="mut small">Pendiente de emitir</span>'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="mut small">Todavía no hay cuotas.</p>'}`;
  bindInvBtns(finv, false);
  const expandRooms = txt => [...new Set(String(txt || '').split(',').flatMap(p => { p = p.trim(); const m = p.match(/^(\d{1,5})\s*-\s*(\d{1,5})$/); if (m) { const a = +m[1], b = +m[2]; if (b >= a && b - a <= 300) return Array.from({ length: b - a + 1 }, (_, i) => String(a + i)); } return p ? [p.slice(0, 20)] : []; }))].slice(0, 400);
  const printCards = rooms => {
    const w = window.open('', '_blank'); if (!w) { toast('Permite las ventanas emergentes para imprimir', true); return; }
    const col = hexOk(coll.brand_color) ? coll.brand_color : '#D4AF5F', tcol = lumOk(col) ? col : '#E6C988', logo = coll.logo_path ? pubUrl('org-logos', coll.logo_path) : '';
    const cards = rooms.map(r => `<div class="c"><div class="in">${logo ? `<img class="lg" src="${esc(logo)}" alt="">` : ''}<p class="eb">Colección privada</p><h1>${esc(org.trade_name)}</h1><div class="ru"></div>
      <p class="tx">Escanea para ver y reservar los servicios seleccionados para tu estancia.<br><span class="en">Scan to see and book the services selected for your stay.</span></p>
      <div class="qr">${qrSvg(qrUrl(r), 'QR ' + org.trade_name + (r ? ' ' + r : ''))}</div>${r ? `<p class="rm">Habitación · Room <b>${esc(r)}</b></p>` : ''}</div></div>`).join('');
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(org.trade_name)} · QR</title><link rel="stylesheet" href="${location.origin}/fonts/fonts.css">
<style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:'DM Sans',Arial,sans-serif}
.pg{width:210mm;display:flex;flex-wrap:wrap}.c{width:105mm;height:148.5mm;padding:6mm;page-break-inside:avoid}.in{height:100%;border:1px solid #ddd;border-radius:4mm;background:#0B0A08;color:#FBF8F1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8mm}
.lg{max-width:40mm;max-height:16mm;object-fit:contain;background:#fff;border-radius:2mm;padding:1.5mm;margin-bottom:5mm}.eb{letter-spacing:.28em;text-transform:uppercase;font-size:7.5pt;color:${tcol};font-weight:600;margin:0 0 3mm}
h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:20pt;line-height:1.1;margin:0 0 4mm}.ru{width:14mm;height:1px;background:${col};margin:0 0 4mm}.tx{font-size:8.5pt;line-height:1.5;color:#DCD3C2;margin:0 0 5mm}.en{color:#A99F8C}
.qr{width:42mm;height:42mm;background:#fff;padding:2mm;border-radius:2mm}.qr svg{width:100%;height:100%}.rm{margin:5mm 0 0;font-size:9pt;letter-spacing:.12em;text-transform:uppercase;color:${tcol}}.rm b{color:#fff;font-size:13pt;letter-spacing:.04em}
.bar{position:fixed;top:10px;right:10px}.bar button{background:${tcol};border:0;border-radius:99px;padding:10px 18px;font-weight:bold;cursor:pointer}@media print{.bar{display:none}}</style></head>
<body><div class="bar"><button type="button">PDF / Imprimir</button></div><div class="pg">${cards}</div></body></html>`);
    w.document.close(); w.document.querySelector('.bar button')?.addEventListener('click', () => w.print());
  };
  $('#qr-print')?.addEventListener('click', () => { const rs = expandRooms($('#qr-rooms').value); if (!rs.length) { toast('Escribe las habitaciones', true); return; } printCards(rs); });
  $('#qr-gen')?.addEventListener('click', () => printCards(['']));
  $('#qr-rot')?.addEventListener('click', async e => {
    const b = e.currentTarget; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez: las tarjetas impresas dejarán de valer'; return; }
    try { await q(sb.rpc('rotate_collection_qr', { p_org: org.id })); toast('Código cambiado: imprime las tarjetas nuevas'); render(); } catch (er) { fail(er); }
  });
  const pv = () => { const c = $('#br-c')?.value; if ($('#br-pv') && hexOk(c)) $('#br-pv').style.setProperty('--hc', c); };
  $('#br-c')?.addEventListener('input', pv);
  $('#br-s')?.addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      let path = coll.logo_path; const f = $('#br-l').files[0];
      if (f) {
        if (f.size > 1048576) throw new Error('El logo pesa más de 1 MB');
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) throw new Error('El logo tiene que ser PNG, JPG o WEBP');
        path = `${org.id}/logo-${Date.now()}.${f.type.split('/')[1].replace('jpeg', 'jpg')}`;
        const { error } = await sb.storage.from('org-logos').upload(path, f, { contentType: f.type, upsert: false }); if (error) throw error;
      }
      await q(sb.rpc('set_collection_brand', { p_org: org.id, p_color: $('#br-c').value, p_logo: path || null }));
      toast('Imagen guardada'); render();
    } catch (er) { b.disabled = false; fail(er); }
  });
  $('#br-x')?.addEventListener('click', async () => { try { await q(sb.rpc('set_collection_brand', { p_org: org.id, p_color: coll.brand_color, p_logo: null })); toast('Logo quitado'); render(); } catch (er) { fail(er); } });
  $$('input[name="csc"]').forEach(x => x.onchange = async () => { try { await q(sb.rpc('set_collection_scope', { p_org: org.id, p_scope: x.value })); toast('Guardado'); } catch (e) { fail(e); render(); } });
  if ($('#mk-s')) $('#mk-s').onclick = async () => {
    const v = Number($('#mk-g').value);
    if (!(v >= 0 && v <= 60)) return toast('El suplemento va del 0 al 60 %', true);
    try { await q(sb.rpc('set_collection_markup', { p_org: org.id, p_pct: v })); toast('Suplemento guardado'); render(); } catch (e) { fail(e); }
  };
  $$('[data-mks]').forEach(x => x.onchange = async () => {
    const raw = x.value.trim(), v = raw === '' ? null : Number(raw);
    if (v != null && !(v >= 0 && v <= 60)) return toast('El suplemento va del 0 al 60 %', true);
    try { await q(sb.rpc('set_collection_service_markup', { p_org: org.id, p_service: x.dataset.mks, p_pct: v })); toast(v == null ? 'Se aplica el suplemento general' : 'Suplemento guardado'); render(); } catch (e) { fail(e); }
  });
  $$('[data-crm]').forEach(x => x.onclick = async () => { try { await q(sb.from('collection_services').delete().eq('org_id', org.id).eq('service_id', x.dataset.crm)); toast('Quitado de tu colección'); render(); } catch (e) { fail(e); } });
  $('#cs-cp').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Enlace copiado'); } catch (e) { $('#cs-l').select(); } };
  const draw = () => {
    const box = $('#cs-r'); if (!box) return;
    const t = $('#cs-q').value.trim().toLowerCase(), c = $('#cs-c').value;
    const res = all.filter(s => s.provider_id !== coll.provider_org_id && !selIds.includes(s.id) && (!c || s.category_id === c)
      && (!t || [s.title_es, s.title_en, s.zone, s.provider].join(' ').toLowerCase().includes(t))).slice(0, 30);
    box.innerHTML = res.length ? `<div class="scroll"><table class="stack"><tbody>${res.map(s => row(s) + `<td class="n"><button class="btn sm" data-cad="${esc(s.id)}">Añadir</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">No hay más servicios con esa búsqueda.</p>';
    box.querySelectorAll('[data-cad]').forEach(x => x.onclick = async () => { x.disabled = true; try { await q(sb.from('collection_services').insert({ org_id: org.id, service_id: x.dataset.cad })); toast('Añadido a tu colección'); render(); } catch (e) { x.disabled = false; fail(e); } });
  };
  if ($('#cs-q')) { $('#cs-q').oninput = draw; $('#cs-c').onchange = draw; draw(); }
}

async function viewCompany(tab, seq) {
  if (needLogin()) return;
  const org = compOrgs()[0];
  if (!org) {
    app.innerHTML = `<h1>V Concierge para empresas</h1><p class="mut" style="max-width:680px">Para agencias, hoteles, gestores de villas y empresas que organizan viajes a sus clientes o a su equipo. Guarda tus clientes, reserva para ellos todo el catálogo y consigue condiciones especiales: descuento para tus clientes o comisión para tu empresa.</p>` + orgForm({}, {});
    $('#of').onsubmit = async ev => {
      ev.preventDefault(); const b = $('#of .btn'); b.disabled = true;
      try { await saveOrg(null, 'company'); await loadUser(); toast('Empresa dada de alta. La revisamos y te avisamos.'); location.hash = '#/empresa/clientes'; }
      catch (e) { fail(e); b.disabled = false; }
    };
    return;
  }
  tab = tab || 'resumen';
  const [acc, coll] = await Promise.all([orgAcc(org.id), q(sb.from('org_collections').select('*').eq('org_id', org.id).maybeSingle()).catch(() => null)]);
  if (seq !== renderSeq) return;
  const cmgr = ['owner', 'manager'].includes(org.member_role);
  const today = new Date().toISOString().slice(0, 10);
  const collOn = !!coll && coll.active && (!coll.active_from || coll.active_from <= today) && (!coll.active_until || coll.active_until >= today);
  const T = panelTabs('company', [['resumen', 'Resumen'], ...(coll ? [['coleccion', 'Colección privada']] : []), ['clientes', 'Clientes'], ['reservas', 'Reservas'], ['eventos', 'Eventos'], ['datos', 'Empresa y condiciones'], ...(cmgr ? [['liquidaciones', 'Liquidaciones'], ['contrato', 'Contrato']] : []), ...(org.member_role === 'owner' ? [['actividad', 'Registro de actividad']] : []), ['soporte', 'Soporte']], acc);
  if ((!S.office && hiddenTab('company', acc, tab)) || (['contrato', 'liquidaciones'].includes(tab) && !cmgr) || (tab === 'actividad' && org.member_role !== 'owner')) tab = 'resumen';
  const head = `<h1>${esc(org.trade_name)}</h1>${managerLine(acc)}
    ${org.status === 'pending' ? '<p class="note">Tu empresa está pendiente de aprobación. Ya puedes añadir tus clientes; podrás reservar para ellos cuando la aprobemos.</p>' : ''}
    ${org.status === 'suspended' ? '<p class="note">Tu empresa está suspendida. Escríbenos para reactivarla.</p>' : ''}
    <nav class="tabs" aria-label="Empresa">${T.map(([k, t]) => `<a href="#/empresa/${k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
  if (tab === 'actividad') { app.innerHTML = head + '<div id="actb"><p class="mut vc-load" role="status">Cargando…</p></div>'; return activityView($('#actb'), { org: org.id, orgName: org.trade_name }, seq); }
  if (tab === 'eventos') return eventsManager(org.id, head, seq, ['owner', 'manager'].includes(org.member_role));
  if (tab === 'soporte') { app.innerHTML = head + '<div id="spb"></div>'; return supportBox($('#spb'), org.id, seq); }
  if (tab === 'contrato') return orgContracts(org, head, seq, acc);
  if (tab === 'coleccion' && coll) return companyCollection(org, coll, collOn, cmgr, head, seq);
  if (tab === 'liquidaciones') return companySettlements(org, head, seq, cmgr);
  const [cls, bks, priv] = await Promise.all([
    q(sb.from('company_clients').select('*').eq('org_id', org.id).order('name')),
    q(sb.from('bookings').select('*').eq('company_id', org.id).order('starts_at', { ascending: false })),
    q(sb.from('organization_private').select('*').eq('org_id', org.id).maybeSingle())]);
  if (seq !== renderSeq) return;
  const list = await loadCatalog();
  const paid = bks.filter(b => ['paid', 'completed'].includes(b.status));
  const bookFor = c => { S.forClient = { id: c.id, name: c.name }; location.hash = '#/'; };
  if (tab === 'resumen') {
    app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${cls.length}</b>clientes</div><div class="kpi"><b>${bks.filter(b => ['requested', 'awaiting_payment', 'paid'].includes(b.status)).length}</b>reservas en curso</div>
      <div class="kpi"><b>${eur(paid.reduce((a, b) => a + Number(b.total), 0))}</b>reservado (pagado)</div><div class="kpi"><b>${eur(paid.reduce((a, b) => a + Number(b.discount_amount || 0), 0))}</b>ahorro para tus clientes</div>
      <div class="kpi"><b>${eur(paid.reduce((a, b) => a + Number(b.referral_amount || 0), 0))}</b>comisión para tu empresa</div>
      ${bks.some(b => Number(b.hotel_markup) || Number(b.fee_hotel)) ? `<div class="kpi"><b>${eur(paid.reduce((a, b) => a + Number(b.hotel_markup || 0), 0) + bks.filter(b => ['cancelled', 'refunded'].includes(b.status)).reduce((a, b) => a + Number(b.fee_hotel || 0), 0))}</b>suplementos de tu colección</div>` : ''}</div>
      <p><a class="btn" href="#/empresa/clientes">Reservar para un cliente</a></p>
      <div class="box feat-box" style="margin-top:24px"><h3 style="margin-top:0"><span class="feat">Destacado</span> ¿Tu empresa también ofrece servicios?</h3>
        <p style="margin:6px 0">Si tu hotel tiene spa, restaurante, traslados o actividades, publícalos en V Concierge y llega a nuestros clientes. Con un anuncio destacado, tu servicio sale el primero del catálogo y de su categoría durante los días que elijas.</p>
        <p style="margin:6px 0"><b>${eur(350)}</b> <b>+ IVA</b> <span class="mut">por anuncio y mes, o por días y semanas. Publicar un servicio no tiene coste fijo: V Concierge cobra su comisión solo por las reservas.</span></p>
        <p style="margin:10px 0 0"><a class="btn sm" href="${provOrgs().length ? '#/panel/servicios' : '#/panel'}">${provOrgs().length ? 'Destacar mis servicios' : 'Publicar mis servicios'}</a></p></div>`;
  } else if (tab === 'clientes') {
    const CST = { invited: 'Invitado', active: 'En la colección', declined: 'No aceptó' };
    const collCell = c => !collOn ? '' : `<td class="small">${c.collection_status ? st(c.collection_status === 'active' ? 'paid' : c.collection_status === 'invited' ? 'requested' : 'cancelled', { paid: CST.active, requested: CST.invited, cancelled: CST.declined }) : '<span class="mut">—</span>'}
        ${cmgr ? `<br>${c.collection_status === 'active' || c.collection_status === 'invited' ? `<button class="btn ghost sm" data-cinv="${esc(c.id)}" data-v="0">Quitar</button>` : `<button class="btn sm" data-cinv="${esc(c.id)}" data-v="1"${c.email ? '' : ' disabled title="Añade su email para invitarle"'}>Invitar</button>`}
        <label class="chk small" style="margin:6px 0 0"><input type="checkbox" data-cop="${esc(c.id)}"${c.open_catalog ? ' checked' : ''}>Catálogo completo</label>` : ''}</td>`;
    app.innerHTML = head + `${collOn ? `<p class="note small" style="max-width:760px">Colección privada activa: invita a tus clientes con su email. Cuando entren en V Concierge con ese email y acepten, verán tu colección durante su estancia (desde 7 días antes de la llegada hasta la salida). «Catálogo completo» le deja ver también todo el catálogo de V Concierge a ese cliente.</p>` : ''}
      ${cls.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Cliente</th><th>Contacto</th><th>Estancia y notas</th><th>Reservas</th>${collOn ? '<th>Colección</th>' : ''}<th></th></tr></thead><tbody>
      ${cls.map(c => `<tr><td>${esc([c.name, c.surname].filter(Boolean).join(' '))}${c.doc_number ? `<br><span class="mut small">${esc((c.doc_type || '').toUpperCase())} ···${esc(c.doc_number.slice(-3))}</span>` : ''}</td><td>${esc(c.email)}${c.phone ? '<br>' + esc(c.phone) : ''}</td><td class="small">${[c.room && `Hab. ${esc(c.room)}`, c.reference && `Ref. ${esc(c.reference)}`, c.stay_from && `${esc(fdate(c.stay_from))}${c.stay_to ? ' → ' + esc(fdate(c.stay_to)) : ''}`].filter(Boolean).join(' · ')}${c.notes ? `<br>${esc(c.notes)}` : ''}</td><td>${bks.filter(b => b.company_client_id === c.id).length}</td>${collCell(c)}
        <td class="n"><button class="btn sm" data-bf="${esc(c.id)}"${org.status === 'active' ? '' : ' disabled'}>Reservar para él</button> <button class="btn ghost sm" data-ed="${esc(c.id)}">Editar</button> <button class="btn ghost sm" data-del="${esc(c.id)}">Borrar</button></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="note">Añade tu primer cliente para reservar para él.</p>'}
      <form class="form" id="ccf" style="margin-top:24px" novalidate><fieldset><legend id="cc-t">Nuevo cliente</legend><input type="hidden" id="cc-id">
        <h3 class="small mut" style="margin:4px 0 8px">Datos personales</h3>
        <div class="grid2"><label>Nombre<input id="cc-n" required maxlength="140" autocomplete="off"></label><label>Apellidos<input id="cc-s" maxlength="140" autocomplete="off"></label>
          <label>Email<input id="cc-m" type="email" maxlength="254"></label><label>Teléfono<input id="cc-p" type="tel" maxlength="40" placeholder="+34 600 000 000"></label>
          <label>Nacionalidad<input id="cc-na" maxlength="60"></label><label>Fecha de nacimiento<input id="cc-bd" type="date" data-dp="birth" max="${new Date().toISOString().slice(0, 10)}" min="1900-01-01"></label>
          <label>Idioma preferido<select id="cc-l"><option value="">—</option>${LANGS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
          <label class="chk" style="align-self:end"><input type="checkbox" id="cc-wa">Acepta WhatsApp en este teléfono</label></div>
        <h3 class="small mut" style="margin:16px 0 8px">Documento de identidad</h3>
        <div class="grid2"><label>Tipo de documento<select id="cc-dt"><option value="">—</option><option value="dni">DNI</option><option value="nie">NIE</option><option value="pasaporte">Pasaporte</option><option value="otro">Otro documento oficial</option></select></label>
          <label>Número de documento<input id="cc-dn" maxlength="30" autocomplete="off" spellcheck="false"></label>
          <label>País de expedición<input id="cc-dc" maxlength="60"></label><label>Fecha de caducidad<input id="cc-de" type="date" data-dp="expiry"></label></div>
        <h3 class="small mut" style="margin:16px 0 8px">Estancia y referencia</h3>
        <div class="grid2"><label>Tu referencia (n.º de reserva o expediente)<input id="cc-r" maxlength="60"></label><label>N.º de habitación o suite<input id="cc-h" maxlength="20"></label>
          <label>Llegada<input id="cc-sf" type="date"></label><label>Salida<input id="cc-st" type="date"></label>
          <label>N.º de personas<input id="cc-g" type="number" min="1" max="99"></label><label>Dirección (opcional, para facturas)<input id="cc-a" maxlength="200"></label></div>
        <label>Notas (preferencias, alergias, ocasiones)<textarea id="cc-x" maxlength="2000"></textarea></label>
        <p class="mut small">Estos datos solo los ven tu empresa y V Concierge. Se usan para la reserva y, cuando la ley lo exige (por ejemplo, en alojamientos o alquiler de vehículos), para el registro de viajeros. Pide los datos del documento solo si el servicio los necesita.</p>
        <button class="btn">Guardar cliente</button></fieldset></form>`;
    $$('[data-bf]').forEach(x => x.onclick = () => bookFor(cls.find(c => c.id === x.dataset.bf)));
    $$('[data-cinv]').forEach(x => x.onclick = async () => {
      try { await q(sb.rpc('collection_invite', { p_cc: x.dataset.cinv, p_on: x.dataset.v === '1' })); toast(x.dataset.v === '1' ? 'Invitación preparada: comparte el enlace de tu colección con tu cliente' : 'Cliente quitado de la colección'); render(); } catch (e) { fail(e); }
    });
    $$('[data-cop]').forEach(x => x.onchange = async () => { try { await q(sb.from('company_clients').update({ open_catalog: x.checked }).eq('id', x.dataset.cop)); toast('Guardado'); } catch (e) { x.checked = !x.checked; fail(e); } });
    $$('[data-ed]').forEach(x => x.onclick = () => { const c = cls.find(y => y.id === x.dataset.ed); $('#cc-id').value = c.id; for (const [k, f] of CC_FIELDS) { const el = $('#' + k); if (el.type === 'checkbox') el.checked = !!c[f]; else el.value = c[f] ?? ''; } $('#cc-t').textContent = 'Editar cliente'; $('#cc-n').focus(); });
    $$('[data-del]').forEach(x => x.onclick = async () => {
      if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Pulsa otra vez para borrar'; return; }
      try { await q(sb.from('company_clients').delete().eq('id', x.dataset.del)); toast('Cliente borrado'); render(); } catch (e) { fail(e, 'No se puede borrar un cliente con reservas'); }
    });
    $('#ccf').onsubmit = async ev => {
      ev.preventDefault(); const v = k => $('#' + k).value.trim() || null;
      if (!v('cc-n')) { toast('Escribe el nombre del cliente', true); return; }
      if (v('cc-m') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('cc-m'))) { toast('Escribe un email válido', true); return; }
      const dt = v('cc-dt'), dn = v('cc-dn') && v('cc-dn').toUpperCase().replace(/[\s-]/g, '');
      if (dn && !dt) { toast('Elige el tipo de documento', true); return; }
      if (dn && dt === 'dni' && !dniOk(dn)) { toast('El DNI no es válido: revisa los números y la letra', true); return; }
      if (dn && dt === 'nie' && !dniOk(dn.replace(/^X/, '0').replace(/^Y/, '1').replace(/^Z/, '2'))) { toast('El NIE no es válido: revisa la letra inicial, los números y la letra final', true); return; }
      if (v('cc-sf') && v('cc-st') && v('cc-st') < v('cc-sf')) { toast('La salida no puede ser antes de la llegada', true); return; }
      const row = { org_id: org.id };
      for (const [k, f] of CC_FIELDS) { const el = $('#' + k); row[f] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value ? Number(el.value) : null) : v(k); }
      row.doc_number = dn || null;
      try { if (v('cc-id')) await q(sb.from('company_clients').update(row).eq('id', v('cc-id'))); else await q(sb.from('company_clients').insert({ ...row, created_by: S.user.id })); toast('Cliente guardado'); render(); } catch (e) { fail(e); }
    };
  } else if (tab === 'reservas') {
    app.innerHTML = head + (bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Referencia</th><th>Cliente</th><th>Servicio</th><th>Fecha</th><th>Estado</th><th class="n">Total</th><th class="n">Comisión</th>${bks.some(b => Number(b.hotel_markup)) ? '<th class="n">Suplemento</th>' : ''}<th class="n">Acciones</th></tr></thead><tbody>
      ${bks.map(b => `<tr><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a></td><td>${esc(b.client_name)}</td><td>${esc(tl(list.find(x => x.id === b.service_id)) || 'Servicio')}</td><td>${esc(fdate(b.starts_at))}</td><td>${st(b.status, BST)}</td><td class="n">${eur(b.total)}</td><td class="n">${eur(b.referral_amount || 0)}</td>${bks.some(x => Number(x.hotel_markup)) ? `<td class="n">${Number(b.hotel_markup) ? eur(['cancelled', 'refunded'].includes(b.status) ? b.fee_hotel || 0 : b.hotel_markup) : ''}</td>` : ''}${bookActCell(b, 'company')}</tr>`).join('')}
      </tbody></table></div>` : '<p class="mut">Todavía no has reservado para tus clientes.</p>');
    bindBookActs('company');
  } else {
    // Rappel de colaborador (17 dic): 2 % por proveedor sobre las ventas que la empresa le trajo
    const crs0 = await q(sb.from('collab_rappels').select('*').eq('company_id', org.id).order('year', { ascending: false })).catch(() => []);
    const pn = crs0.length ? await q(sb.from('organizations').select('id,trade_name').in('id', [...new Set(crs0.map(r => r.provider_id))])).catch(() => []) : [];
    const crs = crs0.map(r => ({ ...r, prov: pn.find(o => o.id === r.provider_id)?.trade_name || '' }));
    if (seq !== renderSeq) return;
    app.innerHTML = head + `<div class="box" style="margin-bottom:24px;max-width:640px"><h3 style="margin-top:0">Tus condiciones</h3>
      <div class="tot"><span>Descuento para tus clientes</span><span>${Number(priv?.client_discount_pct || 0)} %</span></div>
      <div class="tot"><span>Comisión para tu empresa</span><span>${priv?.referral_mode === 'pct' ? Number(priv?.referral_pct || 0) + ' %' : priv?.referral_mode === 'thirds' ? 'Un tercio de la ganancia neta' : priv?.referral_mode === 'external' ? 'El 50 % de la ganancia neta de V Concierge en cada reserva de tus clientes' : Number(priv?.referral_pct ?? 10) + ' % <span>de cada reserva del catálogo (nunca más de la mitad de lo que gana V Concierge); con la colección privada activa, el 50 % de la ganancia neta</span>'}</span></div>
      <div class="tot"><span>Rappel anual de colaborador</span><span>${priv?.collab_rappel_pct != null ? Number(priv.collab_rappel_pct) + ' %' : 'La mitad del rappel que paga cada proveedor por tus clientes'}</span></div>
      <p class="mut small" style="margin:10px 0 0">Las fija V Concierge. Se aplican a las reservas que haces para tus clientes (no a las ofertas last minute, salvo la comisión). La comisión se liquida cada mes por las reservas pagadas. El rappel se calcula en enero, por cada proveedor, sobre las ventas netas del año anterior que le trajiste (reservas completadas, sin IVA ni devoluciones), y se paga en cuanto el proveedor abona su rappel a V Concierge.</p></div>${crs.length ? `<div class="box" style="margin-bottom:24px;max-width:640px"><h3 style="margin-top:0">Tu rappel anual</h3>${crs.map(r => `<div class="tot"><span>${r.year} · ${esc(r.prov)} · ${eur(r.net_sales)} × ${esc(r.pct)} %</span><span>${eur(r.amount)} · ${r.status === 'paid' ? 'Pagado' : 'Pendiente'}</span></div>`).join('')}</div>` : ''}` + orgForm(org, priv || {});
    $('#of').onsubmit = async ev => { ev.preventDefault(); try { await saveOrg(org.id, 'company'); toast('Datos guardados'); await loadUser(); render(); } catch (e) { fail(e); } };
  }
}

// ===== Conversaciones cliente ↔ concierge (V Concierge recibe copia de todo) =====
const CHAT_NOTE = 'Esta conversación queda registrada en V Concierge, que recibe una copia de cada mensaje. Las reservas y los pagos se hacen siempre a través de la plataforma.';
const ROLE = { client: 'Cliente', concierge: 'Concierge', admin: 'V Concierge' };
function chatHtml(msgs, me, adm) {
  return msgs.length ? msgs.map(m => `<div class="msg${m.sender_role === me ? ' me' : ''}${adm && m.flagged ? ' flag' : ''}"><small>${esc(ROLE[m.sender_role])} · ${esc(fdt(m.created_at))}</small>${esc(m.body)}${adm && m.flagged ? `<small class="err">Alerta: ${esc(m.flag_reason)}</small>` : ''}</div>`).join('') : '<p class="mut small">Aún no hay mensajes.</p>';
}
async function chatBox(el, clientId, conciergeId, me) {
  const adm = me === 'admin';
  const draw = async () => {
    const msgs = await q(sb.from('concierge_messages').select('*').eq('client_id', clientId).order('created_at').limit(500));
    el.innerHTML = `<div class="msgs">${chatHtml(msgs, me, adm)}</div>
      <form class="chatf"><label>${adm ? 'Escribir como V Concierge' : 'Escribe un mensaje'}<textarea required maxlength="4000"></textarea></label><button class="btn sm">Enviar</button></form>
      <p class="mut small" style="margin-top:10px">${CHAT_NOTE}</p>`;
    const ms = $('.msgs', el); ms.scrollTop = ms.scrollHeight;
    $('.chatf', el).onsubmit = async ev => {
      ev.preventDefault(); const ta = $('textarea', el), b = $('.chatf .btn', el); b.disabled = true;
      try { await q(sb.from('concierge_messages').insert({ client_id: clientId, concierge_id: conciergeId, body: ta.value.trim() })); await draw(); }
      catch (e) { fail(e); b.disabled = false; }
    };
  };
  el.dataset.chat = clientId; el.__draw = draw;
  await draw();
}
async function adminChats(head, seq) {
  const [msgs, cons, profs] = await Promise.all([
    q(sb.from('concierge_messages').select('*').order('created_at', { ascending: false }).limit(2000)),
    q(sb.from('concierges').select('id,name')), q(sb.from('profiles').select('id,full_name,email').limit(2000))]);
  if (seq !== renderSeq) return;
  const threads = [...new Set(msgs.map(m => m.client_id))].map(id => ({ id, msgs: msgs.filter(m => m.client_id === id) }));
  const flags = msgs.filter(m => m.flagged).length;
  const only = S.chatFlags;
  const shown = threads.filter(t => !only || t.msgs.some(m => m.flagged));
  app.innerHTML = head + `<p class="mut" style="max-width:720px">Todas las conversaciones entre clientes y concierges. Cada mensaje llega también por email a ${esc(CONTACT.email || 'V Concierge')}. Se marcan con alerta los mensajes con teléfonos, emails, cuentas bancarias o menciones a pagar fuera de la plataforma (Bizum, efectivo, transferencia, WhatsApp…).</p>
    <div class="kpis"><div class="kpi"><b>${threads.length}</b>conversaciones</div><div class="kpi"><b>${msgs.length}</b>mensajes</div><div class="kpi"><b>${flags}</b>mensajes con alerta</div></div>
    <label class="chk"><input type="checkbox" id="cv-f"${only ? ' checked' : ''}>Ver solo conversaciones con alerta</label>
    ${shown.length ? shown.map(t => { const p = profs.find(x => x.id === t.id), cn = cons.find(x => x.id === t.msgs[0].concierge_id), nf = t.msgs.filter(m => m.flagged).length;
      return `<details class="box" style="margin-bottom:12px"><summary class="row" style="cursor:pointer"><b>${esc(p?.full_name || p?.email || 'Cliente')}</b> <span class="mut small">${esc(cn?.name || 'Concierge')} · ${t.msgs.length} mensajes · ${esc(fdt(t.msgs[0].created_at))}</span> ${nf ? `<span class="st cancelled">${nf} con alerta</span>` : ''}</summary>
        <div data-th="${esc(t.id)}" data-con="${esc(t.msgs[0].concierge_id)}" style="margin-top:12px"></div></details>`; }).join('') : '<p class="mut">No hay conversaciones.</p>'}`;
  $('#cv-f').onchange = e => { S.chatFlags = e.target.checked; render(); };
  $$('details').forEach(d => d.addEventListener('toggle', () => { const el = $('[data-th]', d); if (d.open && !el.dataset.chat) chatBox(el, el.dataset.th, el.dataset.con, 'admin'); }));
}

// ===== App instalable y entradas sin conexión =====
let installEvt = null;
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// En la demostración nunca se leen ni se guardan datos reales de este navegador (entradas con nombres)
const savedTickets = () => { if (DEMO) return {}; try { return JSON.parse(localStorage.getItem('vc_tickets') || '{}'); } catch (e) { return {}; } };
function saveTicketsOffline(o, e, tks) {
  if (DEMO) return;
  try {
    const all = savedTickets();
    all[o.id] = { ref: o.ref, saved: Date.now(), event: { title_es: e.title_es, title_en: e.title_en, starts_at: e.starts_at, venue: e.venue },
      tickets: tks.map(t => ({ code: t.code, holder_name: t.holder_name, status: t.status, type: { name_es: t.type?.name_es, name_en: t.type?.name_en } })) };
    const keep = Object.entries(all).sort((a, b) => new Date(b[1].event.starts_at) - new Date(a[1].event.starts_at)).slice(0, 30);
    localStorage.setItem('vc_tickets', JSON.stringify(Object.fromEntries(keep)));
  } catch (er) { /* sin almacenamiento */ }
}
function viewSavedTickets() {
  const all = Object.entries(savedTickets()).filter(([, x]) => new Date(x.event.starts_at).getTime() > Date.now() - 2 * 864e5)
    .sort((a, b) => new Date(a[1].event.starts_at) - new Date(b[1].event.starts_at));
  app.innerHTML = `<h1>Entradas guardadas</h1><p class="mut" style="max-width:640px">Estas entradas están guardadas en este dispositivo y se ven aunque no tengas conexión. Para ver cambios recientes (nombres, devoluciones), abre «Mis entradas» con conexión.</p>
    ${all.length ? all.map(([id, x]) => `<h2 style="margin-top:22px">${esc(etl(x.event))}</h2><div class="tks">${x.tickets.map(t => ticketCard(t, x.event, { ref: x.ref })).join('')}</div>`).join('') : '<p class="note">No hay entradas guardadas en este dispositivo. Abre un pedido pagado con conexión y quedará guardado.</p>'}`;
}
function offlineBar() {
  let el = $('#offline'); if (!el) { el = document.createElement('div'); el.id = 'offline'; el.className = 'wrap'; $('main').prepend(el); }
  el.innerHTML = navigator.onLine === false ? `<div class="cityb imp" role="status"><div><b>Sin conexión.</b> <span>Puedes ver tus entradas guardadas.</span> <a href="#/entradas-guardadas">Ver entradas</a></div></div>` : '';
}

// ===== Eventos y entradas =====
const EST = { draft: 'Borrador', pending_review: 'En revisión', published: 'Publicado', cancelled: 'Cancelado' };
const OSTAT = { awaiting_payment: 'Pendiente de pago', paid: 'Pagado', cancelled: 'Cancelado', refunded: 'Reembolsado' };
const TSTAT = { pending: 'Pendiente de pago', valid: 'Válida', used: 'Usada', cancelled: 'Anulada' };
const OCLS = { awaiting_payment: 'awaiting_payment', paid: 'paid', cancelled: 'cancelled', refunded: 'refunded', pending: 'awaiting_payment', valid: 'paid', used: 'completed', draft: 'requested', pending_review: 'requested', published: 'paid' };
const st2 = (k, map) => `<span class="st ${esc(OCLS[k] || k)}">${esc(map[k] || k)}</span>`;
const etl = e => lx(e, 'title');
const edl = e => lx(e, 'description');
const ttl = t => (getLang() !== 'es' && t?.name_en) || t?.name_es || '';
const evImg = e => e.image_path ? `<img src="${esc(pubUrl('service-media', e.image_path))}" alt="${esc(etl(e))}" loading="lazy">` : `<svg viewBox="0 0 40 30" aria-hidden="true"><rect width="40" height="30" fill="#1d1810"/><path d="M8 22l7-9 5 6 4-4 8 7z" fill="#3a2f1c"/><circle cx="29" cy="9" r="3" fill="#d4af5f"/></svg>`;
async function viewEvents(seq) {
  const evs = await q(sb.from('events').select(EVT_COLS).eq('status', 'published').eq('destination_id', DESTINATION).gt('starts_at', new Date(Date.now() - 6 * 3600e3).toISOString()).order('starts_at'));
  const types = evs.length ? await q(sb.from('ticket_types').select('event_id,price').in('event_id', evs.map(e => e.id))) : [];
  if (seq !== renderSeq) return;
  const from = id => { const p = types.filter(t => t.event_id === id).map(t => Number(t.price)); return p.length ? Math.min(...p) : null; };
  app.innerHTML = `<h1>Eventos</h1><p class="mut" style="max-width:680px">Las fiestas, cenas y conciertos más exclusivos de Ibiza. Asegura tus entradas y llévalas en el móvil, cada una con su código QR.</p>
    ${evs.length ? `<div class="cards">${evs.map(e => { const f = from(e.id); return `<a class="card" href="#/ev/${esc(e.id)}"><div class="ph">${evImg(e)}</div><div class="cb">
      <span class="mut small">${esc(fdt(e.starts_at))}${e.venue ? ' · ' + esc(e.venue) : ''}</span><h3>${esc(etl(e))}</h3>
      <span class="price">${f === null ? '' : f === 0 ? 'Entrada gratuita' : `Desde ${eur(f)}`}</span></div></a>`; }).join('')}</div>` : '<p class="note">Ahora mismo no hay eventos a la venta. Vuelve pronto.</p>'}`;
}
async function viewEvent(id, seq) {
  const e = await q(sb.from('events').select(EVT_COLS).eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!e) { app.innerHTML = '<h1>Evento no disponible</h1><p><a href="#/eventos">Ver eventos</a></p>'; return; }
  const [types, av] = await Promise.all([q(sb.from('ticket_types').select('*').eq('event_id', id).order('sort').order('price')), q(sb.rpc('ticket_availability', { p_event: id }))]);
  if (seq !== renderSeq) return;
  const left = tid => av.find(a => a.type_id === tid)?.available ?? 0;
  const onSale = e.status === 'published' && new Date(e.ends_at || new Date(e.starts_at).getTime() + 6 * 3600e3) > new Date();
  app.innerHTML = `<p><a href="#/eventos">← Eventos</a></p>
  <div class="cols"><div>
    <div class="ph" style="border-radius:12px;margin-bottom:18px">${evImg(e)}</div>
    <span class="mut">${esc(fdt(e.starts_at))}${e.ends_at ? ' – ' + esc(fdt(e.ends_at)) : ''}</span>
    <h1>${esc(etl(e))}</h1>
    ${e.status === 'cancelled' ? '<p class="note">Este evento se ha cancelado. Si tenías entradas, te devolvemos el importe.</p>' : ''}
    ${e.status !== 'published' && e.status !== 'cancelled' ? `<p class="note">Este evento no está publicado (${esc(EST[e.status])}). Solo lo ves tú.</p>` : ''}
    ${e.venue || e.address ? `<p><b>${esc(e.venue || '')}</b>${e.address ? '<br><span class="mut">' + esc(e.address) + '</span>' : ''}</p>` : ''}
    <p style="white-space:pre-line">${esc(edl(e))}</p>
  </div>
  <form class="box" id="tf"><h2>Entradas</h2>
    ${types.length ? types.map(t => { const l = left(t.id), off = !onSale || l <= 0 || (t.sales_end && new Date(t.sales_end) < new Date()); return `<div class="tot" style="align-items:center"><span><b>${esc(ttl(t))}</b><br><span class="mut small">${Number(t.price) ? eur(t.price) : 'Gratis'}${off ? ' · ' + (l <= 0 ? 'Agotadas' : 'No disponible') : l <= 10 ? ` · Quedan ${l}` : ''}</span></span>
      <input type="number" class="tq" data-t="${esc(t.id)}" data-p="${Number(t.price)}" min="0" max="${Math.min(l, e.max_per_order)}" value="0" style="width:80px;margin:0" aria-label="Cantidad de ${esc(ttl(t))}"${off ? ' disabled' : ''}></div>`; }).join('') : '<p class="mut small">Todavía no hay entradas a la venta.</p>'}
    <div id="holders"></div>
    <div class="tot big"><span>Total</span><span id="tt">${eur(0)}</span></div>
    <button class="btn" id="tb" disabled>Comprar entradas</button>
    <p class="mut small" style="margin-top:10px">Máximo ${e.max_per_order} entradas por compra. Recibirás un código QR por entrada.</p>
  </form></div>`;
  // Entradas que solo se venden en la web del club (16 dic): agencia o enlace con nuestro código
  if (e.external_mode && onSale) extBooking(e, true);
  const draw = () => {
    const q2 = $$('.tq').map(x => ({ id: x.dataset.t, n: Math.max(0, Math.min(Number(x.max), Number(x.value) || 0)), p: Number(x.dataset.p), name: x.closest('.tot').querySelector('b').textContent }));
    const n = q2.reduce((a, x) => a + x.n, 0), tot = q2.reduce((a, x) => a + x.n * x.p, 0);
    $('#tt').textContent = eur(tot); $('#tb').disabled = !n || n > e.max_per_order;
    const old = $$('.hn').map(x => x.value);
    let k = 0; $('#holders').innerHTML = n ? `<fieldset><legend>Nombre en cada entrada</legend>${q2.flatMap(x => Array.from({ length: x.n }, () => { const i = k++; return `<label>${esc(x.name)} ${i + 1}<input class="hn" maxlength="120" value="${esc(old[i] ?? (i === 0 ? S.profile?.full_name || '' : ''))}"></label>`; })).join('')}</fieldset>` : '';
  };
  $$('.tq').forEach(x => x.oninput = draw);
  $('#tf').onsubmit = async ev => {
    ev.preventDefault(); if (needLogin()) return;
    const items = $$('.tq').map(x => ({ type_id: x.dataset.t, qty: Number(x.value) || 0 })).filter(x => x.qty > 0);
    const b = $('#tb'); b.disabled = true;
    try { const o = await q(sb.rpc('buy_tickets', { p_event: e.id, p_items: items, p_holders: $$('.hn').map(x => x.value.trim()) })); location.hash = '#/pedido/' + o.id; if (o.status === 'paid') setTimeout(celebrate, 400); }
    catch (er) { fail(er); b.disabled = false; }
  };
}
function ticketCard(t, e, o) {
  const live = ['valid', 'used'].includes(t.status);
  return `<article class="tk">${live ? qrSvg(t.code, 'QR de la entrada ' + t.code) : '<div class="qr qroff">QR</div>'}
    <div><span class="mut small">${esc(etl(e))}</span><h3 style="margin:2px 0 6px">${esc(ttl(t.type))}</h3>
    <p style="margin:0 0 4px"><b>${esc(t.holder_name || '')}</b></p>
    <p class="small" style="margin:0 0 4px">${esc(fdt(e.starts_at))}${e.venue ? ' · ' + esc(e.venue) : ''}</p>
    <p class="small" style="margin:0"><code>${esc(t.code)}</code> · ${st2(t.status, TSTAT)} · ${esc(o.ref)}</p></div></article>`;
}
async function viewOrder(id, seq) {
  if (needLogin()) return;
  const o = await q(sb.from('ticket_orders').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!o) { app.innerHTML = '<h1>Pedido no encontrado</h1>'; return; }
  const [e, tks, types, cred] = await Promise.all([q(sb.from('events').select(EVT_COLS).eq('id', o.event_id).maybeSingle()), q(sb.from('tickets').select('*').eq('order_id', id).order('created_at')),
    q(sb.from('ticket_types').select('*').eq('event_id', o.event_id)), o.buyer_id === S.user.id && o.status === 'awaiting_payment' ? q(sb.from('member_credit').select('amount').eq('user_id', S.user.id)) : []]);
  if (seq !== renderSeq) return;
  tks.forEach(t => t.type = types.find(x => x.id === t.type_id));
  if (o.buyer_id === S.user.id && o.status === 'paid') saveTicketsOffline(o, e, tks);
  const mine = o.buyer_id === S.user.id, due = Math.round((Number(o.total) - Number(o.credit_used || 0)) * 100) / 100, bal = cred.reduce((a, c) => a + Number(c.amount), 0);
  app.innerHTML = `<p class="noprint"><a href="${mine ? '#/cuenta/entradas' : 'javascript:history.back()'}">← Volver</a></p>
    <div class="noprint"><span class="mut">Pedido ${esc(o.ref)}</span><h1>${esc(etl(e))}</h1><p>${st2(o.status, OSTAT)}</p>
    ${o.status === 'awaiting_payment' && mine ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Falta el pago</h3><p class="mut small">Tus entradas quedan reservadas mientras pagas.</p>${PAYSAFE}
      <div class="row"><button class="btn" id="opay">Pagar ${eur(due)}</button>${bal > 0 ? `<button class="btn ghost" id="ocred">Usar mi saldo (${eur(Math.min(bal, due))})</button>` : ''}<button class="btn bad" id="ocan">Cancelar pedido</button></div></div>` : ''}
    <div class="box" style="margin-bottom:18px"><div class="tot"><span>Fecha</span><span>${esc(fdt(e.starts_at))}</span></div>${e.venue ? `<div class="tot"><span>Lugar</span><span>${esc(e.venue)}</span></div>` : ''}
      <div class="tot"><span>Entradas</span><span>${tks.length}</span></div><div class="tot big"><span>Total</span><span>${eur(o.total)}</span></div>
      ${Number(o.credit_used) ? `<div class="tot"><span>Pagado con saldo V Concierge</span><span>−${eur(o.credit_used)}</span></div>` : ''}</div>
    ${o.status === 'paid' ? '<div class="row" style="margin-bottom:14px"><button class="btn ghost sm" id="oprint">Imprimir o guardar en PDF</button></div>' : ''}</div>
    <div class="tks">${tks.map(t => ticketCard(t, e, o)).join('')}</div>
    ${mine && ['awaiting_payment', 'paid'].includes(o.status) ? `<form class="form noprint" id="hnf" style="margin-top:18px"><fieldset><legend>Nombres de las entradas</legend>${tks.filter(t => t.status !== 'used').map(t => `<label>${esc(ttl(t.type))} · ${esc(t.code)}<input data-hn="${esc(t.id)}" maxlength="120" value="${esc(t.holder_name || '')}"></label>`).join('')}<button class="btn ghost sm">Guardar nombres</button></fieldset></form>` : ''}
    <p class="mut small noprint" style="margin-top:14px">Enseña el QR de cada entrada en la puerta. Cada código vale una sola vez.</p>`;
  $('#oprint')?.addEventListener('click', () => window.print());
  $('#opay')?.addEventListener('click', async ev => {
    const b = ev.currentTarget; b.disabled = true;
    try {
      if (payBlocked()) throw new Error(NOPAY);
      const { data, error } = await sb.functions.invoke('stripe-checkout', { body: { order_id: o.id, lang: getLang() } });
      if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (x) { /* sin detalle */ } throw new Error(m); }
      if (!data?.url) throw new Error('No se ha podido abrir el pago'); location.href = data.url;
    } catch (er) { fail(er); b.disabled = false; }
  });
  $('#ocred')?.addEventListener('click', async () => { try { const r = await q(sb.rpc('apply_credit_order', { p_order: o.id, p_amount: Math.min(bal, due) })); if (r.status === 'paid') celebrate(); else toast('Saldo aplicado'); render(); } catch (er) { fail(er); } });
  $('#ocan')?.addEventListener('click', async ev => { const b = ev.currentTarget; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez para cancelar'; return; } try { await q(sb.rpc('cancel_ticket_order', { p_order: o.id })); toast('Pedido cancelado'); render(); } catch (er) { fail(er); } });
  $('#hnf')?.addEventListener('submit', async ev => { ev.preventDefault(); try { for (const x of $$('[data-hn]')) await q(sb.from('tickets').update({ holder_name: x.value.trim() || null }).eq('id', x.dataset.hn)); toast('Nombres guardados'); render(); } catch (er) { fail(er); } });
}

// Gestión de eventos: proveedor o empresa (orgId) o plataforma (null)
async function eventsManager(orgId, head, seq, canEdit) {
  const adm = orgId === null;
  let eq = sb.from('events').select(EVT_COLS).order('starts_at', { ascending: false });
  if (!adm) eq = eq.eq('org_id', orgId);
  const evs = await q(eq);
  if (adm) { const com = await q(sb.rpc('admin_commissions')); evs.forEach(e => { e.commission_pct = com.events?.[e.id] ?? 10; }); }
  const ids = evs.map(e => e.id);
  const [types, orders, orgs] = await Promise.all([ids.length ? q(sb.from('ticket_types').select('*').in('event_id', ids)) : [], ids.length ? q(sb.from('ticket_orders').select('*').in('event_id', ids).order('created_at', { ascending: false })) : [], adm ? q(sb.from('organizations').select('id,trade_name')) : []]);
  const tks = ids.length ? await q(sb.from('tickets').select('event_id,status').in('event_id', ids)) : [];
  if (seq !== renderSeq) return;
  const cap = id => types.filter(t => t.event_id === id).reduce((a, t) => a + t.quantity, 0);
  const sold = id => tks.filter(t => t.event_id === id && t.status !== 'cancelled').length, inside = id => tks.filter(t => t.event_id === id && t.status === 'used').length;
  const rev = id => orders.filter(o => o.event_id === id && o.status === 'paid').reduce((a, o) => a + Number(o.total), 0);
  const key = adm ? 'plataforma' : orgId;
  app.innerHTML = head + `${canEdit ? `<p><a class="btn" href="#/organizar/${key}/nuevo">Crear evento</a></p>` : ''}
    ${adm ? '<p class="mut" style="max-width:720px">Todos los eventos. Los de las empresas llegan «En revisión»: publícalos o devuélvelos a borrador. La comisión de cada evento (10 % por defecto) solo la cambia la plataforma.</p>' : '<p class="mut" style="max-width:720px">Crea tus eventos y tipos de entrada. Al enviarlos a revisión, V Concierge los publica. En la puerta, usa «Control de acceso» para escanear los QR.</p>'}
    ${evs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Evento</th>${adm ? '<th>Organiza</th>' : ''}<th>Fecha</th><th>Estado</th><th>Vendidas</th><th>Dentro</th><th class="n">Ventas</th>${adm ? '<th>Comisión %</th>' : ''}<th></th></tr></thead><tbody>
    ${evs.map(e => `<tr><td><a href="#/ev/${esc(e.id)}">${esc(e.title_es)}</a></td>${adm ? `<td>${esc(orgs.find(o => o.id === e.org_id)?.trade_name || 'V Concierge')}</td>` : ''}<td>${esc(fdt(e.starts_at))}</td><td>${st2(e.status, EST)}</td>
      <td>${sold(e.id)} / ${cap(e.id)}</td><td>${inside(e.id)}</td><td class="n">${eur(rev(e.id))}</td>
      ${adm ? `<td><input type="number" min="0" max="60" step="0.5" style="width:80px;margin:0" data-ec="${esc(e.id)}" value="${esc(Number(e.commission_pct))}" aria-label="Comisión de ${esc(e.title_es)}"></td>` : ''}
      <td class="n"><div class="row" style="justify-content:flex-end">${canEdit ? `<a class="btn ghost sm" href="#/organizar/${key}/${esc(e.id)}">Editar</a>` : ''}<a class="btn ghost sm" href="#/checkin/${esc(e.id)}">Control de acceso</a>
        ${adm && e.status === 'pending_review' ? `<button class="btn sm" data-es="${esc(e.id)}" data-v="published">Publicar</button><button class="btn ghost sm" data-es="${esc(e.id)}" data-v="draft">A borrador</button>` : ''}</div></td></tr>`).join('')}
    </tbody></table></div>` : '<p class="note">Todavía no hay eventos.</p>'}
    ${orders.length ? `<h2 style="margin-top:28px">Ventas</h2><div class="scroll"><table class="stack"><thead><tr><th>Pedido</th><th>Evento</th><th>Comprador</th><th>Fecha</th><th>Estado</th><th class="n">Total</th><th class="n">Comisión</th>${adm ? '<th></th>' : ''}</tr></thead><tbody>
    ${orders.slice(0, 300).map(o => `<tr><td><a href="#/pedido/${esc(o.id)}">${esc(o.ref)}</a></td><td>${esc(evs.find(e => e.id === o.event_id)?.title_es)}</td><td>${esc(o.buyer_name)}<br><span class="mut small">${esc(o.buyer_email)}</span></td><td>${esc(fdt(o.created_at))}</td><td>${st2(o.status, OSTAT)}</td><td class="n">${eur(o.total)}</td><td class="n">${eur(o.commission_amount)}</td>
      ${adm ? `<td class="n">${o.status === 'paid' ? `<button class="btn ghost sm" data-ref="${esc(o.id)}">Marcar reembolsado</button>` : ''}</td>` : ''}</tr>`).join('')}
    </tbody></table></div><p><button class="btn ghost sm" id="ev-csv">Descargar ventas en CSV</button></p>` : ''}`;
  $$('[data-es]').forEach(x => x.onclick = async () => { try { await q(sb.from('events').update({ status: x.dataset.v }).eq('id', x.dataset.es)); toast('Evento actualizado'); render(); } catch (e) { fail(e); } });
  $$('[data-ec]').forEach(x => x.onchange = async () => { try { await q(sb.from('events').update({ commission_pct: Number(x.value) || 0 }).eq('id', x.dataset.ec)); toast('Comisión guardada'); } catch (e) { fail(e); } });
  $$('[data-ref]').forEach(x => x.onclick = async () => {
    if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Pulsa otra vez: anula las entradas'; return; }
    try { await q(sb.from('ticket_orders').update({ status: 'refunded' }).eq('id', x.dataset.ref)); toast('Pedido reembolsado y entradas anuladas'); render(); } catch (e) { fail(e); }
  });
  $('#ev-csv')?.addEventListener('click', () => downloadCsv('ventas-eventos.csv', ['Pedido', 'Evento', 'Comprador', 'Email', 'Fecha', 'Estado', 'Total', 'Comisión V Concierge', 'Para el organizador'],
    orders.map(o => [o.ref, evs.find(e => e.id === o.event_id)?.title_es, o.buyer_name, o.buyer_email, fdt(o.created_at), OSTAT[o.status], Number(o.total), Number(o.commission_amount), Number(o.organizer_amount)])));
}
const dtLocal = d => { if (!d) return ''; const x = new Date(d); return `${ymd(x)}T${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; };
async function viewEventEditor(key, id, seq) {
  if (needLogin()) return;
  const adm = key === 'plataforma';
  if (adm ? !isAdmin() : !(isAdmin() || S.orgs.some(o => o.id === key && ['owner', 'manager'].includes(o.member_role)))) { app.innerHTML = '<h1>Acceso restringido</h1>'; return; }
  let e = { status: 'draft', max_per_order: 10 }, types = [];
  if (id !== 'nuevo') { e = await q(sb.from('events').select(EVT_COLS).eq('id', id).single()); types = await q(sb.from('ticket_types').select('*').eq('event_id', id).order('sort').order('price')); }
  if (seq !== renderSeq) return;
  const back = adm ? '#/admin/eventos' : S.orgs.find(o => o.id === key)?.kind === 'company' ? '#/empresa/eventos' : '#/panel/eventos';
  const ST_OPT = adm ? EST : { draft: 'Borrador', pending_review: e.status === 'published' ? 'Publicado' : 'Enviar a revisión' };
  app.innerHTML = `<p><a href="${back}">← Eventos</a></p><h1>${id === 'nuevo' ? 'Nuevo evento' : 'Editar evento'} ${id !== 'nuevo' ? st2(e.status, EST) : ''}</h1>
  <form class="form" id="ef">
    <label>Nombre (español)<input id="e-te" required minlength="3" maxlength="140" value="${esc(e.title_es)}"></label><label>Nombre (inglés)<input id="e-tn" maxlength="140" value="${esc(e.title_en)}"></label>
    <label>Descripción (español)<textarea id="e-de">${esc(e.description_es)}</textarea></label><label>Descripción (inglés)<textarea id="e-dn">${esc(e.description_en)}</textarea></label>
    <div class="grid2"><label>Lugar<input id="e-v" value="${esc(e.venue)}" placeholder="Nombre del local"></label><label>Dirección<input id="e-a" value="${esc(e.address)}"></label>
    <label>Empieza<input id="e-s" type="datetime-local" required value="${esc(dtLocal(e.starts_at))}"></label><label>Termina<input id="e-f" type="datetime-local" value="${esc(dtLocal(e.ends_at))}"></label>
    <label>Máximo de entradas por compra<input id="e-m" type="number" min="1" max="50" value="${esc(e.max_per_order)}"></label>
    ${adm ? `<fieldset class="small" style="grid-column:1/-1"><legend>Oficina · entradas que el club solo vende en su web</legend>
      <label>Cómo se venden<select id="e-xm">${[['', 'En V Concierge (normal)'], ['agent', 'Las compra el concierge como agencia'], ['code', 'Enlace a su web con nuestro código'], ['direct', 'Su propia web, con comisión (mínimo 5 %)']].map(([k, t]) => `<option value="${k}"${k === (e.external_mode || '') ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Enlace de venta con el código de V Concierge ya incluido<input id="e-xu" type="url" placeholder="https://…?aff=…" value="${esc(e.external_url || '')}"></label>
      <label>Código de afiliado de V Concierge<input id="e-xc" maxlength="80" value="${esc(e.external_code || '')}"></label>
      <label>Comisión sobre ventas en su web (%)<input id="e-xp" type="number" min="5" max="50" step="0.5" value="${esc(e.external_commission_pct ?? 5)}"></label>
      <p class="mut small">«Su propia web»: el cliente compra en la web del organizador y V Concierge cobra la comisión indicada (mínimo 5 %) sobre esas ventas; el organizador las declara cada mes en su panel y se facturan. «Agencia» y «enlace con código», solo con la comisión pactada por contrato; con «enlace», cada salida queda registrada para cruzarla con la liquidación del club.</p></fieldset>` : ['agent', 'code'].includes(e.external_mode) ? '<p class="note small" style="grid-column:1/-1">La venta de este evento la gestiona la oficina de V Concierge según vuestro contrato. Para cambiarlo, escríbenos.</p>' : `<fieldset class="small" style="grid-column:1/-1"><legend>Venta en tu propia web</legend>
      <label class="chk"><input type="checkbox" id="e-pd"${e.external_mode === 'direct' ? ' checked' : ''}>Vendo las entradas en mi propia web de venta</label>
      <label id="e-pdw"${e.external_mode === 'direct' ? '' : ' hidden'}>Enlace de tu página de venta<input id="e-pdu" type="url" placeholder="https://…" value="${esc(e.external_mode === 'direct' ? e.external_url || '' : '')}"></label>
      <div id="e-pdx"${e.external_mode === 'direct' ? '' : ' hidden'}><p class="note small" style="margin:6px 0"><span>Publicamos tu evento y, al pulsar «Comprar entradas», llevamos al cliente a tu web con un código de seguimiento. Por cada venta que venga de V Concierge (entradas, entradas VIP o mesas) pagas una comisión del</span> <b>${esc(Number(e.external_commission_pct ?? 5))} %</b> <span>(mínimo 5 %) sobre el importe vendido. Cada mes declaras esas ventas en «Ventas en tu web» y te las facturamos.</span></p>
      <label class="chk"><input type="checkbox" id="e-pdt"${e.external_terms_accepted_at ? ' checked' : ''}>Acepto la comisión de V Concierge sobre las ventas que lleguen desde la plataforma y declararlas cada mes</label></div>
      <p class="mut small">No hace falta crear tipos de entrada aquí. Cada cambio del enlace lo revisa la oficina antes de publicarse.</p></fieldset>`}
    <label>Estado<select id="e-st">${Object.entries(ST_OPT).map(([k, t]) => `<option value="${k}"${k === (e.status === 'published' && !adm ? 'pending_review' : e.status) ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
    ${!adm && e.status === 'cancelled' ? '<p class="note">Evento cancelado.</p>' : ''}
    <button class="btn" id="e-go">Guardar</button></form>
  ${id !== 'nuevo' ? `<div class="form" style="margin-top:24px">
    <fieldset><legend>Imagen</legend>${e.image_path ? `<div class="thumbs"><figure><img src="${esc(pubUrl('service-media', e.image_path))}" alt=""></figure></div>` : '<p class="mut small">Sin imagen.</p>'}
      <label>Subir imagen (JPG, PNG o WebP, hasta 8 MB)<input type="file" id="e-img" accept="image/jpeg,image/png,image/webp"></label></fieldset>
    <fieldset><legend>Tipos de entrada</legend>
      ${types.length ? `<div class="scroll"><table><thead><tr><th>Tipo</th><th class="n">Precio</th><th class="n">Cantidad</th><th>Venta hasta</th><th></th></tr></thead><tbody>${types.map(t => `<tr><td>${esc(t.name_es)}${t.name_en ? '<br><span class="mut small">' + esc(t.name_en) + '</span>' : ''}</td><td class="n">${eur(t.price)}</td><td class="n"><input type="number" min="1" data-tq="${esc(t.id)}" value="${t.quantity}" style="width:90px;margin:0" aria-label="Cantidad de ${esc(t.name_es)}"></td><td>${t.sales_end ? esc(fdt(t.sales_end)) : '—'}</td><td class="n"><button class="btn ghost sm" data-td="${esc(t.id)}" type="button">Quitar</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Añade al menos un tipo de entrada.</p>'}
      <div class="grid2"><label>Tipo (español)<input id="t-ne" placeholder="General, VIP, Mesa…"></label><label>Tipo (inglés)<input id="t-nn"></label>
      <label>Precio (€, 0 = gratis)<input id="t-p" type="number" min="0" step="0.01" value="0"></label><label>Cantidad<input id="t-q" type="number" min="1" value="100"></label>
      <label>Venta hasta (opcional)<input id="t-x" type="datetime-local"></label></div>
      <button class="btn ghost sm" type="button" id="t-add">Añadir tipo de entrada</button></fieldset>
    ${adm && e.status !== 'cancelled' ? `<fieldset><legend>Cancelar evento</legend><p class="mut small">Marca el evento como cancelado. Después reembolsa cada pedido pagado en Stripe (o con «Marcar reembolsado») para anular sus entradas.</p><button class="btn bad sm" type="button" id="e-cancel">Cancelar evento</button></fieldset>` : ''}
  </div>` : ''}`;
  $('#e-pd')?.addEventListener('change', x => { $('#e-pdw').hidden = $('#e-pdx').hidden = !x.target.checked; if (x.target.checked) $('#e-pdu').focus(); });
  $('#ef').onsubmit = async ev => {
    ev.preventDefault(); const v = k => $('#' + k).value.trim(), b = $('#e-go'); b.disabled = true;
    const row = { title_es: v('e-te'), title_en: v('e-tn') || null, description_es: v('e-de') || null, description_en: v('e-dn') || null, venue: v('e-v') || null, address: v('e-a') || null,
      starts_at: new Date(v('e-s')).toISOString(), ends_at: v('e-f') ? new Date(v('e-f')).toISOString() : null, max_per_order: Number(v('e-m')) || 10, status: v('e-st') };
    if (adm) { row.external_mode = v('e-xm') || null; row.external_url = v('e-xu') || null; row.external_code = v('e-xc') || null;
      if (row.external_mode === 'code' && (!row.external_url || !row.external_code)) { b.disabled = false; return toast('Para «enlace con código» pon el enlace y el código de V Concierge', true); }
      if (row.external_url && !/^https:\/\//.test(row.external_url)) { b.disabled = false; return toast('El enlace tiene que empezar por https://', true); }
      if (row.external_mode === 'direct') { if (!row.external_url) { b.disabled = false; return toast('Pon el enlace de la web de venta', true); } row.external_code = null; }
      const xp = Number(v('e-xp') || 5); if (!(xp >= 5 && xp <= 50)) { b.disabled = false; return toast('La comisión sobre ventas en su web va del 5 % al 50 %', true); } row.external_commission_pct = xp; }
    else if ($('#e-pd')) { const on = $('#e-pd').checked, u = v('e-pdu');
      if (on && !/^https:\/\/[^\s]+\.[^\s]+/.test(u)) { b.disabled = false; return toast('Pon el enlace de tu página de venta; tiene que empezar por https://', true); }
      if (on && !$('#e-pdt').checked) { b.disabled = false; return toast('Para vender en tu web tienes que aceptar la comisión de V Concierge sobre esas ventas', true); }
      row.external_mode = on ? 'direct' : null; row.external_url = on ? u : null; if (on) row.external_terms_accepted_at = e.external_terms_accepted_at || new Date().toISOString(); }
    if (!adm && e.status === 'published' && row.status === 'pending_review') row.status = 'published';
    try {
      if (id === 'nuevo') { const n = await q(sb.from('events').insert({ ...row, org_id: adm ? null : key, destination_id: DESTINATION }).select('id').single()); toast('Evento creado. Ahora añade los tipos de entrada.'); location.hash = `#/organizar/${key}/${n.id}`; }
      else { await q(sb.from('events').update(row).eq('id', id)); toast(row.status === 'pending_review' ? 'Guardado y enviado a revisión' : 'Evento guardado'); render(); }
    } catch (er) { fail(er); b.disabled = false; }
  };
  $('#t-add')?.addEventListener('click', async () => {
    const v = k => $('#' + k).value.trim(); if (!v('t-ne')) return toast('Escribe el nombre del tipo de entrada', true);
    try { await q(sb.from('ticket_types').insert({ event_id: id, name_es: v('t-ne'), name_en: v('t-nn') || null, price: Number(v('t-p')) || 0, quantity: Number(v('t-q')) || 1, sales_end: v('t-x') ? new Date(v('t-x')).toISOString() : null, sort: types.length })); render(); } catch (er) { fail(er); }
  });
  $$('[data-tq]').forEach(x => x.onchange = async () => { try { await q(sb.from('ticket_types').update({ quantity: Number(x.value) || 1 }).eq('id', x.dataset.tq)); toast('Cantidad guardada'); } catch (er) { fail(er); } });
  $$('[data-td]').forEach(x => x.onclick = async () => { try { await q(sb.from('ticket_types').delete().eq('id', x.dataset.td)); render(); } catch (er) { fail(er, 'No se puede quitar un tipo con entradas vendidas'); } });
  $('#e-img')?.addEventListener('change', async ev => {
    const f = ev.target.files[0]; if (!f) return; if (f.size > 8 * 1024 * 1024) return toast(`${f.name} pesa más de 8 MB`, true);
    const path = `events/${id}/${Date.now()}.${(f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    try { await q(sb.storage.from('service-media').upload(path, f, { contentType: f.type })); await q(sb.from('events').update({ image_path: path }).eq('id', id)); render(); } catch (er) { fail(er); }
  });
  $('#e-cancel')?.addEventListener('click', async ev => { const b = ev.currentTarget; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Pulsa otra vez para cancelar el evento'; return; } try { await q(sb.from('events').update({ status: 'cancelled' }).eq('id', id)); toast('Evento cancelado'); render(); } catch (er) { fail(er); } });
}

// Control de acceso en la puerta: cámara (si el navegador lo permite) o código escrito
let scanStop = null;
async function viewCheckin(id, seq) {
  if (needLogin()) return;
  if (scanStop) { scanStop(); scanStop = null; }
  const e = await q(sb.from('events').select(EVT_COLS).eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!e) { app.innerHTML = '<h1>Evento no encontrado</h1>'; return; }
  const count = async () => { try { const t = await q(sb.from('tickets').select('status').eq('event_id', id)); const live = t.filter(x => x.status !== 'cancelled' && x.status !== 'pending'); $('#ci-n').textContent = `${live.filter(x => x.status === 'used').length} / ${live.length}`; } catch (er) { /* sin permiso */ } };
  app.innerHTML = `<p><a href="javascript:history.back()">← Volver</a></p><span class="mut">${esc(fdt(e.starts_at))}</span><h1>Control de acceso</h1><h2 style="margin-top:0">${esc(etl(e))}</h2>
    <div class="kpis"><div class="kpi"><b id="ci-n">…</b>dentro / entradas válidas</div></div>
    <div class="cols"><div><video id="ci-v" playsinline muted style="width:100%;max-width:420px;border-radius:12px;background:#000;display:none"></video>
      <p><button class="btn" id="ci-cam" type="button">Escanear con la cámara</button></p><p class="mut small" id="ci-cm"></p></div>
    <div><form class="box" id="ci-f"><label>Código de la entrada<input id="ci-c" required autocomplete="off" placeholder="VCT-XXXXXXXXXX" style="text-transform:uppercase"></label><button class="btn">Validar</button></form>
      <div id="ci-r" aria-live="assertive" style="margin-top:16px"></div></div></div>`;
  let busy = false, lastCode = '', lastAt = 0;
  const check = async code => {
    code = String(code || '').trim().toUpperCase(); if (!code || busy || (code === lastCode && Date.now() - lastAt < 3000)) return;
    busy = true; lastCode = code; lastAt = Date.now();
    try {
      const [r] = await q(sb.rpc('check_in_ticket', { p_event: id, p_code: code }));
      $('#ci-r').innerHTML = `<div class="cir ${r.ok ? 'ok' : 'no'}"><b>${esc(r.message)}</b>${r.holder_name ? `<span>${esc(r.holder_name)}</span>` : ''}${r.type_name ? `<span>${esc(r.type_name)}</span>` : ''}${!r.ok && r.checked_in_at ? `<span>${esc(fdt(r.checked_in_at))}</span>` : ''}<small>${esc(code)}</small></div>`;
      try { navigator.vibrate?.(r.ok ? 120 : [80, 60, 80]); } catch (er) { /* sin vibración */ }
      $('#ci-c').value = ''; count();
    } catch (er) { fail(er); } finally { busy = false; }
  };
  $('#ci-f').onsubmit = ev => { ev.preventDefault(); check($('#ci-c').value); };
  $('#ci-cam').onclick = async () => {
    if (!('BarcodeDetector' in window)) { $('#ci-cm').textContent = 'Este navegador no puede leer QR con la cámara. Escribe el código o usa Chrome en Android.'; return; }
    try {
      const det = new window.BarcodeDetector({ formats: ['qr_code'] }), stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }), v = $('#ci-v');
      v.srcObject = stream; v.style.display = 'block'; await v.play(); $('#ci-cam').style.display = 'none';
      let on = true; scanStop = () => { on = false; stream.getTracks().forEach(t => t.stop()); };
      const loop = async () => { if (!on || !document.body.contains(v)) { scanStop?.(); return; } try { const c = await det.detect(v); if (c[0]) await check(c[0].rawValue); } catch (er) { /* fotograma sin código */ } setTimeout(loop, 250); };
      loop();
    } catch (er) { $('#ci-cm').textContent = 'No se ha podido abrir la cámara. Escribe el código.'; }
  };
  count();
}

// ===== Last minute: alertas del cliente =====
const LKIND = { any: 'Cualquier oferta', offer: 'Ofertas de servicios', empty_leg: 'Vuelos y trayectos en vacío' };
async function lmAlertsBox(seq) {
  const box = $('#lma'); if (!box) return;
  if (!S.user) { box.innerHTML = `<div class="box" style="margin-top:28px"><h2 style="margin-top:0">Avísame de nuevas ofertas</h2><p class="mut">Crea una alerta y te avisamos cuando se publique una oferta que encaje contigo.</p><a class="btn ghost" href="#/entrar">Entrar para crear alertas</a></div>`; return; }
  const [alerts, hits] = await Promise.all([q(sb.from('lm_alerts').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false })), q(sb.from('lm_alert_hits').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }).limit(30))]);
  const offers = hits.length ? await q(sb.from('last_minute_offers').select('id,service_id,kind,from_place,to_place,price,starts_at,status').in('id', hits.map(h => h.offer_id))) : [];
  if (seq !== renderSeq) return;
  const list = await loadCatalog(), name = o => o.kind === 'empty_leg' && o.from_place ? `${o.from_place} → ${o.to_place || ''}` : tl(list.find(s => s.id === o.service_id)) || 'Oferta';
  const desc = a => [LKIND[a.kind], a.category_id ? S.cats.find(c => c.id === a.category_id)?.name_es : '', a.from_place ? `Desde ${a.from_place}` : '', a.to_place ? `Hasta ${a.to_place}` : '', a.max_price ? `Máximo ${eur(a.max_price)}` : ''].filter(Boolean).join(' · ');
  box.innerHTML = `<div class="cols" style="margin-top:32px"><form class="box" id="la-f"><h2 style="margin-top:0">Avísame de nuevas ofertas</h2>
      <label>Qué te interesa<select id="la-k">${Object.entries(LKIND).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      <label>Categoría<select id="la-c"><option value="">Todas</option>${S.cats.map(c => `<option value="${esc(c.id)}">${esc(c.name_es)}</option>`).join('')}</select></label>
      <div class="grid2"><label>Desde (vuelos y trayectos)<input id="la-o" placeholder="Ibiza"></label><label>Hasta (vuelos y trayectos)<input id="la-d" placeholder="Madrid"></label></div>
      <label>Precio máximo (€)<input id="la-p" type="number" min="1" step="1"></label>
      <button class="btn">Crear alerta</button>
      <p class="mut small" style="margin-top:10px">Las ofertas que encajan aparecen aquí y en «Mi cuenta», y te llega un aviso al momento si tienes los avisos activados en este dispositivo.</p></form>
    <div><h2>Mis alertas</h2>${alerts.length ? alerts.map(a => `<div class="row small" style="margin-bottom:8px;justify-content:space-between"><span>${esc(desc(a))}${a.active ? '' : ' · <span class="mut">pausada</span>'}</span><span><button class="btn ghost sm" data-lat="${esc(a.id)}" data-v="${a.active ? '0' : '1'}">${a.active ? 'Pausar' : 'Activar'}</button> <button class="btn ghost sm" data-lad="${esc(a.id)}">Borrar</button></span></div>`).join('') : '<p class="mut small">Todavía no tienes alertas.</p>'}
      <h2 style="margin-top:24px">Ofertas que encajan</h2>${hits.length ? hits.map(h => { const o = offers.find(x => x.id === h.offer_id); return o ? `<p class="small" style="margin-bottom:8px">${h.seen ? '' : '<span class="st paid">Nueva</span> '}${o.status === 'active' ? `<a href="#/lm/${esc(o.id)}" data-hs="${h.id}">${esc(name(o))}</a>` : `<s>${esc(name(o))}</s> <span class="mut">ya no disponible</span>`} · ${eur(o.price)} · ${esc(fdt(o.starts_at))}</p>` : ''; }).join('') : '<p class="mut small">Aún no hay ofertas que encajen con tus alertas.</p>'}</div></div>`;
  $('#la-f').onsubmit = async ev => {
    ev.preventDefault(); const v = k => $('#' + k).value.trim();
    try { await q(sb.from('lm_alerts').insert({ user_id: S.user.id, kind: v('la-k'), category_id: v('la-c') || null, from_place: v('la-o') || null, to_place: v('la-d') || null, max_price: v('la-p') ? Number(v('la-p')) : null })); toast('Alerta creada'); render(); } catch (e) { fail(e); }
  };
  $$('[data-lat]').forEach(x => x.onclick = async () => { try { await q(sb.from('lm_alerts').update({ active: x.dataset.v === '1' }).eq('id', x.dataset.lat)); render(); } catch (e) { fail(e); } });
  $$('[data-lad]').forEach(x => x.onclick = async () => { try { await q(sb.from('lm_alerts').delete().eq('id', x.dataset.lad)); toast('Alerta borrada'); render(); } catch (e) { fail(e); } });
  $$('[data-hs]').forEach(x => x.addEventListener('click', () => { sb.from('lm_alert_hits').update({ seen: true }).eq('id', Number(x.dataset.hs)).then(() => {}, () => {}); }));
}

// ===== Plataforma: last minute en piloto automático =====
const LMACT = { auto: 'Automático', oficina: 'Oficina', proveedor: 'Proveedor', cliente: 'Cliente' };
async function adminLastMinute(head, seq) {
  const sub = S.lmTab || 'resumen';
  const [offers, svcs, orgs, logs, alerts, hits, rules, bks] = await Promise.all([
    q(sb.from('last_minute_offers').select('*').order('created_at', { ascending: false }).limit(500)), q(sb.from('services').select('id,title_es,category_id')), q(sb.from('organizations').select('id,trade_name')),
    q(sb.from('lm_log').select('*').order('at', { ascending: false }).limit(300)), q(sb.from('lm_alerts').select('*').order('created_at', { ascending: false })),
    q(sb.from('lm_alert_hits').select('alert_id,offer_id,user_id,created_at')), q(sb.from('lm_rules').select('*').maybeSingle()),
    q(sb.from('bookings').select('offer_id,total,commission_amount,status').not('offer_id', 'is', null))]);
  if (seq !== renderSeq) return;
  const sname = id => svcs.find(s => s.id === id)?.title_es || '', oname = o => o ? (o.kind === 'empty_leg' && o.from_place ? `${o.from_place} → ${o.to_place || ''}` : sname(o.service_id)) : '';
  const prov = id => orgs.find(x => x.id === id)?.trade_name || '';
  const sold = bks.filter(b => ['awaiting_payment', 'paid', 'completed'].includes(b.status)), closed = offers.filter(o => ['booked', 'expired'].includes(o.status));
  const firstLog = id => logs.filter(l => l.offer_id === id).at(-1);
  const auto = offers.filter(o => firstLog(o.id)?.action === 'Publicada automáticamente').length;
  const T = [['resumen', 'Resumen'], ['revision', `Revisión (${offers.filter(o => o.status === 'review').length})`], ['todas', 'Todas las ofertas'], ['alertas', 'Alertas de clientes'], ['reglas', 'Reglas automáticas'], ['registro', 'Registro']];
  let body = '';
  if (sub === 'resumen') {
    body = `<div class="kpis"><div class="kpi"><b>${offers.filter(o => o.status === 'active').length}</b>activas</div><div class="kpi"><b>${offers.filter(o => o.status === 'review').length}</b>en revisión</div>
      <div class="kpi"><b>${offers.filter(o => o.status === 'booked').length}</b>vendidas</div><div class="kpi"><b>${eur(sold.reduce((a, b) => a + Number(b.total), 0))}</b>facturado</div>
      <div class="kpi"><b>${eur(sold.reduce((a, b) => a + Number(b.commission_amount), 0))}</b>comisión</div><div class="kpi"><b>${closed.length ? Math.round(offers.filter(o => o.status === 'booked').length / closed.length * 100) : 0} %</b>tasa de venta</div>
      <div class="kpi"><b>${offers.length ? Math.round(auto / offers.length * 100) : 0} %</b>publicadas sin intervención</div><div class="kpi"><b>${hits.length}</b>avisos a clientes</div></div>
      <h3>Últimas acciones</h3>${lmLogTable(logs.slice(0, 12), offers, oname)}`;
  } else if (sub === 'revision') {
    const rv = offers.filter(o => o.status === 'review');
    body = rv.length ? rv.map(o => `<div class="box" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><div><b>${esc(oname(o))}</b> <span class="mut small">${esc(prov(o.provider_id))}</span><br>
      <span class="small">${esc(fdt(o.starts_at))} – ${esc(fdt(o.ends_at))} · ${eur(o.price)}${o.was_price ? ` <s class="mut">${eur(o.was_price)}</s>` : ''} · visible hasta ${esc(fdt(o.expires_at))}</span></div></div>
      <ul class="small" style="margin:10px 0">${(o.review_reasons || ['Aprobación automática desactivada']).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      <div class="row"><button class="btn sm" data-lmok="${esc(o.id)}">Aprobar y publicar</button><input data-lmr="${esc(o.id)}" placeholder="Motivo del rechazo (lo verá el proveedor)" style="max-width:340px;margin:0"><button class="btn bad sm" data-lmno="${esc(o.id)}">Rechazar</button></div></div>`).join('') : '<p class="note">No hay ofertas pendientes de revisión.</p>';
  } else if (sub === 'todas') {
    const f = S.lmFilter || '';
    body = `<label style="max-width:240px">Estado<select id="lm-fs"><option value="">Todos</option>${Object.entries(LST).map(([k, t]) => `<option value="${k}"${k === f ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="scroll"><table class="stack"><thead><tr><th>Oferta</th><th>Proveedor</th><th>Fechas</th><th class="n">Precio</th><th>Estado</th><th></th></tr></thead><tbody>
      ${offers.filter(o => !f || o.status === f).map(o => `<tr><td>${esc(oname(o))}</td><td>${esc(prov(o.provider_id))}</td><td>${esc(fdt(o.starts_at))}</td><td class="n">${eur(o.price)}</td><td>${st2(o.status, LST)}</td>
        <td class="n">${['active', 'review'].includes(o.status) ? `<button class="btn ghost sm" data-lmw="${esc(o.id)}">Retirar</button>` : ''}${o.booking_id ? `<a href="#/r/${esc(o.booking_id)}">Reserva</a>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  } else if (sub === 'alertas') {
    const dem = {}; alerts.filter(a => a.active).forEach(a => { const k = [LKIND[a.kind], a.category_id ? S.cats.find(c => c.id === a.category_id)?.name_es : '', a.from_place, a.to_place].filter(Boolean).join(' · '); dem[k] = (dem[k] || 0) + 1; });
    const afterHit = offers.filter(o => o.status === 'booked' && hits.some(h => h.offer_id === o.id)).length;
    body = `<div class="kpis"><div class="kpi"><b>${alerts.filter(a => a.active).length}</b>alertas activas</div><div class="kpi"><b>${hits.length}</b>avisos enviados</div><div class="kpi"><b>${afterHit}</b>ventas tras un aviso</div></div>
      <h3>Lo más buscado (para el departamento comercial)</h3>${Object.keys(dem).length ? `<div class="scroll"><table><tbody>${Object.entries(dem).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<tr><td>${esc(k)}</td><td class="n">${n}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin alertas.</p>'}
      <h3>Alertas</h3>${alerts.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Creada</th><th>Busca</th><th class="n">Precio máximo</th><th>Avisos</th><th>Estado</th></tr></thead><tbody>${alerts.map(a => `<tr><td>${esc(fdate(a.created_at))}</td><td>${esc([LKIND[a.kind], a.category_id ? S.cats.find(c => c.id === a.category_id)?.name_es : '', a.from_place, a.to_place].filter(Boolean).join(' · '))}</td><td class="n">${a.max_price ? eur(a.max_price) : '—'}</td><td>${hits.filter(h => h.alert_id === a.id).length}</td><td>${a.active ? 'Activa' : 'Pausada'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Todavía no hay alertas.</p>'}`;
  } else if (sub === 'reglas') {
    const r = rules || {};
    const num = (k, t, step = 1) => `<label>${t}<input type="number" step="${step}" min="0" name="${k}" value="${esc(Number(r[k]))}"></label>`;
    const chk = (k, t) => `<label class="chk"><input type="checkbox" name="${k}"${r[k] ? ' checked' : ''}>${t}</label>`;
    body = `<form class="form" id="lm-rf"><p class="mut">Cada oferta nueva o modificada pasa estas reglas. Si las cumple se publica sola; si no, va a Revisión con los motivos.</p>
      ${chk('auto_approve', 'Aprobación automática')}${chk('notify_alerts', 'Avisar a los clientes con alertas')}${chk('auto_expire', 'Retirar automáticamente las caducadas')}
      <div class="grid2">${num('min_discount_pct', 'Descuento mínimo (%)', 0.5)}${num('max_discount_pct', 'Descuento máximo sin revisión (%)', 0.5)}${num('min_lead_hours', 'Antelación mínima (horas)', 0.5)}${num('catalog_tolerance_pct', 'Diferencia máxima con el precio del catálogo (%)', 0.5)}
      ${num('empty_leg_max_factor', 'Vuelos: precio normal hasta × veces el catálogo', 0.1)}${num('remind_hours', 'Recordar al proveedor a falta de (horas)', 0.5)}${num('suggest_drop_pct', 'Bajada de precio sugerida (%)', 0.5)}</div>
      <button class="btn">Guardar reglas</button><p class="mut small" style="margin-top:10px">Las tareas automáticas (caducar y recordar) se ejecutan cada 5 minutos.${r.updated_at ? ' Última modificación: ' + esc(fdt(r.updated_at)) + '.' : ''}</p></form>`;
  } else {
    body = lmLogTable(logs, offers, oname);
  }
  app.innerHTML = head + `<nav class="tabs" aria-label="Last minute">${T.map(([k, t]) => `<a href="#" data-lmt="${k}"${k === sub ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>` + body;
  $$('[data-lmt]').forEach(x => x.onclick = e => { e.preventDefault(); S.lmTab = x.dataset.lmt; render(); });
  $('#lm-fs')?.addEventListener('change', e => { S.lmFilter = e.target.value; render(); });
  $$('[data-lmok]').forEach(x => x.onclick = async () => { try { await q(sb.from('last_minute_offers').update({ status: 'active' }).eq('id', x.dataset.lmok)); toast('Oferta publicada'); render(); } catch (e) { fail(e); } });
  $$('[data-lmno]').forEach(x => x.onclick = async () => { const r = $(`[data-lmr="${x.dataset.lmno}"]`).value.trim(); if (!r) return toast('Escribe el motivo del rechazo', true); try { await q(sb.rpc('lm_reject', { p_offer: x.dataset.lmno, p_reason: r })); toast('Oferta rechazada'); render(); } catch (e) { fail(e); } });
  $$('[data-lmw]').forEach(x => x.onclick = async () => { try { await q(sb.from('last_minute_offers').update({ status: 'withdrawn' }).eq('id', x.dataset.lmw)); toast('Oferta retirada'); render(); } catch (e) { fail(e); } });
  $('#lm-rf')?.addEventListener('submit', async ev => {
    ev.preventDefault(); const f = new FormData(ev.target), row = { updated_at: new Date().toISOString(), updated_by: S.user.id };
    ['auto_approve', 'notify_alerts', 'auto_expire'].forEach(k => row[k] = f.get(k) === 'on');
    ['min_discount_pct', 'max_discount_pct', 'min_lead_hours', 'catalog_tolerance_pct', 'empty_leg_max_factor', 'remind_hours', 'suggest_drop_pct'].forEach(k => row[k] = Number(f.get(k)) || 0);
    try { await q(sb.from('lm_rules').update(row).eq('id', true)); toast('Reglas guardadas'); render(); } catch (e) { fail(e); }
  });
}
function lmLogTable(logs, offers, oname) {
  return logs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Fecha</th><th>Quién</th><th>Oferta</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>
    ${logs.map(l => `<tr><td>${esc(fdt(l.at))}</td><td>${esc(LMACT[l.actor] || l.actor)}</td><td>${esc(oname(offers.find(o => o.id === l.offer_id)))}</td><td>${esc(l.action)}</td><td class="small">${esc(l.detail || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Sin actividad todavía.</p>';
}

// ===== Soporte e incidencias =====
const TOPIC = { reserva: 'Una reserva', pago: 'Pagos y cobros', cuenta: 'Mi cuenta', error: 'Error en la web', proveedor: 'Un proveedor o servicio', otro: 'Otro' };
const SPST = { open: 'Abierta', in_progress: 'En curso', resolved: 'Resuelta' };
const SPCL = { open: 'requested', in_progress: 'awaiting_payment', resolved: 'paid' };
const spSt = k => `<span class="st ${SPCL[k]}">${esc(SPST[k])}</span>`;
// Lista de incidencias y alta (orgId: incidencias de la empresa; null: las del cliente)
async function supportBox(el, orgId, seq) {
  let qy = sb.from('support_tickets').select('*').order('last_message_at', { ascending: false });
  qy = orgId ? qy.eq('org_id', orgId) : qy.eq('user_id', S.user.id).is('org_id', null);
  const tks = await q(qy);
  if (seq !== renderSeq) return;
  el.innerHTML = `${tks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Incidencia</th><th>Asunto</th><th>Tema</th><th>Última actividad</th><th>Estado</th></tr></thead><tbody>
    ${tks.map(t => `<tr><td><a href="#/soporte/${esc(t.id)}">${esc(t.ref)}</a></td><td>${esc(t.subject)}</td><td>${esc(TOPIC[t.topic])}</td><td>${esc(fdt(t.last_message_at))}</td><td>${spSt(t.status)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">No tienes incidencias abiertas.</p>'}
    <form class="form" id="sp-f" style="margin-top:22px"><fieldset><legend>Abrir una incidencia</legend>
      <label>Tema<select id="sp-t">${Object.entries(TOPIC).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      <label>Asunto<input id="sp-s" required minlength="3" maxlength="160"></label>
      <label>Referencia de la reserva (si la hay)<input id="sp-r" maxlength="40" placeholder="VC-…"></label>
      <label>Cuéntanos qué pasa<textarea id="sp-m" required maxlength="4000"></textarea></label>
      <button class="btn">Enviar</button><p class="mut small" style="margin-top:10px">Te respondemos aquí mismo. Verás la respuesta en esta página.</p></fieldset></form>`;
  $('#sp-f').onsubmit = async ev => {
    ev.preventDefault(); const v = k => $('#' + k).value.trim(), b = $('#sp-f .btn'); b.disabled = true;
    const extra = v('sp-t') === 'error' ? `\n\nPágina: ${location.href}\nNavegador: ${navigator.userAgent}` : '';
    try {
      const t = await q(sb.from('support_tickets').insert({ user_id: S.user.id, org_id: orgId, topic: v('sp-t'), subject: v('sp-s'), booking_ref: v('sp-r') || null }).select('id,ref').single());
      await q(sb.from('support_messages').insert({ ticket_id: t.id, body: v('sp-m') + extra }));
      toast('Incidencia enviada. Referencia ' + t.ref); location.hash = '#/soporte/' + t.id;
    } catch (e) { fail(e); b.disabled = false; }
  };
}
async function viewTicket(id, seq) {
  if (needLogin()) return;
  const t = await q(sb.from('support_tickets').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!t) { app.innerHTML = '<h1>Incidencia no encontrada</h1>'; return; }
  const msgs = await q(sb.from('support_messages').select('*').eq('ticket_id', id).order('created_at'));
  const who = isAdmin() && t.user_id !== S.user.id ? await q(sb.from('profiles').select('full_name,email,phone').eq('id', t.user_id).maybeSingle()) : null;
  if (seq !== renderSeq) return;
  const adm = isAdmin() && t.user_id !== S.user.id, mine = t.user_id === S.user.id;
  const back = adm ? '#/admin/soporte' : t.org_id ? (S.orgs.find(o => o.id === t.org_id)?.kind === 'company' ? '#/empresa/soporte' : '#/panel/soporte') : '#/cuenta/soporte';
  app.innerHTML = `<p><a href="${back}">← Volver</a></p><span class="mut">Incidencia ${esc(t.ref)} · ${esc(TOPIC[t.topic])}${t.booking_ref ? ' · ' + esc(t.booking_ref) : ''}</span><h1>${esc(t.subject)}</h1>
    <p>${spSt(t.status)} ${t.priority === 'high' ? '<span class="st cancelled">Urgente</span>' : ''}</p>
    ${who ? `<p class="small">${esc(who.full_name || '')} · ${esc(who.email || '')}${who.phone ? ' · ' + esc(who.phone) : ''}</p>` : ''}
    <div class="cols"><div class="box"><div class="msgs" id="sp-msgs">${msgs.map(m => `<div class="msg${(adm ? m.from_staff : !m.from_staff) ? ' me' : ''}"><small>${m.from_staff ? 'V Concierge' : 'Cliente'} · ${esc(fdt(m.created_at))}</small>${esc(m.body)}</div>`).join('')}</div>
      <form id="sp-rf" style="margin-top:12px"><label>${adm ? 'Responder como V Concierge' : 'Escribe un mensaje'}<textarea id="sp-rm" required maxlength="4000"></textarea></label><button class="btn sm">Enviar</button></form></div>
    <div>${adm ? `<form class="box" id="sp-af"><h3 style="margin-top:0">Gestión</h3><label>Estado<select id="sp-as">${Object.entries(SPST).map(([k, v]) => `<option value="${k}"${k === t.status ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>Prioridad<select id="sp-ap"><option value="normal"${t.priority === 'normal' ? ' selected' : ''}>Normal</option><option value="high"${t.priority === 'high' ? ' selected' : ''}>Urgente</option></select></label><button class="btn sm">Guardar</button></form>` :
      mine ? `<div class="box"><p class="small">${t.status === 'resolved' ? 'Esta incidencia está resuelta. Si escribes, se vuelve a abrir.' : '¿Ya está solucionado?'}</p>${t.status !== 'resolved' ? '<button class="btn ghost sm" id="sp-close">Marcar como resuelta</button>' : ''}</div>` : ''}</div></div>`;
  const ms = $('#sp-msgs'); ms.scrollTop = ms.scrollHeight;
  $('#sp-rf').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('support_messages').insert({ ticket_id: id, body: $('#sp-rm').value.trim() })); render(); } catch (e) { fail(e); } };
  $('#sp-close')?.addEventListener('click', async () => { try { await q(sb.from('support_tickets').update({ status: 'resolved' }).eq('id', id)); toast('Incidencia resuelta'); render(); } catch (e) { fail(e); } });
  $('#sp-af')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('support_tickets').update({ status: $('#sp-as').value, priority: $('#sp-ap').value }).eq('id', id)); toast('Incidencia actualizada'); render(); } catch (e) { fail(e); } });
}
async function adminSupport(head, seq) {
  const f = S.spFilter ?? 'pend';
  const [tks, profs, orgs] = await Promise.all([q(sb.from('support_tickets').select('*').order('last_message_at', { ascending: false }).limit(500)), q(sb.from('profiles').select('id,full_name,email').limit(2000)), q(sb.from('organizations').select('id,trade_name'))]);
  if (seq !== renderSeq) return;
  const TS = await loadTiers(tks.map(t => t.user_id));
  if (seq !== renderSeq) return;
  const shown = byPriority(tks.filter(t => f === 'all' || (f === 'pend' ? t.status !== 'resolved' : t.status === f)),
    { open: t => t.status !== 'resolved', tier: t => tierOf(TS, t.user_id), urgent: t => t.priority === 'high', at: t => t.created_at });
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${tks.filter(t => t.status === 'open').length}</b>abiertas</div><div class="kpi"><b>${tks.filter(t => t.status === 'in_progress').length}</b>en curso</div><div class="kpi"><b>${tks.filter(t => t.priority === 'high' && t.status !== 'resolved').length}</b>urgentes</div><div class="kpi"><b>${tks.filter(t => t.status === 'resolved').length}</b>resueltas</div></div>
    <label style="max-width:260px">Ver<select id="sp-ff"><option value="pend"${f === 'pend' ? ' selected' : ''}>Pendientes</option><option value="open"${f === 'open' ? ' selected' : ''}>Abiertas</option><option value="in_progress"${f === 'in_progress' ? ' selected' : ''}>En curso</option><option value="resolved"${f === 'resolved' ? ' selected' : ''}>Resueltas</option><option value="all"${f === 'all' ? ' selected' : ''}>Todas</option></select></label>
    ${shown.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Incidencia</th><th>Asunto</th><th>Quién</th><th>Tema</th><th>Última actividad</th><th>Estado</th></tr></thead><tbody>
    ${shown.map(t => { const p = profs.find(x => x.id === t.user_id); return `<tr><td><a href="#/soporte/${esc(t.id)}">${esc(t.ref)}</a>${t.priority === 'high' ? ' <span class="st cancelled">Urgente</span>' : ''}${tierTag(TS, t.user_id)}</td><td>${esc(t.subject)}</td><td>${esc(p?.full_name || p?.email || '')}${t.org_id ? '<br><span class="mut small">' + esc(orgs.find(o => o.id === t.org_id)?.trade_name || '') + '</span>' : ''}</td><td>${esc(TOPIC[t.topic])}</td><td>${esc(fdt(t.last_message_at))}</td><td>${spSt(t.status)}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="note">No hay incidencias.</p>'}`;
  $('#sp-ff').onchange = e => { S.spFilter = e.target.value; render(); };
}

// ===== Mensajes por ciudad =====
const AUD = { all: 'Todos', clients: 'Clientes', providers: 'Proveedores', companies: 'Empresas clientes', concierges: 'Concierges' };
let cityCache = { at: 0, list: [] };
async function cityBanner() {
  const el = $('#cityb'); if (!el) return;
  const h = location.hash || '#/';
  const aud = h.startsWith('#/admin') ? null : h.startsWith('#/panel') ? 'providers' : h.startsWith('#/empresa') ? 'companies' : h.startsWith('#/concierge') ? 'concierges' : 'clients';
  if (!aud) { el.innerHTML = ''; return; }
  try {
    if (Date.now() - cityCache.at > 300e3) cityCache = { at: Date.now(), list: await q(sb.from('city_messages').select('*').eq('destination_id', DESTINATION).order('starts_at', { ascending: false })) };
  } catch (e) { cityCache = { at: Date.now(), list: [] }; }
  let hid = []; try { hid = JSON.parse(localStorage.getItem('vc_city_hidden') || '[]'); } catch (e) { /* sin almacenamiento */ }
  const now = new Date();
  const list = cityCache.list.filter(m => ['all', aud].includes(m.audience) && !hid.includes(m.id) && new Date(m.starts_at) <= now && (!m.ends_at || new Date(m.ends_at) > now));
  el.innerHTML = list.map(m => { const t = (getLang() !== 'es' && m.title_en) || m.title_es, b = (getLang() !== 'es' && m.body_en) || m.body_es;
    return `<div class="cityb ${m.level === 'important' ? 'imp' : ''}" role="status"><div><b>${esc(t)}</b>${b ? ` <span>${esc(b)}</span>` : ''}${m.link ? ` <a href="${esc(safeHref(m.link))}"${m.link.startsWith('https://') ? ' target="_blank" rel="noopener"' : ''}>Ver más</a>` : ''}</div><button type="button" data-cbx="${esc(m.id)}" aria-label="Cerrar aviso">×</button></div>`; }).join('');
  $$('[data-cbx]', el).forEach(x => x.onclick = () => { try { localStorage.setItem('vc_city_hidden', JSON.stringify([...hid, x.dataset.cbx].slice(-50))); } catch (e) { /* sin almacenamiento */ } x.parentElement.remove(); });
}
async function adminCityMessages(head, seq) {
  const [msgs, dests] = await Promise.all([q(sb.from('city_messages').select('*').order('starts_at', { ascending: false })), q(sb.from('destinations').select('id,name,active').order('name'))]);
  if (seq !== renderSeq) return;
  const now = new Date(), state = m => new Date(m.starts_at) > now ? 'Programado' : m.ends_at && new Date(m.ends_at) <= now ? 'Terminado' : 'Visible';
  app.innerHTML = head + `<p class="mut" style="max-width:720px">Avisos que aparecen arriba de la web o de los paneles en una ciudad: obras en el puerto, cambios de horario, fiestas, ofertas de temporada… Cada persona puede cerrarlos.</p>
    ${msgs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Aviso</th><th>Ciudad</th><th>Para</th><th>Desde</th><th>Hasta</th><th>Estado</th><th></th></tr></thead><tbody>
    ${msgs.map(m => `<tr><td><b>${esc(m.title_es)}</b>${m.level === 'important' ? ' <span class="st cancelled">Importante</span>' : ''}<br><span class="mut small">${esc(m.body_es || '')}</span></td><td>${esc(dests.find(d => d.id === m.destination_id)?.name || m.destination_id)}</td><td>${esc(AUD[m.audience])}</td><td>${esc(fdt(m.starts_at))}</td><td>${m.ends_at ? esc(fdt(m.ends_at)) : '—'}</td><td>${esc(state(m))}</td>
      <td class="n">${state(m) !== 'Terminado' ? `<button class="btn ghost sm" data-cme="${esc(m.id)}">Terminar ahora</button>` : ''}<button class="btn ghost sm" data-cmd="${esc(m.id)}">Borrar</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="note">Todavía no hay mensajes.</p>'}
    <form class="form" id="cm-f" style="margin-top:24px"><fieldset><legend>Nuevo mensaje</legend><div class="grid2">
      <label>Ciudad<select id="cm-d">${dests.map(d => `<option value="${esc(d.id)}"${d.id === DESTINATION ? ' selected' : ''}>${esc(d.name)}${d.active ? '' : ' (no activa)'}</option>`).join('')}</select></label>
      <label>Para<select id="cm-a">${Object.entries(AUD).map(([k, t]) => `<option value="${k}"${k === 'clients' ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Tipo<select id="cm-l"><option value="info">Información</option><option value="important">Importante</option></select></label>
      <label>Enlace (opcional)<input id="cm-k" placeholder="#/eventos o https://…"></label>
      <label>Desde<input id="cm-s" type="datetime-local"></label><label>Hasta (opcional)<input id="cm-e" type="datetime-local"></label></div>
      <label>Título (español)<input id="cm-te" required minlength="3" maxlength="140"></label><label>Título (inglés)<input id="cm-tn" maxlength="140"></label>
      <label>Texto (español)<textarea id="cm-be" maxlength="600"></textarea></label><label>Texto (inglés)<textarea id="cm-bn" maxlength="600"></textarea></label>
      <button class="btn">Publicar mensaje</button></fieldset></form>`;
  $('#cm-f').onsubmit = async ev => {
    ev.preventDefault(); const v = k => $('#' + k).value.trim();
    try {
      await q(sb.from('city_messages').insert({ destination_id: v('cm-d'), audience: v('cm-a'), level: v('cm-l'), link: v('cm-k') || null, starts_at: v('cm-s') ? new Date(v('cm-s')).toISOString() : new Date().toISOString(), ends_at: v('cm-e') ? new Date(v('cm-e')).toISOString() : null,
        title_es: v('cm-te'), title_en: v('cm-tn') || null, body_es: v('cm-be') || null, body_en: v('cm-bn') || null }));
      cityCache.at = 0; toast('Mensaje publicado'); render();
    } catch (e) { fail(e); }
  };
  $$('[data-cme]').forEach(x => x.onclick = async () => { try { await q(sb.from('city_messages').update({ ends_at: new Date().toISOString() }).eq('id', x.dataset.cme)); cityCache.at = 0; render(); } catch (e) { fail(e); } });
  $$('[data-cmd]').forEach(x => x.onclick = async () => { if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Pulsa otra vez para borrar'; return; } try { await q(sb.from('city_messages').delete().eq('id', x.dataset.cmd)); cityCache.at = 0; render(); } catch (e) { fail(e); } });
}

// ===== Proveedor: calendario, liquidaciones, clientes y equipo =====
const ym = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const ymd = d => `${ym(d)}-${String(d.getDate()).padStart(2, '0')}`;
const monthName = k => { const [y, m] = k.split('-').map(Number); const t = new Date(y, m - 1, 1).toLocaleDateString(loc(), { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };
const monthRange = k => { const [y, m] = k.split('-').map(Number); return [new Date(y, m - 1, 1), new Date(y, m, 1)]; };
const LIVE = ['requested', 'awaiting_payment', 'paid', 'completed'];
async function providerCalendar(org, head, seq, perm) {
  const month = S.calMonth || ym(new Date()), [a, b] = monthRange(month);
  const svcs = await q(sb.from('services').select('id,title_es,price_unit').eq('provider_id', org.id).order('title_es'));
  const sid = svcs.some(x => x.id === S.calSvc) ? S.calSvc : '';
  let bq = sb.from('bookings').select('id,ref,service_id,starts_at,ends_at,status,client_name,guests,total').eq('provider_id', org.id).in('status', LIVE).lt('starts_at', b.toISOString()).gt('ends_at', a.toISOString());
  if (sid) bq = bq.eq('service_id', sid);
  const [bks, blocks] = await Promise.all([q(bq), perm.mgr && svcs.length ? q(sb.from('availability_blocks').select('*').in('service_id', sid ? [sid] : svcs.map(x => x.id)).lt('starts_at', b.toISOString()).gt('ends_at', a.toISOString())) : []]);
  if (seq !== renderSeq) return;
  const on = (list, d) => { const d0 = new Date(d), d1 = new Date(d); d1.setDate(d1.getDate() + 1); return list.filter(x => new Date(x.starts_at) < d1 && new Date(x.ends_at) > d0); };
  const first = (a.getDay() + 6) % 7, days = Math.round((b - a) / 864e5), sel = S.calDay && S.calDay.startsWith(month) ? S.calDay : null;
  const name = id => svcs.find(x => x.id === id)?.title_es || '';
  const cells = [...Array(first).fill('<div class="cd empty"></div>'), ...Array.from({ length: days }, (_, i) => {
    const d = new Date(a.getFullYear(), a.getMonth(), i + 1), k = ymd(d), bb = on(bks, d), bl = on(blocks, d);
    return `<button class="cd${k === ymd(new Date()) ? ' today' : ''}${k === sel ? ' sel' : ''}${bl.length ? ' blk' : ''}" data-day="${k}" type="button"><b>${i + 1}</b>
      ${bb.slice(0, 3).map(x => `<span class="ev ${esc(x.status)}">${esc(sid ? x.client_name : name(x.service_id))}</span>`).join('')}${bb.length > 3 ? `<span class="mut small">+${bb.length - 3}</span>` : ''}${bl.length ? '<span class="mut small">Bloqueado</span>' : ''}</button>`; })];
  let detail = '';
  if (sel) {
    const d = new Date(sel + 'T00:00'), bb = on(bks, d), bl = on(blocks, d);
    detail = `<div class="box" style="margin-top:18px"><h3 style="margin-top:0">${esc(fdate(d))}</h3>
      ${bb.length ? `<div class="scroll"><table class="stack"><tbody>${bb.map(x => `<tr><td><a href="#/r/${esc(x.id)}">${esc(x.ref)}</a></td><td>${esc(name(x.service_id))}</td><td>${esc(x.client_name)} · ${x.guests} pers.</td><td>${esc(fdt(x.starts_at))} – ${esc(fdt(x.ends_at))}</td><td>${st(x.status, BST)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin reservas este día.</p>'}
      ${bl.map(x => `<p class="small">Bloqueado: ${esc(name(x.service_id))}${x.reason ? ' · ' + esc(x.reason) : ''} ${perm.mgr ? `<button class="btn ghost sm" data-ub="${esc(x.id)}">Desbloquear</button>` : ''}</p>`).join('')}
      ${perm.mgr && sid && !bl.length ? `<div class="row"><input id="bl-r" placeholder="Motivo (opcional)" style="max-width:280px;margin:0"><button class="btn sm" id="bl-go">Bloquear este día</button></div>` : ''}
      ${perm.mgr && !sid ? '<p class="mut small">Elige un servicio arriba para bloquear días.</p>' : ''}</div>`;
  }
  const prev = new Date(a.getFullYear(), a.getMonth() - 1, 1), next = new Date(a.getFullYear(), a.getMonth() + 1, 1);
  app.innerHTML = head + `<div class="row" style="justify-content:space-between;margin-bottom:12px">
      <div class="row"><button class="btn ghost sm" data-mo="${ym(prev)}" aria-label="Mes anterior">←</button><h2 style="margin:0;min-width:220px;text-align:center">${esc(monthName(month))}</h2><button class="btn ghost sm" data-mo="${ym(next)}" aria-label="Mes siguiente">→</button></div>
      <label style="margin:0;min-width:260px">Servicio<select id="cal-s"><option value="">Todos los servicios</option>${svcs.map(x => `<option value="${esc(x.id)}"${x.id === sid ? ' selected' : ''}>${esc(x.title_es)}</option>`).join('')}</select></label></div>
    <div class="cal">${Array.from({ length: 7 }, (_, i) => `<div class="cw">${esc(new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'short' }))}</div>`).join('')}${cells.join('')}</div>
    <p class="mut small" style="margin-top:8px"><span class="ev requested">Solicitada</span> <span class="ev awaiting_payment">Pendiente de pago</span> <span class="ev paid">Pagada</span> <span class="ev completed">Completada</span></p>${detail}`;
  $$('[data-mo]').forEach(x => x.onclick = () => { S.calMonth = x.dataset.mo; S.calDay = null; render(); });
  $('#cal-s').onchange = e => { S.calSvc = e.target.value; render(); };
  $$('[data-day]').forEach(x => x.onclick = () => { S.calDay = x.dataset.day; render(); });
  $$('[data-ub]').forEach(x => x.onclick = async () => { try { await q(sb.from('availability_blocks').delete().eq('id', x.dataset.ub)); toast('Día desbloqueado'); render(); } catch (e) { fail(e); } });
  $('#bl-go')?.addEventListener('click', async () => {
    const d0 = new Date(sel + 'T00:00'), d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
    try { await q(sb.from('availability_blocks').insert({ service_id: sid, starts_at: d0.toISOString(), ends_at: d1.toISOString(), reason: $('#bl-r').value.trim() || null })); toast('Día bloqueado'); render(); } catch (e) { fail(e); }
  });
}
// CSV para Excel en español: separador «;», coma decimal y UTF-8 con BOM
function downloadCsv(name, head, rows) {
  // 17 dic: un texto que empieza por = + - @ (o tabulador) se abre como fórmula en Excel; se le antepone un apóstrofo
  const cell = v => { const t = typeof v === 'number' ? String(v.toFixed(2)).replace('.', ',') : String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&"); return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const csv = '﻿' + [head, ...rows].map(r => r.map(cell).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const PST = { pending: 'Pendiente', in_transit: 'En camino', paid: 'Pagada', failed: 'Fallida' };
// Reservas que se liquidan: pagadas o completadas, y canceladas con gastos (cuentan solo por los gastos)
const KILLED = ['cancelled', 'refunded'];
const settleable = l => l.filter(b => ['paid', 'completed'].includes(b.status) || (KILLED.includes(b.status) && (Number(b.cancel_fee) > 0 || (b.refund_fee_payer === 'provider' && Number(b.refund_fee) > 0))))
  .flatMap(b => [...(KILLED.includes(b.status) ? (Number(b.cancel_fee) > 0 ? [{ ...b, total: b.cancel_fee, discount_amount: 0, commission_amount: b.fee_commission, provider_amount: b.fee_provider }] : []) : [b]),
    // Gasto de devolución cuando cancela el proveedor: se descuenta de su liquidación (15 dic; consta en su contrato)
    ...(KILLED.includes(b.status) && b.refund_fee_payer === 'provider' && Number(b.refund_fee) > 0 ? [{ ...b, ref: b.ref + ' · gasto de devolución', total: 0, discount_amount: 0, commission_amount: 0, provider_amount: -Number(b.refund_fee) }] : []),
    // Daños cobrados de la fianza: van íntegros al proveedor
    ...(Number(b.deposit_charged) > 0 ? [{ ...b, ref: b.ref + ' · daños', total: b.deposit_charged, discount_amount: 0, commission_amount: 0, provider_amount: b.deposit_charged }] : [])]);
// Pedidos de entradas pagados de eventos del organizador, como filas de liquidación (lo del organizador, por la fecha del evento)
const orderRows = (orders, evs) => orders.filter(o => o.status === 'paid').map(o => { const e = evs.find(x => x.id === o.event_id) || {};
  return { id: o.id, ref: o.ref, starts_at: e.starts_at, service_id: null, _svc: 'Entradas: ' + (e.title_es || ''), client_name: o.buyer_name, status: 'paid', total: o.total, discount_amount: 0, commission_amount: o.commission_amount, provider_amount: o.organizer_amount, provider_id: e.org_id }; });
const settleRows = (bks, svcName) => bks.map(b => [b.ref, fdate(b.starts_at), b._svc || svcName(b.service_id), b.client_name, BST[b.status], Number(b.total), Number(b.discount_amount || 0), Number(b.commission_amount), Number(b.provider_amount)]);
const SETTLE_HEAD = ['Referencia', 'Fecha', 'Servicio', 'Cliente', 'Estado', 'Total', 'Descuento', 'Comisión V Concierge', 'Para el proveedor'];
// ===== Facturas de comisión =====
// IVA de la comisión: lo de las facturas ya emitidas y, para lo que falta por facturar, el estimado según el país
// del proveedor (España 21 %; resto, 0 por inversión del sujeto pasivo o no sujeta).
const IREG = { general: 'IVA', reverse_charge: 'Inversión del sujeto pasivo', not_subject: 'No sujeta a IVA' };
const IMODE = { monthly: 'Una factura al mes', per_booking: 'Una factura por reserva' };
const liveInv = invs => invs.filter(i => i.kind === 'commission' && !invs.some(r => r.rectifies_id === i.id));
function commVat(comm, country, invs, rate = 21) {
  const live = liveInv(invs), inv = live.reduce((s, i) => s + Number(i.base), 0), vat = live.reduce((s, i) => s + Number(i.vat), 0);
  const rest = Math.max(0, Math.round((comm - inv) * 100) / 100), r = !country || String(country).toUpperCase() === 'ES' ? rate : 0;
  return Math.round((vat + rest * r / 100) * 100) / 100;
}
async function downloadInvoicePdf(inv, btn) {
  if (btn) btn.disabled = true;
  try {
    const { data } = await sb.auth.getSession();
    if (DEMO) throw new Error(DEMO_MSG);
    const r = await fetch(`${SUPABASE_URL}/functions/v1/invoice-pdf`, { method: 'POST',
      headers: { Authorization: `Bearer ${data.session?.access_token || ''}`, apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoice_id: inv.id }) });
    if (!r.ok) { let m = 'No se ha podido generar el PDF'; try { m = (await r.json()).error || m; } catch (e) { /* respuesta sin JSON */ } throw new Error(m); }
    const url = URL.createObjectURL(await r.blob()), a = document.createElement('a');
    a.href = url; a.download = `${inv.code}.pdf`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
    toast('Factura descargada');
  } catch (e) { fail(e); } finally { if (btn) btn.disabled = false; }
}
const invState = (i, invs) => { const r = invs.find(x => x.rectifies_id === i.id), o = i.rectifies_id && invs.find(x => x.id === i.rectifies_id);
  return i.kind === 'rectifying' ? `<span class="st cancelled">Rectificativa</span>${o ? ` <span class="mut small"><span>Rectifica</span> ${esc(o.code)}</span>` : ''}`
    : r ? `<span class="st cancelled">Anulada</span> <span class="mut small"><span>Rectificada en</span> ${esc(r.code)}</span>` : '<span class="st completed">Emitida</span>'; };
const invBtns = (i, admin, invs) => `<button type="button" class="btn ghost sm" data-ipdf="${esc(i.id)}">PDF</button>${admin && i.kind === 'commission' && !invs.some(r => r.rectifies_id === i.id)
  ? ` <details class="inline-d"><summary class="btn ghost sm">Anular</summary><div class="row" style="margin-top:6px"><input data-irsn="${esc(i.id)}" placeholder="Motivo de la anulación" style="margin:0;min-width:220px" aria-label="Motivo de la anulación de ${esc(i.code)}"><button type="button" class="btn bad sm" data-irect="${esc(i.id)}">Emitir rectificativa</button></div></details>` : ''}`;
function bindInvBtns(invs, admin) {
  $$('[data-ipdf]').forEach(b => b.onclick = () => downloadInvoicePdf(invs.find(i => i.id === b.dataset.ipdf), b));
  if (admin) $$('[data-irect]').forEach(b => b.onclick = async () => {
    const reason = $(`[data-irsn="${b.dataset.irect}"]`).value.trim();
    if (reason.length < 5) { toast('Indica el motivo de la anulación'); return; }
    b.disabled = true;
    try { const r = await q(sb.rpc('rectify_invoice', { p_invoice: b.dataset.irect, p_reason: reason })); toast('Rectificativa emitida: ' + r.code); render(); } catch (e) { b.disabled = false; fail(e); }
  });
}
const INV_HEAD = ['Número', 'Fecha', 'Tipo', 'Rectifica', 'Cliente', 'NIF', 'País', 'Base imponible', 'IVA %', 'IVA', 'Total', 'Régimen', 'Periodo'];
const invRows = invs => invs.map(i => [i.code, i.issued_on, i.kind === 'rectifying' ? 'Rectificativa' : 'Factura', invs.find(x => x.id === i.rectifies_id)?.code || '', i.recipient_name, i.recipient_tax_id, i.recipient_country,
  Number(i.base), Number(i.vat_pct), Number(i.vat), Number(i.total), IREG[i.vat_regime] || '', `${i.period_from} / ${i.period_to}`]);
const COUNTRIES = [['ES', 'España'], ['PT', 'Portugal'], ['FR', 'Francia'], ['IT', 'Italia'], ['DE', 'Alemania'], ['NL', 'Países Bajos'], ['BE', 'Bélgica'], ['IE', 'Irlanda'], ['AT', 'Austria'], ['LU', 'Luxemburgo'],
  ['SE', 'Suecia'], ['DK', 'Dinamarca'], ['FI', 'Finlandia'], ['PL', 'Polonia'], ['GR', 'Grecia'], ['MT', 'Malta'], ['CY', 'Chipre'], ['GB', 'Reino Unido'], ['CH', 'Suiza'], ['NO', 'Noruega'], ['US', 'Estados Unidos'], ['AE', 'Emiratos Árabes Unidos'], ['MX', 'México'], ['XX', 'Otro país']];

// Plataforma → Registro de viajeros: V Concierge comunica cada reserva de alojamiento (RH) en 24 horas
// y vigila que el alojamiento comunique el parte de viajeros (PV).
async function adminTravelers(head, seq) {
  const svcs = await q(sb.from('services').select('id,title_es,category_id,ses_code,zone,provider_id').in('category_id', ACC_CATS));
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const bks = svcs.length ? await q(sb.from('bookings').select('*').in('service_id', svcs.map(x => x.id)).in('status', ['requested', 'awaiting_payment', 'paid', 'completed']).gte('ends_at', since).order('starts_at')) : [];
  const ids = bks.map(x => x.id);
  const [docs, comms, orgs] = ids.length ? await Promise.all([q(sb.from('booking_documents').select('booking_id,data,created_at').eq('kind', 'guest_list').in('booking_id', ids)),
    q(sb.from('ses_communications').select('*').in('booking_id', ids)), q(sb.from('organizations').select('id,trade_name').in('id', [...new Set(bks.map(x => x.provider_id))]))]) : [[], [], []];
  if (seq !== renderSeq) return;
  const gl = id => docs.filter(d => d.booking_id === id).sort((a, b) => a.created_at < b.created_at ? 1 : -1)[0]?.data.guests || [];
  const has = (id, k) => comms.some(c => c.booking_id === id && c.kind === k);
  const late = b => !has(b.id, 'RH') && Date.now() - new Date(b.created_at).getTime() > 24 * 3600e3;
  const pendRH = bks.filter(b => !has(b.id, 'RH')).length, pendPV = bks.filter(b => new Date(b.starts_at) <= new Date() && !has(b.id, 'PV')).length;
  app.innerHTML = head + `<p class="mut" style="max-width:780px">Como plataforma intermediaria, V Concierge tiene que comunicar cada reserva de alojamiento a SES.HOSPEDAJES (Ministerio del Interior) en las 24 horas siguientes a hacerse o cancelarse. El alojamiento comunica además el parte de viajeros en las 24 horas siguientes a la entrada. Descarga el fichero, súbelo en SES.HOSPEDAJES → Alta masiva y márcalo aquí como comunicado.</p>
    <div class="kpis"><div class="kpi"><b>${pendRH}</b><span>reservas sin comunicar</span></div><div class="kpi"><b>${bks.filter(late).length}</b><span>fuera de plazo</span></div><div class="kpi"><b>${pendPV}</b><span>partes de viajeros pendientes</span></div></div>
    ${bks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Reserva</th><th>Alojamiento</th><th>Llegada</th><th>Huéspedes</th><th>Reserva (V Concierge)</th><th>Parte de viajeros</th></tr></thead><tbody>
    ${bks.map(b => { const sv = svcs.find(x => x.id === b.service_id) || {}, g = gl(b.id); return `<tr${late(b) ? ' class="late"' : ''}><td><a href="#/r/${esc(b.id)}">${esc(b.ref)}</a><br><span class="mut small">${esc(b.client_name)}</span></td>
      <td>${esc(sv.title_es)}<br><span class="mut small">${esc(orgs.find(o => o.id === b.provider_id)?.trade_name || '')}${sv.ses_code ? ' · SES ' + esc(sv.ses_code) : ' · <span>sin código SES</span>'}</span></td>
      <td>${esc(fdt(b.starts_at))}</td><td>${g[0]?.first_name ? `${g.length}` : '<span class="mut small">Falta la lista</span>'}</td>
      <td>${sesState(comms.filter(c => c.booking_id === b.id), 'RH')}${late(b) ? '<br><span class="err small">Fuera de plazo</span>' : ''}${has(b.id, 'RH') ? '' : sesBox('RH', b.id)}</td>
      <td>${sesState(comms.filter(c => c.booking_id === b.id), 'PV')}${g[0]?.first_name && !has(b.id, 'PV') ? sesBox('PV', b.id) : ''}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="mut">No hay reservas de alojamiento en los últimos 30 días ni próximas.</p>'}
    <p class="mut small">Los códigos de tipo de documento, pago (PLATF: plataforma de pago) y parentesco siguen el ejemplo oficial de SES.HOSPEDAJES. Para residentes en España, SES puede pedir el código INE del municipio: si al subir el fichero da error, añádelo en la propia plataforma.</p>`;
  $$('[data-sesx]').forEach(x => x.onclick = () => { const b = bks.find(y => y.id === x.dataset.b); downloadText(`${x.dataset.sesx}-${b.ref}.xml`, sesXml(x.dataset.sesx, b, svcs.find(y => y.id === b.service_id) || {}, gl(b.id))); });
  $$('[data-sesm]').forEach(x => x.onclick = async () => { try { await q(sb.rpc('ses_mark', { p_booking: x.dataset.b, p_kind: x.dataset.sesm, p_lote: $(`[data-seslote="${x.dataset.sesm}${x.dataset.b}"]`)?.value || null })); toast('Marcado como comunicado'); render(); } catch (e) { fail(e); } });
}

async function adminBilling(head, seq) {
  const now = new Date(), month = S.invMonth || ym(new Date(now.getFullYear(), now.getMonth() - 1, 1)), [a, b] = monthRange(month);
  const [bs, invs0, orgs, privs, alerts] = await Promise.all([
    q(sb.from('billing_settings').select('*').maybeSingle()),
    q(sb.from('invoices').select('*').order('record_at', { ascending: true })),
    q(sb.from('organizations').select('id,trade_name').eq('kind', 'provider').order('trade_name')),
    q(sb.from('organization_private').select('org_id,legal_name,tax_id,address,country,invoice_mode')),
    q(sb.from('billing_alerts').select('*').order('created_at', { ascending: false }).limit(100)).catch(() => [])]);
  if (seq !== renderSeq) return;
  const invs = invs0.filter(i => i.period_from === month + '-01'), set = bs || {}, ready = set.legal_name && set.tax_id && set.address;
  const sum = k => invs.reduce((s, i) => s + Number(i[k]), 0), closed = b <= now;
  const prev = new Date(a.getFullYear(), a.getMonth() - 1, 1), next = new Date(a.getFullYear(), a.getMonth() + 1, 1);
  const pv = id => privs.find(x => x.org_id === id) || {};
  const ALK = { hold_placed: 'Retención puesta', hold_expiring: 'Caduca pronto', hold_captured: 'Retención cobrada', hold_released: 'Retención liberada', hold_failed: 'Sin retención', manual: 'Acción manual' };
  const urgentK = k => ['hold_expiring', 'hold_failed', 'manual'].includes(k);
  const openA = alerts.filter(x => x.status === 'open').sort((x, y) => (urgentK(y.kind) - urgentK(x.kind)) || (new Date(x.due_at || x.created_at) - new Date(y.due_at || y.created_at)));
  const doneA = alerts.filter(x => x.status !== 'open').slice(0, 20);
  const alRow = x => `<tr><td>${x.status === 'open' && urgentK(x.kind) ? '<span class="st cancelled">' : '<span class="st">'}${esc(ALK[x.kind] || x.kind)}</span></td>
    <td><b>${esc(x.title)}</b>${x.details ? `<br><span class="mut small">${esc(x.details)}</span>` : ''}</td><td class="n">${x.amount != null ? eur(x.amount) : ''}</td>
    <td>${x.due_at ? esc(fdt(x.due_at)) : esc(fdt(x.created_at))}</td>
    <td class="n">${x.trip_id ? `<a class="btn ghost sm" href="#/viaje/${esc(x.trip_id)}">Ver</a>` : x.booking_id ? `<a class="btn ghost sm" href="#/r/${esc(x.booking_id)}">Ver</a>` : ''}
      ${x.status === 'open' ? ` <button class="btn sm" type="button" data-aldone="${esc(x.id)}">Hecho</button>` : ` <span class="mut small">${esc(fdate(x.done_at))}</span>`}</td></tr>`;
  const alHead = '<thead><tr><th>Aviso</th><th>Qué hay que hacer</th><th class="n">Importe</th><th>Fecha límite</th><th></th></tr></thead>';
  app.innerHTML = head + `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Avisos de facturación ${openA.length ? `<span class="cartn">${openA.length}</span>` : ''}</h3>
      <p class="mut small">Retenciones en tarjeta de los carritos (puestas, a 48 h de caducar, cobradas o liberadas), carritos que no se pudieron retener y devoluciones que hay que hacer a mano en el banco. Cada aviso llega también por email.</p>
      ${openA.length ? `<div class="scroll"><table class="stack">${alHead}<tbody>${openA.map(alRow).join('')}</tbody></table></div>` : '<p class="mut">No hay avisos pendientes.</p>'}
      ${doneA.length ? `<details style="margin-top:10px"><summary class="mut small" style="cursor:pointer">Avisos ya gestionados</summary><div class="scroll"><table class="stack">${alHead}<tbody>${doneA.map(alRow).join('')}</tbody></table></div></details>` : ''}
      <form class="row" id="bi-aml" style="margin-top:12px"><label class="small" style="margin:0">Email de la persona de facturación<input id="bi-am" type="email" value="${esc(set.billing_email)}" placeholder="${esc(set.email || 'vconciergeibiza@gmail.com')}" style="margin:4px 0 0;max-width:300px"></label><button class="btn ghost sm" style="align-self:flex-end">Guardar</button></form>
      <p class="mut small">Si lo dejas vacío, los avisos llegan al email de la oficina.</p></div>
    <p class="mut" style="max-width:760px">V Concierge factura a cada proveedor su comisión con el IVA aparte, al cerrar el mes, y el importe se descuenta de su liquidación. Las facturas no se pueden cambiar ni borrar: si hay un error se anula con una rectificativa y se vuelve a emitir.</p>
    ${ready ? '' : '<p class="note">Antes de emitir facturas, completa abajo los datos fiscales de V Concierge.</p>'}
    <div class="row" style="margin-bottom:12px"><button class="btn ghost sm" data-imo="${ym(prev)}" aria-label="Mes anterior">←</button><h2 style="margin:0;min-width:220px;text-align:center">${esc(monthName(month))}</h2><button class="btn ghost sm" data-imo="${ym(next)}" aria-label="Mes siguiente"${next > now ? ' disabled' : ''}>→</button></div>
    <div class="kpis"><div class="kpi"><b>${invs.length}</b><span>facturas</span></div><div class="kpi"><b>${eur(sum('base'))}</b><span>base imponible</span></div><div class="kpi"><b>${eur(sum('vat'))}</b><span>IVA</span></div><div class="kpi"><b>${eur(sum('total'))}</b><span>total</span></div></div>
    <div class="row" style="margin:14px 0"><button class="btn" id="bi-go" type="button"${ready && closed ? '' : ' disabled'}>Emitir las facturas de ${esc(monthName(month))}</button>
      ${closed ? '' : '<span class="mut small">El mes todavía no ha terminado.</span>'}<button class="btn ghost sm" id="bi-csv" type="button"${invs.length ? '' : ' disabled'}>Libro de facturas emitidas (CSV)</button><button class="btn ghost sm" id="bi-chk" type="button">Comprobar la cadena de facturas</button></div>
    <div id="bi-out" aria-live="polite"></div>
    ${invs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Número</th><th>Fecha</th><th>Proveedor</th><th class="n">Base</th><th class="n">IVA</th><th class="n">Total</th><th>Estado</th><th></th></tr></thead><tbody>
      ${invs.map(i => `<tr><td><b>${esc(i.code)}</b></td><td>${esc(fdate(i.issued_on))}</td><td>${esc(i.recipient_name)}<br><span class="mut small">${esc(i.recipient_tax_id)} · <span>${i.vat_regime === 'general' ? `IVA ${esc(Number(i.vat_pct))} %` : esc(IREG[i.vat_regime] || '')}</span></span></td>
        <td class="n">${eur(i.base)}</td><td class="n">${eur(i.vat)}</td><td class="n"><b>${eur(i.total)}</b></td><td>${invState(i, invs0)}</td><td class="n">${invBtns(i, true, invs0)}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="mut">Todavía no hay facturas de este mes.</p>'}
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Anuncios destacados</h3>
      <p class="mut small">La factura de cada destacado se emite sola al pagarse. Si faltaban datos fiscales, queda pendiente: complétalos y emítelas aquí.</p>
      <button class="btn ghost sm" id="bi-feat" type="button">Emitir facturas de destacados pendientes</button></div>
    <form class="box form" id="bi-one" style="margin-top:18px;max-width:none"><h3 style="margin-top:0">Facturar una reserva ya</h3>
      <p class="mut small">Para proveedores que piden la factura de una reserva sin esperar al cierre del mes. La reserva tiene que estar pagada o completada.</p>
      <div class="row"><input id="bi-ref" placeholder="Referencia de la reserva (VC-…)" required style="margin:0;max-width:260px" aria-label="Referencia de la reserva"><button class="btn sm"${ready ? '' : ' disabled'}>Emitir factura</button></div></form>
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Forma de facturar a cada proveedor</h3>
      <p class="mut small">Por defecto, una factura al mes. Solo V Concierge lo cambia; afecta a lo que aún no se ha facturado.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Proveedor</th><th>Datos fiscales</th><th>Facturación</th></tr></thead><tbody>
      ${orgs.map(o => { const p = pv(o.id), ok = p.legal_name && p.tax_id && p.address; return `<tr><td>${esc(o.trade_name)}</td>
        <td>${ok ? `${esc(p.legal_name)} · ${esc(p.tax_id)} · ${esc(p.country || 'ES')}` : '<span class="st cancelled">Incompletos</span>'}</td>
        <td><select data-imode="${esc(o.id)}" style="margin:0;max-width:220px" aria-label="Facturación de ${esc(o.trade_name)}">${Object.entries(IMODE).map(([k, t]) => `<option value="${k}"${(p.invoice_mode || 'monthly') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></td></tr>`; }).join('')}
      </tbody></table></div></div>
    <details class="box" style="margin-top:18px"${ready ? '' : ' open'}><summary style="cursor:pointer"><b>Datos fiscales de V Concierge</b></summary>
      <form class="form" id="bi-set" style="max-width:none;margin-top:12px"><div class="grid2">
        <label>Razón social<input id="bs-n" required value="${esc(set.legal_name)}"></label><label>NIF<input id="bs-t" required value="${esc(set.tax_id)}"></label>
        <label>Dirección<input id="bs-a" required value="${esc(set.address)}"></label><label>Código postal<input id="bs-p" value="${esc(set.postal_code)}"></label>
        <label>Localidad<input id="bs-c" value="${esc(set.city)}"></label><label>Email de facturación<input id="bs-e" type="email" value="${esc(set.email)}"></label>
        <label>IVA de la comisión (%)<input id="bs-v" type="number" min="0" max="30" step="0.5" value="${esc(set.vat_pct ?? 21)}"></label></div>
        <p class="mut small">Salen en cada factura que se emite a partir de ahora; las ya emitidas conservan los datos con los que se emitieron.</p>
        <button class="btn sm">Guardar</button></form></details>`;
  $$('[data-imo]').forEach(x => x.onclick = () => { S.invMonth = x.dataset.imo; render(); });
  $$('[data-aldone]').forEach(x => x.onclick = async () => { x.disabled = true; try { await q(sb.from('billing_alerts').update({ status: 'done' }).eq('id', x.dataset.aldone)); toast('Aviso marcado como hecho'); render(); } catch (e) { x.disabled = false; fail(e); } });
  $('#bi-aml').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('billing_settings').update({ billing_email: $('#bi-am').value.trim() || null }).eq('id', true)); toast('Guardado'); } catch (e) { fail(e); } };
  bindInvBtns(invs0, true);
  $('#bi-csv')?.addEventListener('click', () => downloadCsv(`facturas-${month}.csv`, INV_HEAD, invRows(invs)));
  $('#bi-chk').onclick = async () => { try { const [r] = await q(sb.rpc('invoice_chain_check')); r.broken_at ? fail(new Error('La cadena de facturas está rota en ' + r.broken_at)) : toast(`Cadena correcta (${r.checked} facturas)`); } catch (e) { fail(e); } };
  const showOut = rows => { const bad = rows.filter(r => r.problem), okN = rows.filter(r => r.invoice_id).length;
    $('#bi-out').innerHTML = `<div class="box" style="margin-bottom:14px"><p><b>${okN}</b> <span>facturas emitidas</span></p>${bad.length ? `<p class="err"><span>Sin emitir</span>:</p><ul>${bad.map(r => `<li>${esc(r.trade_name)}: <span>${esc(r.problem)}</span></li>`).join('')}</ul>` : ''}${!rows.length ? '<p class="mut">No había nada pendiente de facturar.</p>' : ''}</div>`; };
  $('#bi-go').onclick = async ev => { ev.target.disabled = true;
    try { const rows = await q(sb.rpc('issue_commission_invoices', { p_month: month + '-01' })); S.invOut = rows; await render(); } catch (e) { ev.target.disabled = false; fail(e); } };
  if (S.invOut) { showOut(S.invOut); S.invOut = null; }
  $('#bi-feat').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const r = await q(sb.rpc('issue_featured_invoices'));
      const ok = r.filter(x => x.code), bad = r.filter(x => x.problem);
      toast(ok.length ? `Facturas emitidas: ${ok.map(x => x.code).join(', ')}` + (bad.length ? ` · ${bad.length} pendientes: ${bad[0].problem}` : '') : bad.length ? bad[0].problem : 'No hay facturas de destacados pendientes', !ok.length && !!bad.length);
      if (ok.length) render();
    } catch (er) { fail(er); }
    b.disabled = false;
  };
  $('#bi-one').onsubmit = async ev => { ev.preventDefault();
    try {
      const bk = await q(sb.from('bookings').select('id,ref,starts_at,status').eq('ref', $('#bi-ref').value.trim().toUpperCase()).maybeSingle());
      if (!bk) throw new Error('No hay ninguna reserva con esa referencia');
      if (!['paid', 'completed', 'cancelled'].includes(bk.status)) throw new Error('La reserva todavía no está pagada');
      const rows = await q(sb.rpc('issue_commission_invoices', { p_month: ym(new Date(bk.starts_at)) + '-01', p_booking: bk.id }));
      const r = rows.find(x => x.invoice_id); if (r) { toast('Factura emitida: ' + r.code); S.invMonth = ym(new Date(bk.starts_at)); render(); }
      else if (rows[0]?.problem) throw new Error(rows[0].problem); else throw new Error('Esa reserva ya está facturada o no tiene comisión');
    } catch (e) { fail(e); } };
  $$('[data-imode]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_private').update({ invoice_mode: x.value }).eq('org_id', x.dataset.imode)); toast('Forma de facturar guardada'); } catch (e) { fail(e); } });
  $('#bi-set').onsubmit = async ev => { ev.preventDefault(); const v = id => $(id).value.trim() || null;
    try { await q(sb.from('billing_settings').update({ legal_name: v('#bs-n'), tax_id: (v('#bs-t') || '').toUpperCase().replace(/\s/g, ''), address: v('#bs-a'), postal_code: v('#bs-p'), city: v('#bs-c'), email: v('#bs-e'), vat_pct: Number($('#bs-v').value || 21) }).eq('id', true));
      toast('Datos fiscales guardados'); render(); } catch (e) { fail(e); } };
}

// Cada cuánto cobra el proveedor o la empresa (17 dic): mensual por defecto o semanal, sin coste. Lo cambia el titular o un gestor.
function payFreqBox(freq, canEdit, pays = []) {
  const paid = pays.filter(p => p.status === 'paid').sort((x, y) => String(y.period_from).localeCompare(String(x.period_from))).slice(0, 12);
  return `<div class="box" style="max-width:820px;margin-bottom:18px"><h3 style="margin-top:0">Cada cuánto cobras</h3>
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><select id="pfq" style="max-width:220px;margin:0" aria-label="Cada cuánto cobras"${canEdit ? '' : ' disabled'}>${Object.entries(FREQ).map(([k, t]) => `<option value="${k}"${k === freq ? ' selected' : ''}>${t}</option>`).join('')}</select>
    <span class="mut small" style="max-width:520px">${freq === 'weekly' ? 'Cobras cada semana: los servicios de lunes a domingo te los pagamos el miércoles siguiente.' : 'Cobras cada mes: los servicios del mes te los pagamos a principios del mes siguiente.'} Puedes cambiarlo cuando quieras, sin coste. La factura de la comisión te llega con cada pago.${canEdit ? '' : ' Solo el titular o un gestor pueden cambiarlo.'}</span></div>
    ${paid.length ? `<div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>Periodo</th><th>Reservas</th><th class="n">Pagado</th><th>Fecha</th><th>Referencia</th></tr></thead><tbody>${paid.map(p => `<tr><td>${esc(payPeriod(p))}<br><span class="mut small">${esc(FREQ[p.frequency] || 'Mensual')}</span></td><td>${esc(p.bookings_count || 0)}</td><td class="n"><b>${eur(p.amount)}</b>${Number(p.fees_amount) > 0 || Number(p.rappel_amount) > 0 ? `<br><span class="mut small">descontado ${eur(Number(p.fees_amount || 0) + Number(p.rappel_amount || 0))}</span>` : ''}</td><td>${esc(fdate(p.paid_at))}</td><td>${esc(p.reference || '—')}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`;
}
function bindPayFreq(orgId) {
  $('#pfq')?.addEventListener('change', async e => { const v = e.target.value; e.target.disabled = true;
    try { await q(sb.rpc('set_payout_frequency', { p_org: orgId, p_freq: v })); toast(v === 'weekly' ? 'Desde ahora cobras cada semana (pago los miércoles)' : 'Desde ahora cobras cada mes'); render(); } catch (err) { fail(err); e.target.disabled = false; } });
}
// ===== Pagos por transferencia SEPA (19 dic 2026) =====
// Cada empresa guarda su cuenta para cobrar (titular, IBAN, BIC). Solo la ven su titular o gestor y V Concierge.
// La plataforma prepara la remesa SEPA (pain.001) de las liquidaciones; el responsable la sube a su banco y la firma allí.
const ibanFmt = s => String(s || '').replace(/(.{4})/g, '$1 ').trim();
const ibanMask = s => s ? `${s.slice(0, 4)} •••• •••• ${s.slice(-4)}` : '';
function ibanValid(raw) {
  const s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const d = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  let r = 0; for (const ch of d) r = (r * 10 + Number(ch)) % 97;
  return r === 1;
}
function payAccHtml(orgId, canEdit) {
  setTimeout(() => payAccLoad(orgId, canEdit), 0);
  return `<div class="box" id="pacc" style="margin-bottom:18px"><p class="mut small" style="margin:0">Cargando la cuenta para cobrar…</p></div>`;
}
async function payAccLoad(orgId, canEdit) {
  const box = $('#pacc'); if (!box) return;
  const a = await q(sb.from('payout_accounts').select('*').eq('org_id', orgId).maybeSingle()).catch(() => null);
  if (!$('#pacc')) return;
  box.innerHTML = `<h3 style="margin-top:0">Cuenta para cobrar</h3>
    <p class="mut small" style="max-width:720px">V Concierge te paga por transferencia bancaria a esta cuenta. Solo la ven las personas que gestionan tu empresa y la administración de V Concierge.</p>
    ${a ? `<p><b>${esc(a.holder)}</b> · ${esc(ibanMask(a.iban))}${a.bic ? ' · ' + esc(a.bic) : ''}</p>` : '<p class="note small">Todavía no has guardado la cuenta para cobrar. Sin ella no podemos pagarte por transferencia.</p>'}
    ${canEdit ? `<details${a ? '' : ' open'}><summary>${a ? 'Cambiar la cuenta' : 'Añadir la cuenta'}</summary><form class="form" id="pacc-f" style="max-width:560px;margin-top:10px">
      <label>Titular de la cuenta<input id="pacc-h" required maxlength="70" value="${esc(a?.holder || '')}" placeholder="Razón social de la empresa"></label>
      <label>IBAN<input id="pacc-i" required maxlength="42" autocomplete="off" placeholder="ES12 3456 7890 1234 5678 9012"></label>
      <label>BIC <span class="mut small">(opcional; obligatorio para cuentas de fuera de la zona SEPA)</span><input id="pacc-b" maxlength="11" value="${esc(a?.bic || '')}"></label>
      <button class="btn sm">Guardar la cuenta</button></form></details>` : ''}`;
  $('#pacc-f')?.addEventListener('submit', async ev => {
    ev.preventDefault();
    const iban = $('#pacc-i').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!ibanValid(iban)) return toast('El IBAN no es correcto. Revísalo.', true);
    try { await q(sb.from('payout_accounts').upsert({ org_id: orgId, holder: $('#pacc-h').value.trim(), iban, bic: $('#pacc-b').value.trim() || null }, { onConflict: 'org_id' })); toast('Cuenta para cobrar guardada'); payAccLoad(orgId, canEdit); }
    catch (e) { fail(e); }
  });
}
// Texto apto para SEPA: sin acentos ni símbolos raros
const sepaTxt = (s, n = 70) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9/\-?:().,'+ ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function sepaXml(debtor, nif, rows, execDate, msgId) {
  const sum = rows.reduce((t, r) => t + Math.round(r.amount * 100), 0) / 100, n = rows.length, now = new Date().toISOString().slice(0, 19);
  const tx = rows.map((r, i) => `      <CdtTrfTxInf>
        <PmtId><EndToEndId>${xmlEsc(sepaTxt(`${msgId}-${i + 1}`, 35))}</EndToEndId></PmtId>
        <Amt><InstdAmt Ccy="EUR">${r.amount.toFixed(2)}</InstdAmt></Amt>
${r.bic ? `        <CdtrAgt><FinInstnId><BIC>${xmlEsc(r.bic)}</BIC></FinInstnId></CdtrAgt>\n` : ''}        <Cdtr><Nm>${xmlEsc(sepaTxt(r.holder))}</Nm></Cdtr>
        <CdtrAcct><Id><IBAN>${xmlEsc(r.iban)}</IBAN></Id></CdtrAcct>
        <RmtInf><Ustrd>${xmlEsc(sepaTxt(r.concept, 140))}</Ustrd></RmtInf>
      </CdtTrfTxInf>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>${xmlEsc(msgId)}</MsgId><CreDtTm>${now}</CreDtTm><NbOfTxs>${n}</NbOfTxs><CtrlSum>${sum.toFixed(2)}</CtrlSum>
      <InitgPty><Nm>${xmlEsc(sepaTxt(debtor.holder))}</Nm>${nif ? `<Id><OrgId><Othr><Id>${xmlEsc(sepaTxt(nif, 35).replace(/ /g, ''))}000</Id></Othr></OrgId></Id>` : ''}</InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>${xmlEsc(msgId)}</PmtInfId><PmtMtd>TRF</PmtMtd><BtchBookg>true</BtchBookg><NbOfTxs>${n}</NbOfTxs><CtrlSum>${sum.toFixed(2)}</CtrlSum>
      <PmtTpInf><SvcLvl><Cd>SEPA</Cd></SvcLvl></PmtTpInf>
      <ReqdExctnDt>${execDate}</ReqdExctnDt>
      <Dbtr><Nm>${xmlEsc(sepaTxt(debtor.holder))}</Nm></Dbtr>
      <DbtrAcct><Id><IBAN>${xmlEsc(debtor.iban)}</IBAN></Id></DbtrAcct>
      <DbtrAgt><FinInstnId>${debtor.bic ? `<BIC>${xmlEsc(debtor.bic)}</BIC>` : '<Othr><Id>NOTPROVIDED</Id></Othr>'}</FinInstnId></DbtrAgt>
      <ChrgBr>SLEV</ChrgBr>
${tx}
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>
`;
}
async function providerSettlements(org, head, seq, perm = {}) {
  const [bks0, pays, svcs, invs, priv] = await Promise.all([
    q(sb.from('bookings').select('*').eq('provider_id', org.id).in('status', ['paid', 'completed', 'cancelled', 'refunded']).order('starts_at')),
    q(sb.from('payouts').select('*').eq('provider_id', org.id)),
    q(sb.from('services').select('id,title_es').eq('provider_id', org.id)),
    q(sb.from('invoices').select('*').eq('recipient_org_id', org.id).order('record_at')),
    q(sb.from('organization_private').select('country,invoice_mode').eq('org_id', org.id).maybeSingle())]);
  const freq = await q(sb.rpc('payout_frequency', { p_org: org.id })).catch(() => 'monthly') || 'monthly';
  const raps = await q(sb.from('rappel_settlements').select('*').eq('org_id', org.id).order('year', { ascending: false })).catch(() => []);
  const evs = await q(sb.from('events').select('id,title_es,starts_at,org_id').eq('org_id', org.id)).catch(() => []);
  const ords = evs.length ? await q(sb.from('ticket_orders').select('id,ref,event_id,status,total,commission_amount,organizer_amount,buyer_name').in('event_id', evs.map(e => e.id)).eq('status', 'paid')).catch(() => []) : [];
  if (seq !== renderSeq) return;
  const bks = [...settleable(bks0), ...orderRows(ords, evs)].sort((a, b) => a.starts_at < b.starts_at ? -1 : 1);
  const svcName = id => svcs.find(x => x.id === id)?.title_es || '';
  const months = [...new Set(bks.map(b => ym(new Date(b.starts_at))))].sort().reverse();
  const sum = (l, k) => l.reduce((x, b) => x + Number(b[k] || 0), 0);
  app.innerHTML = head + payAccHtml(org.id, !!perm.mgr) + payFreqBox(freq, perm.mgr, pays) + `<p class="mut" style="max-width:720px">Reservas pagadas o completadas, agrupadas por el mes del servicio. V Concierge te paga el importe «Para ti» ${freq === 'weekly' ? 'cada semana' : 'cada mes'}: lo vendido menos la comisión y su IVA. La factura de la comisión se emite sola con cada pago (y el día 1, lo que quede del mes anterior). Descarga el detalle en CSV para tu gestoría o para Excel. <span>Las reservas que el cliente cancela con gastos cuentan solo por los gastos.</span></p>
    ${months.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Mes</th><th>Reservas</th><th class="n">Vendido</th><th class="n">Comisión</th><th class="n">IVA comisión</th><th class="n">Para ti</th><th>Liquidación</th><th>Factura</th><th></th></tr></thead><tbody>
    ${months.map(k => { const l = bks.filter(b => ym(new Date(b.starts_at)) === k), np = l.filter(r => pays.some(x => x.frequency === 'weekly' && x.status === 'paid' && (x.items || []).includes(r.ref))).length, pay = pays.find(x => x.period_from === k + '-01' && x.frequency !== 'weekly') || (np ? { status: np === l.length ? 'paid' : 'pending', reference: np === l.length ? 'En pagos semanales' : `${np} de ${l.length} pagadas en pagos semanales` } : null), mi = invs.filter(x => x.period_from === k + '-01'), vat = commVat(sum(l, 'commission_amount'), priv?.country, mi);
      return `<tr><td>${esc(monthName(k))}</td><td>${l.length}</td><td class="n">${eur(sum(l, 'total'))}</td><td class="n">${eur(sum(l, 'commission_amount'))}</td><td class="n">${eur(vat)}${liveInv(mi).length ? '' : '<br><span class="mut small">estimado</span>'}</td><td class="n"><b>${eur(sum(l, 'provider_amount') - vat)}</b></td>
        <td>${pay ? `${st(pay.status === 'paid' ? 'paid' : 'awaiting_payment', { paid: PST.paid, awaiting_payment: PST[pay.status] })}${pay.paid_at ? ' <span class="mut small">' + esc(fdate(pay.paid_at)) + '</span>' : ''}${pay.fees_amount > 0 || pay.rappel_amount > 0 ? `<br><span class="mut small">Descontado: ${pay.fees_amount > 0 ? 'devoluciones ' + eur(pay.fees_amount) : ''}${pay.fees_amount > 0 && pay.rappel_amount > 0 ? ' · ' : ''}${pay.rappel_amount > 0 ? 'rappel ' + eur(pay.rappel_amount) : ''}</span>` : ''}${pay.reference ? '<br><span class="mut small">' + esc(pay.reference) + '</span>' : ''}` : '<span class="mut small">Pendiente</span>'}</td>
        <td>${mi.length ? mi.map(i => `<span class="nowrap">${esc(i.code)}${i.kind === 'rectifying' ? ' <span class="mut small">(rectificativa)</span>' : mi.some(r => r.rectifies_id === i.id) ? ' <span class="mut small">(anulada)</span>' : ''} <button type="button" class="linkb small" data-ipdf="${esc(i.id)}">PDF</button></span>`).join('<br>') : '<span class="mut small">Con el pago</span>'}</td><td class="n"><button class="btn ghost sm" data-csv="${k}">Descargar CSV</button></td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="note">Todavía no tienes reservas pagadas.</p>'}
    ${raps.length ? `<div class="box" style="margin:18px 0"><h3 style="margin-top:0">Rappel anual</h3><p class="mut small" style="max-width:700px">Según tu contrato, V Concierge cobra un rappel sobre tus ventas netas del año en la plataforma (reservas completadas, sin IVA y sin devoluciones). Tienes 15 días para revisar el cálculo; después se descuenta, con su IVA, de tus liquidaciones siguientes. Si ves algún error, escríbenos desde Soporte.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Año</th><th class="n">Ventas netas</th><th class="n">%</th><th class="n">Rappel con IVA</th><th class="n">Descontado</th><th>Revisión hasta</th></tr></thead><tbody>${raps.map(r => `<tr><td>${esc(r.year)}</td><td class="n">${eur(r.net_sales)}</td><td class="n">${esc(r.pct)} %</td><td class="n">${eur(r.total)}</td><td class="n">${eur(r.applied_amount)}</td><td>${esc(fdate(r.review_until))}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
    <p class="mut small">Facturación de la comisión: <b>${esc(IMODE[priv?.invoice_mode || 'monthly'])}</b>. <span>Si necesitas otra forma, pídesela a tu gestor.</span></p>`;
  bindPayFreq(org.id);
  $$('[data-csv]').forEach(x => x.onclick = () => downloadCsv(`liquidacion-${x.dataset.csv}.csv`, SETTLE_HEAD, settleRows(bks.filter(b => ym(new Date(b.starts_at)) === x.dataset.csv), svcName)));
  bindInvBtns(invs, false);
}
async function providerClients(org, head, seq) {
  const bks = await q(sb.from('bookings').select('client_name,client_email,client_phone,status,total,starts_at').eq('provider_id', org.id).order('starts_at', { ascending: false }));
  if (seq !== renderSeq) return;
  const map = new Map();
  for (const b of bks) {
    const k = (b.client_email || b.client_name || '').toLowerCase(); if (!k) continue;
    const c = map.get(k) || { name: b.client_name, email: b.client_email, phone: b.client_phone, n: 0, spent: 0, last: b.starts_at };
    if (LIVE.includes(b.status)) c.n++; if (['paid', 'completed'].includes(b.status)) c.spent += Number(b.total); if (!c.phone && b.client_phone) c.phone = b.client_phone;
    map.set(k, c);
  }
  const list = [...map.values()].sort((x, y) => y.spent - x.spent);
  app.innerHTML = head + (list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Cliente</th><th>Contacto</th><th>Reservas</th><th class="n">Pagado</th><th>Última reserva</th></tr></thead><tbody>
    ${list.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.email)}${c.phone ? '<br>' + esc(c.phone) : ''}</td><td>${c.n}</td><td class="n">${eur(c.spent)}</td><td>${esc(fdate(c.last))}</td></tr>`).join('')}
    </tbody></table></div><p><button class="btn ghost sm" id="cl-csv">Descargar CSV</button></p>
    <p class="mut small">Los datos de los clientes son para gestionar sus reservas. Las ventas a clientes de V Concierge se hacen siempre a través de la plataforma.</p>` : '<p class="note">Todavía no tienes clientes.</p>');
  $('#cl-csv')?.addEventListener('click', () => downloadCsv('clientes.csv', ['Cliente', 'Email', 'Teléfono', 'Reservas', 'Pagado', 'Última reserva'], list.map(c => [c.name, c.email, c.phone, c.n, c.spent, fdate(c.last)])));
}
const MROLE = { owner: 'Titular', manager: 'Gestor', staff: 'Personal' };
const MROLE_INFO = { owner: 'Todo, incluido el equipo', manager: 'Servicios, precios, calendario, last minute, datos fiscales y liquidaciones', staff: 'Reservas, calendario, clientes y mensajes' };
async function providerTeam(org, head, seq, perm) {
  const team = await q(sb.rpc('org_team', { p_org: org.id }));
  if (seq !== renderSeq) return;
  app.innerHTML = head + `<div class="scroll"><table class="stack"><thead><tr><th>Persona</th><th>Email</th><th>Permisos</th><th></th></tr></thead><tbody>
    ${team.map(m => `<tr><td>${esc(m.full_name || '—')}${m.user_id === S.user.id ? ' <span class="mut small">(tú)</span>' : ''}</td><td>${esc(m.email)}</td>
      <td>${perm.own ? `<select data-mr="${esc(m.user_id)}" style="margin:0;max-width:180px" aria-label="Permisos de ${esc(m.email)}">${Object.entries(MROLE).map(([k, t]) => `<option value="${k}"${k === m.member_role ? ' selected' : ''}>${t}</option>`).join('')}</select>` : esc(MROLE[m.member_role])}</td>
      <td class="n">${perm.own && m.user_id !== S.user.id ? `<button class="btn ghost sm" data-rm="${esc(m.user_id)}">Quitar</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="box" style="margin-top:18px;max-width:720px"><h3 style="margin-top:0">Qué puede hacer cada uno</h3>${Object.entries(MROLE).map(([k, t]) => `<p class="small" style="margin-bottom:6px"><b>${t}:</b> ${MROLE_INFO[k]}</p>`).join('')}</div>
    ${perm.own ? `<form class="form" id="tm-f" style="margin-top:18px"><fieldset><legend>Añadir al equipo</legend>
      <label>Email de la persona<input id="tm-m" type="email" required></label>
      <label>Permisos<select id="tm-r">${Object.entries(MROLE).map(([k, t]) => `<option value="${k}"${k === 'staff' ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <button class="btn">Añadir</button><p class="mut small" style="margin-top:10px">La persona tiene que haberse registrado antes en la web con ese email.</p></fieldset></form>` : '<p class="mut small" style="margin-top:12px">Solo el titular puede cambiar el equipo.</p>'}`;
  $('#tm-f')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.rpc('org_add_member', { p_org: org.id, p_email: $('#tm-m').value.trim(), p_role: $('#tm-r').value })); toast('Persona añadida al equipo'); render(); } catch (e) { fail(e); } });
  $$('[data-mr]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_members').update({ member_role: x.value }).eq('org_id', org.id).eq('user_id', x.dataset.mr)); toast('Permisos guardados'); await loadUser(); render(); } catch (e) { fail(e); render(); } });
  $$('[data-rm]').forEach(x => x.onclick = async () => {
    if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Pulsa otra vez para quitar'; return; }
    try { await q(sb.from('organization_members').delete().eq('org_id', org.id).eq('user_id', x.dataset.rm)); toast('Persona quitada del equipo'); render(); } catch (e) { fail(e); }
  });
}

// ===== Plataforma: liquidaciones a proveedores y empresas, mensuales o semanales (17 dic 2026) =====
// Semanal: servicios de lunes a domingo, se pagan el miércoles siguiente, sin coste. Lo elige cada proveedor o empresa en su panel.
// Cada liquidación guarda las referencias que paga (items): nada se paga dos veces si alguien pasa de mensual a semanal o al revés.
const FREQ = { monthly: 'Mensual', weekly: 'Semanal' };
const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const dOf = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const weekLabel = a => { const e = addD(a, 6), o = { day: 'numeric', month: 'short' }; return `Semana del ${a.toLocaleDateString(loc(), o)} al ${e.toLocaleDateString(loc(), { ...o, year: 'numeric' })}`; };
const weekPayDay = a => addD(a, 9); // el miércoles siguiente al domingo
const payPeriod = p => p.frequency === 'weekly' ? weekLabel(dOf(p.period_from)) : monthName(String(p.period_from).slice(0, 7));
// Lo que cobra una empresa: su comisión, la del concierge externo, el suplemento de su colección y, si se cancela con gastos, su parte de esos gastos
const companyRows = (bks, id) => bks.flatMap(b => {
  if (['paid', 'completed'].includes(b.status)) {
    const c = (b.company_id === id ? Number(b.referral_amount || 0) : 0) + (b.co_referral_org_id === id ? Number(b.co_referral_amount || 0) : 0), mk = b.company_id === id ? Number(b.hotel_markup || 0) : 0;
    return c || mk ? [{ ...b, _c: c, _mk: mk, provider_amount: Math.round((c + mk) * 100) / 100 }] : [];
  }
  if (KILLED.includes(b.status) && b.company_id === id && Number(b.fee_hotel) > 0) return [{ ...b, ref: b.ref + ' · gastos de cancelación', total: b.cancel_fee, _c: 0, _mk: Number(b.fee_hotel), provider_amount: Number(b.fee_hotel) }];
  return [];
});
const CO_HEAD = ['Referencia', 'Fecha', 'Servicio', 'Cliente', 'Estado', 'Total reserva', 'Comisión', 'Suplemento', 'Para la empresa'];
const coRows = (l, svcName) => l.map(b => [b.ref, fdate(b.starts_at), svcName(b.service_id), b.client_name, BST[b.status], Number(b.total), b._c, b._mk, b.provider_amount]);
// ¿Esta fila ya la pagó otra liquidación? (las antiguas, sin items, cubren su periodo por fecha de servicio)
const paidBy = (pays, row, skipId) => pays.some(p => p.status === 'paid' && p.id !== skipId && ((p.items || []).length ? p.items.includes(row.ref)
  : row.starts_at && dOf(row.starts_at.slice(0, 10)) >= dOf(p.period_from) && dOf(row.starts_at.slice(0, 10)) <= dOf(p.period_to)));
const isFeeRow = r => String(r.ref).endsWith(' · gasto de devolución');

async function adminSettlements(head, seq) {
  const freq = S.payFreq || 'monthly', kind = S.payKind || 'provider', prov = kind === 'provider';
  let a, b, key, label, month = null;
  if (freq === 'weekly') { a = S.payWeek ? dOf(S.payWeek) : addD(monday(new Date()), -7); b = addD(a, 7); key = ymd(a); label = weekLabel(a); }
  else { month = S.payMonth || ym(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)); [a, b] = monthRange(month); key = month + '-01'; label = monthName(month); }
  const from = freq === 'weekly' ? addD(a, -62) : a; // semanal: recoge también lo que quedó sin pagar de semanas o meses anteriores
  const [bks0, pays0, orgs, svcs, invs, privs, bset] = await Promise.all([
    q(sb.from('bookings').select('*').in('status', ['paid', 'completed', 'cancelled', 'refunded']).gte('starts_at', from.toISOString()).lt('starts_at', b.toISOString())),
    q(sb.from('payouts').select('*').eq('kind', kind)),
    q(sb.from('organizations').select('id,trade_name,kind')), q(sb.from('services').select('id,title_es')),
    prov && month ? q(sb.from('invoices').select('*').eq('period_from', key)) : Promise.resolve([]),
    q(sb.from('organization_private').select('org_id,country,payout_frequency')), q(sb.from('billing_settings').select('vat_pct').maybeSingle())]);
  let ords = [], evs = [], raps = [], rapYear = [], colYear = [];
  if (prov) {
    evs = (await q(sb.from('events').select('id,title_es,starts_at,org_id').gte('starts_at', from.toISOString()).lt('starts_at', b.toISOString())).catch(() => [])).filter(e => e.org_id);
    ords = evs.length ? await q(sb.from('ticket_orders').select('id,ref,event_id,status,total,commission_amount,organizer_amount,buyer_name').in('event_id', evs.map(e => e.id)).eq('status', 'paid')).catch(() => []) : [];
    [raps, rapYear, colYear] = await Promise.all([
      q(sb.from('rappel_settlements').select('*').eq('status', 'calculated').lte('review_until', ymd(new Date()))).catch(() => []),
      q(sb.from('rappel_settlements').select('*').eq('year', a.getFullYear() - 1).order('total', { ascending: false })).catch(() => []),
      q(sb.from('collab_rappels').select('*').eq('year', a.getFullYear() - 1).order('amount', { ascending: false })).catch(() => [])]);
  }
  if (seq !== renderSeq) return;
  const svcName = id => svcs.find(x => x.id === id)?.title_es || '';
  const orgName = id => orgs.find(o => o.id === id)?.trade_name || '';
  const fq = id => privs.find(x => x.org_id === id)?.payout_frequency || 'monthly';
  const inPeriod = r => { const d = r.starts_at && dOf(r.starts_at.slice(0, 10)); return d && d >= (freq === 'weekly' ? from : a) && d < b; };
  const rowsOf = prov ? (() => { const all = [...settleable(bks0), ...orderRows(ords, evs)]; return id => all.filter(r => r.provider_id === id); })() : id => companyRows(bks0, id);
  const ids = prov ? [...new Set([...settleable(bks0).map(x => x.provider_id), ...orderRows(ords, evs).map(x => x.provider_id), ...raps.map(r => r.org_id)])]
    : [...new Set(bks0.flatMap(x => [x.company_id, x.co_referral_org_id]).filter(Boolean))];
  const list = ids.map(id => {
    const pay = pays0.find(p => p.provider_id === id && p.period_from === key && p.frequency === freq), pays = pays0.filter(p => p.provider_id === id);
    const done = pay?.status === 'paid';
    if (!done && fq(id) !== freq) return null; // cada uno sale solo en la vista de su frecuencia
    const l = rowsOf(id).filter(r => done ? ((pay.items || []).length ? pay.items.includes(r.ref) : inPeriod(r)) : inPeriod(r) && !paidBy(pays, r, pay?.id));
    const p = { id, name: orgName(id), pay, l, feeL: l.filter(isFeeRow), comm: l.reduce((s, x) => s + Number(prov ? x.commission_amount : x._c || 0), 0), mk: prov ? 0 : l.reduce((s, x) => s + Number(x._mk || 0), 0) };
    const main = l.filter(r => !isFeeRow(r));
    p.gross = Math.round(main.reduce((s, x) => s + Number(x.provider_amount), 0) * 100) / 100;
    p.fees = Math.round(-p.feeL.reduce((s, x) => s + Number(x.provider_amount), 0) * 100) / 100;
    p.vat = prov ? commVat(p.comm, privs.find(x => x.org_id === id)?.country, invs.filter(i => i.recipient_org_id === id), Number(bset?.vat_pct ?? 21)) : 0;
    p.invd = prov && liveInv(invs.filter(i => i.recipient_org_id === id)).length > 0;
    p.amount = Math.round((p.gross - p.vat) * 100) / 100;
    p.rapL = prov ? raps.filter(r => r.org_id === id) : []; let room = Math.max(0, p.amount - p.fees); p.rapUse = [];
    for (const r of p.rapL) { const left = Math.round((Number(r.total) - Number(r.applied_amount)) * 100) / 100, use = Math.min(left, room); if (use > 0) { p.rapUse.push({ id: r.id, year: r.year, use }); room -= use; } }
    p.rap = Math.round(p.rapUse.reduce((s, x) => s + x.use, 0) * 100) / 100;
    if (done) { p.fees = Number(pay.fees_amount || 0); p.rap = Number(pay.rappel_amount || 0); }
    p.net = Math.round((p.amount - p.fees - p.rap) * 100) / 100;
    return p.l.length || p.rap || pay ? p : null;
  }).filter(Boolean).sort((x, y) => x.name.localeCompare(y.name));
  const nav = freq === 'weekly' ? [ymd(addD(a, -7)), ymd(addD(a, 7))] : [ym(new Date(a.getFullYear(), a.getMonth() - 1, 1)), ym(new Date(a.getFullYear(), a.getMonth() + 1, 1))];
  const seg = (attr, cur, opts) => `<div class="row" role="group" style="gap:6px">${opts.map(([k, t]) => `<button type="button" class="btn sm${k === cur ? '' : ' ghost'}" data-${attr}="${k}"${k === cur ? ' aria-pressed="true"' : ''}>${t}</button>`).join('')}</div>`;
  const nWeekly = privs.filter(x => x.payout_frequency === 'weekly').length;
  app.innerHTML = head + `<div class="row" style="gap:18px;margin-bottom:12px;flex-wrap:wrap">${seg('pk', kind, [['provider', 'Proveedores'], ['company', 'Empresas y hoteles']])}${seg('pf', freq, [['monthly', 'Mensuales'], ['weekly', `Semanales${nWeekly ? ' (' + nWeekly + ')' : ''}`]])}</div>
    <p class="mut small" style="max-width:760px">${freq === 'weekly' ? `Para quien ha elegido cobrar cada semana en su panel: servicios de lunes a domingo, se pagan el miércoles siguiente (esta semana: <b>${esc(fdate(ymd(weekPayDay(a))))}</b>), sin coste. Incluye lo que quedara sin pagar de semanas anteriores. Al marcar pagada se emite sola la factura de la comisión de esas reservas.` : 'Para quien cobra cada mes (la opción por defecto): servicios del mes, se pagan a principios del mes siguiente.'}</p>
    <div class="row" style="margin-bottom:12px"><button class="btn ghost sm" data-per="${nav[0]}" aria-label="Periodo anterior">←</button><h2 style="margin:0;min-width:260px;text-align:center">${esc(label)}</h2><button class="btn ghost sm" data-per="${nav[1]}" aria-label="Periodo siguiente">→</button></div>
    <div class="kpis"><div class="kpi"><b>${eur(list.reduce((s, p) => s + Math.max(0, p.net), 0))}</b>a pagar a ${prov ? 'proveedores' : 'empresas'}</div><div class="kpi"><b>${eur(list.reduce((s, p) => s + p.comm + p.mk, 0))}</b>${prov ? 'comisión de V Concierge' : 'comisiones y suplementos'}</div><div class="kpi"><b>${list.filter(p => p.pay?.status === 'paid').length} / ${list.length}</b>liquidaciones pagadas</div></div>
    ${list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${prov ? 'Proveedor' : 'Empresa'}</th><th>Reservas</th><th class="n">${prov ? 'Comisión' : 'Comisión'}</th><th class="n">${prov ? 'IVA comisión' : 'Suplemento'}</th>${prov ? '<th class="n">Descuentos</th>' : ''}<th class="n">A pagar</th><th>Estado</th><th></th></tr></thead><tbody>
    ${list.map(p => `<tr><td>${esc(p.name)}</td><td>${p.l.length}</td><td class="n">${eur(p.comm)}</td><td class="n">${prov ? `${eur(p.vat)}${p.invd || freq === 'weekly' ? (freq === 'weekly' ? '<br><span class="mut small">estimado</span>' : '') : '<br><span class="mut small">sin facturar</span>'}` : eur(p.mk)}</td>
      ${prov ? `<td class="n">${p.fees || p.rap ? `${p.fees ? `<span class="nowrap">−${eur(p.fees)}</span> <span class="mut small">devoluciones (${p.feeL.length})</span>` : ''}${p.fees && p.rap ? '<br>' : ''}${p.rap ? `<span class="nowrap">−${eur(p.rap)}</span> <span class="mut small">rappel</span>` : ''}` : '—'}</td>` : ''}
      <td class="n"><b>${eur(Math.max(0, p.net))}</b></td>
      <td>${p.pay ? `${st(p.pay.status === 'paid' ? 'paid' : 'awaiting_payment', { paid: PST.paid, awaiting_payment: PST[p.pay.status] })}${p.pay.reference ? '<br><span class="mut small">' + esc(p.pay.reference) + '</span>' : ''}` : '<span class="mut small">Sin liquidar</span>'}</td>
      <td class="n"><div class="row" style="justify-content:flex-end">${p.pay?.status === 'paid' ? '' : `<input data-pref="${esc(p.id)}" placeholder="Referencia de la transferencia" style="max-width:220px;margin:0" aria-label="Referencia de la transferencia a ${esc(p.name)}"><button class="btn sm" data-pay="${esc(p.id)}"${p.l.length || p.rap ? '' : ' disabled'}>Marcar pagada</button>`}<button class="btn ghost sm" data-pcsv="${esc(p.id)}">CSV</button></div></td></tr>`).join('')}
    </tbody></table></div><p class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost sm" id="all-csv">Descargar todo el periodo en CSV</button> <button class="btn sm" id="sepa">Preparar la remesa SEPA de lo pendiente</button></p>
    <p class="mut small" style="max-width:760px">La remesa es un fichero que se sube a la banca online de V Concierge para hacer todas las transferencias de una vez; el banco pide tu firma para enviarlas. Después, marca cada liquidación como pagada con la referencia de la remesa.</p>` : `<p class="mut">No hay nada que liquidar ${freq === 'weekly' ? 'esta semana a quien cobra cada semana' : 'este mes a quien cobra cada mes'}.</p>`}
    ${prov ? `<div class="box" style="margin-top:24px"><h2 style="margin-top:0">Rappel anual ${a.getFullYear() - 1}</h2>
      <p class="mut small" style="max-width:760px">Se calcula solo cada 2 de enero sobre las reservas completadas del año anterior (ventas sin IVA y sin devoluciones), con la escala estándar (1 % desde 50.000 €, 2 % desde 150.000 € y 3 % desde 300.000 €), el % fijo pactado como excepción (en Proveedores) o la escala de su contrato firmado. El proveedor lo ve en su panel y tiene 15 días para revisarlo; después se descuenta solo, con su IVA, de las liquidaciones siguientes, también de las semanales.</p>
      ${rapYear.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Proveedor</th><th class="n">Ventas netas</th><th class="n">%</th><th class="n">Rappel</th><th class="n">Con IVA</th><th class="n">Descontado</th><th>Revisión hasta</th><th>Estado</th></tr></thead><tbody>
      ${rapYear.map(r => `<tr><td>${esc(orgName(r.org_id))}</td><td class="n">${eur(r.net_sales)}</td><td class="n">${esc(r.pct)} %<br><span class="mut small">${r.source === 'contrato' ? 'contrato' : 'empresa'}</span></td><td class="n">${eur(r.amount)}</td><td class="n">${eur(r.total)}</td><td class="n">${eur(r.applied_amount)}</td><td>${esc(fdate(r.review_until))}</td><td>${r.status === 'applied' ? 'Descontado' : r.status === 'cancelled' ? 'Anulado' : 'Pendiente'}</td></tr>`).join('')}
      </tbody></table></div>` : `<p class="mut">Aún no hay rappel calculado de ${a.getFullYear() - 1}.</p>`}
      <p><button class="btn ghost sm" type="button" id="rap-calc">Calcular ahora el rappel de ${a.getFullYear() - 1}</button></p>
      <h3>Rappel de colaboradores ${a.getFullYear() - 1}</h3>
      <p class="mut small" style="max-width:760px">Se calcula a la vez: para cada empresa colaboradora y cada proveedor, su % (2 % por defecto, se cambia en Empresas clientes) sobre las ventas netas que le trajo. Sale del rappel del proveedor y se paga cuando ese proveedor lo ha abonado.</p>
      ${colYear.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Colaborador</th><th>Proveedor</th><th class="n">Ventas netas</th><th class="n">%</th><th class="n">A pagar</th><th>Rappel del proveedor</th><th></th></tr></thead><tbody>
      ${colYear.map(r => { const pr = rapYear.find(x => x.org_id === r.provider_id); return `<tr><td>${esc(orgs.find(o => o.id === r.company_id)?.trade_name || '')}</td><td>${esc(orgs.find(o => o.id === r.provider_id)?.trade_name || '')}</td><td class="n">${eur(r.net_sales)}</td><td class="n">${esc(r.pct)} %</td><td class="n">${eur(r.amount)}</td><td>${pr?.status === 'applied' ? 'Cobrado' : 'Pendiente de cobro'}</td><td class="n">${r.status === 'paid' ? 'Pagado' : `<button class="btn sm" data-cpay="${esc(r.id)}">Marcar pagado</button>`}</td></tr>`; }).join('')}
      </tbody></table></div>` : `<p class="mut">No hay rappel de colaboradores de ${a.getFullYear() - 1}.</p>`}</div>` : `<p class="mut small" style="max-width:760px;margin-top:18px">Comisión de la empresa, comisión del concierge externo y suplemento de su colección privada; en las cancelaciones con gastos, su parte de esos gastos. Importes sin IVA: la empresa lo factura según su forma de facturar.</p>`}`;
  const csvH = prov ? SETTLE_HEAD : CO_HEAD, csvR = l => prov ? settleRows(l, svcName) : coRows(l, svcName), tag = freq === 'weekly' ? 'semana-' + key : month;
  $$('[data-cpay]').forEach(x => x.onclick = async () => { try { await q(sb.rpc('collab_rappel_pay', { p_id: x.dataset.cpay })); toast('Rappel del colaborador pagado'); render(); } catch (e) { fail(e); } });
  $('#rap-calc')?.addEventListener('click', async () => { try { const n = await q(sb.rpc('rappel_calc', { p_year: a.getFullYear() - 1 })); toast(`Rappel calculado para ${n} proveedores`); render(); } catch (e) { fail(e); } });
  $$('[data-pk]').forEach(x => x.onclick = () => { S.payKind = x.dataset.pk; render(); });
  $$('[data-pf]').forEach(x => x.onclick = () => { S.payFreq = x.dataset.pf; render(); });
  $$('[data-per]').forEach(x => x.onclick = () => { if (freq === 'weekly') S.payWeek = x.dataset.per; else S.payMonth = x.dataset.per; render(); });
  $$('[data-pcsv]').forEach(x => x.onclick = () => { const p = list.find(y => y.id === x.dataset.pcsv); downloadCsv(`liquidacion-${tag}-${p.name.replace(/[^\w]+/g, '-')}.csv`, csvH, csvR(p.l)); });
  $('#sepa')?.addEventListener('click', async () => {
    const pend = list.filter(p => p.pay?.status !== 'paid' && p.net > 0);
    if (!pend.length) return toast('No hay liquidaciones pendientes con importe a pagar', true);
    const [deb, accs, bs] = await Promise.all([q(sb.from('company_bank').select('*').maybeSingle()).catch(() => null),
      q(sb.from('payout_accounts').select('*').in('org_id', pend.map(p => p.id))).catch(() => []), q(sb.from('billing_settings').select('legal_name,tax_id').maybeSingle()).catch(() => null)]);
    if (!deb) {
      const holder = prompt('Cuenta de V Concierge desde la que salen los pagos. Titular:', bs?.legal_name || ''); if (!holder) return;
      const iban = (prompt('IBAN de la cuenta de V Concierge:') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!ibanValid(iban)) return toast('El IBAN no es correcto', true);
      const bic = (prompt('BIC de tu banco (opcional):') || '').trim() || null;
      try { await q(sb.from('company_bank').upsert({ id: true, holder, iban, bic })); toast('Cuenta de V Concierge guardada. Vuelve a pulsar para preparar la remesa.'); } catch (e) { fail(e); }
      return;
    }
    const ok = pend.filter(p => accs.some(a => a.org_id === p.id)), miss = pend.filter(p => !accs.some(a => a.org_id === p.id));
    if (!ok.length) return toast('Ninguna de estas empresas ha guardado todavía su cuenta para cobrar', true);
    const d = new Date(); d.setDate(d.getDate() + 1); const exec = ymd(d), msgId = `VC-${tag}-${Date.now().toString(36).toUpperCase()}`.slice(0, 35);
    const rows = ok.map(p => { const a = accs.find(x => x.org_id === p.id); return { holder: a.holder, iban: a.iban, bic: a.bic, amount: Math.round(p.net * 100) / 100, concept: `V Concierge liquidacion ${label} ${p.name}` }; });
    const total = rows.reduce((t, r) => t + r.amount, 0);
    if (!confirm(`Remesa SEPA de ${rows.length} transferencias por ${eur(total)} desde ${ibanMask(deb.iban)}.${miss.length ? `

Sin cuenta para cobrar (no van en la remesa): ${miss.map(p => p.name).join(', ')}.` : ''}

Se descarga el fichero; no se envía nada. ¿Continuar?`)) return;
    downloadText(`remesa-sepa-${tag}.xml`, sepaXml(deb, bs?.tax_id, rows, exec, msgId));
    toast(`Remesa ${msgId} descargada. Súbela a tu banco y, cuando la firmes, marca cada liquidación como pagada con esa referencia.`);
  });
  $('#all-csv')?.addEventListener('click', () => downloadCsv(`liquidaciones-${prov ? 'proveedores' : 'empresas'}-${tag}.csv`, [prov ? 'Proveedor' : 'Empresa', ...csvH], list.flatMap(p => csvR(p.l).map(r => [p.name, ...r]))));
  $$('[data-pay]').forEach(x => x.onclick = async () => {
    const p = list.find(y => y.id === x.dataset.pay);
    const note = [p.fees ? `Gasto de devolución de reservas canceladas por el proveedor: ${eur(p.fees)} (${p.feeL.map(x => x.ref.replace(' · gasto de devolución', '')).join(', ')})` : '', p.rap ? `Rappel descontado: ${p.rapUse.map(x => `${x.year} ${eur(x.use)}`).join(', ')}` : ''].filter(Boolean).join(' · ') || null;
    const row = { provider_id: p.id, kind, frequency: freq, items: p.l.map(r => r.ref), amount: Math.max(0, Math.round(p.net * 100) / 100), gross_amount: Math.round(p.amount * 100) / 100, fees_amount: p.fees, rappel_amount: p.rap, note, currency: 'EUR', status: 'paid', period_from: key, period_to: ymd(addD(b, -1)), bookings_count: p.l.length, paid_at: new Date().toISOString(), reference: $(`[data-pref="${p.id}"]`).value.trim() || null };
    x.disabled = true;
    // Factura de la comisión de lo que se paga (17 dic): se emite sola antes de guardar el pago, una por mes del periodo, sin repetir lo ya facturado
    let codes = [];
    if (prov && p.comm > 0) {
      const dates = p.l.map(r => r.starts_at && dOf(r.starts_at.slice(0, 10))).filter(Boolean), last = addD(b, -1);
      let s0 = new Date(Math.min(a.getTime(), ...dates.map(d => d.getTime()))), probs = [];
      while (s0 <= last) {
        const e0 = new Date(Math.min(new Date(s0.getFullYear(), s0.getMonth() + 1, 0).getTime(), last.getTime()));
        try { const res = await q(sb.rpc('issue_settlement_invoice', { p_org: p.id, p_from: ymd(s0), p_to: ymd(e0) })); codes.push(...res.filter(r => r.code).map(r => r.code)); probs.push(...res.filter(r => r.problem).map(r => r.problem)); }
        catch (e) { probs.push(e.message || String(e)); }
        s0 = new Date(e0.getFullYear(), e0.getMonth(), e0.getDate() + 1);
      }
      if (probs.length && !confirm(`No se ha podido emitir la factura de la comisión: ${[...new Set(probs)].join(' · ')}\n\n¿Marcar pagada igualmente? Lo que falte se facturará solo el día 1 del mes que viene.`)) { x.disabled = false; return; }
    }
    try { if (p.pay) await q(sb.from('payouts').update(row).eq('id', p.pay.id)); else await q(sb.from('payouts').insert(row));
      for (const r of p.rapUse) await q(sb.rpc('rappel_apply', { p_id: r.id, p_amount: r.use }));
      toast(codes.length ? `Liquidación pagada y factura ${codes.join(', ')} emitida` : 'Liquidación marcada como pagada'); render(); } catch (e) { x.disabled = false; fail(e); }
  });
}

// ===== Plataforma: panel de cifras =====
// Ventas = reservas pagadas o completadas + pedidos de entradas pagados, por la fecha de pago.
const FRANGE = { '30d': 'Últimos 30 días', '90d': 'Últimos 90 días', year: 'Este año', '12m': 'Últimos 12 meses' };
function rangeOf(k) {
  const now = new Date(), end = now;
  const start = k === '30d' ? new Date(now.getTime() - 30 * 864e5) : k === '90d' ? new Date(now.getTime() - 90 * 864e5) : k === 'year' ? new Date(now.getFullYear(), 0, 1) : new Date(now.getFullYear(), now.getMonth() - 11, 1);
  return [start, end, new Date(start.getTime() - (end - start)), start]; // periodo y periodo anterior de igual duración
}
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
function delta(cur, prev) {
  if (!prev) return '<span class="mut small">sin datos del periodo anterior</span>';
  const d = Math.round((cur - prev) / prev * 100);
  return `<span class="small" style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d)} %</span> <span class="mut small">frente al periodo anterior</span>`;
}
// Barras verticales (una serie). Cada barra lleva su ayuda al pasar el ratón o tocar.
function vbars(rows, fmt, label) {
  const max = Math.max(1, ...rows.map(r => r.v)), W = 640, H = 220, pad = { l: 8, r: 8, t: 14, b: 30 }, n = rows.length;
  const bw = (W - pad.l - pad.r) / n, inner = Math.min(26, Math.max(4, bw * 0.55)), ih = H - pad.t - pad.b;
  const grid = [0.5, 1].map(f => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${pad.t + ih * (1 - f)}" y2="${pad.t + ih * (1 - f)}" class="cg"/><text x="${W - pad.r}" y="${pad.t + ih * (1 - f) - 4}" text-anchor="end" class="ct">${esc(fmt(max * f))}</text>`).join('');
  const bars = rows.map((r, i) => { const h = r.v ? Math.max(2, ih * r.v / max) : 0, x = pad.l + i * bw + (bw - inner) / 2, y = pad.t + ih - h;
    return `<g class="cb" tabindex="0" data-tip="${esc(r.tip)}"><rect x="${pad.l + i * bw}" y="${pad.t}" width="${bw}" height="${ih}" fill="transparent"/>${h ? `<path d="M${x} ${pad.t + ih}V${y + 4}q0 -4 4 -4h${inner - 8}q4 0 4 4V${pad.t + ih}z" class="cbar"/>` : ''}
      ${n <= 12 || i % Math.ceil(n / 12) === 0 ? `<text x="${pad.l + i * bw + bw / 2}" y="${H - 10}" text-anchor="middle" class="ct">${esc(r.l)}</text>` : ''}</g>`; }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><line x1="${pad.l}" x2="${W - pad.r}" y1="${pad.t + ih}" y2="${pad.t + ih}" class="ca"/>${grid}${bars}</svg>`;
}
// Barras horizontales con el valor al final
function hbars(rows, fmt) {
  const max = Math.max(1, ...rows.map(r => r.v));
  return rows.length ? `<div class="hb">${rows.map(r => `<div class="hbr" data-tip="${esc(r.tip || '')}" tabindex="0"><span class="hbl">${esc(r.l)}</span><span class="hbt"><span class="hbf" style="width:${Math.max(1, r.v / max * 100)}%"></span></span><span class="hbv">${esc(fmt(r.v))}</span></div>`).join('')}</div>` : '<p class="mut small">Sin datos en este periodo.</p>';
}
async function adminFigures(head, seq) {
  const rk = S.figRange || '12m', [from, to, pfrom, pto] = rangeOf(rk);
  const [bks, ords, reqs, svcs, orgs] = await Promise.all([
    q(sb.from('bookings').select('id,total,commission_amount,discount_amount,status,created_at,paid_at,service_id,provider_id,client_id,client_name,client_email,company_id,promo_code,offer_id,source').gte('created_at', pfrom.toISOString()).limit(20000)),
    q(sb.from('ticket_orders').select('id,total,commission_amount,status,created_at,paid_at,buyer_id,buyer_name,buyer_email').gte('created_at', pfrom.toISOString()).limit(20000)),
    q(sb.from('requests').select('id,status,created_at').gte('created_at', pfrom.toISOString()).limit(20000)),
    q(sb.from('services').select('id,category_id')), q(sb.from('organizations').select('id,trade_name'))]);
  await loadCatalog();
  if (seq !== renderSeq) return;
  const inR = (d, a, b) => d && new Date(d) >= a && new Date(d) < b;
  const paidB = (a, b) => bks.filter(x => ['paid', 'completed'].includes(x.status) && inR(x.paid_at || x.created_at, a, b));
  const paidO = (a, b) => ords.filter(x => x.status === 'paid' && inR(x.paid_at || x.created_at, a, b));
  const sum = (l, k) => l.reduce((s, x) => s + Number(x[k] || 0), 0);
  const B = paidB(from, to), O = paidO(from, to), PB = paidB(pfrom, pto), PO = paidO(pfrom, pto);
  const sales = sum(B, 'total') + sum(O, 'total'), psales = sum(PB, 'total') + sum(PO, 'total');
  const comm = sum(B, 'commission_amount') + sum(O, 'commission_amount'), pcomm = sum(PB, 'commission_amount') + sum(PO, 'commission_amount');
  const created = bks.filter(x => inR(x.created_at, from, to)), cancelled = created.filter(x => ['cancelled', 'refunded'].includes(x.status));
  const rq = reqs.filter(x => inR(x.created_at, from, to)), rqWon = rq.filter(x => ['confirmed', 'paid', 'completed'].includes(x.status));
  // Por mes (o por día en 30 días)
  const daily = rk === '30d', keyOf = d => { const x = new Date(d); return daily ? ymd(x) : ym(x); };
  const buckets = []; for (let d = new Date(from); d < to; daily ? d.setDate(d.getDate() + 1) : d.setMonth(d.getMonth() + 1, 1)) buckets.push(keyOf(d));
  const byKey = {}; [...B.map(x => [x.paid_at || x.created_at, x.total, x.commission_amount]), ...O.map(x => [x.paid_at || x.created_at, x.total, x.commission_amount])].forEach(([d, t, c]) => { const k = keyOf(d); byKey[k] ??= { t: 0, c: 0, n: 0 }; byKey[k].t += Number(t); byKey[k].c += Number(c); byKey[k].n++; });
  const lab = k => daily ? String(Number(k.slice(8))) : new Date(k + '-01T12:00').toLocaleDateString(loc(), { month: 'short' });
  const monthRows = [...new Set(buckets)].map(k => ({ k, l: lab(k), v: byKey[k]?.t || 0, c: byKey[k]?.c || 0, n: byKey[k]?.n || 0 }))
    .map(r => ({ ...r, tip: `${daily ? fdate(r.k + 'T12:00') : monthName(r.k)}: ${eur(r.v)} vendido · ${eur(r.c)} de comisión · ${r.n} ventas` }));
  // Por categoría, origen, proveedor y cliente
  const catOf = id => svcs.find(s => s.id === id)?.category_id;
  const byCat = {}; B.forEach(x => { const c = catOf(x.service_id) || 'otros'; byCat[c] = (byCat[c] || 0) + Number(x.total); }); if (O.length) byCat.__ev = sum(O, 'total');
  const catRows = Object.entries(byCat).map(([k, v]) => ({ l: k === '__ev' ? 'Eventos y entradas' : S.cats.find(c => c.id === k)?.name_es || k, v })).sort((a, b) => b.v - a.v);
  const src = { Directa: 0, 'Empresas clientes': 0, 'Last minute': 0, 'Con código promocional': 0, 'Eventos y entradas': sum(O, 'total') };
  B.forEach(x => { const k = x.offer_id ? 'Last minute' : x.company_id ? 'Empresas clientes' : x.promo_code ? 'Con código promocional' : 'Directa'; src[k] += Number(x.total); });
  const srcRows = Object.entries(src).filter(([, v]) => v > 0).map(([l, v]) => ({ l, v, tip: `${l}: ${pct(v, sales)} % de las ventas` })).sort((a, b) => b.v - a.v);
  const byProv = {}; B.forEach(x => { byProv[x.provider_id] ??= { t: 0, c: 0, n: 0 }; byProv[x.provider_id].t += Number(x.total); byProv[x.provider_id].c += Number(x.commission_amount); byProv[x.provider_id].n++; });
  const provRows = Object.entries(byProv).map(([id, v]) => ({ name: orgs.find(o => o.id === id)?.trade_name || '—', ...v })).sort((a, b) => b.t - a.t).slice(0, 10);
  const byCli = {}; [...B.map(x => [x.client_email || x.client_id, x.client_name, x.total]), ...O.map(x => [x.buyer_email || x.buyer_id, x.buyer_name, x.total])].forEach(([k, n, t]) => { byCli[k] ??= { name: n, t: 0, n: 0 }; byCli[k].t += Number(t); byCli[k].n++; });
  const cliRows = Object.entries(byCli).map(([k, v]) => ({ email: k, ...v })).sort((a, b) => b.t - a.t).slice(0, 10);
  const nSales = B.length + O.length;
  app.innerHTML = head + `<div class="row" style="justify-content:space-between;margin-bottom:6px"><label style="margin:0;min-width:240px">Periodo<select id="fg-r">${Object.entries(FRANGE).map(([k, t]) => `<option value="${k}"${k === rk ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <button class="btn ghost sm" id="fg-csv">Descargar CSV</button></div>
    <div class="kpis">
      <div class="kpi"><b>${eur(sales)}</b>vendido<br>${delta(sales, psales)}</div>
      <div class="kpi"><b>${eur(comm)}</b>comisión de V Concierge<br>${delta(comm, pcomm)}</div>
      <div class="kpi"><b>${nSales}</b>ventas · ticket medio ${eur(nSales ? sales / nSales : 0)}</div>
      <div class="kpi"><b>${pct(created.filter(x => ['paid', 'completed'].includes(x.status)).length, created.length)} %</b>reservas pedidas que se pagan</div>
      <div class="kpi"><b>${pct(rqWon.length, rq.length)} %</b>solicitudes que acaban en venta (${rqWon.length} de ${rq.length})</div>
      <div class="kpi"><b>${pct(cancelled.length, created.length)} %</b>reservas canceladas</div></div>
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Ventas por ${daily ? 'día' : 'mes'}</h3><div class="chartw">${vbars(monthRows, v => eur(Math.round(v)), 'Ventas por ' + (daily ? 'día' : 'mes'))}</div>
      <details style="margin-top:8px"><summary class="small" style="cursor:pointer">Ver como tabla</summary><div class="scroll"><table><thead><tr><th>${daily ? 'Día' : 'Mes'}</th><th class="n">Vendido</th><th class="n">Comisión</th><th class="n">Ventas</th></tr></thead><tbody>
        ${monthRows.map(r => `<tr><td>${esc(daily ? fdate(r.k + 'T12:00') : monthName(r.k))}</td><td class="n">${eur(r.v)}</td><td class="n">${eur(r.c)}</td><td class="n">${r.n}</td></tr>`).join('')}</tbody></table></div></details></div>
    <div class="cols" style="margin-top:18px"><div class="box"><h3 style="margin-top:0">Por categoría</h3>${hbars(catRows.map(r => ({ ...r, tip: `${r.l}: ${pct(r.v, sales)} % de las ventas` })), v => eur(Math.round(v)))}</div>
      <div class="box"><h3 style="margin-top:0">De dónde vienen las ventas</h3>${hbars(srcRows, v => eur(Math.round(v)))}</div></div>
    <div class="cols" style="margin-top:18px"><div class="box"><h3 style="margin-top:0">Mejores proveedores</h3>${provRows.length ? `<div class="scroll"><table><thead><tr><th>Proveedor</th><th class="n">Reservas</th><th class="n">Vendido</th><th class="n">Comisión</th></tr></thead><tbody>${provRows.map(r => `<tr><td>${esc(r.name)}</td><td class="n">${r.n}</td><td class="n">${eur(r.t)}</td><td class="n">${eur(r.c)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin datos en este periodo.</p>'}</div>
      <div class="box"><h3 style="margin-top:0">Mejores clientes</h3>${cliRows.length ? `<div class="scroll"><table><thead><tr><th>Cliente</th><th class="n">Compras</th><th class="n">Gastado</th></tr></thead><tbody>${cliRows.map(r => `<tr><td>${esc(r.name || '')}<br><span class="mut small">${esc(r.email || '')}</span></td><td class="n">${r.n}</td><td class="n">${eur(r.t)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin datos en este periodo.</p>'}</div></div>
    <div id="ctip" class="ctip" role="tooltip"></div>`;
  $('#fg-r').onchange = e => { S.figRange = e.target.value; render(); };
  $('#fg-csv').onclick = () => downloadCsv(`cifras-${rk}.csv`, [daily ? 'Día' : 'Mes', 'Vendido', 'Comisión V Concierge', 'Ventas'], monthRows.map(r => [r.k, r.v, r.c, r.n]));
  bindTips();

}

// ===== Departamento comercial =====
const isSales = () => isAdmin() || !!S.rep;
const isHead = () => isAdmin() || !!S.rep?.is_head;
const STAGES = [['prospect', 'Prospecto'], ['contacted', 'Contactado'], ['meeting', 'Reunión'], ['proposal', 'Propuesta enviada'], ['negotiation', 'Negociación'], ['won', 'Ganado'], ['lost', 'Perdido']];
const STG = Object.fromEntries(STAGES);
const OPEN = STAGES.slice(0, 5).map(s => s[0]);
const HEALTH = { growing: 'Crece', stable: 'Estable', risk: 'En riesgo', inactive: 'Sin actividad', new: 'Nueva' };
const TIER = { platinum: 'Platinum', gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
const ACST = { active: 'Activa', pending: 'En alta', suspended: 'Suspendida' };
const CST = { none: 'Sin contrato', draft: 'Borrador', sent: 'Enviado sin firmar', signed: 'Firmado', expired: 'Caducado', cancelled: 'Cancelado' };
const SRC = { referral: 'Referido', fair: 'Feria', web: 'Web', cold_call: 'Llamada en frío', linkedin: 'LinkedIn', existing: 'Cliente o proveedor existente', other: 'Otro' };
const SEG = { hotel: 'Hotel', agency: 'Agencia de viajes', villas: 'Gestor de villas', family_office: 'Family office', company: 'Empresa', other: 'Otro' };
const ACT = { call: 'Llamada', meeting: 'Reunión', email: 'Email', visit: 'Visita', whatsapp: 'WhatsApp', note: 'Nota', task: 'Tarea', system: 'Sistema' };
const OKIND = { provider: 'Proveedor', company: 'Empresa cliente' };
const SECTIONS = {
  provider: [['catalog', 'Editar catálogo'], ['clients', 'Ver clientes'], ['events', 'Publicar eventos'], ['contracts', 'Ver contratos'], ['billing', 'Ver facturación']],
  company: [['clients', 'Crear clientes y reservar para ellos'], ['bookings', 'Ver reservas'], ['events', 'Publicar eventos'], ['contracts', 'Ver contratos']] };
const SECTION_TAB = {
  provider: { catalog: ['servicios', 'servicio', 'last-minute'], clients: ['clientes'], events: ['eventos'], contracts: ['contrato'], billing: ['liquidaciones', 'ventas-web'] },
  company: { clients: ['clientes'], bookings: ['reservas'], events: ['eventos'], contracts: ['contrato'] } };
const OB = { fiscal: 'Datos fiscales y de facturación', contract: 'Contrato firmado', kyc: 'Cuenta de cobro verificada (KYC)', catalog: 'Catálogo subido', users: 'Usuarios en el panel', training: 'Formación hecha' };
const csum = (l, k) => l.reduce((a, x) => a + Number(x[k] || 0), 0);
const dshort = d => d ? new Date(d).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const dayStart = (o = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + o); return d; };
const monthPace = () => { const d = new Date(); return d.getDate() / new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const repName = (reps, id) => reps.find(r => r.id === id)?.name || 'Sin asignar';
const hpill = h => `<span class="st h-${esc(h)}">${esc(HEALTH[h] || h)}</span>`;
const cpill = c => `<span class="st c-${esc(c)}">${esc(CST[c] || c)}</span>`;
const crmAccountsQ = () => q(sb.rpc('crm_accounts_list'));
const crmReps = () => q(sb.from('sales_reps').select('*').order('name'));
function trend(a, b) {
  if (!b) return a ? '<span class="small ok">nueva</span>' : '';
  const d = Math.round((a - b) / b * 100);
  return `<span class="small" style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d)} %</span>`;
}
function progress(v, target, pace) {
  const w = target ? Math.min(100, v / target * 100) : 0;
  return `<div class="prog"><span style="width:${w}%"></span>${pace != null && target ? `<i style="left:${Math.min(100, pace * 100)}%" title="Ritmo esperado a día de hoy"></i>` : ''}</div>`;
}
function bindTips() {
  const tip = $('#ctip'); if (!tip) return;
  $$('[data-tip]').forEach(el => {
    const show = ev => { if (!el.dataset.tip) return; tip.textContent = el.dataset.tip; tip.style.display = 'block'; const r = el.getBoundingClientRect(); const x = ev?.clientX ?? r.left + r.width / 2;
      tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, Math.max(8, x - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + 'px'; };
    el.addEventListener('mousemove', show); el.addEventListener('focus', () => show()); el.addEventListener('click', show);
    el.addEventListener('mouseleave', () => tip.style.display = 'none'); el.addEventListener('blur', () => tip.style.display = 'none');
  });
}
const newTask = async (target, body) => { try { await q(sb.from('crm_activities').insert({ ...target, kind: 'task', body, due_at: new Date(dayStart(1).getTime() + 9 * 3600e3).toISOString() })); toast('Tarea creada para mañana'); render(); } catch (e) { fail(e); } };

async function viewCrm(tab, arg, seq) {
  if (needLogin()) return;
  if (!isSales()) { app.innerHTML = '<h1>Acceso restringido</h1><p class="mut">Esta zona es solo para el equipo comercial de V Concierge.</p>'; return; }
  tab = tab || 'resumen';
  const T = [['resumen', 'Resumen'], ['oportunidades', 'Oportunidades'], ['cuentas', 'Cuentas'], ['accesos', 'Accesos a paneles'], ['agenda', 'Agenda'], ['equipo', 'Equipo comercial'], ['actividad', 'Registro de actividad']];
  const cur = { op: 'oportunidades', cuenta: 'cuentas' }[tab] || tab;
  const who = S.rep ? `<p class="mut">${esc(S.rep.name)}${S.rep.zone ? ' · ' + esc(S.rep.zone) : ''}${S.rep.is_head ? ' · Dirección comercial' : ''}</p>` : '';
  const head = `<h1>Departamento comercial</h1>${who}<nav class="tabs" aria-label="Departamento comercial">${T.map(([k, t]) => `<a href="#/comercial/${k}"${k === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
  const F = { resumen: crmSummary, oportunidades: crmPipeline, op: crmOpp, cuentas: crmAccounts, cuenta: crmAccount, accesos: crmAccess, agenda: crmAgenda, equipo: crmTeam, actividad: crmActivity }[tab];
  if (!F) { app.innerHTML = head + '<p>Página no encontrada</p>'; return; }
  return F(head, seq, arg);
}

// ----- Registro de actividad de las cuentas que lleva el comercial (solo las suyas) -----
async function crmActivity(head, seq, arg) {
  const accs = await q(sb.rpc('my_activity_accounts'));
  if (seq !== renderSeq) return;
  if (!accs.length) { app.innerHTML = head + '<p class="note">Todavía no tienes cuentas asignadas. Aquí verás lo que hace el equipo de cada proveedor o empresa que lleves.</p>'; return; }
  const cur = accs.find(a => a.org_id === arg) || accs[0];
  app.innerHTML = head + `<form class="form" style="max-width:520px"><label>Cuenta<select id="ca-org">${accs.map(a => `<option value="${esc(a.org_id)}"${a.org_id === cur.org_id ? ' selected' : ''}>${esc(a.trade_name)} · ${a.kind === 'provider' ? 'Proveedor' : 'Empresa'}</option>`).join('')}</select></label></form><div id="actb"></div>`;
  $('#ca-org').onchange = e => { location.hash = '#/comercial/actividad/' + e.target.value; };
  return activityView($('#actb'), { org: cur.org_id, orgName: cur.trade_name }, seq);
}

// ----- Resumen -----
async function crmSummary(head, seq) {
  const [acc, opps, team, acts, tasks] = await Promise.all([crmAccountsQ(), q(sb.from('opportunities').select('*')), q(sb.rpc('crm_team')),
    q(sb.from('crm_activities').select('*').order('created_at', { ascending: false }).limit(12)),
    q(sb.from('crm_activities').select('id,due_at,org_id').eq('kind', 'task').is('done_at', null))]);
  if (seq !== renderSeq) return;
  const act = team.filter(r => r.active), target = csum(act, 'monthly_target'), sales = csum(act, 'sales_month'), pace = monthPace();
  const open = opps.filter(o => OPEN.includes(o.stage)), weighted = open.reduce((a, o) => a + Number(o.value) * o.probability / 100, 0);
  const d90 = Date.now() - 90 * 864e5, won = opps.filter(o => o.stage === 'won' && new Date(o.closed_at) >= d90), lost = opps.filter(o => o.stage === 'lost' && new Date(o.closed_at) >= d90);
  const overdue = tasks.filter(t => new Date(t.due_at) < dayStart()).length + open.filter(o => o.next_action_at && new Date(o.next_action_at) < dayStart()).length;
  const soon = Date.now() + 60 * 864e5, al = [];
  for (const a of acc) {
    if (a.contract_status === 'signed' && a.contract_ends && new Date(a.contract_ends) <= soon) al.push([a, `El contrato vence el <b>${esc(dshort(a.contract_ends))}</b>`, 'Renovar el contrato']);
    if (a.contract_status === 'expired') al.push([a, 'Contrato caducado', 'Renovar el contrato']);
    if (a.contract_status === 'sent') al.push([a, 'Contrato enviado sin firmar', 'Conseguir la firma del contrato']);
    if (a.status === 'pending') al.push([a, `En alta · pasos hechos: <b>${a.onboarding_done || 0}/${a.onboarding_total || 0}</b>`, 'Completar el alta']);
    if (a.status === 'active' && a.last_booking && ['risk', 'inactive'].includes(a.health)) al.push([a, `${esc(HEALTH[a.health])} · última reserva: <b>${esc(dshort(a.last_booking))}</b>`, 'Llamar para recuperar la cuenta']);
  }
  const never = acc.filter(a => a.status === 'active' && !a.last_booking).length, noCt = acc.filter(a => a.status === 'active' && ['none', 'expired'].includes(a.contract_status)).length;
  const funnel = OPEN.map(k => { const l = open.filter(o => o.stage === k); return { l: `${STG[k]} · ${l.length}`, v: csum(l, 'value'), tip: `${STG[k]}: ${eur(csum(l, 'value'))}` }; });
  const name = a => a.org_id ? acc.find(x => x.org_id === a.org_id)?.name : opps.find(o => o.id === a.opportunity_id)?.name;
  const link = a => a.org_id ? '#/comercial/cuenta/' + a.org_id : '#/comercial/op/' + a.opportunity_id;
  app.innerHTML = head + `<div class="kpis">
      <div class="kpi"><b>${eur(sales)}</b>facturación del mes${target ? `${progress(sales, target, pace)}<span class="mut small">objetivo: ${eur(target)}</span>` : ''}</div>
      <div class="kpi"><b>${open.length}</b>oportunidades abiertas<span class="mut small">valor ponderado: ${eur(weighted)}</span></div>
      <div class="kpi"><b>${won.length}</b>altas a 90 días<span class="mut small">conversión: ${won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) : 0} %</span></div>
      <div class="kpi"><b${overdue ? ' class="err"' : ''}>${overdue}</b>tareas vencidas</div></div>
    ${act.length ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Avance de cada comercial</h3>${act.map(r => `<div class="reprow"><a href="#/comercial/equipo">${esc(r.name)}</a>${progress(Number(r.sales_month), Number(r.monthly_target), pace)}<span class="small n">${eur(r.sales_month)} / ${eur(r.monthly_target)}</span></div>`).join('')}<p class="mut small">La marca indica el ritmo esperado según el día del mes.</p></div>` : ''}
    <div class="cols">
      <div class="box"><h3 style="margin-top:0">Embudo de oportunidades</h3>${hbars(funnel, eur)}</div>
      <div class="box"><h3 style="margin-top:0">Mejores cuentas (12 meses)</h3>${acc.filter(a => a.sales_12m > 0).length ? `<div class="scroll"><table><tbody>${acc.filter(a => a.sales_12m > 0).slice(0, 8).map(a => `<tr><td><a href="#/comercial/cuenta/${esc(a.org_id)}">${esc(a.name)}</a></td><td>${hpill(a.health)}</td><td class="n">${eur(a.sales_12m)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Todavía no hay ventas.</p>'}</div></div>
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Alertas</h3>
      ${al.length ? `<ul class="alerts">${al.map(([a, msg, task]) => `<li><span><a href="#/comercial/cuenta/${esc(a.org_id)}">${esc(a.name)}</a> <span>${msg}</span></span><button class="btn sm ghost" type="button" data-task="${esc(a.org_id)}" data-tt="${esc(task)}">Crear tarea</button></li>`).join('')}</ul>` : '<p class="mut small">No hay alertas.</p>'}
      ${never || noCt ? `<p class="small mut"><span>Cuentas activas que nunca han reservado:</span> <b>${never}</b> · <span>Sin contrato en vigor:</span> <b>${noCt}</b> · <a href="#/comercial/cuentas">Ver cuentas</a></p>` : ''}</div>
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Actividad reciente</h3>${acts.length ? `<ul class="acts">${acts.map(a => `<li><span class="mut small">${esc(fdt(a.created_at))} · ${esc(ACT[a.kind])}</span><span><a href="${link(a)}">${esc(name(a) || '')}</a> <span>${esc(a.body)}</span></span></li>`).join('')}</ul>` : '<p class="mut small">Sin actividad todavía.</p>'}</div>
    <div id="ctip" class="ctip" role="tooltip"></div>`;
  $$('[data-task]').forEach(b => b.onclick = () => newTask({ org_id: b.dataset.task }, b.dataset.tt));
  bindTips();
}

// ----- Oportunidades -----
function oppCard(o, reps) {
  const late = o.next_action_at && new Date(o.next_action_at) < new Date();
  const i = STAGES.findIndex(s => s[0] === o.stage), cat = S.cats.find(c => c.id === o.category_id);
  const prev = !o.org_id && i > 0 && i <= 5 ? STAGES[i - 1] : null, next = !o.org_id && i < 5 ? STAGES[i + 1] : null;
  return `<article class="oc">
    <a href="#/comercial/op/${esc(o.id)}"><b>${esc(o.name)}</b></a>
    <span class="mut small">${esc(o.kind === 'provider' ? (cat?.name_es || 'Proveedor') : (SEG[o.segment] || 'Empresa cliente'))}${o.city ? ' · ' + esc(o.city) : ''}</span>
    <span class="small">${eur(o.value)} <span class="mut">al año</span> · ${o.probability} %</span>
    <span class="mut small">${esc(repName(reps, o.rep_id))}</span>
    ${o.next_action ? `<span class="small${late ? ' late' : ''}">${esc(o.next_action)}${o.next_action_at ? ' · ' + esc(dshort(o.next_action_at)) : ''}</span>` : ''}
    ${o.org_id ? `<a class="small" href="#/comercial/cuenta/${esc(o.org_id)}">Ver cuenta</a>` : `<span class="mv">${prev ? `<button class="btn sm ghost" type="button" data-mv="${esc(o.id)}" data-to="${prev[0]}" title="Mover a ${esc(prev[1])}" aria-label="Mover a ${esc(prev[1])}">‹</button>` : ''}${next ? `<button class="btn sm ghost" type="button" data-mv="${esc(o.id)}" data-to="${next[0]}" title="Mover a ${esc(next[1])}" aria-label="Mover a ${esc(next[1])}">›</button>` : ''}</span>`}
  </article>`;
}
async function crmPipeline(head, seq) {
  const [opps, reps] = await Promise.all([q(sb.from('opportunities').select('*').order('next_action_at')), crmReps()]);
  await loadCatalog();
  if (seq !== renderSeq) return;
  const f = S.crmF ||= { rep: '', kind: '', city: '' };
  const cities = [...new Set(opps.map(o => o.city).filter(Boolean))].sort();
  const d90 = Date.now() - 90 * 864e5;
  const list = opps.filter(o => (!f.rep || o.rep_id === f.rep) && (!f.kind || o.kind === f.kind) && (!f.city || o.city === f.city));
  const cols = STAGES.map(([k, t]) => {
    const l = list.filter(o => o.stage === k && (OPEN.includes(k) || new Date(o.closed_at) >= d90));
    return `<section class="col"><h3>${esc(t)}</h3><p class="mut small">${l.length} · ${eur(csum(l, 'value'))}</p>${l.map(o => oppCard(o, reps)).join('') || '<p class="mut small">—</p>'}</section>`;
  }).join('');
  app.innerHTML = head + `<div class="row" style="justify-content:space-between;align-items:flex-end">
      <div class="row" style="align-items:flex-end">
        ${isHead() ? `<label>Comercial<select id="pf-rep"><option value="">Todos</option>${reps.map(r => `<option value="${esc(r.id)}"${r.id === f.rep ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>` : ''}
        <label>Tipo<select id="pf-kind"><option value="">Todos</option>${Object.entries(OKIND).map(([k, t]) => `<option value="${k}"${k === f.kind ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>Ciudad<select id="pf-city"><option value="">Todas</option>${cities.map(c => `<option${c === f.city ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label></div>
      <a class="btn" href="#/comercial/op/nueva">Nueva oportunidad</a></div>
    <p class="mut small">Ganadas y perdidas de los últimos 90 días. Usa ‹ › para cambiar de etapa; para darla por perdida, ábrela e indica el motivo.</p>
    <div class="board">${cols}</div>`;
  $('#pf-rep')?.addEventListener('change', e => { f.rep = e.target.value; render(); });
  $('#pf-kind').onchange = e => { f.kind = e.target.value; render(); };
  $('#pf-city').onchange = e => { f.city = e.target.value; render(); };
  $$('[data-mv]').forEach(b => b.onclick = async () => { b.disabled = true; try { await q(sb.from('opportunities').update({ stage: b.dataset.to }).eq('id', b.dataset.mv)); toast('Etapa: ' + STG[b.dataset.to]); render(); } catch (e) { fail(e); b.disabled = false; } });
}

const actForm = () => `<form class="form" id="act-f" style="max-width:none"><div class="grid2">
    <label>Tipo<select id="act-k">${Object.entries(ACT).filter(([k]) => k !== 'system').map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
    <label id="act-dl" hidden>Fecha de la tarea<input id="act-d" type="datetime-local"></label></div>
    <label>Qué ha pasado o qué hay que hacer<textarea id="act-b" required maxlength="4000"></textarea></label>
    <button class="btn sm">Registrar</button></form>`;
function bindActForm(target) {
  $('#act-k').onchange = e => { $('#act-dl').hidden = e.target.value !== 'task'; };
  $('#act-f').onsubmit = async ev => {
    ev.preventDefault(); const k = $('#act-k').value;
    try { await q(sb.from('crm_activities').insert({ ...target, kind: k, body: $('#act-b').value.trim(), due_at: k === 'task' && $('#act-d').value ? new Date($('#act-d').value).toISOString() : null }));
      toast(k === 'task' ? 'Tarea creada' : 'Actividad registrada'); render(); } catch (e) { fail(e); }
  };
}
const actList = (acts, reps) => acts.length ? `<ul class="acts">${acts.map(a => `<li${a.kind === 'system' ? ' class="sys"' : ''}>
    <span class="mut small">${esc(fdt(a.created_at))} · ${esc(ACT[a.kind])}${a.kind !== 'system' && a.rep_id ? ' · ' + esc(repName(reps, a.rep_id)) : ''}</span>
    <span>${esc(a.body)}</span>${a.kind === 'task' ? (a.done_at ? ' <span class="st completed">Hecha</span>' : ` <span class="small${new Date(a.due_at) < new Date() ? ' late' : ''}">Vence: <b>${esc(fdt(a.due_at))}</b></span>`) : ''}</li>`).join('')}</ul>` : '<p class="mut small">Sin actividad todavía.</p>';

async function crmOpp(head, seq, id) {
  const isNew = id === 'nueva';
  const [o, reps, acts] = await Promise.all([isNew ? null : q(sb.from('opportunities').select('*').eq('id', id).maybeSingle()), crmReps(),
    isNew ? [] : q(sb.from('crm_activities').select('*').eq('opportunity_id', id).order('created_at', { ascending: false }))]);
  await loadCatalog();
  if (seq !== renderSeq) return;
  if (!isNew && !o) { app.innerHTML = head + '<p class="err">Oportunidad no encontrada.</p>'; return; }
  const v = o || { kind: 'provider', stage: 'prospect', probability: 10, value: 0, rep_id: S.rep?.id || '' };
  const opt = (m, cur) => Object.entries(m).map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${t}</option>`).join('');
  const dl = d => { if (!d) return ''; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
  const locked = !!v.org_id;
  app.innerHTML = head + `<p><a href="#/comercial/oportunidades">← Oportunidades</a></p>
    <h2>${isNew ? 'Nueva oportunidad' : esc(v.name)}</h2>
    ${locked ? `<p class="note">Dada de alta. <a href="#/comercial/cuenta/${esc(v.org_id)}">Ver la cuenta</a></p>` : ''}
    ${!isNew && v.stage === 'won' && !locked ? `<div class="box" style="margin-bottom:18px"><h3 style="margin-top:0">Dar de alta</h3>
      <p class="small">${v.kind === 'provider' ? 'Crea la empresa proveedora en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con la comisión de su categoría y la invitación al administrador de su panel.' : ['hotel', 'agency'].includes(v.segment) ? `Crea la empresa cliente en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con una comisión del ${v.segment === 'hotel' ? 12 : 10} % para el colaborador y la invitación al administrador de su panel.` : 'Crea la empresa cliente en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con un descuento del 5 % para sus clientes y la invitación al administrador de su panel.'}</p>
      <form class="row" id="cv-f" style="align-items:flex-end"><label style="flex:1;min-width:240px">Email del administrador de su panel<input id="cv-m" type="email" value="${esc(v.contact_email)}"></label><button class="btn">Dar de alta</button></form></div>` : ''}
    <form class="form" id="op-f" style="max-width:none">
      <fieldset><legend>Empresa</legend><div class="grid2">
        <label>Nombre<input id="op-name" required minlength="2" maxlength="120" value="${esc(v.name)}"></label>
        <label>Tipo<select id="op-kind"${locked ? ' disabled' : ''}>${opt(OKIND, v.kind)}</select></label>
        <label data-k="provider">Categoría<select id="op-cat"><option value="">—</option>${S.cats.map(c => `<option value="${esc(c.id)}"${c.id === v.category_id ? ' selected' : ''}>${esc(c.name_es)}</option>`).join('')}</select></label>
        <label data-k="company">Tipo de empresa<select id="op-seg"><option value="">—</option>${opt(SEG, v.segment)}</select></label>
        <label>Ciudad<input id="op-city" value="${esc(v.city)}"></label>
        <label>Facturación anual estimada (€)<input id="op-val" type="number" min="0" step="100" value="${Number(v.value) || 0}"></label></div></fieldset>
      <fieldset><legend>Contacto</legend><div class="grid2">
        <label>Persona de contacto<input id="op-cn" value="${esc(v.contact_name)}"></label>
        <label>Email<input id="op-ce" type="email" value="${esc(v.contact_email)}"></label>
        <label>Teléfono<input id="op-cp" type="tel" value="${esc(v.contact_phone)}"></label>
        <label>Origen<select id="op-src"><option value="">—</option>${opt(SRC, v.source)}</select></label></div></fieldset>
      <fieldset><legend>Seguimiento</legend><div class="grid2">
        <label>Etapa<select id="op-stage"${locked ? ' disabled' : ''}>${opt(STG, v.stage)}</select></label>
        <label>Probabilidad (%)<input id="op-prob" type="number" min="0" max="100" value="${v.probability}"></label>
        ${isHead() ? `<label>Comercial<select id="op-rep"><option value="">Sin asignar</option>${reps.filter(r => r.active || r.id === v.rep_id).map(r => `<option value="${esc(r.id)}"${r.id === v.rep_id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>` : `<p class="small">Comercial: <b>${esc(repName(reps, v.rep_id))}</b></p>`}
        <label id="op-lrl">Motivo de pérdida<input id="op-lr" value="${esc(v.lost_reason)}"></label>
        <label>Próxima acción<input id="op-na" value="${esc(v.next_action)}" placeholder="Llamar para cerrar la reunión"></label>
        <label>Fecha de la próxima acción<input id="op-nd" type="datetime-local" value="${dl(v.next_action_at)}"></label></div>
        <label>Notas<textarea id="op-notes">${esc(v.notes)}</textarea></label></fieldset>
      <button class="btn">${isNew ? 'Crear oportunidad' : 'Guardar'}</button></form>
    ${isNew ? '' : `<h3>Actividad</h3>${actForm()}${actList(acts, reps)}`}`;
  const showKind = () => { const k = $('#op-kind').value; $$('[data-k]').forEach(x => x.hidden = x.dataset.k !== k); };
  const showLost = () => { $('#op-lrl').hidden = $('#op-stage').value !== 'lost'; };
  $('#op-kind').onchange = showKind; showKind();
  $('#op-stage').onchange = () => { showLost(); const p = { prospect: 10, contacted: 20, meeting: 40, proposal: 60, negotiation: 80, won: 100, lost: 0 }[$('#op-stage').value]; $('#op-prob').value = p; }; showLost();
  $('#op-f').onsubmit = async ev => {
    ev.preventDefault(); const val = k => $('#' + k).value.trim() || null;
    if ($('#op-stage').value === 'lost' && !val('op-lr')) { toast('Indica el motivo de pérdida', true); $('#op-lr').focus(); return; }
    const p = { name: val('op-name'), city: val('op-city'), value: Number($('#op-val').value) || 0, contact_name: val('op-cn'), contact_email: val('op-ce'), contact_phone: val('op-cp'),
      source: val('op-src'), probability: Number($('#op-prob').value), lost_reason: val('op-lr'), next_action: val('op-na'), next_action_at: $('#op-nd').value ? new Date($('#op-nd').value).toISOString() : null, notes: val('op-notes') };
    if (!locked) Object.assign(p, { kind: $('#op-kind').value, stage: $('#op-stage').value });
    const kind = p.kind || v.kind; p.category_id = kind === 'provider' ? val('op-cat') : null; p.segment = kind === 'company' ? val('op-seg') : null;
    if ($('#op-rep')) p.rep_id = $('#op-rep').value || null; else if (isNew) p.rep_id = S.rep?.id || null;
    try {
      if (isNew) { const r = await q(sb.from('opportunities').insert(p).select('id').single()); toast('Oportunidad creada'); location.hash = '#/comercial/op/' + r.id; }
      else { await q(sb.from('opportunities').update(p).eq('id', id)); toast('Guardado'); render(); }
    } catch (e) { fail(e); }
  };
  $('#cv-f')?.addEventListener('submit', async ev => {
    ev.preventDefault(); const b = $('#cv-f .btn'); b.disabled = true;
    try { const org = await q(sb.rpc('crm_convert', { p_opp: id, p_email: $('#cv-m').value.trim() || null })); toast('Alta creada'); location.hash = '#/comercial/cuenta/' + org; }
    catch (e) { fail(e); b.disabled = false; }
  });
  if (!isNew) bindActForm({ opportunity_id: id });
}

// ----- Cuentas -----
async function crmAccounts(head, seq) {
  const [acc, reps] = await Promise.all([crmAccountsQ(), crmReps()]);
  if (seq !== renderSeq) return;
  const f = S.crmA ||= { kind: '', rep: '', status: '', health: '', q: '' };
  const sel = (id, label, m, cur, all) => `<label>${label}<select id="${id}"><option value="">${all}</option>${Object.entries(m).map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  app.innerHTML = head + `<div class="row" style="align-items:flex-end">
      ${sel('af-kind', 'Tipo', { provider: 'Proveedores', company: 'Empresas clientes' }, f.kind, 'Todas')}
      ${isHead() ? sel('af-rep', 'Comercial', { none: 'Sin asignar', ...Object.fromEntries(reps.map(r => [r.id, esc(r.name)])) }, f.rep, 'Todos') : ''}
      ${sel('af-status', 'Estado', ACST, f.status, 'Todos')}${sel('af-health', 'Salud', HEALTH, f.health, 'Todas')}
      <label>Buscar<input id="af-q" type="search" value="${esc(f.q)}"></label>
      <button class="btn ghost sm" id="af-csv" type="button" style="margin-bottom:14px">Descargar CSV</button></div>
    <p class="mut small">Salud: crece si factura más de un 10 % que el trimestre anterior; en riesgo si cae más de un 30 % o lleva más de 35 días sin reservas; sin actividad, más de 60 días.</p>
    <div id="af-t"></div>`;
  const rows = () => { const t = f.q.trim().toLowerCase(); return acc.filter(a => (!f.kind || a.kind === f.kind) && (!f.rep || (f.rep === 'none' ? !a.rep_id : a.rep_id === f.rep)) && (!f.status || a.status === f.status) && (!f.health || a.health === f.health) && (!t || [a.name, a.city, a.rep_name].join(' ').toLowerCase().includes(t))); };
  const draw = () => { const l = rows();
    $('#af-t').innerHTML = l.length ? `<p class="mut small">${l.length} cuentas</p><div class="scroll"><table class="stack"><thead><tr><th>Cuenta</th><th>Tipo</th><th>Comercial</th><th>Estado</th><th>Salud</th><th class="n">Últimos 90 días</th><th class="n">Comisión 12 meses</th><th>Última reserva</th><th>Contrato</th><th class="n">Usuarios</th></tr></thead><tbody>
      ${l.map(a => `<tr><td><a href="#/comercial/cuenta/${esc(a.org_id)}">${esc(a.name)}</a>${a.city ? `<br><span class="mut small">${esc(a.city)}</span>` : ''}</td><td>${esc(OKIND[a.kind])}</td><td>${esc(a.rep_name || 'Sin asignar')}</td><td>${st(a.status, ACST)}</td><td>${hpill(a.health)} <span class="mut small">${esc(TIER[a.tier])}</span></td>
        <td class="n">${eur(a.sales_90)} ${trend(Number(a.sales_90), Number(a.sales_prev_90))}</td><td class="n">${eur(a.commission_12m)}</td><td>${esc(dshort(a.last_booking)) || '<span class="mut">Nunca</span>'}</td><td>${cpill(a.contract_status)}</td><td class="n">${a.users}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">No hay cuentas con estos filtros.</p>'; };
  [['af-kind', 'kind'], ['af-rep', 'rep'], ['af-status', 'status'], ['af-health', 'health']].forEach(([id, k]) => $('#' + id)?.addEventListener('change', e => { f[k] = e.target.value; draw(); }));
  $('#af-q').oninput = e => { f.q = e.target.value; draw(); };
  $('#af-csv').onclick = () => downloadCsv('cuentas.csv', ['Cuenta', 'Tipo', 'Ciudad', 'Comercial', 'Estado', 'Salud', 'Nivel', 'Últimos 90 días', '90 días anteriores', '12 meses', 'Comisión 12 meses', 'Última reserva', 'Contrato', 'Usuarios'],
    rows().map(a => [a.name, OKIND[a.kind], a.city, a.rep_name || '', ACST[a.status], HEALTH[a.health], TIER[a.tier], Number(a.sales_90), Number(a.sales_prev_90), Number(a.sales_12m), Number(a.commission_12m), a.last_booking ? a.last_booking.slice(0, 10) : '', CST[a.contract_status], a.users]));
  draw();
}

// Rappel anual por volumen de los contratos de proveedores (16 dic)
const RAPM = { standard: 'escala estándar', provider: 'escala del proveedor', plus: 'escala del proveedor + plus' };
function rapTxt(r) {
  if (!r || !Array.isArray(r.tiers)) return '';
  const t = r.tiers.map(([f, p]) => `${Number(f).toLocaleString('es-ES')} € → ${p} %`).join(' · ');
  return `<br><span class="small">Rappel (${esc(RAPM[r.mode] || r.mode)}): ${esc(t || 'sin tramos')}${Number(r.plus) > 0 ? esc(` · plus ${r.plus} pt${Number(r.plus_from) > 0 ? ' desde ' + Number(r.plus_from).toLocaleString('es-ES') + ' €' : ''}`) : ''}</span>`;
}
async function crmAccount(head, seq, id) {
  const [list, reps, org, priv, cts, acts, users, ob] = await Promise.all([crmAccountsQ(), crmReps(),
    q(sb.from('organizations').select('*').eq('id', id).maybeSingle()), q(sb.from('organization_private').select('*').eq('org_id', id).maybeSingle()),
    q(sb.from('crm_contracts').select('*').eq('org_id', id).order('created_at', { ascending: false })),
    q(sb.from('crm_activities').select('*').eq('org_id', id).order('created_at', { ascending: false })),
    q(sb.rpc('crm_org_users', { p_org: id })).catch(() => []), q(sb.rpc('crm_onboarding', { p_org: id })).catch(() => [])]);
  const esg = await q(sb.from('e_signatures').select('id,ref,ref_id,signer_name,signed_at').eq('kind', 'partner').eq('org_id', id)).catch(() => []);
  if (seq !== renderSeq) return;
  const a = list.find(x => x.org_id === id);
  if (!a || !org) { app.innerHTML = head + '<p class="err">Cuenta no encontrada o no es una de tus cuentas.</p>'; return; }
  const pv = priv || {}, now = new Date();
  const months = (a.months || []).map((v, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return { l: d.toLocaleDateString(loc(), { month: 'short' }), v: Number(v), tip: `${d.toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}: ${eur(v)}` }; });
  const allDone = ob.length && ob.every(x => x.done);
  const disabled = new Set(a.disabled_sections || []);
  const cond = c => org.kind === 'provider' ? `Comisión de V Concierge <b>${c.commission_pct ?? '—'} %</b> <span>sobre el precio sin IVA</span>${rapTxt(c.rappel)}` : `Descuento para sus clientes <b>${c.client_discount_pct ?? 0} %</b><br>Comisión para la empresa <b>${c.referral_pct ?? 0} %</b>`;
  const cStatus = c => c.status === 'signed' && c.ends_on && new Date(c.ends_on) < dayStart() ? 'expired' : c.status;
  app.innerHTML = head + `<p><a href="#/comercial/cuentas">← Cuentas</a></p>
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <div><h2 style="margin:0 0 6px">${esc(org.trade_name)}</h2>
        <p class="row" style="margin:0 0 8px"><span class="mut">${esc(OKIND[org.kind])}${org.city ? ' · ' + esc(org.city) : ''}</span> ${st(org.status, ACST)} ${hpill(a.health)} <span class="st tier">${esc(TIER[a.tier])}</span></p>
        ${isHead() ? `<label style="max-width:280px">Comercial asignado<select id="ac-rep"><option value="">Sin asignar</option>${reps.filter(r => r.active || r.id === a.rep_id).map(r => `<option value="${esc(r.id)}"${r.id === a.rep_id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>` : `<p class="small">Comercial asignado: <b>${esc(a.rep_name || 'Sin asignar')}</b></p>`}</div>
      <div class="row">
        ${isAdmin() ? `<a class="btn sm" href="#/oficina/${esc(id)}">Abrir su panel</a><a class="btn sm ghost" href="#/admin/${org.kind === 'provider' ? 'proveedores' : 'empresas'}">Datos y contratos</a>` : ''}
        ${isHead() && org.status !== 'pending' ? `<button class="btn sm ghost" id="ac-st" type="button">${org.status === 'suspended' ? 'Reactivar' : 'Suspender'}</button>` : ''}</div></div>
    <form class="row box" id="ac-susp" hidden style="margin:12px 0;align-items:flex-end"><label style="flex:1;min-width:240px">Motivo de la suspensión<input id="ac-why" required></label><button class="btn sm">Suspender la cuenta</button>
      <p class="mut small" style="flex-basis:100%;margin:0">${org.kind === 'provider' ? 'Sus servicios dejan de verse en la web. Su panel muestra el aviso.' : 'No podrá dar de alta clientes ni reservar en su nombre. Su panel muestra el aviso.'}</p></form>
    <div class="kpis" style="margin-top:18px">
      <div class="kpi"><b>${eur(a.sales_90)}</b>últimos 90 días ${trend(Number(a.sales_90), Number(a.sales_prev_90))}</div>
      <div class="kpi"><b>${eur(a.sales_12m)}</b>facturación 12 meses</div>
      <div class="kpi"><b>${eur(a.commission_12m)}</b>comisión 12 meses</div>
      <div class="kpi"><b>${a.bookings_12m}</b>reservas 12 meses<span class="mut small">última: ${esc(dshort(a.last_booking)) || 'nunca'}</span></div></div>
    <div class="box"><h3 style="margin-top:0">Facturación de los últimos 6 meses</h3>${months.some(m => m.v) ? vbars(months, eur, 'Facturación de los últimos 6 meses') : '<p class="mut small">Sin ventas en los últimos 6 meses.</p>'}</div>
    ${org.status === 'pending' ? `<div class="box" style="margin-top:18px" id="ob"><h3 style="margin-top:0">Proceso de alta</h3>
      <ul class="checklist">${ob.map(x => `<li class="${x.done ? 'done' : ''}">${x.auto ? `<span aria-hidden="true">${x.done ? '✓' : '○'}</span> ${esc(OB[x.key])} <span class="mut small">${x.done ? 'hecho' : 'pendiente'}</span>` : `<label class="chk"><input type="checkbox" data-ck="${esc(x.key)}"${x.done ? ' checked' : ''}> ${esc(OB[x.key])}</label>`}</li>`).join('')}</ul>
      <p class="mut small">${org.kind === 'provider' ? 'Los datos fiscales los completa la empresa en su panel (o la oficina en modo oficina); el contrato lo firma la empresa en su panel con firma electrónica en cuanto lo marcas como enviado; el catálogo cuenta en cuanto suben un servicio.' : 'Los datos fiscales los completa la empresa en su panel (o la oficina en modo oficina); el contrato lo firma la empresa en su panel con firma electrónica en cuanto lo marcas como enviado.'}</p>
      <button class="btn" id="ob-go" type="button"${allDone ? '' : ' disabled'}>Completar alta y activar la cuenta</button></div>` : ''}
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Contratos</h3>
      ${cts.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Estado</th><th>Condiciones</th><th>Vigencia</th><th>Enviado</th><th>Firmado</th><th></th></tr></thead><tbody>${cts.map(c => `<tr><td>${cpill(cStatus(c))}</td><td>${cond(c)}</td><td>${esc(dshort(c.starts_on))} – ${esc(dshort(c.ends_on)) || 'sin fin'}</td><td>${esc(dshort(c.sent_at))}</td><td>${esc(dshort(c.signed_at))}</td>
        <td class="n">${c.status === 'draft' ? `<button class="btn sm ghost" data-cs="${esc(c.id)}" data-to="sent" type="button">Marcar enviado</button> ` : ''}${['draft', 'sent'].includes(c.status) ? `<button class="btn sm ghost" data-cs="${esc(c.id)}" data-to="signed" type="button" title="Solo si la empresa lo ha firmado en papel">Firmado en papel</button>` : ''}${(() => { const e = esg.find(x => x.ref_id === c.id); return e ? `<button class="btn sm ghost" type="button" data-sgdl="${esc(e.id)}" data-sgref="${esc(e.ref)}" title="${esc(e.signer_name + ' · ' + fdt(e.signed_at))}">Firmado electrónicamente · PDF</button>` : ''; })()}${c.status === 'signed' ? `<button class="btn sm ghost" data-cs="${esc(c.id)}" data-to="cancelled" type="button">Cancelar</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin contratos.</p>'}
      <details style="margin-top:12px"><summary style="cursor:pointer">Nuevo contrato</summary>
        <form class="form" id="ct-f" style="max-width:none;margin-top:12px"><div class="grid2">
          ${org.kind === 'provider' ? `<label>Comisión de V Concierge (%)<input id="ct-c" type="number" min="0" max="60" step="0.5" value="${pv.commission_pct ?? 20}" required></label>`
            : `<label>Descuento para sus clientes (%)<input id="ct-d" type="number" min="0" max="50" step="0.5" value="${pv.client_discount_pct ?? 5}"></label><label>Comisión para la empresa (%)<input id="ct-r" type="number" min="0" max="50" step="0.5" value="${pv.referral_pct ?? 0}"></label>`}
          ${org.kind === 'provider' ? `<label>Rappel anual<select id="ct-rm"><option value="standard">Estándar de V Concierge (5 % de todas las ventas)</option><option value="provider">La escala que ya aplica el proveedor</option><option value="plus">Su escala + un plus negociado</option></select></label>
          <label>Tramos (desde € : %)<input id="ct-rt" value="50000:1, 150000:2, 300000:3" pattern="\\s*\\d+(\\.\\d+)?\\s*:\\s*\\d+(\\.\\d+)?\\s*(,\\s*\\d+(\\.\\d+)?\\s*:\\s*\\d+(\\.\\d+)?\\s*)*" title="Ejemplo: 50000:1, 150000:2.5 (decimales con punto)"></label>
          <label>Plus (puntos)<input id="ct-rp" type="number" min="0" max="10" step="0.25" value="0"></label><label>Plus desde venta anual (€)<input id="ct-rf" type="number" min="0" step="1000" value="0"></label>` : ''}
          <label>Desde<input id="ct-from" type="date" value="${ymd(now)}" required></label><label>Hasta<input id="ct-to" type="date" value="${ymd(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()))}"></label></div>
          <label>Notas<textarea id="ct-n"></textarea></label>
          <p class="mut small">Al marcarlo firmado, sus condiciones se aplican a la cuenta y el contrato firmado anterior queda cancelado.</p>
          <button class="btn sm">Crear contrato</button></form></details></div>
    <div class="box" style="margin-top:18px"><h3 style="margin-top:0">Panel de la empresa</h3>
      ${users.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Persona</th><th>Permisos</th><th>Último acceso</th><th></th></tr></thead><tbody>${users.map(u => u.invited
        ? `<tr><td>${esc(u.email)}<br><span class="mut small">Invitación pendiente</span></td><td>${esc(MROLE[u.member_role])}</td><td>—</td><td class="n"><button class="btn sm ghost" data-copy type="button">Copiar enlace</button> <button class="btn sm ghost" data-uninv="${esc(u.invite_id)}" type="button">Anular</button></td></tr>`
        : `<tr><td>${esc(u.full_name || u.email)}<br><span class="mut small">${esc(u.email)}</span></td><td><select data-ur="${esc(u.user_id)}" style="margin:0;max-width:160px" aria-label="Permisos">${Object.entries(MROLE).map(([k, t]) => `<option value="${k}"${k === u.member_role ? ' selected' : ''}>${t}</option>`).join('')}</select></td><td>${esc(fdt(u.last_sign_in_at)) || '<span class="mut">Nunca</span>'}</td><td class="n"><button class="btn sm ghost" data-urm="${esc(u.user_id)}" type="button">Quitar acceso</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Nadie tiene acceso todavía.</p>'}
      <form class="row" id="inv-f" style="align-items:flex-end;margin-top:12px"><label style="flex:1;min-width:220px">Email<input id="inv-m" type="email" required></label><label>Permisos<select id="inv-r">${Object.entries(MROLE).map(([k, t]) => `<option value="${k}"${k === 'manager' ? ' selected' : ''}>${t}</option>`).join('')}</select></label><button class="btn sm" style="margin-bottom:14px">Dar acceso</button></form>
      <p class="mut small">Si la persona aún no tiene cuenta, queda invitada: al registrarse con ese email entra directamente en este panel. Comparte con ella el enlace de registro.</p>
      <h4>Secciones del panel</h4><div class="row">${SECTIONS[org.kind].map(([k, t]) => `<label class="chk"><input type="checkbox" data-sec="${k}"${disabled.has(k) ? '' : ' checked'}> ${t}</label>`).join('')}</div>
      <p class="mut small">Las secciones desactivadas desaparecen de su panel.</p></div>
    <div class="cols" style="margin-top:18px">
      <div class="box"><h3 style="margin-top:0">Datos fiscales y de contacto</h3><dl class="kv">
        <dt>Razón social</dt><dd>${esc(pv.legal_name) || '—'}</dd><dt>NIF / CIF</dt><dd>${esc(pv.tax_id) || '—'}</dd>
        <dt>Email de facturación</dt><dd>${esc(pv.billing_email) || '—'}</dd><dt>Teléfono</dt><dd>${esc(pv.phone) || '—'}</dd>
        <dt>Cobros</dt><dd>${pv.stripe_charges_enabled ? 'Stripe conectado' : 'Pendiente de conectar'}</dd></dl></div>
      <div class="box"><h3 style="margin-top:0">Actividad</h3>${actForm()}${actList(acts, reps)}</div></div>
    <div id="ctip" class="ctip" role="tooltip"></div>`;
  bindTips(); bindActForm({ org_id: id });
  $('#ac-rep')?.addEventListener('change', async e => { try { await q(sb.from('crm_accounts').update({ rep_id: e.target.value || null }).eq('org_id', id)); toast('Comercial asignado'); render(); } catch (er) { fail(er); } });
  $('#ac-st')?.addEventListener('click', async () => {
    if (org.status === 'suspended') { try { await q(sb.rpc('crm_set_status', { p_org: id, p_status: 'active', p_reason: null })); toast('Cuenta reactivada'); render(); } catch (e) { fail(e); } }
    else { $('#ac-susp').hidden = false; $('#ac-why').focus(); }
  });
  $('#ac-susp').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.rpc('crm_set_status', { p_org: id, p_status: 'suspended', p_reason: $('#ac-why').value.trim() })); toast('Cuenta suspendida'); render(); } catch (e) { fail(e); } };
  $$('[data-ck]').forEach(x => x.onchange = async () => { try { await q(sb.rpc('crm_set_check', { p_org: id, p_key: x.dataset.ck, p_done: x.checked })); render(); } catch (e) { fail(e); } });
  $('#ob-go')?.addEventListener('click', async () => { try { await q(sb.rpc('crm_activate', { p_org: id })); toast('Alta completada: la cuenta ya está activa'); render(); } catch (e) { fail(e); } });
  bindSigDl();
  $$('[data-cs]').forEach(b => b.onclick = async () => { try { await q(sb.from('crm_contracts').update({ status: b.dataset.to }).eq('id', b.dataset.cs)); toast({ sent: 'Contrato enviado', signed: 'Contrato firmado: condiciones aplicadas', cancelled: 'Contrato cancelado' }[b.dataset.to]); render(); } catch (e) { fail(e); } });
  $('#ct-f').onsubmit = async ev => {
    ev.preventDefault(); const n = k => $('#' + k) ? Number($('#' + k).value) : null;
    try { await q(sb.from('crm_contracts').insert({ org_id: id, commission_pct: n('ct-c'), client_discount_pct: n('ct-d'), referral_pct: n('ct-r'), starts_on: $('#ct-from').value, ends_on: $('#ct-to').value || null, notes: $('#ct-n').value.trim() || null,
      ...(org.kind === 'provider' ? { rappel: { mode: $('#ct-rm').value, tiers: $('#ct-rt').value.split(',').map(x => x.split(':').map(y => Number(y.trim().replace(',', '.')))).filter(t => t.length === 2 && t.every(Number.isFinite)).sort((a, b) => a[0] - b[0]), plus: Number($('#ct-rp').value) || 0, plus_from: Number($('#ct-rf').value) || 0 } } : {}) }));
      toast('Contrato creado en borrador'); render(); } catch (e) { fail(e); }
  };
  $('#inv-f').onsubmit = async ev => { ev.preventDefault(); try { const r = await q(sb.rpc('crm_invite', { p_org: id, p_email: $('#inv-m').value.trim(), p_role: $('#inv-r').value })); toast(r === 'added' ? 'Acceso dado' : 'Invitación guardada: al registrarse con ese email entrará en el panel'); render(); } catch (e) { fail(e); } };
  $$('[data-ur]').forEach(x => x.onchange = async () => { try { await q(sb.rpc('crm_set_member', { p_org: id, p_user: x.dataset.ur, p_role: x.value })); toast('Permisos guardados'); render(); } catch (e) { fail(e); render(); } });
  $$('[data-urm]').forEach(b => b.onclick = async () => { try { await q(sb.rpc('crm_set_member', { p_org: id, p_user: b.dataset.urm, p_role: null })); toast('Acceso quitado'); render(); } catch (e) { fail(e); } });
  $$('[data-uninv]').forEach(b => b.onclick = async () => { try { await q(sb.from('org_invites').delete().eq('id', b.dataset.uninv)); toast('Invitación anulada'); render(); } catch (e) { fail(e); } });
  $$('[data-copy]').forEach(b => b.onclick = async () => { const url = location.origin + location.pathname + '#/entrar'; try { await navigator.clipboard.writeText(url); toast('Enlace de registro copiado'); } catch (e) { toast(url); } });
  $$('[data-sec]').forEach(x => x.onchange = async () => {
    const off = SECTIONS[org.kind].map(s => s[0]).filter(k => !$(`[data-sec="${k}"]`).checked);
    try { await q(sb.from('crm_accounts').update({ disabled_sections: off }).eq('org_id', id)); toast('Secciones del panel guardadas'); } catch (e) { fail(e); render(); }
  });
}

// ----- Accesos a paneles -----
async function crmAccess(head, seq) {
  const [acc, idx] = await Promise.all([crmAccountsQ(), q(sb.rpc('crm_access_index')).catch(() => [])]);
  if (seq !== renderSeq) return;
  const f = S.crmX ||= { q: '', status: '', kind: '' };
  const secName = (k, s) => (SECTIONS[k].find(x => x[0] === s) || [s, s])[1];
  const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const hay = a => { const i = idx.find(x => x.org_id === a.org_id) || {}; return norm([a.name, a.city, a.rep_name, i.tax_id, i.people].join(' ')); };
  const sel = (id, label, m, cur, all) => `<label>${label}<select id="${id}"><option value="">${all}</option>${Object.entries(m).map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  app.innerHTML = head + `<p class="mut" style="max-width:760px"><span>Usuarios, permisos y secciones de cada panel se gestionan en la ficha de la cuenta.</span>${isAdmin() ? ' <span>Con «Abrir su panel» entras en el panel de la empresa en modo oficina y lo gestionas en su nombre; ves también las secciones ocultas.</span>' : ''}</p>
    <div class="row" style="align-items:flex-end">
      <label style="flex:1;min-width:240px">Buscar<input id="ax-q" type="search" value="${esc(f.q)}" placeholder="Empresa, CIF, ciudad, usuario, email o gestor"></label>
      ${sel('ax-kind', 'Tipo', { provider: 'Proveedores', company: 'Empresas clientes' }, f.kind, 'Todas')}
      ${sel('ax-status', 'Estado', ACST, f.status, 'Todos')}</div>
    <div id="ax-t"></div>`;
  const draw = () => {
    const t = norm(f.q.trim());
    const rows = acc.filter(a => (!f.kind || a.kind === f.kind) && (!f.status || a.status === f.status) && (!t || t.split(/\s+/).every(w => hay(a).includes(w))));
    $('#ax-t').innerHTML = !acc.length ? '<p class="mut">No tienes cuentas asignadas.</p>' : `<p class="mut small"><span>Cuentas mostradas:</span> ${rows.length} / ${acc.length}</p>` + (rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Cuenta</th><th>Tipo</th><th>Estado</th><th>Gestor</th><th class="n">Usuarios</th><th>Último acceso</th><th>Secciones desactivadas</th><th></th></tr></thead><tbody>
    ${rows.map(a => `<tr><td>${esc(a.name)}<br><span class="mut small">${esc(a.city)}</span></td><td>${esc(OKIND[a.kind])}</td><td>${st(a.status, ACST)}</td><td>${a.rep_name ? esc(a.rep_name) : '<span class="mut">Sin asignar</span>'}</td><td class="n">${a.users}</td><td>${esc(fdt(a.last_login)) || '<span class="mut">Nunca</span>'}</td>
      <td>${(a.disabled_sections || []).length ? a.disabled_sections.map(s => esc(secName(a.kind, s))).join('<br>') : '<span class="mut">Ninguna</span>'}</td>
      <td class="n"><a href="#/comercial/cuenta/${esc(a.org_id)}">Gestionar</a>${isAdmin() ? ` · <a href="#/oficina/${esc(a.org_id)}">Abrir su panel</a>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Ninguna cuenta coincide con la búsqueda.</p>');
  };
  draw();
  $('#ax-q').addEventListener('input', e => { f.q = e.target.value; draw(); });
  $('#ax-kind').addEventListener('change', e => { f.kind = e.target.value; draw(); });
  $('#ax-status').addEventListener('change', e => { f.status = e.target.value; draw(); });
}

// ----- Agenda -----
async function crmAgenda(head, seq) {
  const [tasks, opps, acc, reps] = await Promise.all([q(sb.from('crm_activities').select('*').eq('kind', 'task').is('done_at', null).order('due_at')),
    q(sb.from('opportunities').select('*')), crmAccountsQ(), crmReps()]);
  if (seq !== renderSeq) return;
  const f = S.crmG ||= { rep: '' };
  const accName = id => acc.find(a => a.org_id === id)?.name, opp = id => opps.find(o => o.id === id);
  const items = [
    ...tasks.map(t => ({ t: 'task', id: t.id, when: t.due_at, text: t.body, rep: t.rep_id, href: t.org_id ? '#/comercial/cuenta/' + t.org_id : '#/comercial/op/' + t.opportunity_id, name: t.org_id ? accName(t.org_id) : opp(t.opportunity_id)?.name })),
    ...opps.filter(o => OPEN.includes(o.stage) && o.next_action_at).map(o => ({ t: 'opp', id: o.id, when: o.next_action_at, text: o.next_action || 'Próxima acción', rep: o.rep_id, href: '#/comercial/op/' + o.id, name: o.name }))]
    .filter(x => !f.rep || x.rep === f.rep).sort((a, b) => new Date(a.when) - new Date(b.when));
  const G = [['Vencidas', x => new Date(x.when) < dayStart()], ['Hoy', x => new Date(x.when) < dayStart(1)], ['Próximos 7 días', x => new Date(x.when) < dayStart(8)], ['Más adelante', () => true]];
  const used = new Set(), groups = G.map(([t, fn]) => [t, items.filter(x => !used.has(x) && fn(x) && used.add(x))]);
  const openTaskOrgs = new Set(tasks.filter(t => t.org_id).map(t => t.org_id)), soon = Date.now() + 60 * 864e5;
  const sug = acc.filter(a => !openTaskOrgs.has(a.org_id) && (!f.rep || a.rep_id === f.rep)).flatMap(a => [
    ...(a.contract_status === 'expired' || (a.contract_status === 'signed' && a.contract_ends && new Date(a.contract_ends) <= soon) ? [[a, 'Renovación del contrato', 'Preparar la renovación del contrato']] : []),
    ...(a.status === 'active' && a.last_booking && ['risk', 'inactive'].includes(a.health) ? [[a, `Cuenta ${HEALTH[a.health].toLowerCase()}`, 'Llamar para recuperar la cuenta']] : [])]);
  app.innerHTML = head + `${isHead() ? `<label style="max-width:280px">Comercial<select id="ag-rep"><option value="">Todos</option>${reps.map(r => `<option value="${esc(r.id)}"${r.id === f.rep ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>` : ''}
    ${groups.map(([t, l]) => `<h3>${t} <span class="mut small">${l.length}</span></h3>${l.length ? `<ul class="agenda">${l.map(x => `<li${t === 'Vencidas' ? ' class="late"' : ''}>
      <span class="small">${esc(fdt(x.when))}</span><span><b>${esc(x.text)}</b><br><a class="small" href="${x.href}">${esc(x.name || '')}</a> <span class="mut small">${x.t === 'opp' ? 'Próxima acción de la oportunidad' : 'Tarea'} · ${esc(repName(reps, x.rep))}</span></span>
      <span class="row"><button class="btn sm" type="button" data-done="${esc(x.id)}" data-t="${x.t}">Hecho</button><button class="btn sm ghost" type="button" data-later="${esc(x.id)}" data-t="${x.t}" data-when="${esc(x.when)}">+1 día</button></span></li>`).join('')}</ul>` : '<p class="mut small">Nada.</p>'}`).join('')}
    <h3>Sugerencias</h3>${sug.length ? `<ul class="alerts">${sug.map(([a, why, task]) => `<li><span><a href="#/comercial/cuenta/${esc(a.org_id)}">${esc(a.name)}</a> <span class="mut small">${esc(why)}</span></span><button class="btn sm ghost" type="button" data-task="${esc(a.org_id)}" data-tt="${esc(task)}">Crear tarea</button></li>`).join('')}</ul>` : '<p class="mut small">No hay sugerencias.</p>'}
    <p class="mut small">Para registrar una llamada, reunión, email, visita o WhatsApp, abre la cuenta o la oportunidad.</p>`;
  $('#ag-rep')?.addEventListener('change', e => { f.rep = e.target.value; render(); });
  $$('[data-task]').forEach(b => b.onclick = () => newTask({ org_id: b.dataset.task }, b.dataset.tt));
  $$('[data-done]').forEach(b => b.onclick = async () => {
    try {
      if (b.dataset.t === 'task') await q(sb.from('crm_activities').update({ done_at: new Date().toISOString() }).eq('id', b.dataset.done));
      else { const o = opp(b.dataset.done); await q(sb.from('opportunities').update({ next_action: null, next_action_at: null }).eq('id', o.id)); await q(sb.from('crm_activities').insert({ opportunity_id: o.id, kind: 'note', body: 'Hecho: ' + (o.next_action || 'próxima acción') })); }
      toast('Hecho'); render();
    } catch (e) { fail(e); }
  });
  $$('[data-later]').forEach(b => b.onclick = async () => {
    const d = new Date(new Date(b.dataset.when).getTime() + 864e5).toISOString();
    try { await q(b.dataset.t === 'task' ? sb.from('crm_activities').update({ due_at: d }).eq('id', b.dataset.later) : sb.from('opportunities').update({ next_action_at: d }).eq('id', b.dataset.later)); toast('Aplazado un día'); render(); } catch (e) { fail(e); }
  });
}

// ----- Equipo comercial -----
const repForm = (r = {}) => `<div class="grid2">
    <label>Nombre<input name="name" required minlength="2" maxlength="80" value="${esc(r.name)}"></label>
    <label>Email<input name="email" type="email" value="${esc(r.email)}"></label>
    <label>Teléfono<input name="phone" type="tel" value="${esc(r.phone)}"></label>
    <label>Zona<input name="zone" value="${esc(r.zone)}" placeholder="Ibiza"></label>
    <label>Objetivo mensual (€)<input name="monthly_target" type="number" min="0" step="1000" value="${Number(r.monthly_target) || 0}"></label>
    <label>Incentivo (% sobre la comisión)<input name="incentive_pct" type="number" min="0" max="50" step="0.5" value="${r.incentive_pct ?? 5}"></label></div>
  <div class="row">${r.id ? `<label class="chk"><input type="checkbox" name="active"${r.active ? ' checked' : ''}> Activo</label>` : ''}${isAdmin() ? `<label class="chk"><input type="checkbox" name="is_head"${r.is_head ? ' checked' : ''}> Dirección comercial (ve y gestiona todo)</label>` : ''}</div>`;
const repPayload = fm => { const g = n => fm.elements[n]; const p = { name: g('name').value.trim(), email: g('email').value.trim() || null, phone: g('phone').value.trim() || null, zone: g('zone').value.trim() || null, monthly_target: Number(g('monthly_target').value) || 0, incentive_pct: Number(g('incentive_pct').value) };
  if (g('active')) p.active = g('active').checked; if (g('is_head')) p.is_head = g('is_head').checked; return p; };
async function crmTeam(head, seq) {
  const team = await q(sb.rpc('crm_team'));
  if (seq !== renderSeq) return;
  const pace = monthPace();
  app.innerHTML = head + `<p class="mut small" style="max-width:780px">Incentivo provisional: el % pactado (5 % por defecto) sobre la comisión que V Concierge ingresa en el mes por las cuentas del comercial. Cada reserva cuenta para un solo comercial: el de la empresa cliente si la hizo una empresa; si no, el del proveedor.</p>
    ${team.length ? `<div class="reps">${team.map(r => { const conv = r.wins_90 + r.losses_90 ? Math.round(r.wins_90 / (r.wins_90 + r.losses_90) * 100) : 0; return `<article class="box rep">
      <h3 style="margin:0">${esc(r.name)}</h3>
      <p class="row" style="margin:6px 0">${r.is_head ? '<span class="st active">Dirección comercial</span>' : ''}${r.active ? '' : '<span class="st cancelled">Inactivo</span>'}<span class="mut small">${esc(r.zone || 'Sin zona')}</span></p>
      <p class="mut small" style="margin:0 0 8px">${esc(r.email || '')}${r.phone ? ' · ' + esc(r.phone) : ''}</p>
      ${r.linked ? '' : '<p class="small note">Sin cuenta enlazada: cuando se registre con su email verá este portal.</p>'}
      <p class="small" style="margin:8px 0 4px">Objetivo del mes: <b>${eur(r.sales_month)}</b> de ${eur(r.monthly_target)}</p>${progress(Number(r.sales_month), Number(r.monthly_target), pace)}
      <dl class="kv">
        <dt>Cuentas</dt><dd>${r.accounts}</dd><dt>En riesgo</dt><dd>${r.at_risk}</dd>
        <dt>Oportunidades abiertas</dt><dd>${r.open_opps}</dd><dt>Valor ponderado</dt><dd>${eur(r.weighted)}</dd>
        <dt>Altas a 90 días</dt><dd>${r.wins_90}</dd><dt>Conversión</dt><dd>${conv} %</dd>
        <dt>Actividades en 30 días</dt><dd>${r.activities_30}</dd><dt>Incentivo del mes</dt><dd><b>${eur(r.incentive)}</b> <span class="mut small">(${Number(r.incentive_pct)} %)</span></dd></dl>
      <p class="row small"><a href="#/comercial/cuentas" data-go="crmA" data-rep="${esc(r.rep_id)}">Sus cuentas</a><a href="#/comercial/oportunidades" data-go="crmF" data-rep="${esc(r.rep_id)}">Sus oportunidades</a><a href="#/comercial/agenda" data-go="crmG" data-rep="${esc(r.rep_id)}">Su agenda</a></p>
      ${isHead() ? `<details><summary style="cursor:pointer">Editar</summary><form class="form" data-rf="${esc(r.rep_id)}" style="max-width:none;margin-top:10px">${repForm({ ...r, id: r.rep_id })}<button class="btn sm">Guardar</button></form></details>` : ''}</article>`; }).join('')}</div>` : '<p class="mut">Todavía no hay comerciales.</p>'}
    ${isHead() ? `<details class="box" style="margin-top:18px"><summary style="cursor:pointer;font-weight:600">Nuevo comercial</summary><form class="form" id="rep-new" style="max-width:none;margin-top:12px">${repForm()}
      <p class="mut small">Cuando esta persona se registre (o entre) con ese email, verá el portal comercial con sus cuentas. Las cuentas nuevas de su zona se le asignan solas.</p><button class="btn sm">Añadir comercial</button></form></details>` : ''}`;
  $$('[data-go]').forEach(a => a.onclick = () => { S[a.dataset.go] = { ...(S[a.dataset.go] || {}), rep: a.dataset.rep }; });
  $$('[data-rf]').forEach(fm => fm.onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('sales_reps').update(repPayload(fm)).eq('id', fm.dataset.rf)); toast('Comercial guardado'); await loadUser(); render(); } catch (e) { fail(e); } });
  $('#rep-new')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('sales_reps').insert(repPayload(ev.target))); toast('Comercial añadido'); render(); } catch (e) { fail(e); } });
}

// ----- Modo oficina: la plataforma entra en el panel de una empresa -----
async function viewOffice(id, seq) {
  if (needLogin()) return;
  if (!isAdmin()) { app.innerHTML = '<h1>Acceso restringido</h1><p class="mut">Solo la plataforma puede abrir el panel de una empresa.</p>'; return; }
  const o = await q(sb.from('organizations').select('*').eq('id', id).maybeSingle());
  if (seq !== renderSeq) return;
  if (!o) { app.innerHTML = '<p class="err">Empresa no encontrada.</p>'; return; }
  sessionStorage.setItem('vc_office', id); S.office = { ...o, member_role: 'owner' };
  location.hash = o.kind === 'provider' ? '#/panel' : '#/empresa';
}
// ----- Colección privada (17 dic): invitación, aviso y salida -----
async function collLoad() {
  try { const { data } = await sb.rpc('my_collection'); S.coll = data && data.cc_id ? data : qrColl(); } catch (e) { S.coll = qrColl(); }
  try { const { data } = await sb.rpc('my_collection_invites'); S.collInv = data || []; } catch (e) { S.collInv = []; }
}
function collBar() {
  let el = $('#collb');
  if (!el) { el = document.createElement('div'); el.id = 'collb'; app.parentNode.insertBefore(el, app); }
  const inv = (S.collInv || [])[0];
  if (inv && !location.hash.startsWith('#/coleccion')) {
    el.innerHTML = `<div class="collb" role="status"><span>Invitación a la colección privada de</span> <b translate="no">${esc(inv.org_name)}</b>
      <button class="btn sm" type="button" data-ci="1">Aceptar</button><button class="btn sm ghost" type="button" data-ci="0">No, gracias</button><a class="small" href="#/coleccion">Qué es esto</a></div>`;
  } else if (S.coll?.qr && !S.forClient) {
    el.innerHTML = `<div class="collb" role="status"${collStyle(S.coll)}><span>Colección privada de</span> <b translate="no">${esc(S.coll.name)}</b>
      <a class="btn sm" href="#/coleccion/${esc(S.coll.key)}">${S.user ? 'Confirmar mi habitación' : 'Entrar para reservar'}</a><button class="btn sm ghost" type="button" id="qr-x">Salir</button></div>`;
    $('#qr-x').onclick = () => { qrSet(null); S.coll = null; collLoad().finally(() => { location.hash = '#/'; render(); }); };
  } else if (S.coll && !S.forClient) {
    el.innerHTML = `<div class="collb" role="status"${collStyle(S.coll)}><span>Colección privada de</span> <b translate="no">${esc(S.coll.name)}</b><a class="small" href="#/coleccion">Ver detalles</a></div>`;
  } else el.innerHTML = '';
  el.querySelectorAll('[data-ci]').forEach(b => b.onclick = () => collAnswer(inv.id, b.dataset.ci === '1'));
}
async function collAnswer(id, ok) {
  try { await q(sb.rpc('answer_collection_invite', { p_cc: id, p_accept: ok })); await collLoad(); S.catalog = null; toast(ok ? 'Bienvenido a tu colección privada' : 'Invitación rechazada'); location.hash = '#/'; render(); }
  catch (e) { fail(e); }
}
async function viewCollectionInvite(key, seq) {
  // El enlace de invitación lleva el nombre de la empresa (/h/<nombre>) y la página se presenta con su nombre, su logo y su color
  let host = null, qv = null;
  if (key) { try { const { data } = await sb.rpc('collection_by_slug', { p_key: key }); host = (data || [])[0] || null; } catch (e) { host = null; } }
  const qx = qrGet();
  if (key && qx && qx.k === key) {
    try { const { data } = await sb.rpc('collection_qr', { p_key: key, p_token: qx.t }); qv = data || null; } catch (e) { qv = null; }
    if (qv) { qrSet({ ...qx, c: qv }); if (!S.coll || S.coll.qr) S.coll = qrColl(); } else { qrSet(null); if (S.coll?.qr) S.coll = null; }
  }
  if (seq !== undefined && seq !== renderSeq) return;
  renderNav(); collBar();
  const brand = host ? { color: host.color, logo: host.logo } : null;
  const title = host ? `${collLogo(brand, 'clogo lg')}<h1 translate="no">${esc(host.name)}</h1>` : '<h1>Tu colección privada</h1>';
  const wrap = inner => `<section class="collinv" style="max-width:680px"${collStyle(brand)}><p class="eyebrow">Colección privada</p>${title}${inner}<p class="mut small">Reservas gestionadas por V Concierge.</p></section>`;
  if (key && qx && qx.k === key && !qv) {
    app.innerHTML = wrap('<p class="note">Este código QR ya no es válido. Pide uno nuevo en recepción.</p>');
    return;
  }
  if (qv && !S.user) {
    app.innerHTML = wrap(`<p class="mut">Los servicios seleccionados para ti durante tu estancia, con reserva y pago seguros.</p>
      ${qrGet()?.r ? `<p><span>Habitación</span> <b translate="no">${esc(qrGet().r)}</b></p>` : ''}
      <p class="row"><a class="btn" href="#/">Ver la colección</a> <a class="btn ghost" href="#/entrar" id="ci-in">Entrar para reservar</a></p>`);
    $('#ci-in').onclick = () => sessionStorage.setItem('vc_back', location.hash);
    return;
  }
  if (qv && S.user && (!S.coll || S.coll.qr)) {
    const today = new Date().toISOString().slice(0, 10), max = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
    app.innerHTML = wrap(`<p class="mut">Confirma tu habitación y tu fecha de salida para reservar desde la colección. Tus reservas también las verá recepción, que podrá ayudarte con ellas. Puedes salir cuando quieras.</p>
      <form class="form" id="qj" style="max-width:420px"><label>Habitación<input id="qj-r" maxlength="20" value="${esc(qrGet()?.r || '')}"></label>
      <label>Fecha de salida<input id="qj-d" type="date" required min="${today}" max="${max}"></label>
      <button class="btn">Unirme a la colección</button></form>`);
    $('#qj').onsubmit = async ev => {
      ev.preventDefault(); const b = $('#qj .btn'); b.disabled = true;
      try { await q(sb.rpc('join_collection_qr', { p_key: key, p_token: qrGet().t, p_room: $('#qj-r').value.trim() || null, p_stay_to: $('#qj-d').value || null }));
        await collLoad(); S.catalog = null; toast('Bienvenido a tu colección privada'); location.hash = '#/'; render(); }
      catch (e) { b.disabled = false; fail(e); }
    };
    return;
  }
  if (!S.user) {
    app.innerHTML = wrap(`<p class="mut">Los servicios seleccionados para ti durante tu estancia, con reserva y pago seguros.</p>
      <p>Entra o crea tu cuenta con el mismo email que diste al reservar tu estancia y acepta la invitación.</p>
      <p><a class="btn" href="#/entrar" id="ci-in">Entrar o crear cuenta</a></p>`);
    $('#ci-in').onclick = () => sessionStorage.setItem('vc_back', location.hash);
    return;
  }
  await collLoad();
  if (seq !== undefined && seq !== renderSeq) return;
  const inv = (S.collInv || []).filter(i => !host || i.org_name === host.name);
  const invAll = inv.length ? inv : (S.collInv || []);
  app.innerHTML = `<section class="collinv" style="max-width:680px"${collStyle(brand)}><p class="eyebrow">Colección privada</p>${title}
    <p class="mut">Los servicios seleccionados para ti durante tu estancia, con reserva y pago seguros.</p>
    ${invAll.map(i => `<div class="box" style="margin:16px 0"><p style="margin-top:0"><span>Te invita:</span> <b translate="no">${esc(i.org_name)}</b>${i.stay_from ? ` <span class="mut small">${esc(fdate(i.stay_from))}${i.stay_to ? ' → ' + esc(fdate(i.stay_to)) : ''}</span>` : ''}</p>
      <p class="small mut">Si aceptas, durante tu estancia verás su colección y tus reservas aparecerán también en su recepción, que podrá ayudarte con ellas. Puedes salir cuando quieras.</p>
      <p><button class="btn" type="button" data-ca="${esc(i.id)}">Aceptar</button> <button class="btn ghost" type="button" data-cd="${esc(i.id)}">No, gracias</button></p></div>`).join('')}
    ${S.coll && !S.coll.qr ? `<div class="box" style="margin:16px 0"><p style="margin-top:0"><span>Estás en la colección privada de</span> <b translate="no">${esc(S.coll.name)}</b></p>
      <p class="small mut">${S.coll.stay_to ? `<span>Hasta el final de tu estancia:</span> ${esc(fdate(S.coll.stay_to))}<br>` : ''}<span>Tus reservas también las ve su recepción.</span></p>
      <p><a class="btn" href="#/">Ver mi colección</a> <button class="btn ghost" type="button" id="coll-x">Salir de la colección</button></p></div>` : ''}
    ${!invAll.length && (!S.coll || S.coll.qr) ? `<p class="note">No tienes ninguna invitación pendiente. Si tu hotel te ha invitado, entra con el mismo email que diste en el hotel y confirma tu email.</p><p><a class="btn" href="#/">Ver la colección de V Concierge</a></p>` : ''}</section>`;
  $$('[data-ca]').forEach(b => b.onclick = () => collAnswer(b.dataset.ca, true));
  $$('[data-cd]').forEach(b => b.onclick = () => collAnswer(b.dataset.cd, false));
  const x = $('#coll-x');
  if (x) x.onclick = async () => {
    if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Pulsa otra vez para salir'; return; }
    try { await q(sb.rpc('leave_collection')); await collLoad(); S.catalog = null; toast('Has salido de la colección privada'); location.hash = '#/'; render(); } catch (e) { fail(e); }
  };
}

function officeBar() {
  const el = $('#officeb'); if (!el) return;
  el.innerHTML = S.office ? `<div class="officeb" role="status"><span>Modo oficina V Concierge</span><b>${esc(S.office.trade_name)}</b><button class="btn sm ghost" id="off-x" type="button">Volver</button></div>` : '';
  $('#off-x')?.addEventListener('click', () => { const id = S.office.id; S.office = null; sessionStorage.removeItem('vc_office'); location.hash = '#/comercial/cuenta/' + id; });
}

// ----- Lo que ve cada empresa: su gestor, sus secciones y su contrato -----
async function orgAcc(id) { try { const [a] = await q(sb.rpc('org_account', { p_org: id })); return a || { disabled_sections: [] }; } catch (e) { return { disabled_sections: [] }; } }
const hiddenTab = (kind, acc, tab) => (acc.disabled_sections || []).some(s => (SECTION_TAB[kind][s] || []).includes(tab));
const panelTabs = (kind, T, acc) => T.filter(([k]) => S.office || !hiddenTab(kind, acc, k)).map(([k, t]) => [k, hiddenTab(kind, acc, k) ? `${t} <span class="hid">oculta</span>` : t]);
const managerLine = acc => acc.manager_name
  ? `<p class="mut small mgr">Tu gestor en V Concierge: <b>${esc(acc.manager_name)}</b>${acc.manager_email ? ` · <a href="mailto:${esc(acc.manager_email)}">${esc(acc.manager_email)}</a>` : ''}${acc.manager_phone ? ` · <a href="tel:${esc(acc.manager_phone.replace(/\s/g, ''))}">${esc(acc.manager_phone)}</a>` : ''}</p>`
  : `<p class="mut small mgr">Tu contacto en V Concierge: <b>Departamento comercial</b> · <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></p>`;
async function orgContracts(org, head, seq, acc) {
  const [cts, esg] = await Promise.all([q(sb.from('crm_contracts').select('*').eq('org_id', org.id).order('created_at', { ascending: false })),
    q(sb.from('e_signatures').select('id,ref,ref_id,signer_name,signed_at').eq('kind', 'partner').eq('org_id', org.id))]);
  if (seq !== renderSeq) return;
  const list = cts.filter(c => c.status !== 'cancelled' && c.status !== 'draft');
  const canSign = ['owner', 'manager'].includes(org.member_role) && !S.office;
  const sigOf = c => esg.find(e => e.ref_id === c.id);
  const sigCell = c => c.status === 'sent' ? (canSign ? `<button type="button" class="btn sm" data-sgc="${esc(c.id)}">Revisar y firmar</button>` : '<span class="mut small">Pendiente de firma del titular o un gestor</span>')
    : sigOf(c) ? `<button type="button" class="btn ghost sm" data-sgdl="${esc(sigOf(c).id)}" data-sgref="${esc(sigOf(c).ref)}">Descargar firmado</button>` : '';
  const cond = c => org.kind === 'provider' ? `Comisión de V Concierge <b>${c.commission_pct ?? '—'} %</b> <span>sobre el precio sin IVA</span>${rapTxt(c.rappel)}` : `Descuento para tus clientes <b>${c.client_discount_pct ?? 0} %</b><br>Comisión para tu empresa <b>${c.referral_pct ?? 0} %</b>`;
  app.innerHTML = head + (list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Estado</th><th>Condiciones</th><th>Vigencia</th><th>Firmado</th><th></th></tr></thead><tbody>${list.map(c => `<tr><td>${cpill(c.status === 'signed' && c.ends_on && new Date(c.ends_on) < dayStart() ? 'expired' : c.status)}</td><td>${cond(c)}</td><td>${esc(dshort(c.starts_on))} – ${esc(dshort(c.ends_on)) || 'sin fin'}</td><td>${esc(dshort(c.signed_at))}</td><td class="n">${sigCell(c)}</td></tr>`).join('')}</tbody></table></div>`
    : '<p class="mut">Todavía no tienes un contrato enviado. Tu gestor te lo hará llegar.</p>') + `<p class="mut small">El contrato se firma aquí con firma electrónica (lo firma el titular o un gestor de la empresa). Para cualquier cambio en las condiciones, habla con tu gestor.</p>`;
  $$('[data-sgc]').forEach(b => b.onclick = () => signDialog({ kind: 'partner', id: b.dataset.sgc, onDone: () => render() }));
  bindSigDl();
}

// ===== Portal del empleado =====
const isHR = () => isAdmin() || S.emp?.hr_role === 'hr';
const isMgr = () => isHR() || S.emp?.hr_role === 'manager';
const isEmpUser = () => !!S.emp || isHR();
const DEPT = { operations: 'Operaciones', customer_care: 'Atención al cliente', sales: 'Comercial', administration: 'Administración', management: 'Dirección', marketing: 'Marketing', technology: 'Tecnología' };
const HRROLE = { employee: 'Empleado', manager: 'Responsable de equipo', hr: 'Recursos Humanos' };
const ELKIND = { vacation: 'Vacaciones', personal: 'Asuntos propios', medical: 'Cita médica', sick: 'Baja', paid_leave: 'Permiso retribuido', training: 'Formación', remote: 'Teletrabajo' };
const TKIND = { in: 'Entrada', pause: 'Pausa', resume: 'Vuelta', out: 'Salida' };
const MODE = { office: 'Oficina', remote: 'Teletrabajo', visit: 'Visita' };
const ERST = { pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada', cancelled: 'Anulada', paid: 'Pagado' };
const EXCAT = { travel: 'Viaje y transporte', meals: 'Comidas', km: 'Kilometraje', material: 'Material', client: 'Atención a clientes', other: 'Otro' };
const DOCK = { payslip: 'Nómina', tax_certificate: 'Certificado de retenciones', contract: 'Contrato', policy: 'Documento de empresa', other: 'Otro' };
const HRREQ = { certificate: 'Certificado', advance: 'Anticipo', material: 'Material', schedule: 'Cambio de horario', bank_change: 'Cambio de cuenta de nómina', other: 'Otra' };
const HRST = { open: 'Abierta', in_progress: 'En curso', done: 'Resuelta', rejected: 'Rechazada' };
const ETHCAT = { fraud: 'Fraude o corrupción', harassment: 'Acoso', discrimination: 'Discriminación', safety: 'Seguridad y salud', data: 'Protección de datos', conflict: 'Conflicto de interés', other: 'Otro' };
const ETHST = { received: 'Recibida', acknowledged: 'Acuse enviado', investigating: 'En investigación', closed: 'Cerrada' };
const DSTATUS = { working: 'Trabajando', pause: 'En pausa', absent: 'Ausente' };
const hm = d => new Date(d).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
const fmtMin = m => { const s = m < 0 ? '−' : ''; m = Math.abs(Math.round(m)); return `${s}${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const opts = (m, cur, skip = []) => Object.entries(m).filter(([k]) => !skip.includes(k)).map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${t}</option>`).join('');
// Minutos trabajados por día (cada tramo cuenta en el día en que empieza; un tramo abierto de hoy cuenta hasta ahora)
function workDays(entries) {
  const days = {}; let start = null, pauseAt = null;
  const day = k => days[k] ||= { day: k, first: null, last: null, min: 0, pause: 0, modes: new Set() };
  for (const e of [...entries].sort((a, b) => new Date(a.at) - new Date(b.at))) {
    const d = day(ymd(new Date(start || e.at))); d.modes.add(e.mode);
    if (e.kind === 'in') { start = e.at; pauseAt = null; const dd = day(ymd(new Date(e.at))); dd.first ??= e.at; dd.modes.add(e.mode); }
    else if (e.kind === 'pause' && start) { d.min += (new Date(e.at) - new Date(start)) / 6e4; start = null; pauseAt = e.at; }
    else if (e.kind === 'resume') { if (pauseAt) day(ymd(new Date(pauseAt))).pause += (new Date(e.at) - new Date(pauseAt)) / 6e4; start = e.at; pauseAt = null; }
    else if (e.kind === 'out') { if (start) d.min += (new Date(e.at) - new Date(start)) / 6e4; d.last = e.at; start = null; pauseAt = null; }
  }
  if (start && new Date() - new Date(start) < 18 * 3600e3) day(ymd(new Date(start))).min += (Date.now() - new Date(start)) / 6e4;
  return days;
}
const isWorkday = (d, hol) => d.getDay() % 6 !== 0 && !hol.has(ymd(d));
async function hrBase() {
  const [set, hol] = await Promise.all([q(sb.from('hr_settings').select('*').maybeSingle()), q(sb.from('holidays').select('*').order('day'))]);
  return { set: set || { weekly_hours: 40, km_rate: 0.26 }, hol, holSet: new Set(hol.map(h => h.day)) };
}

async function viewEmp(tab, arg, seq) {
  if (needLogin()) return;
  if (!isEmpUser()) { app.innerHTML = '<h1>Acceso restringido</h1><p class="mut">Esta zona es solo para la plantilla de V Concierge. Si trabajas aquí, pide a RRHH que te dé de alta con tu email de empresa.</p>'; return; }
  tab = tab || (S.emp ? 'inicio' : 'personas');
  const own = !!S.emp;
  const T = [...(own ? [['inicio', 'Inicio'], ['fichaje', 'Fichaje'], ['ausencias', 'Vacaciones y ausencias'], ['turnos', 'Turnos'], ['documentos', 'Nóminas y documentos'], ['gastos', 'Gastos']] : [['turnos', 'Turnos'], ['documentos', 'Documentos']]),
    ['comunicados', 'Comunicados'], ['directorio', 'Directorio'], ['formacion', 'Formación'], ...(own || isHR() ? [['solicitudes', 'Solicitudes a RRHH']] : []), ['etico', 'Canal ético'],
    ...(own ? [['datos', 'Mis datos']] : []), ...(isMgr() ? [['aprobaciones', 'Aprobaciones']] : []), ...(isHR() ? [['personas', 'Gestión de personas']] : [])];
  if (!T.some(([k]) => k === tab)) tab = T[0][0];
  const head = `<h1>Portal del empleado</h1>${S.emp ? `<p class="mut">${esc(S.emp.full_name)} · ${esc(DEPT[S.emp.department])}${S.emp.hr_role !== 'employee' ? ' · ' + esc(HRROLE[S.emp.hr_role]) : ''}</p>` : ''}
    <nav class="tabs" aria-label="Portal del empleado">${T.map(([k, t]) => `<a href="#/empleado/${k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${sosBtn()}`;
  app.innerHTML = head + '<p class="mut vc-load" role="status">Cargando…</p>';
  const F = { inicio: empHome, fichaje: empClockTab, ausencias: empLeave, turnos: empShifts, documentos: empDocs, gastos: empExpenses, comunicados: empNews, directorio: empDirectory,
    formacion: empTraining, solicitudes: empRequests, etico: empEthicsAdmin, datos: empMe, aprobaciones: empApprovals, personas: empPeople }[tab];
  return F(head, seq, arg);
}

// ----- Fichar -----
function clockBox(entries) {
  const today = ymd(new Date()), mine = entries.filter(e => e.employee_id === S.emp.id).sort((a, b) => new Date(a.at) - new Date(b.at));
  const last = mine[mine.length - 1], open = last && last.kind !== 'out' && Date.now() - new Date(last.at) < 18 * 3600e3;
  const st0 = !open ? 'out' : last.kind === 'pause' ? 'pause' : 'in';
  const d = workDays(mine)[today];
  return `<div class="box clock" id="clock"><div class="row" style="justify-content:space-between;align-items:center">
    <div><p class="small mut" style="margin:0">Hoy</p><b class="big">${fmtMin(d?.min || 0)}</b>
      <p class="small" style="margin:4px 0 0">${st0 === 'out' ? '<span class="st cancelled">Fuera</span>' : st0 === 'pause' ? '<span class="st pending">En pausa</span>' : `<span class="st active">Trabajando</span> <span class="mut small">${esc(MODE[last.mode])}</span>`}</p></div>
    <div class="row">${st0 === 'out' ? `<label style="margin:0">Modalidad<select id="ck-mode" style="margin:0">${opts(MODE, 'office')}</select></label><button class="btn" type="button" data-ck="in">Entrar</button>`
      : st0 === 'pause' ? `<button class="btn" type="button" data-ck="resume">Volver de la pausa</button><button class="btn ghost" type="button" data-ck="out">Salir</button>`
      : `<button class="btn ghost" type="button" data-ck="pause">Pausa</button><button class="btn" type="button" data-ck="out">Salir</button>`}</div></div>
    ${mine.filter(e => ymd(new Date(e.at)) === today).length ? `<p class="small mut" style="margin:10px 0 0">${mine.filter(e => ymd(new Date(e.at)) === today).map(e => `${esc(TKIND[e.kind])} ${hm(e.at)}`).join(' · ')}</p>` : ''}</div>`;
}
function bindClock() {
  $$('[data-ck]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await q(sb.rpc('emp_clock', { p_kind: b.dataset.ck, p_mode: $('#ck-mode')?.value || 'office' })); toast({ in: 'Entrada registrada', pause: 'Pausa registrada', resume: 'Vuelta registrada', out: 'Salida registrada' }[b.dataset.ck]); render(); }
    catch (e) { fail(e); b.disabled = false; }
  });
}

// ----- Inicio -----
async function empHome(head, seq) {
  const now = new Date(), d14 = ymd(new Date(Date.now() + 14 * 864e5)), wk0 = new Date(now); wk0.setHours(0, 0, 0, 0); wk0.setDate(wk0.getDate() - ((wk0.getDay() + 6) % 7));
  const [base, ents, bal, shifts, abs, news, reads, docs, sigs, courses, done] = await Promise.all([hrBase(),
    q(sb.from('time_entries').select('*').eq('employee_id', S.emp.id).gte('at', new Date(wk0.getTime() - 864e5).toISOString())),
    q(sb.rpc('emp_balance', { p_emp: S.emp.id, p_year: now.getFullYear() })),
    q(sb.from('shifts').select('*').eq('employee_id', S.emp.id).gte('day', ymd(now)).lte('day', d14).order('day')),
    q(sb.rpc('emp_team_absences', { p_from: ymd(now), p_to: d14 })),
    q(sb.from('announcements').select('*').order('created_at', { ascending: false }).limit(20)),
    q(sb.from('announcement_reads').select('announcement_id').eq('employee_id', S.emp.id)),
    q(sb.from('emp_documents').select('id,title,requires_signature,employee_id').eq('requires_signature', true)),
    q(sb.from('emp_signatures').select('document_id').eq('employee_id', S.emp.id)),
    q(sb.from('courses').select('*').eq('active', true).eq('mandatory', true)),
    q(sb.from('course_completions').select('course_id').eq('employee_id', S.emp.id))]);
  if (seq !== renderSeq) return;
  const days = workDays(ents), week = Object.values(days).filter(d => new Date(d.day) >= new Date(ymd(wk0))).reduce((a, d) => a + d.min, 0);
  const wh = Number(S.emp.weekly_hours || base.set.weekly_hours), vac = bal.find(b => b.kind === 'vacation') || {}, per = bal.find(b => b.kind === 'personal') || {};
  const readSet = new Set(reads.map(r => r.announcement_id)), sigSet = new Set(sigs.map(s => s.document_id)), doneSet = new Set(done.map(c => c.course_id));
  const todo = [
    ...news.filter(n => !readSet.has(n.id)).slice(0, 5).map(n => [`#/empleado/comunicados`, 'Leer el comunicado', n.title]),
    ...docs.filter(d => !sigSet.has(d.id) && (!d.employee_id || d.employee_id === S.emp.id)).map(d => ['#/empleado/documentos', 'Firmar', d.title]),
    ...courses.filter(c => !doneSet.has(c.id) && (!c.department || c.department === S.emp.department)).map(c => ['#/empleado/formacion', 'Curso obligatorio', c.title]),
    ...(!S.emp.emergency_phone ? [['#/empleado/datos', 'Añadir un contacto de emergencia', '']] : [])];
  const last = news[0];
  app.innerHTML = head + clockBox(ents) + `<div class="kpis" style="margin-top:18px">
      <div class="kpi"><b>${fmtMin(week)}</b>esta semana${progress(week, wh * 60, null)}<span class="mut small">jornada: ${wh} h</span></div>
      <div class="kpi"><b>${Number(vac.available ?? 0)}</b>días de vacaciones disponibles<span class="mut small">asuntos propios: ${Number(per.available ?? 0)}</span></div>
      <div class="kpi"><b>${todo.length}</b>tareas pendientes</div></div>
    <div class="cols">
      <div class="box"><h3 style="margin-top:0">Pendiente</h3>${todo.length ? `<ul class="alerts">${todo.map(([h, what, t]) => `<li><span><a href="${h}">${esc(what)}</a>${t ? ` <span class="mut small">${esc(t)}</span>` : ''}</span></li>`).join('')}</ul>` : '<p class="mut small">Nada pendiente. Buen trabajo.</p>'}</div>
      <div class="box"><h3 style="margin-top:0">Tus próximos turnos</h3>${shifts.length ? `<ul class="acts">${shifts.map(s => `<li><b>${esc(dshort(s.day))}</b><span>${s.slot === 'day' ? 'Día (8–20)' : 'Noche (20–8)'}</span></li>`).join('')}</ul>` : '<p class="mut small">No tienes turnos en los próximos 14 días.</p>'}
        <h3>Ausencias del equipo</h3>${abs.filter(a => a.employee_id !== S.emp.id).length ? `<ul class="acts">${abs.filter(a => a.employee_id !== S.emp.id).map(a => `<li><b>${esc(a.full_name)}</b><span class="small">${esc(dshort(a.starts_on))} – ${esc(dshort(a.ends_on))} · ${a.remote ? 'Teletrabajo' : 'Ausente'}</span></li>`).join('')}</ul>` : '<p class="mut small">Nadie de tu equipo estará fuera en los próximos 14 días.</p>'}</div></div>
    ${last ? `<div class="box" style="margin-top:18px"><p class="small mut" style="margin:0">Último comunicado · ${esc(fdt(last.created_at))}</p><h3 style="margin:6px 0">${esc(last.title)}</h3><p style="white-space:pre-line;margin:0">${esc(last.body.slice(0, 400))}${last.body.length > 400 ? '…' : ''}</p><p><a href="#/empleado/comunicados">Ver comunicados</a></p></div>` : ''}`;
  bindClock();
}

// ----- Fichaje y registro de jornada -----
async function jornada(empId, month, base) {
  const [y, m] = month.split('-').map(Number), from = new Date(y, m - 1, 1), to = new Date(y, m, 1);
  const [emp, ents] = await Promise.all([q(sb.from('employees').select('*').eq('id', empId).maybeSingle()),
    q(sb.from('time_entries').select('*').eq('employee_id', empId).gte('at', new Date(from.getTime() - 864e5).toISOString()).lt('at', to.toISOString()).order('at'))]);
  const days = workDays(ents), per = Number(emp?.weekly_hours || base.set.weekly_hours) * 60 / 5, today = new Date(), rows = [];
  let worked = 0, expected = 0;
  for (let d = new Date(from); d < to; d.setDate(d.getDate() + 1)) {
    const k = ymd(d), w = days[k], exp = isWorkday(d, base.holSet) && d <= today ? per : 0;
    worked += w?.min || 0; expected += exp;
    if (w || exp) rows.push({ k, w, exp, hol: base.hol.find(h => h.day === k) });
  }
  return { emp, ents, rows, worked, expected };
}
function jornadaTable(J) {
  return `<div class="kpis"><div class="kpi"><b>${fmtMin(J.worked)}</b>trabajado en el mes</div><div class="kpi"><b>${fmtMin(J.expected)}</b>jornada prevista hasta hoy</div>
    <div class="kpi"><b style="color:${J.worked - J.expected >= 0 ? 'var(--ok)' : 'var(--bad)'}">${fmtMin(J.worked - J.expected)}</b>saldo de horas</div></div>
    ${J.rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Día</th><th>Entrada</th><th>Salida</th><th class="n">Pausas</th><th class="n">Trabajado</th><th>Modalidad</th></tr></thead><tbody>
    ${J.rows.map(r => `<tr><td>${esc(new Date(r.k + 'T12:00').toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' }))}${r.hol ? `<br><span class="mut small">${esc(r.hol.name)}</span>` : ''}</td>
      <td>${r.w?.first ? hm(r.w.first) : '—'}</td><td>${r.w?.last ? hm(r.w.last) : '—'}</td><td class="n">${r.w?.pause ? fmtMin(r.w.pause) : '—'}</td>
      <td class="n">${r.w ? fmtMin(r.w.min) : '<span class="late">Sin fichaje</span>'}</td><td>${r.w ? [...r.w.modes].map(x => esc(MODE[x])).join(', ') : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Sin fichajes este mes.</p>'}`;
}
const jornadaCsv = J => J.ents.map(e => [J.emp?.full_name || '', ymd(new Date(e.at)), hm(e.at), TKIND[e.kind], MODE[e.mode], e.source === 'correction' ? 'Corrección aprobada' : 'Fichaje', e.note || '']);
async function empClockTab(head, seq) {
  const f = S.empJ ||= { emp: S.emp.id, month: ymd(new Date()).slice(0, 7) };
  const [base, team, corr, today] = await Promise.all([hrBase(), isMgr() ? q(sb.from('employees').select('id,full_name').eq('active', true).order('full_name')) : [S.emp],
    q(sb.from('time_corrections').select('*').eq('employee_id', S.emp.id).order('created_at', { ascending: false }).limit(20)),
    q(sb.from('time_entries').select('*').eq('employee_id', S.emp.id).gte('at', new Date(Date.now() - 864e5).toISOString()))]);
  const J = await jornada(f.emp, f.month, base);
  if (seq !== renderSeq) return;
  app.innerHTML = head + clockBox(today) + `<h2>Registro de jornada</h2>
    <div class="row" style="align-items:flex-end">${team.length > 1 ? `<label>Persona<select id="j-emp">${team.map(e => `<option value="${esc(e.id)}"${e.id === f.emp ? ' selected' : ''}>${esc(e.full_name)}</option>`).join('')}</select></label>` : ''}
      <label>Mes<input id="j-m" type="month" value="${esc(f.month)}"></label><button class="btn ghost sm" id="j-csv" type="button" style="margin-bottom:14px">Descargar CSV</button></div>
    ${jornadaTable(J)}
    <p class="mut small">El registro de jornada no se puede modificar ni borrar y se conserva 4 años. Si te olvidaste de fichar, pide una corrección: la aprueba tu responsable.</p>
    <div class="cols"><div class="box"><h3 style="margin-top:0">Pedir una corrección</h3><form class="form" id="cr-f" style="max-width:none"><div class="grid2">
      <label>Fichaje<select id="cr-k">${opts(TKIND)}</select></label><label>Fecha y hora<input id="cr-at" type="datetime-local" required></label>
      <label>Modalidad<select id="cr-m">${opts(MODE)}</select></label></div><label>Motivo<input id="cr-r" required minlength="3" maxlength="500" placeholder="Olvidé fichar la salida"></label><button class="btn sm">Enviar</button></form></div>
    <div class="box"><h3 style="margin-top:0">Tus correcciones</h3>${corr.length ? `<ul class="acts">${corr.map(c => `<li><span class="small">${esc(TKIND[c.kind])} · ${esc(fdt(c.at))} ${st(c.status, ERST)}</span><span class="mut small">${esc(c.reason)}${c.decision_note ? ' — ' + esc(c.decision_note) : ''}</span>${c.status === 'pending' ? `<button class="btn sm ghost" type="button" data-crx="${esc(c.id)}" style="align-self:flex-start">Anular</button>` : ''}</li>`).join('')}</ul>` : '<p class="mut small">Ninguna.</p>'}</div></div>`;
  bindClock();
  $('#j-emp')?.addEventListener('change', e => { f.emp = e.target.value; render(); });
  $('#j-m').onchange = e => { if (e.target.value) { f.month = e.target.value; render(); } };
  $('#j-csv').onclick = () => downloadCsv(`jornada-${f.month}.csv`, ['Persona', 'Fecha', 'Hora', 'Fichaje', 'Modalidad', 'Origen', 'Nota'], jornadaCsv(J));
  $('#cr-f').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('time_corrections').insert({ employee_id: S.emp.id, kind: $('#cr-k').value, at: new Date($('#cr-at').value).toISOString(), mode: $('#cr-m').value, reason: $('#cr-r').value.trim() })); toast('Corrección enviada a tu responsable'); render(); } catch (e) { fail(e); } };
  $$('[data-crx]').forEach(b => b.onclick = async () => { try { await q(sb.from('time_corrections').update({ status: 'cancelled' }).eq('id', b.dataset.crx)); render(); } catch (e) { fail(e); } });
}

// ----- Vacaciones y ausencias -----
async function empLeave(head, seq) {
  const y = new Date().getFullYear();
  const [bal, mine, abs, base] = await Promise.all([q(sb.rpc('emp_balance', { p_emp: S.emp.id, p_year: y })), q(sb.from('leave_requests').select('*').eq('employee_id', S.emp.id).order('starts_on', { ascending: false })),
    q(sb.rpc('emp_team_absences', { p_from: ymd(new Date()), p_to: ymd(new Date(Date.now() + 60 * 864e5)) })), hrBase()]);
  if (seq !== renderSeq) return;
  const b = k => bal.find(x => x.kind === k) || {};
  app.innerHTML = head + `<div class="kpis">${['vacation', 'personal'].map(k => `<div class="kpi"><b>${Number(b(k).available ?? 0)}</b>${k === 'vacation' ? 'días de vacaciones disponibles' : 'días de asuntos propios disponibles'}<span class="mut small"><span>Total:</span> ${Number(b(k).allowance ?? 0)} · <span>usados:</span> ${Number(b(k).used ?? 0)} · <span>pendientes:</span> ${Number(b(k).pending ?? 0)}</span></div>`).join('')}</div>
    <div class="cols"><div class="box"><h3 style="margin-top:0">Pedir</h3><form class="form" id="lv-f" style="max-width:none"><label>Tipo<select id="lv-k">${opts(ELKIND)}</select></label>
      <div class="grid2"><label>Desde<input id="lv-a" type="date" required></label><label>Hasta<input id="lv-b" type="date" required></label></div>
      <label>Nota para tu responsable (opcional)<input id="lv-n" maxlength="500"></label>
      <p class="mut small">Se cuentan días laborables (sin fines de semana ni festivos). Para una baja o una cita médica no hace falta poner el motivo médico.</p><button class="btn sm">Enviar petición</button></form></div>
    <div class="box"><h3 style="margin-top:0">Tu equipo en los próximos 60 días</h3>${abs.length ? `<ul class="acts">${abs.map(a => `<li><b>${esc(a.full_name)}</b><span class="small">${esc(dshort(a.starts_on))} – ${esc(dshort(a.ends_on))} · ${a.remote ? 'Teletrabajo' : 'Ausente'}</span></li>`).join('')}</ul>` : '<p class="mut small">Nadie fuera.</p>'}</div></div>
    <h3>Tus peticiones</h3>${mine.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Tipo</th><th>Fechas</th><th class="n">Días</th><th>Estado</th><th></th></tr></thead><tbody>${mine.map(l => `<tr><td>${esc(ELKIND[l.kind])}</td><td>${esc(dshort(l.starts_on))} – ${esc(dshort(l.ends_on))}</td><td class="n">${Number(l.days)}</td><td>${st(l.status, ERST)}${l.decision_note ? `<br><span class="mut small">${esc(l.decision_note)}</span>` : ''}</td>
      <td class="n">${['pending', 'approved'].includes(l.status) && l.starts_on > ymd(new Date()) ? `<button class="btn sm ghost" type="button" data-lvx="${esc(l.id)}">Anular</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Todavía no has pedido nada.</p>'}
    <details class="box" style="margin-top:18px"><summary style="cursor:pointer">Festivos</summary><ul class="acts">${base.hol.filter(h => h.day >= `${y}-01-01`).map(h => `<li><b>${esc(dshort(h.day))}</b><span class="small">${esc(h.name)}</span></li>`).join('')}</ul></details>`;
  $('#lv-f').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('leave_requests').insert({ employee_id: S.emp.id, kind: $('#lv-k').value, starts_on: $('#lv-a').value, ends_on: $('#lv-b').value, note: $('#lv-n').value.trim() || null })); toast('Petición enviada a tu responsable'); render(); } catch (e) { fail(e); } };
  $$('[data-lvx]').forEach(b => b.onclick = async () => { try { await q(sb.from('leave_requests').update({ status: 'cancelled' }).eq('id', b.dataset.lvx)); toast('Anulada'); render(); } catch (e) { fail(e); } });
}

// ----- Turnos -----
async function empShifts(head, seq) {
  const f = S.empW ||= { start: (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); })() };
  const d0 = new Date(f.start + 'T12:00'), days = Array.from({ length: 7 }, (_, i) => { const d = new Date(d0); d.setDate(d.getDate() + i); return ymd(d); });
  const [shifts, dir, swaps] = await Promise.all([q(sb.from('shifts').select('*').gte('day', days[0]).lte('day', days[6]).order('day')), q(sb.rpc('emp_directory')),
    S.emp ? q(sb.from('shift_swaps').select('*').eq('requested_by', S.emp.id).order('created_at', { ascending: false }).limit(10)) : []]);
  if (seq !== renderSeq) return;
  const nm = id => dir.find(e => e.id === id)?.full_name || '—', canPlan = isMgr();
  const plan = dir.filter(e => isHR() || e.manager_id === S.emp?.id);
  const mine = shifts.filter(s => s.employee_id === S.emp?.id && s.day >= ymd(new Date())), others = shifts.filter(s => s.employee_id !== S.emp?.id && s.day >= ymd(new Date()));
  const cell = (d, slot) => shifts.filter(s => s.day === d && s.slot === slot).map(s => `<span class="chip${s.employee_id === S.emp?.id ? ' me' : ''}">${esc(nm(s.employee_id))}${canPlan && (isHR() || plan.some(p => p.id === s.employee_id)) ? ` <button class="x" type="button" data-sdel="${esc(s.id)}" aria-label="Quitar turno">×</button>` : ''}</span>`).join('') || '<span class="mut small">—</span>';
  app.innerHTML = head + `<p class="mut">Cuadrante de concierge 24 h: día de 8 a 20 y noche de 20 a 8.</p>
    <div class="row" style="align-items:center"><button class="btn sm ghost" id="w-prev" type="button">‹ Semana anterior</button><b>${esc(dshort(days[0]))} – ${esc(dshort(days[6]))}</b><button class="btn sm ghost" id="w-next" type="button">Semana siguiente ›</button></div>
    <div class="scroll"><table class="shifts"><thead><tr><th></th>${days.map(d => `<th>${esc(new Date(d + 'T12:00').toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' }))}</th>`).join('')}</tr></thead><tbody>
      <tr><th>Día (8–20)</th>${days.map(d => `<td>${cell(d, 'day')}</td>`).join('')}</tr><tr><th>Noche (20–8)</th>${days.map(d => `<td>${cell(d, 'night')}</td>`).join('')}</tr></tbody></table></div>
    ${canPlan ? `<form class="row box" id="sh-f" style="align-items:flex-end;margin-top:14px"><label>Persona<select id="sh-e">${plan.map(e => `<option value="${esc(e.id)}">${esc(e.full_name)}</option>`).join('')}</select></label>
      <label>Día<input id="sh-d" type="date" value="${esc(days[0])}" required></label><label>Turno<select id="sh-s"><option value="day">Día (8–20)</option><option value="night">Noche (20–8)</option></select></label><button class="btn sm" style="margin-bottom:14px">Añadir al cuadrante</button></form>` : ''}
    ${S.emp ? `<div class="box" style="margin-top:18px"><h3 style="margin-top:0">Cambiar un turno</h3>${mine.length && others.length ? `<form class="form" id="sw-f" style="max-width:none"><div class="grid2">
      <label>Tu turno<select id="sw-a">${mine.map(s => `<option value="${esc(s.id)}">${esc(dshort(s.day))} · ${s.slot === 'day' ? 'Día' : 'Noche'}</option>`).join('')}</select></label>
      <label>Por el de<select id="sw-b">${others.map(s => `<option value="${esc(s.id)}">${esc(nm(s.employee_id))} · ${esc(dshort(s.day))} · ${s.slot === 'day' ? 'Día' : 'Noche'}</option>`).join('')}</select></label></div>
      <label>Motivo<input id="sw-r" maxlength="300"></label><button class="btn sm">Pedir el cambio</button></form><p class="mut small">Lo aprueba tu responsable; acuérdalo antes con tu compañero.</p>` : '<p class="mut small">No hay turnos tuyos y de compañeros en esta semana para cambiar.</p>'}
      ${swaps.length ? `<ul class="acts">${swaps.map(s => `<li><span class="small">${esc(fdt(s.created_at))} ${st(s.status, ERST)}</span><span class="mut small">${esc(s.reason || '')}</span></li>`).join('')}</ul>` : ''}</div>` : ''}`;
  const move = n => { const d = new Date(f.start + 'T12:00'); d.setDate(d.getDate() + n); f.start = ymd(d); render(); };
  $('#w-prev').onclick = () => move(-7); $('#w-next').onclick = () => move(7);
  $('#sh-f')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('shifts').insert({ employee_id: $('#sh-e').value, day: $('#sh-d').value, slot: $('#sh-s').value })); toast('Turno añadido'); render(); } catch (e) { fail(e); } });
  $$('[data-sdel]').forEach(b => b.onclick = async () => { try { await q(sb.from('shifts').delete().eq('id', b.dataset.sdel)); render(); } catch (e) { fail(e); } });
  $('#sw-f')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('shift_swaps').insert({ shift_id: $('#sw-a').value, with_shift_id: $('#sw-b').value, requested_by: S.emp.id, reason: $('#sw-r').value.trim() || null })); toast('Cambio pedido a tu responsable'); render(); } catch (e) { fail(e); } });
}

// ----- Nóminas y documentos -----
const openDoc = async path => { try { const { data, error } = await sb.storage.from('employee-docs').createSignedUrl(path, 300); if (error) throw error; window.open(data.signedUrl, '_blank', 'noopener'); } catch (e) { fail(e); } };
async function empDocs(head, seq) {
  const [docs, sigs, emps, esg] = await Promise.all([q(sb.from('emp_documents').select('*').order('created_at', { ascending: false })),
    q(sb.from('emp_signatures').select('*')), isHR() ? q(sb.from('employees').select('id,full_name,active').order('full_name')) : [],
    q(sb.from('e_signatures').select('id,ref,ref_id,employee_id,signer_name,signed_at').eq('kind', 'employee'))]);
  if (seq !== renderSeq) return;
  const mineDocs = docs.filter(d => !S.emp || !d.employee_id || d.employee_id === S.emp.id);
  const signed = id => sigs.find(s => s.document_id === id && s.employee_id === S.emp?.id);
  const active = emps.filter(e => e.active).length;
  const row = d => `<tr><td>${esc(d.title)}${d.period ? `<br><span class="mut small">${esc(new Date(d.period + 'T12:00').toLocaleDateString(loc(), { month: 'long', year: 'numeric' }))}</span>` : ''}</td><td>${esc(DOCK[d.kind])}</td>
    <td>${d.requires_signature ? (S.emp && signed(d.id) ? `<span class="st completed">Firmado</span> <span class="mut small">${esc(fdt(signed(d.id).signed_at))}</span>${(() => { const e = esg.find(x => x.ref_id === d.id && x.employee_id === S.emp.id); return e ? ` <button type="button" class="btn ghost sm" data-sgdl="${esc(e.id)}" data-sgref="${esc(e.ref)}">Descargar firmado</button>` : ''; })()}` : S.emp ? `<button class="btn sm" type="button" data-sign="${esc(d.id)}">Firmar</button>` : '') : ''}
      ${isHR() && d.requires_signature ? `<span class="mut small">${sigs.filter(s => s.document_id === d.id).length}${d.employee_id ? '/1' : ' / ' + active} firmas</span>` : ''}</td>
    <td class="n">${d.storage_path ? `<button class="btn sm ghost" type="button" data-open="${esc(d.storage_path)}">Abrir</button>` : ''}</td></tr>`;
  app.innerHTML = head + `${S.emp ? `<h3>Tus documentos</h3>${mineDocs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Documento</th><th>Tipo</th><th>Firma</th><th></th></tr></thead><tbody>${mineDocs.map(row).join('')}</tbody></table></div>` : '<p class="mut">Todavía no hay documentos.</p>'}
      <p class="mut small">Tus nóminas y documentos personales solo los ves tú y Recursos Humanos. Los documentos que piden firma se firman con firma electrónica: confirmas con tu contraseña y queda el PDF firmado con las pruebas.</p>` : ''}
    ${isHR() ? `<h3>Todos los documentos</h3>${docs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Documento</th><th>Tipo</th><th>Firma</th><th></th></tr></thead><tbody>${docs.map(d => row(d).replace('<td>', `<td><span class="mut small">${esc(d.employee_id ? (emps.find(e => e.id === d.employee_id)?.full_name || '') : 'Toda la plantilla')}</span><br>`)).join('')}</tbody></table></div>` : '<p class="mut">Sin documentos.</p>'}
      <div class="box" style="margin-top:14px"><h3 style="margin-top:0">Subir un documento</h3><form class="form" id="doc-f" style="max-width:none"><div class="grid2">
        <label>Para<select id="doc-e"><option value="">Toda la plantilla (documento de empresa)</option>${emps.filter(e => e.active).map(e => `<option value="${esc(e.id)}">${esc(e.full_name)}</option>`).join('')}</select></label>
        <label>Tipo<select id="doc-k">${opts(DOCK)}</select></label><label>Título<input id="doc-t" required minlength="2" maxlength="160"></label><label>Periodo (nóminas)<input id="doc-p" type="month"></label></div>
        <label>Archivo (PDF o imagen)<input id="doc-file" type="file" accept="application/pdf,image/*" required></label><label class="chk"><input id="doc-sig" type="checkbox"> Pide firma</label>
        <p class="mut small">Las nóminas reales vienen del programa de nóminas de la gestoría: súbelas aquí en PDF.</p><button class="btn sm">Subir</button></form></div>` : ''}`;
  $$('[data-open]').forEach(b => b.onclick = () => openDoc(b.dataset.open));
  $$('[data-sign]').forEach(b => b.onclick = () => { const d = docs.find(x => x.id === b.dataset.sign); signDialog({ kind: 'employee', id: d.id, openDoc: d.storage_path ? () => openDoc(d.storage_path) : null, onDone: () => render() }); });
  bindSigDl();
  $('#doc-f')?.addEventListener('submit', async ev => {
    ev.preventDefault(); const file = $('#doc-file').files[0], emp = $('#doc-e').value, kind = $('#doc-k').value;
    if (!emp && !['policy', 'other'].includes(kind)) { toast('Las nóminas, certificados y contratos son de una persona: elígela en «Para»', true); return; }
    const path = `${emp || 'empresa'}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
    try { await q(sb.storage.from('employee-docs').upload(path, file, { contentType: file.type }));
      await q(sb.from('emp_documents').insert({ employee_id: emp || null, kind, title: $('#doc-t').value.trim(), period: $('#doc-p').value ? $('#doc-p').value + '-01' : null, storage_path: path, requires_signature: $('#doc-sig').checked }));
      toast('Documento subido'); render(); } catch (e) { fail(e); }
  });
}

// ----- Gastos -----
async function empExpenses(head, seq) {
  const [list, base] = await Promise.all([q(sb.from('expenses').select('*').eq('employee_id', S.emp.id).order('spent_on', { ascending: false })), hrBase()]);
  if (seq !== renderSeq) return;
  app.innerHTML = head + `<div class="box"><h3 style="margin-top:0">Nueva nota de gasto</h3><form class="form" id="ex-f" style="max-width:none"><div class="grid2">
      <label>Fecha<input id="ex-d" type="date" value="${ymd(new Date())}" max="${ymd(new Date())}" required></label><label>Tipo<select id="ex-c">${opts(EXCAT)}</select></label>
      <label id="ex-al">Importe (€)<input id="ex-a" type="number" min="0" step="0.01"></label><label id="ex-kl" hidden>Kilómetros<input id="ex-k" type="number" min="1" step="0.1"></label></div>
      <label>Concepto<input id="ex-t" required minlength="3" maxlength="300" placeholder="Taxi al aeropuerto con un cliente"></label>
      <label>Ticket o factura<input id="ex-f1" type="file" accept="image/*,application/pdf"></label>
      <p class="mut small" id="ex-km" hidden>El kilometraje se paga a ${String(base.set.km_rate).replace('.', ',')} €/km.</p><p class="mut small">Lo aprueba tu responsable y se paga con la nómina.</p><button class="btn sm">Presentar</button></form></div>
    <h3>Tus gastos</h3>${list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Fecha</th><th>Concepto</th><th>Tipo</th><th class="n">Importe</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(x => `<tr><td>${esc(dshort(x.spent_on))}</td><td>${esc(x.description)}${x.km ? ` <span class="mut small">· ${Number(x.km)} km</span>` : ''}</td><td>${esc(EXCAT[x.category])}</td><td class="n">${eur(x.amount)}</td>
      <td>${st(x.status, ERST)}${x.decision_note ? `<br><span class="mut small">${esc(x.decision_note)}</span>` : ''}</td><td class="n">${x.receipt_path ? `<button class="btn sm ghost" type="button" data-open="${esc(x.receipt_path)}">Ticket</button> ` : ''}${x.status === 'pending' ? `<button class="btn sm ghost" type="button" data-exx="${esc(x.id)}">Anular</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut small">Sin gastos.</p>'}`;
  const kmMode = () => { const km = $('#ex-c').value === 'km'; $('#ex-kl').hidden = !km; $('#ex-al').hidden = km; $('#ex-km').hidden = !km; };
  $('#ex-c').onchange = kmMode; kmMode();
  $$('[data-open]').forEach(b => b.onclick = () => openDoc(b.dataset.open));
  $$('[data-exx]').forEach(b => b.onclick = async () => { try { await q(sb.from('expenses').update({ status: 'cancelled' }).eq('id', b.dataset.exx)); render(); } catch (e) { fail(e); } });
  $('#ex-f').onsubmit = async ev => {
    ev.preventDefault(); const km = $('#ex-c').value === 'km', file = $('#ex-f1').files[0];
    if (!km && !(Number($('#ex-a').value) > 0)) { toast('Indica el importe', true); return; }
    try {
      let path = null;
      if (file) { path = `gastos/${S.emp.id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`; await q(sb.storage.from('employee-docs').upload(path, file, { contentType: file.type })); }
      await q(sb.from('expenses').insert({ employee_id: S.emp.id, spent_on: $('#ex-d').value, category: $('#ex-c').value, description: $('#ex-t').value.trim(), km: km ? Number($('#ex-k').value) : null, amount: km ? 0 : Number($('#ex-a').value), receipt_path: path }));
      toast('Gasto presentado'); render();
    } catch (e) { fail(e); }
  };
}

// ----- Comunicados -----
async function empNews(head, seq) {
  const [news, reads, emps] = await Promise.all([q(sb.from('announcements').select('*').order('created_at', { ascending: false })), q(sb.from('announcement_reads').select('*')),
    isHR() ? q(sb.from('employees').select('id,department').eq('active', true)) : []]);
  if (seq !== renderSeq) return;
  const mineRead = new Set(reads.filter(r => r.employee_id === S.emp?.id).map(r => r.announcement_id));
  const sorted = [...news].sort((a, b) => (b.pinned - a.pinned) || (b.created_at > a.created_at ? 1 : -1));
  const canPost = isHR() || S.emp?.hr_role === 'manager';
  app.innerHTML = head + (canPost ? `<details class="box" style="margin-bottom:18px"><summary style="cursor:pointer;font-weight:600">Publicar un comunicado</summary><form class="form" id="an-f" style="max-width:none;margin-top:12px">
      <label>Título<input id="an-t" required maxlength="160"></label><label>Texto<textarea id="an-b" required maxlength="8000" rows="5"></textarea></label>
      <div class="row">${isHR() ? `<label>Para<select id="an-d"><option value="">Toda la plantilla</option>${opts(DEPT)}</select></label><label class="chk"><input id="an-p" type="checkbox"> Fijar arriba</label>` : `<p class="small">Para tu departamento: <b>${esc(DEPT[S.emp.department])}</b></p>`}</div>
      <button class="btn sm">Publicar</button></form></details>` : '') +
    (sorted.length ? sorted.map(n => { const rd = reads.filter(r => r.announcement_id === n.id).length, tot = n.department ? emps.filter(e => e.department === n.department).length : emps.length; return `<article class="box news${mineRead.has(n.id) ? '' : ' unread'}">
      <p class="small mut" style="margin:0">${n.pinned ? '<span class="st active">Fijado</span> ' : ''}${esc(fdt(n.created_at))} · ${esc(n.department ? DEPT[n.department] : 'Toda la plantilla')}</p>
      <h3 style="margin:6px 0">${esc(n.title)}</h3><p style="white-space:pre-line">${esc(n.body)}</p>
      <div class="row">${S.emp ? (mineRead.has(n.id) ? '<span class="small ok">Leído</span>' : `<button class="btn sm" type="button" data-read="${esc(n.id)}">Confirmar lectura</button>`) : ''}
        ${isHR() || n.created_by === S.user.id ? `<span class="mut small"><span>Leído por</span> <b>${rd}${isHR() ? ` / ${tot}` : ''}</b></span><button class="btn sm ghost" type="button" data-andel="${esc(n.id)}">Borrar</button>` : ''}</div></article>`; }).join('') : '<p class="mut">Todavía no hay comunicados.</p>');
  $$('[data-read]').forEach(b => b.onclick = async () => { try { await q(sb.from('announcement_reads').insert({ announcement_id: b.dataset.read, employee_id: S.emp.id })); render(); } catch (e) { fail(e); } });
  $$('[data-andel]').forEach(b => b.onclick = async () => { try { await q(sb.from('announcements').delete().eq('id', b.dataset.andel)); toast('Comunicado borrado'); render(); } catch (e) { fail(e); } });
  $('#an-f')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('announcements').insert({ title: $('#an-t').value.trim(), body: $('#an-b').value.trim(), department: isHR() ? ($('#an-d').value || null) : S.emp.department, pinned: !!$('#an-p')?.checked })); toast('Comunicado publicado'); render(); } catch (e) { fail(e); } });
}

// ----- Directorio y organigrama -----
async function empDirectory(head, seq) {
  const dir = await q(sb.rpc('emp_directory'));
  if (seq !== renderSeq) return;
  const f = S.empD ||= { q: '' };
  const tree = (pid, lvl) => dir.filter(e => (e.manager_id || null) === pid && (pid || !dir.some(x => x.id === e.manager_id))).map(e => `<li><b>${esc(e.full_name)}</b> <span class="mut small">${esc(e.job_title || DEPT[e.department])}</span>${lvl < 6 ? `<ul>${tree(e.id, lvl + 1)}</ul>` : ''}</li>`).join('');
  app.innerHTML = head + `<label style="max-width:360px">Buscar<input id="dir-q" type="search" value="${esc(f.q)}" placeholder="Nombre, puesto o departamento"></label><div id="dir-l"></div>
    <details class="box" style="margin-top:18px"><summary style="cursor:pointer;font-weight:600">Organigrama</summary><ul class="org">${tree(null, 0)}</ul></details>`;
  const draw = () => { const t = f.q.trim().toLowerCase(), l = dir.filter(e => !t || [e.full_name, e.job_title, DEPT[e.department], e.email].join(' ').toLowerCase().includes(t));
    $('#dir-l').innerHTML = Object.keys(DEPT).filter(d => l.some(e => e.department === d)).map(d => `<h3>${esc(DEPT[d])}</h3><div class="people">${l.filter(e => e.department === d).map(e => `<article class="box person">
      <b>${esc(e.full_name)}</b>${e.status ? ` <span class="st ${e.status === 'working' ? 'active' : e.status === 'pause' ? 'pending' : 'cancelled'}">${esc(DSTATUS[e.status])}</span>` : ''}
      <span class="mut small">${esc(e.job_title || '')}</span><a class="small" href="mailto:${esc(e.email)}">${esc(e.email)}</a>${e.phone ? `<a class="small" href="tel:${esc(e.phone.replace(/\s/g, ''))}">${esc(e.phone)}</a>` : ''}
      ${e.manager_id ? `<span class="mut small">Responsable: ${esc(dir.find(x => x.id === e.manager_id)?.full_name || '')}</span>` : ''}</article>`).join('')}</div>`).join('') || '<p class="mut">Nadie con esa búsqueda.</p>'; };
  $('#dir-q').oninput = e => { f.q = e.target.value; draw(); }; draw();
}

// ----- Formación -----
async function empTraining(head, seq) {
  const [courses, done, emps] = await Promise.all([q(sb.from('courses').select('*').order('mandatory', { ascending: false })), q(sb.from('course_completions').select('*')),
    isHR() ? q(sb.from('employees').select('id,full_name,department').eq('active', true).order('full_name')) : []]);
  if (seq !== renderSeq) return;
  const mine = new Set(done.filter(d => d.employee_id === S.emp?.id).map(d => d.course_id));
  const forMe = courses.filter(c => c.active && (!c.department || !S.emp || c.department === S.emp.department));
  app.innerHTML = head + (S.emp ? `<div class="people">${forMe.map(c => `<article class="box person"><b>${esc(c.title)}</b><span class="row">${c.mandatory ? '<span class="st pending">Obligatorio</span>' : ''}${c.hours ? `<span class="mut small">${Number(c.hours)} h</span>` : ''}</span>
      ${c.description ? `<span class="small">${esc(c.description)}</span>` : ''}${c.url ? `<a class="small" href="${esc(safeHref(c.url))}" target="_blank" rel="noopener">Abrir el curso</a>` : ''}
      ${mine.has(c.id) ? '<span class="st completed">Hecho</span>' : `<button class="btn sm" type="button" data-cdone="${esc(c.id)}">Marcar como hecho</button>`}</article>`).join('')}</div>` : '') +
    (isHR() ? `<h3>Seguimiento</h3><div class="scroll"><table class="stack"><thead><tr><th>Curso</th><th class="n">Hecho por</th><th>Falta</th></tr></thead><tbody>${courses.filter(c => c.active).map(c => { const who = emps.filter(e => !c.department || e.department === c.department), ok = new Set(done.filter(d => d.course_id === c.id).map(d => d.employee_id)), miss = who.filter(e => !ok.has(e.id)); return `<tr><td>${esc(c.title)}${c.mandatory ? ' <span class="st pending">Obligatorio</span>' : ''}</td><td class="n">${who.length - miss.length} / ${who.length}</td><td class="small">${miss.map(e => esc(e.full_name)).join(', ') || '<span class="ok">Todos</span>'}</td></tr>`; }).join('')}</tbody></table></div>
      <details class="box" style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Nuevo curso</summary><form class="form" id="co-f" style="max-width:none;margin-top:12px"><div class="grid2">
        <label>Título<input id="co-t" required maxlength="160"></label><label>Enlace (https://)<input id="co-u" type="url" pattern="https://.*"></label><label>Horas<input id="co-h" type="number" min="0" step="0.5"></label>
        <label>Para<select id="co-d"><option value="">Toda la plantilla</option>${opts(DEPT)}</select></label></div><label>Descripción<input id="co-x" maxlength="400"></label><label class="chk"><input id="co-m" type="checkbox"> Obligatorio</label><button class="btn sm">Crear curso</button></form></details>` : '');
  $$('[data-cdone]').forEach(b => b.onclick = async () => { try { await q(sb.from('course_completions').insert({ course_id: b.dataset.cdone, employee_id: S.emp.id })); toast('Curso marcado como hecho'); render(); } catch (e) { fail(e); } });
  $('#co-f')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('courses').insert({ title: $('#co-t').value.trim(), url: $('#co-u').value.trim() || null, hours: Number($('#co-h').value) || null, department: $('#co-d').value || null, description: $('#co-x').value.trim() || null, mandatory: $('#co-m').checked })); toast('Curso creado'); render(); } catch (e) { fail(e); } });
}

// ----- Solicitudes a RRHH -----
async function empRequests(head, seq) {
  const [list, emps] = await Promise.all([q(sb.from('hr_requests').select('*').order('created_at', { ascending: false })), isHR() ? q(sb.from('employees').select('id,full_name')) : []]);
  if (seq !== renderSeq) return;
  const mine = list.filter(r => r.employee_id === S.emp?.id), all = isHR() ? list.filter(r => r.employee_id !== S.emp?.id) : [];
  app.innerHTML = head + (S.emp ? `<div class="box"><h3 style="margin-top:0">Nueva solicitud</h3><form class="form" id="rq-f" style="max-width:none"><label>Tipo<select id="rq-k">${opts(HRREQ)}</select></label>
      <label>Cuéntanos qué necesitas<textarea id="rq-b" required minlength="3" maxlength="2000" rows="3"></textarea></label>
      <p class="note small" id="rq-bank" hidden>Por seguridad, no escribas aquí el número de cuenta. RRHH te llamará para verificarlo y en el portal solo se guardan los 4 últimos dígitos.</p><button class="btn sm">Enviar</button></form></div>
    <h3>Tus solicitudes</h3>${mine.length ? `<ul class="acts">${mine.map(r => `<li><span class="small">${esc(fdt(r.created_at))} <b>${esc(HRREQ[r.kind])}</b> ${st(r.status === 'done' ? 'completed' : r.status === 'open' ? 'pending' : r.status === 'rejected' ? 'cancelled' : 'in_progress', { completed: HRST.done, pending: HRST.open, cancelled: HRST.rejected, in_progress: HRST.in_progress })}</span><span>${esc(r.body)}</span>${r.response ? `<span class="small"><b>RRHH:</b> ${esc(r.response)}</span>` : ''}</li>`).join('')}</ul>` : '<p class="mut small">Ninguna.</p>'}` : '') +
    (isHR() ? `<h3>Solicitudes de la plantilla</h3>${all.length ? all.map(r => `<form class="box" data-rqr="${esc(r.id)}" style="margin-bottom:10px"><p class="small mut" style="margin:0">${esc(fdt(r.created_at))} · <b>${esc(emps.find(e => e.id === r.employee_id)?.full_name || '')}</b> <span>${esc(HRREQ[r.kind])}</span></p><p>${esc(r.body)}</p>
      <div class="row" style="align-items:flex-end"><label>Estado<select name="status">${opts(HRST, r.status)}</select></label><label style="flex:1;min-width:220px">Respuesta<input name="response" value="${esc(r.response)}" maxlength="2000"></label><button class="btn sm" style="margin-bottom:14px">Guardar</button></div></form>`).join('') : '<p class="mut small">Ninguna.</p>'}` : '');
  $('#rq-k')?.addEventListener('change', e => { $('#rq-bank').hidden = e.target.value !== 'bank_change'; });
  $('#rq-f')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.from('hr_requests').insert({ employee_id: S.emp.id, kind: $('#rq-k').value, body: $('#rq-b').value.trim() })); toast('Solicitud enviada a RRHH'); render(); } catch (e) { fail(e); } });
  $$('[data-rqr]').forEach(fm => fm.onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('hr_requests').update({ status: fm.elements.status.value, response: fm.elements.response.value.trim() || null }).eq('id', fm.dataset.rqr)); toast('Solicitud actualizada'); render(); } catch (e) { fail(e); } });
}

// ----- Canal ético: página pública y gestión de RRHH -----
async function viewEthics(seq) {
  app.innerHTML = `<h1>Canal ético</h1><p class="mut" style="max-width:780px">Si conoces una irregularidad en V Concierge (fraude, acoso, discriminación, seguridad, protección de datos…), cuéntalo aquí. Puedes hacerlo de forma anónima: no guardamos tu nombre ni tu email. Te daremos un código y una clave para seguir tu comunicación; te confirmaremos que la hemos recibido en un máximo de 7 días y te daremos respuesta en un máximo de 3 meses. Está prohibida cualquier represalia contra quien informa de buena fe (Ley 2/2023). También puedes acudir a la Autoridad Independiente de Protección del Informante (A.A.I.) o a otras autoridades competentes.</p>
    <div class="cols"><div class="box"><h3 style="margin-top:0">Enviar una comunicación</h3><form class="form" id="et-f" style="max-width:none">
      <label>Tema<select id="et-c">${opts(ETHCAT)}</select></label><label>Qué ha pasado<textarea id="et-b" required minlength="10" maxlength="8000" rows="6" placeholder="Qué, cuándo, dónde y quién, con el detalle que puedas"></textarea></label>
      <label class="chk"><input id="et-a" type="checkbox" checked> Enviar de forma anónima</label><label id="et-cl" hidden>Cómo contactarte (opcional)<input id="et-ct" maxlength="200"></label>
      <button class="btn">Enviar</button></form><div id="et-done"></div></div>
    <div class="box"><h3 style="margin-top:0">Seguir mi comunicación</h3><form class="form" id="et-v" style="max-width:none"><label>Código<input id="et-code" required placeholder="CE-…" autocomplete="off"></label><label>Clave<input id="et-key" required autocomplete="off"></label><button class="btn ghost">Ver</button></form><div id="et-view"></div></div></div>`;
  $('#et-a').onchange = e => { $('#et-cl').hidden = e.target.checked; };
  $('#et-f').onsubmit = async ev => {
    ev.preventDefault();
    try { const r = await q(sb.rpc('ethics_submit', { p_category: $('#et-c').value, p_body: $('#et-b').value.trim(), p_anonymous: $('#et-a').checked, p_contact: $('#et-ct').value.trim() || null }));
      $('#et-f').hidden = true;
      $('#et-done').innerHTML = `<div class="note"><p><b>Comunicación recibida.</b> Guarda estos datos: sin ellos no podrás seguirla y no podemos recuperarlos.</p><p>Código: <b class="mono" id="et-rc">${esc(r.code)}</b><br>Clave: <b class="mono" id="et-rk">${esc(r.key)}</b></p></div>`;
    } catch (e) { fail(e); }
  };
  const show = async () => {
    const code = $('#et-code').value.trim(), key = $('#et-key').value.trim();
    try { const r = await q(sb.rpc('ethics_view', { p_code: code, p_key: key }));
      $('#et-view').innerHTML = `<p><b>${esc(r.code)}</b> · ${esc(ETHCAT[r.category])} · ${st(r.status === 'closed' ? 'completed' : 'in_progress', { completed: ETHST.closed, in_progress: ETHST[r.status] })}</p>
        <p class="small mut"><span>Enviada:</span> ${esc(fdt(r.created_at))}${r.acknowledged_at ? '' : ` · <span>Acuse antes del</span> <b>${esc(dshort(r.ack_due))}</b>`}</p><p style="white-space:pre-line">${esc(r.body)}</p>
        <ul class="acts">${r.messages.map(m => `<li><span class="mut small">${esc(fdt(m.created_at))} · ${m.from_staff ? 'Responsable del canal' : 'Tú'}</span><span style="white-space:pre-line">${esc(m.body)}</span></li>`).join('')}</ul>
        ${r.resolution ? `<p class="note"><b>Resolución:</b> ${esc(r.resolution)}</p>` : ''}
        ${r.status !== 'closed' ? `<form class="form" id="et-r" style="max-width:none"><label>Añadir información o responder<textarea id="et-rb" required rows="3" maxlength="8000"></textarea></label><button class="btn sm">Enviar</button></form>` : ''}`;
      $('#et-r')?.addEventListener('submit', async ev => { ev.preventDefault(); try { await q(sb.rpc('ethics_reply', { p_code: code, p_key: key, p_body: $('#et-rb').value.trim() })); toast('Enviado'); show(); } catch (e) { fail(e); } });
    } catch (e) { $('#et-view').innerHTML = `<p class="err">${esc(e.message || 'Código o clave incorrectos')}</p>`; }
  };
  $('#et-v').onsubmit = ev => { ev.preventDefault(); show(); };
}
async function empEthicsAdmin(head, seq) {
  if (!isHR()) { app.innerHTML = head + `<div class="box"><p>El canal ético es confidencial y puedes usarlo de forma anónima. Lo gestiona Recursos Humanos como responsable del sistema.</p><p><a class="btn" href="#/canal-etico">Ir al canal ético</a></p></div>`; return; }
  const [reps, msgs] = await Promise.all([q(sb.from('ethics_reports').select('id,code,category,body,anonymous,contact,status,acknowledged_at,closed_at,resolution,created_at').order('created_at', { ascending: false })), q(sb.from('ethics_messages').select('*').order('created_at'))]);
  if (seq !== renderSeq) return;
  app.innerHTML = head + `<p class="mut" style="max-width:780px">Hay que enviar acuse en 7 días y resolver en un máximo de 3 meses. Trata la información con confidencialidad: no la compartas fuera del equipo que investiga.</p><p><a href="#/canal-etico">Ir al canal ético</a></p>
    ${reps.length ? reps.map(r => { const due = new Date(new Date(r.created_at).getTime() + 7 * 864e5), late = !r.acknowledged_at && due < new Date(); return `<details class="box" style="margin-bottom:10px"><summary style="cursor:pointer"><b>${esc(r.code)}</b> · ${esc(ETHCAT[r.category])} · ${esc(fdt(r.created_at))} <span class="st ${r.status === 'closed' ? 'completed' : r.status === 'received' ? 'pending' : 'in_progress'}">${esc(ETHST[r.status])}</span>${late ? ' <span class="late small">Acuse vencido</span>' : ''}</summary>
      <p style="white-space:pre-line">${esc(r.body)}</p><p class="small mut">${r.anonymous ? '<span>Anónima</span>' : `<span>Contacto:</span> ${esc(r.contact || '—')}`}${r.acknowledged_at ? '' : ` · <span>Acuse antes del</span> <b>${esc(dshort(due))}</b>`}</p>
      <ul class="acts">${msgs.filter(m => m.report_id === r.id).map(m => `<li><span class="mut small">${esc(fdt(m.created_at))} · ${m.from_staff ? 'Responsable del canal' : 'Informante'}</span><span style="white-space:pre-line">${esc(m.body)}</span></li>`).join('')}</ul>
      <form class="form" data-etr="${esc(r.id)}" style="max-width:none"><label>Responder al informante<textarea name="body" rows="2" maxlength="8000"></textarea></label>
        <div class="row" style="align-items:flex-end"><label>Estado<select name="status">${opts(ETHST, r.status)}</select></label><label style="flex:1;min-width:220px">Resolución (al cerrar)<input name="resolution" value="${esc(r.resolution)}" maxlength="2000"></label><button class="btn sm" style="margin-bottom:14px">Guardar</button></div></form></details>`; }).join('') : '<p class="mut">No hay comunicaciones.</p>'}`;
  $$('[data-etr]').forEach(fm => fm.onsubmit = async ev => {
    ev.preventDefault(); const id = fm.dataset.etr, body = fm.elements.body.value.trim();
    try { if (body) await q(sb.from('ethics_messages').insert({ report_id: id, from_staff: true, body }));
      await q(sb.from('ethics_reports').update({ status: fm.elements.status.value, resolution: fm.elements.resolution.value.trim() || null }).eq('id', id)); toast('Guardado'); render(); } catch (e) { fail(e); }
  });
}

// ----- Mis datos -----
async function empMe(head, seq) {
  const [me, mgr] = await Promise.all([q(sb.from('employees').select('*').eq('id', S.emp.id).maybeSingle()), S.emp.manager_id ? q(sb.rpc('emp_directory')) : []]);
  if (seq !== renderSeq) return;
  app.innerHTML = head + `<div class="cols"><div class="box"><h3 style="margin-top:0">Tu ficha</h3><dl class="kv">
      <dt>Nombre</dt><dd>${esc(me.full_name)}</dd><dt>Email</dt><dd>${esc(me.email)}</dd><dt>Departamento</dt><dd>${esc(DEPT[me.department])}</dd><dt>Puesto</dt><dd>${esc(me.job_title) || '—'}</dd>
      <dt>Responsable</dt><dd>${esc(mgr.find?.(e => e.id === me.manager_id)?.full_name || '—')}</dd><dt>Fecha de alta</dt><dd>${esc(dshort(me.start_date))}</dd>
      <dt>Cuenta de nómina</dt><dd>${me.iban_last4 ? '•••• ' + esc(me.iban_last4) : '—'}</dd></dl>
      <p class="mut small">Para cambiar la cuenta de nómina u otros datos de tu ficha, haz una solicitud a RRHH.</p><a class="btn sm ghost" href="#/empleado/solicitudes">Solicitudes a RRHH</a></div>
    <div class="box"><h3 style="margin-top:0">Contacto y emergencia</h3><form class="form" id="me-f" style="max-width:none"><label>Tu teléfono<input id="me-p" type="tel" value="${esc(me.phone)}"></label>
      <label>Contacto de emergencia<input id="me-en" value="${esc(me.emergency_name)}" placeholder="Nombre y relación"></label><label>Teléfono de emergencia<input id="me-ep" type="tel" value="${esc(me.emergency_phone)}"></label><button class="btn sm">Guardar</button></form></div></div>`;
  $('#me-f').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.rpc('emp_update_me', { p_phone: $('#me-p').value, p_emergency_name: $('#me-en').value, p_emergency_phone: $('#me-ep').value })); toast('Datos guardados'); await loadUser(); render(); } catch (e) { fail(e); } };
}

// ----- Aprobaciones (responsables y RRHH) -----
async function empApprovals(head, seq) {
  const [emps, leaves, corr, exps, swaps, shifts] = await Promise.all([q(sb.from('employees').select('id,full_name,department,manager_id')),
    q(sb.from('leave_requests').select('*').in('status', ['pending', 'approved']).order('starts_on')), q(sb.from('time_corrections').select('*').eq('status', 'pending').order('created_at')),
    q(sb.from('expenses').select('*').in('status', ['pending', 'approved']).order('spent_on')), q(sb.from('shift_swaps').select('*').eq('status', 'pending')), q(sb.from('shifts').select('*').gte('day', ymd(new Date(Date.now() - 864e5))))]);
  if (seq !== renderSeq) return;
  const nm = id => emps.find(e => e.id === id)?.full_name || '—', notMe = x => x !== S.emp?.id || isAdmin();
  const pl = leaves.filter(l => l.status === 'pending' && notMe(l.employee_id));
  const overlap = l => { const dep = emps.find(e => e.id === l.employee_id)?.department; return leaves.filter(o => o.id !== l.id && o.kind !== 'remote' && l.kind !== 'remote' && emps.find(e => e.id === o.employee_id)?.department === dep && o.starts_on <= l.ends_on && o.ends_on >= l.starts_on); };
  const sh = id => shifts.find(s => s.id === id), shTxt = s => s ? `${nm(s.employee_id)} · ${dshort(s.day)} · ${s.slot === 'day' ? 'Día' : 'Noche'}` : '—';
  const btns = (k, id) => `<span class="row"><input class="dn" data-note="${esc(id)}" placeholder="Nota (opcional)" aria-label="Nota" style="margin:0;max-width:200px"><button class="btn sm" type="button" data-dec="${k}" data-id="${esc(id)}" data-ok="1">Aprobar</button><button class="btn sm ghost" type="button" data-dec="${k}" data-id="${esc(id)}" data-ok="0">Rechazar</button></span>`;
  const pe = exps.filter(x => x.status === 'pending' && notMe(x.employee_id)), ae = exps.filter(x => x.status === 'approved');
  const total = pl.length + corr.filter(c => notMe(c.employee_id)).length + pe.length + swaps.filter(s => notMe(s.requested_by)).length;
  app.innerHTML = head + `<p class="mut">${total ? '' : 'No hay nada pendiente de aprobar.'}</p>
    ${pl.length ? `<h3>Ausencias</h3><ul class="agenda">${pl.map(l => { const ov = overlap(l); return `<li><span class="small">${esc(dshort(l.starts_on))} – ${esc(dshort(l.ends_on))}</span><span><b>${esc(nm(l.employee_id))}</b> <span class="st pending">${esc(ELKIND[l.kind])}</span> <span class="small">${Number(l.days)} d</span>${l.note ? `<br><span class="mut small">${esc(l.note)}</span>` : ''}${ov.length ? `<br><span class="late small">Coincide con: ${ov.map(o => esc(nm(o.employee_id))).join(', ')}</span>` : ''}</span>${btns('leave', l.id)}</li>`; }).join('')}</ul>` : ''}
    ${corr.filter(c => notMe(c.employee_id)).length ? `<h3>Correcciones de fichaje</h3><ul class="agenda">${corr.filter(c => notMe(c.employee_id)).map(c => `<li><span class="small">${esc(fdt(c.at))}</span><span><b>${esc(nm(c.employee_id))}</b> <span>${esc(TKIND[c.kind])}</span> <span class="mut small">${esc(MODE[c.mode])}</span><br><span class="mut small">${esc(c.reason)}</span></span>${btns('correction', c.id)}</li>`).join('')}</ul>` : ''}
    ${pe.length ? `<h3>Gastos</h3><ul class="agenda">${pe.map(x => `<li><span class="small">${esc(dshort(x.spent_on))}</span><span><b>${esc(nm(x.employee_id))}</b> <span>${esc(EXCAT[x.category])}</span> <b>${eur(x.amount)}</b><br><span class="mut small">${esc(x.description)}</span>${x.receipt_path ? ` <button class="btn sm ghost" type="button" data-open="${esc(x.receipt_path)}">Ticket</button>` : ' <span class="late small">Sin ticket</span>'}</span>${btns('expense', x.id)}</li>`).join('')}</ul>` : ''}
    ${swaps.filter(s => notMe(s.requested_by)).length ? `<h3>Cambios de turno</h3><ul class="agenda">${swaps.filter(s => notMe(s.requested_by)).map(s => `<li><span class="small">${esc(fdt(s.created_at))}</span><span>${esc(shTxt(sh(s.shift_id)))} ⇄ ${esc(shTxt(sh(s.with_shift_id)))}${s.reason ? `<br><span class="mut small">${esc(s.reason)}</span>` : ''}</span>${btns('swap', s.id)}</li>`).join('')}</ul>` : ''}
    ${isHR() && ae.length ? `<h3>Gastos aprobados pendientes de pago</h3><div class="scroll"><table class="stack"><thead><tr><th></th><th>Persona</th><th>Concepto</th><th class="n">Importe</th></tr></thead><tbody>${ae.map(x => `<tr><td><input type="checkbox" data-pay="${esc(x.id)}" checked aria-label="Pagar"></td><td>${esc(nm(x.employee_id))}</td><td>${esc(x.description)}</td><td class="n">${eur(x.amount)}</td></tr>`).join('')}</tbody></table></div>
      <p class="row"><button class="btn sm" id="pay-go" type="button">Marcar como pagados con la nómina</button><button class="btn sm ghost" id="pay-csv" type="button">Descargar CSV para la gestoría</button></p>` : ''}`;
  $$('[data-open]').forEach(b => b.onclick = () => openDoc(b.dataset.open));
  $$('[data-dec]').forEach(b => b.onclick = async () => { try { await q(sb.rpc('emp_decide', { p_kind: b.dataset.dec, p_id: b.dataset.id, p_approve: b.dataset.ok === '1', p_note: $(`[data-note="${b.dataset.id}"]`)?.value.trim() || null })); toast(b.dataset.ok === '1' ? 'Aprobado' : 'Rechazado'); render(); } catch (e) { fail(e); } });
  $('#pay-go')?.addEventListener('click', async () => { const ids = $$('[data-pay]').filter(x => x.checked).map(x => x.dataset.pay); if (!ids.length) return; try { const n = await q(sb.rpc('emp_expenses_paid', { p_ids: ids })); toast(`Gastos pagados: ${n}`); render(); } catch (e) { fail(e); } });
  $('#pay-csv')?.addEventListener('click', () => downloadCsv('gastos-a-pagar.csv', ['Persona', 'Fecha', 'Tipo', 'Concepto', 'Kilómetros', 'Importe'], ae.map(x => [nm(x.employee_id), x.spent_on, EXCAT[x.category], x.description, x.km || '', Number(x.amount)])));
}

// ----- Gestión de personas (RRHH) -----
const empForm = (e, all) => `<div class="grid2">
    <label>Nombre completo<input name="full_name" required minlength="2" maxlength="100" value="${esc(e.full_name)}"></label><label>Email de empresa<input name="email" type="email" required value="${esc(e.email)}"></label>
    <label>Teléfono<input name="phone" type="tel" value="${esc(e.phone)}"></label><label>Departamento<select name="department">${opts(DEPT, e.department || 'operations')}</select></label>
    <label>Puesto<input name="job_title" value="${esc(e.job_title)}"></label><label>Responsable<select name="manager_id"><option value="">—</option>${all.filter(x => x.id !== e.id && x.active).map(x => `<option value="${esc(x.id)}"${x.id === e.manager_id ? ' selected' : ''}>${esc(x.full_name)}</option>`).join('')}</select></label>
    <label>Rol en el portal<select name="hr_role">${opts(HRROLE, e.hr_role || 'employee', isAdmin() ? [] : ['hr'])}</select></label><label>Fecha de alta<input name="start_date" type="date" required value="${esc(e.start_date || ymd(new Date()))}"></label>
    <label>Fecha de baja<input name="end_date" type="date" value="${esc(e.end_date)}"></label><label>Horas semanales<input name="weekly_hours" type="number" min="1" max="60" step="0.5" value="${e.weekly_hours ?? ''}" placeholder="Por defecto"></label>
    <label>Días de vacaciones al año<input name="vacation_days" type="number" min="0" max="60" step="0.5" value="${e.vacation_days ?? ''}" placeholder="Por defecto"></label><label>Cuenta de nómina: 4 últimos dígitos<input name="iban_last4" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" value="${esc(e.iban_last4)}"></label></div>
  ${e.id ? `<label class="chk"><input type="checkbox" name="active"${e.active ? ' checked' : ''}> En plantilla</label>` : ''}`;
const empPayload = fm => { const g = n => fm.elements[n]?.value.trim() || null, num = n => fm.elements[n]?.value ? Number(fm.elements[n].value) : null;
  const p = { full_name: g('full_name'), email: g('email'), phone: g('phone'), department: g('department'), job_title: g('job_title'), manager_id: g('manager_id'), hr_role: g('hr_role'), start_date: g('start_date'), end_date: g('end_date'), weekly_hours: num('weekly_hours'), vacation_days: num('vacation_days'), iban_last4: g('iban_last4') };
  if (fm.elements.active) p.active = fm.elements.active.checked; return p; };
async function empPeople(head, seq) {
  const f = S.empP ||= { month: ymd(new Date()).slice(0, 7) };
  const [all, base] = await Promise.all([q(sb.from('employees').select('*').order('full_name')), hrBase()]);
  if (seq !== renderSeq) return;
  app.innerHTML = head + `<div class="row" style="justify-content:space-between;align-items:flex-end"><p class="mut" style="margin:0">${all.filter(e => e.active).length} personas en plantilla</p></div>
    ${all.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Persona</th><th>Departamento</th><th>Rol</th><th>Responsable</th><th>Alta</th><th>Cuenta</th><th></th></tr></thead><tbody>${all.map(e => `<tr${e.active ? '' : ' class="mut"'}><td>${esc(e.full_name)}<br><span class="mut small">${esc(e.email)}</span>${e.user_id ? '' : '<br><span class="small note">Sin registrarse todavía</span>'}</td><td>${esc(DEPT[e.department])}<br><span class="mut small">${esc(e.job_title || '')}</span></td><td>${esc(HRROLE[e.hr_role])}</td><td>${esc(all.find(x => x.id === e.manager_id)?.full_name || '—')}</td><td>${esc(dshort(e.start_date))}${e.end_date ? `<br><span class="mut small">Baja: ${esc(dshort(e.end_date))}</span>` : ''}</td><td>${e.iban_last4 ? '•••• ' + esc(e.iban_last4) : '—'}</td>
      <td class="n"><details><summary style="cursor:pointer">Editar</summary><form class="form" data-pe="${esc(e.id)}" style="max-width:none;min-width:320px;text-align:start">${empForm(e, all)}<button class="btn sm">Guardar</button></form></details></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Todavía no hay nadie dado de alta.</p>'}
    <details class="box" style="margin-top:18px"><summary style="cursor:pointer;font-weight:600">Dar de alta a una persona</summary><form class="form" id="pe-new" style="max-width:none;margin-top:12px">${empForm({}, all)}
      <p class="mut small">Cuando se registre (o entre) en la web con ese email, verá el portal del empleado. No guardes aquí números de cuenta completos: solo los 4 últimos dígitos, tras verificarlos por teléfono.</p><button class="btn sm">Dar de alta</button></form></details>
    <div class="cols" style="margin-top:18px">
      <div class="box"><h3 style="margin-top:0">Registro de jornada de la plantilla</h3><div class="row" style="align-items:flex-end"><label>Mes<input id="pj-m" type="month" value="${esc(f.month)}"></label><button class="btn sm" id="pj-csv" type="button" style="margin-bottom:14px">Descargar CSV</button></div>
        <p class="mut small">Todos los fichajes del mes con hora, modalidad y correcciones aprobadas. Hay que conservarlos 4 años y entregarlos a la plantilla, a sus representantes o a Inspección de Trabajo si lo piden.</p></div>
      <div class="box"><h3 style="margin-top:0">Reglas laborales</h3><form class="form" id="hs-f" style="max-width:none"><div class="grid2">
        <label>Vacaciones (días laborables al año)<input name="vacation_days" type="number" min="0" max="60" step="0.5" value="${Number(base.set.vacation_days)}"></label><label>Asuntos propios (días)<input name="personal_days" type="number" min="0" max="20" step="0.5" value="${Number(base.set.personal_days)}"></label>
        <label>Jornada semanal (horas)<input name="weekly_hours" type="number" min="1" max="60" step="0.5" value="${Number(base.set.weekly_hours)}"></label><label>Kilometraje (€/km)<input name="km_rate" type="number" min="0" max="2" step="0.01" value="${Number(base.set.km_rate)}"></label></div>
        <p class="mut small">Revisa estas reglas con el convenio colectivo y la gestoría laboral. El año de alta se prorratean.</p><button class="btn sm">Guardar reglas</button></form></div></div>
    <details class="box" style="margin-top:18px"><summary style="cursor:pointer;font-weight:600">Festivos</summary><ul class="acts">${base.hol.map(h => `<li class="row" style="justify-content:space-between"><span><b>${esc(dshort(h.day))}</b> ${esc(h.name)} <span class="mut small">${esc({ national: 'Nacional', regional: 'Illes Balears', local: 'Local' }[h.scope])}</span></span><button class="btn sm ghost" type="button" data-hdel="${esc(h.day)}">Quitar</button></li>`).join('')}</ul>
      <form class="row" id="ho-f" style="align-items:flex-end"><label>Día<input id="ho-d" type="date" required></label><label style="flex:1;min-width:200px">Nombre<input id="ho-n" required></label><label>Ámbito<select id="ho-s"><option value="local">Local</option><option value="regional">Illes Balears</option><option value="national">Nacional</option></select></label><button class="btn sm" style="margin-bottom:14px">Añadir festivo</button></form>
      <p class="mut small">Cargados los festivos oficiales de las Illes Balears de 2026 y 2027 y los locales de Eivissa. Revisa cada año el calendario del BOIB.</p></details>`;
  const save = async (fm, id) => { try { const p = empPayload(fm); if (id) await q(sb.from('employees').update(p).eq('id', id)); else await q(sb.from('employees').insert(p)); toast(id ? 'Ficha guardada' : 'Persona dada de alta'); await loadUser(); render(); } catch (e) { fail(e); } };
  $$('[data-pe]').forEach(fm => fm.onsubmit = ev => { ev.preventDefault(); save(fm, fm.dataset.pe); });
  $('#pe-new').onsubmit = ev => { ev.preventDefault(); save(ev.target); };
  $('#pj-m').onchange = e => { if (e.target.value) f.month = e.target.value; };
  $('#pj-csv').onclick = async () => {
    const [y, m] = f.month.split('-').map(Number), from = new Date(y, m - 1, 1), to = new Date(y, m, 1);
    try { const ents = await q(sb.from('time_entries').select('*').gte('at', from.toISOString()).lt('at', to.toISOString()).order('at'));
      downloadCsv(`registro-jornada-${f.month}.csv`, ['Persona', 'Fecha', 'Hora', 'Fichaje', 'Modalidad', 'Origen', 'Nota'], ents.map(e => [all.find(x => x.id === e.employee_id)?.full_name || '', ymd(new Date(e.at)), hm(e.at), TKIND[e.kind], MODE[e.mode], e.source === 'correction' ? 'Corrección aprobada' : 'Fichaje', e.note || '']));
    } catch (e) { fail(e); }
  };
  $('#hs-f').onsubmit = async ev => { ev.preventDefault(); const g = n => Number(ev.target.elements[n].value); try { await q(sb.from('hr_settings').update({ vacation_days: g('vacation_days'), personal_days: g('personal_days'), weekly_hours: g('weekly_hours'), km_rate: g('km_rate'), updated_at: new Date().toISOString() }).eq('id', true)); toast('Reglas guardadas'); render(); } catch (e) { fail(e); } };
  $('#ho-f').onsubmit = async ev => { ev.preventDefault(); try { await q(sb.from('holidays').insert({ day: $('#ho-d').value, name: $('#ho-n').value.trim(), scope: $('#ho-s').value })); toast('Festivo añadido'); render(); } catch (e) { fail(e); } };
  $$('[data-hdel]').forEach(b => b.onclick = async () => { try { await q(sb.from('holidays').delete().eq('day', b.dataset.hdel)); render(); } catch (e) { fail(e); } });
}

// ===== Plataforma: concierges =====
const CKIND = { staff: 'En plantilla', freelance: 'Autónomo' };
const avatar = (c, sm) => c.photo_path ? `<img class="av${sm ? ' sm' : ''}" src="${esc(pubUrl('service-media', c.photo_path))}" alt="${esc(c.name)}">` : `<span class="av${sm ? ' sm' : ''}">${esc(initials(c.name))}</span>`;
async function adminConcierges(head, seq) {
  const [cons, asg, profs] = await Promise.all([
    q(sb.from('concierges').select('*').order('name')),
    q(sb.from('client_concierge').select('*')),
    q(sb.from('profiles').select('id,full_name,email,created_at').order('created_at', { ascending: false }).limit(500))]);
  if (seq !== renderSeq) return;
  const nOf = id => asg.filter(a => a.concierge_id === id).length;
  const free = profs.filter(p => !asg.some(a => a.client_id === p.id) && !cons.some(c => c.user_id === p.id));
  const act = cons.filter(c => c.active);
  const form = (c = {}) => `<form class="form" data-cf="${esc(c.id || '')}" style="max-width:none">
    <div class="grid2"><label>Nombre visible<input name="name" required value="${esc(c.name)}"></label>
      <label>Tipo<select name="kind">${Object.entries(CKIND).map(([k, t]) => `<option value="${k}"${k === (c.kind || 'staff') ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Cargo (español)<input name="title_es" value="${esc(c.title_es)}" placeholder="Concierge senior"></label><label>Cargo (inglés)<input name="title_en" value="${esc(c.title_en)}"></label>
      <label>Email de contacto<input name="email" type="email" value="${esc(c.email)}"></label><label>Teléfono<input name="phone" type="tel" value="${esc(c.phone)}"></label>
      <label>WhatsApp<input name="whatsapp" type="tel" value="${esc(c.whatsapp)}"></label><label>Idiomas (separados por comas)<input name="languages" value="${esc((c.languages || []).join(', '))}" placeholder="es, en, de"></label>
      <label>Zonas<input name="zones" value="${esc(c.zones)}" placeholder="Ibiza ciudad, Santa Eulalia"></label><label>Horario<input name="schedule" value="${esc(c.schedule)}" placeholder="Todos los días, 9:00 – 23:00"></label>
      <label>Comisión del concierge (%)<input name="commission_pct" type="number" min="0" max="50" step="0.5" value="${esc(c.commission_pct ?? '')}"></label>
      <label>Cuenta de acceso (email con el que entra)<input name="account" type="email" value="${esc(profs.find(p => p.id === c.user_id)?.email || '')}" placeholder="Debe haberse registrado antes"></label></div>
    <label>Presentación (español)<textarea name="bio_es">${esc(c.bio_es)}</textarea></label><label>Presentación (inglés)<textarea name="bio_en">${esc(c.bio_en)}</textarea></label>
    <label>Foto (JPG, PNG o WebP)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <label class="chk"><input type="checkbox" name="active"${c.active !== false ? ' checked' : ''}>Activo</label>
    <button class="btn sm">${c.id ? 'Guardar' : 'Crear concierge'}</button></form>`;
  app.innerHTML = head + `<div class="kpis"><div class="kpi"><b>${act.length}</b>concierges activos</div><div class="kpi"><b>${asg.length}</b>clientes asignados</div><div class="kpi"><b>${free.length}</b>clientes sin concierge</div></div>
    ${cons.map(c => `<details class="box" style="margin-bottom:12px"><summary class="row" style="cursor:pointer">${avatar(c, 1)} <b>${esc(c.name)}</b> <span class="mut small">${esc(CKIND[c.kind])} · ${nOf(c.id)} clientes${c.user_id ? '' : ' · sin cuenta de acceso'}</span> ${c.active ? '' : st('cancelled', { cancelled: 'Inactivo' })}</summary>
      <div style="margin-top:14px">${form(c)}</div>
      <h3 style="margin-top:18px">Clientes</h3>${asg.filter(a => a.concierge_id === c.id).map(a => { const p = profs.find(x => x.id === a.client_id); return `<div class="row small" style="margin-bottom:6px">${esc(p?.full_name || '')} <span class="mut">${esc(p?.email || a.client_id)}</span> <button class="btn ghost sm" data-un="${esc(a.client_id)}">Quitar</button></div>`; }).join('') || '<p class="mut small">Sin clientes.</p>'}
    </details>`).join('') || '<p class="mut">Todavía no hay concierges.</p>'}
    <details class="box" style="margin:18px 0"${cons.length ? '' : ' open'}><summary style="cursor:pointer;font-weight:600">Añadir concierge</summary><div style="margin-top:14px">${form()}</div></details>
    <h2 style="margin-top:28px">Asignar clientes</h2>
    <form class="row" id="as-f" style="align-items:flex-end"><label style="margin:0;flex:1">Email del cliente<input id="as-m" type="email" required></label>
      <label style="margin:0">Concierge<select id="as-c">${act.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label><button class="btn sm">Asignar</button></form>
    ${free.length ? `<p style="margin-top:18px">${free.length} clientes sin concierge. <button class="btn ghost sm" id="as-auto"${act.length ? '' : ' disabled'}>Repartir automáticamente</button></p>
      <p class="mut small">Se asigna cada cliente al concierge activo con menos clientes. Sus solicitudes nuevas le llegan directamente.</p>` : ''}`;
  $$('[data-cf]').forEach(f => f.onsubmit = async ev => {
    ev.preventDefault(); const d = new FormData(f), b = $('button', f); b.disabled = true;
    try {
      let uid = null; const acc = String(d.get('account') || '').trim();
      if (acc) { const [u] = await q(sb.rpc('admin_find_user', { p_email: acc })); if (!u) throw new Error('No hay ninguna cuenta con ese email. Pide al concierge que se registre primero.'); uid = u.id; }
      const row = { name: d.get('name').trim(), kind: d.get('kind'), title_es: d.get('title_es') || null, title_en: d.get('title_en') || null, email: d.get('email') || null, phone: d.get('phone') || null, whatsapp: d.get('whatsapp') || null,
        languages: String(d.get('languages') || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean), zones: d.get('zones') || null, schedule: d.get('schedule') || null, bio_es: d.get('bio_es') || null, bio_en: d.get('bio_en') || null,
        commission_pct: d.get('commission_pct') === '' ? null : Number(d.get('commission_pct')), active: d.get('active') === 'on', user_id: uid };
      let id = f.dataset.cf;
      if (id) await q(sb.from('concierges').update(row).eq('id', id)); else id = (await q(sb.from('concierges').insert(row).select('id').single())).id;
      const ph = d.get('photo');
      if (ph && ph.size) {
        if (ph.size > 8 * 1024 * 1024) throw new Error(`${ph.name} pesa más de 8 MB`);
        const path = `concierges/${id}/${Date.now()}.${(ph.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        await q(sb.storage.from('service-media').upload(path, ph, { contentType: ph.type }));
        await q(sb.from('concierges').update({ photo_path: path }).eq('id', id));
      }
      toast('Concierge guardado'); render();
    } catch (e) { fail(e); b.disabled = false; }
  });
  $$('[data-un]').forEach(x => x.onclick = async () => { try { await q(sb.from('client_concierge').delete().eq('client_id', x.dataset.un)); toast('Cliente sin concierge'); render(); } catch (e) { fail(e); } });
  $('#as-f').onsubmit = async ev => {
    ev.preventDefault();
    try {
      const [u] = await q(sb.rpc('admin_find_user', { p_email: $('#as-m').value.trim() }));
      if (!u) throw new Error('No hay ninguna cuenta con ese email');
      await q(sb.from('client_concierge').upsert({ client_id: u.id, concierge_id: $('#as-c').value, assigned_by: S.user.id, assigned_at: new Date().toISOString() }));
      toast('Cliente asignado'); render();
    } catch (e) { fail(e); }
  };
  $('#as-auto')?.addEventListener('click', async e => {
    e.currentTarget.disabled = true;
    const load = Object.fromEntries(act.map(c => [c.id, nOf(c.id)]));
    const rows = free.map(p => { const c = Object.keys(load).sort((a, b) => load[a] - load[b])[0]; load[c]++; return { client_id: p.id, concierge_id: c, assigned_by: S.user.id }; });
    try { await q(sb.from('client_concierge').insert(rows)); toast(`${rows.length} clientes asignados`); render(); } catch (er) { fail(er); }
  });
}

// ===== Plataforma: empresas clientes (agencias, hoteles, empresas que reservan para sus clientes) =====
async function adminCompanies(head, seq) {
  const [orgs, privs, bks] = await Promise.all([
    q(sb.from('organizations').select('*').eq('kind', 'company').order('created_at', { ascending: false })),
    q(sb.from('organization_private').select('*')),
    q(sb.from('bookings').select('company_id,status,total,referral_amount,co_referral_org_id,co_referral_amount,hotel_markup,fee_hotel').not('company_id', 'is', null))]);
  const [colls, provs, fees] = await Promise.all([q(sb.from('org_collections').select('*')).catch(() => []), q(sb.from('organizations').select('id,trade_name,status').eq('kind', 'provider').order('trade_name')),
    q(sb.from('collection_fees').select('*').order('month', { ascending: false }).limit(200)).catch(() => [])]);
  const finv = fees.some(f => f.invoice_id) ? await q(sb.from('invoices').select('*').in('id', fees.filter(f => f.invoice_id).map(f => f.invoice_id))).catch(() => []) : [];
  if (seq !== renderSeq) return;
  const sum = (id, k) => bks.filter(b => b.company_id === id && ['paid', 'completed'].includes(b.status)).reduce((a, b) => a + Number(b[k] || 0), 0);
  app.innerHTML = head + `<p class="mut" style="max-width:720px">Agencias, hoteles y empresas que reservan para sus clientes. El descuento para sus clientes y la comisión de la empresa salen de la comisión de V Concierge: el proveedor cobra lo mismo.</p>
    <p class="mut small" style="max-width:720px">Reparto «Colaborador externo»: personas o empresas que nos traen clientes, o a las que llevamos clientes, con contrato o sin él, y que no son proveedores, hoteles ni empresas con contrato de colaboración. Reciben siempre el 50 % de la ganancia neta de V Concierge (comisión menos descuentos y pasarela). Los hoteles y empresas con contrato siguen con «Automático».</p>
    ${orgs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Empresa</th><th>NIF</th><th>Contacto</th><th>Estado</th><th>Descuento clientes %</th><th>Comisión empresa %</th><th>Reparto</th><th>Rappel colaborador %</th><th class="n">Vendido</th><th class="n">Comisión a pagar</th><th class="n">Suplementos a pagar</th><th></th></tr></thead><tbody>
    ${orgs.map(o => { const p = privs.find(x => x.org_id === o.id) || {}; return `<tr><td>${esc(o.trade_name)}<br><span class="mut small">${esc(o.city)}</span></td><td>${esc(p.tax_id)}</td><td>${esc(p.billing_email)} ${esc(p.phone)}</td><td>${st(o.status, OST)}</td>
      <td><input type="number" min="0" max="50" step="0.5" style="width:90px;margin:0" data-cd="${esc(o.id)}" value="${esc(p.client_discount_pct ?? '')}" placeholder="0" aria-label="Descuento de ${esc(o.trade_name)}"></td>
      <td><input type="number" min="0" max="50" step="0.5" style="width:90px;margin:0" data-cr="${esc(o.id)}" value="${esc(p.referral_pct ?? '')}" placeholder="0" aria-label="Comisión de ${esc(o.trade_name)}"></td>
      <td><select style="margin:0" data-rm="${esc(o.id)}" aria-label="Reparto de ${esc(o.trade_name)}"><option value="half"${(p.referral_mode || 'half') === 'half' ? ' selected' : ''}>Automático: % fijo, o 50 % con suscripción</option><option value="pct"${p.referral_mode === 'pct' ? ' selected' : ''}>% fijo</option><option value="thirds"${p.referral_mode === 'thirds' ? ' selected' : ''}>Tercios (los trajimos nosotros)</option><option value="external"${p.referral_mode === 'external' ? ' selected' : ''}>Colaborador externo: 50 % neto</option></select>
        ${p.referral_mode === 'thirds' ? `<select style="margin:6px 0 0" data-rp="${esc(o.id)}" aria-label="Concierge externo de ${esc(o.trade_name)}"><option value="">Sin concierge externo</option>${orgs.filter(x => x.id !== o.id).map(x => `<option value="${esc(x.id)}"${p.referral_partner_org === x.id ? ' selected' : ''}>${esc(x.trade_name)}</option>`).join('')}</select>` : ''}</td>
      <td><input type="number" min="0" max="10" step="0.5" style="width:90px;margin:0" data-crap="${esc(o.id)}" value="${esc(p.collab_rappel_pct ?? '')}" placeholder="½" title="Vacío: la mitad del rappel que paga el proveedor. Un % fijo solo como excepción." aria-label="Rappel de colaborador de ${esc(o.trade_name)}"></td>
      <td class="n">${eur(sum(o.id, 'total'))}</td><td class="n">${eur(sum(o.id, 'referral_amount') + bks.filter(b => b.co_referral_org_id === o.id && ['paid', 'completed'].includes(b.status)).reduce((a, b) => a + Number(b.co_referral_amount || 0), 0))}</td>
      <td class="n">${eur(sum(o.id, 'hotel_markup') + bks.filter(b => b.company_id === o.id && ['cancelled', 'refunded'].includes(b.status)).reduce((a, b) => a + Number(b.fee_hotel || 0), 0))}</td>
      <td class="n">${o.status !== 'active' ? `<button class="btn sm" data-os="${esc(o.id)}" data-v="active">Aprobar</button>` : `<button class="btn bad sm" data-os="${esc(o.id)}" data-v="suspended">Suspender</button>`}</td></tr>`; }).join('')}
    </tbody></table></div>
    <h2 style="margin-top:32px">Colección privada (suscripción mensual)</h2>
    <p class="mut" style="max-width:760px">Solo para empresas que pagan la suscripción. Sus clientes invitados ven solo la colección de la empresa (sus servicios y los del catálogo que añada) durante su estancia. La empresa elige si además ven todo el catálogo. Sin suscripción, la empresa sigue como colaboradora normal. Solo la plataforma activa o desactiva la suscripción.</p>
    <div class="scroll"><table class="stack"><thead><tr><th>Empresa</th><th>Activa</th><th>Desde</th><th>Hasta</th><th>Cuenta de proveedor de la empresa</th><th>Comisión sobre sus servicios %</th><th>Cuota al mes € (+ IVA)</th><th></th></tr></thead><tbody>
    ${orgs.map(o => { const c = colls.find(x => x.org_id === o.id) || {}; const pp = privs.find(x => x.org_id === c.provider_org_id) || {}; return `<tr data-col="${esc(o.id)}"><td>${esc(o.trade_name)}</td>
      <td><input type="checkbox" class="co-a"${c.active ? ' checked' : ''} aria-label="Colección privada de ${esc(o.trade_name)}"></td>
      <td><input type="date" class="co-f" style="margin:0" value="${esc(c.active_from || '')}" aria-label="Desde"></td><td><input type="date" class="co-u" style="margin:0" value="${esc(c.active_until || '')}" aria-label="Hasta"></td>
      <td><select class="co-p" style="margin:0" aria-label="Cuenta de proveedor"><option value="">—</option>${provs.map(p => `<option value="${esc(p.id)}"${c.provider_org_id === p.id ? ' selected' : ''}>${esc(p.trade_name)}</option>`).join('')}</select></td>
      <td><input type="number" class="co-k" min="0" max="50" step="0.5" style="width:90px;margin:0" value="${esc(pp.commission_pct ?? (c.provider_org_id ? '' : 10))}" placeholder="10" aria-label="Comisión"></td>
      <td><input type="number" class="co-m" min="0" step="1" style="width:100px;margin:0" value="${esc(c.monthly_fee ?? 650)}" aria-label="Cuota mensual"></td>
      <td class="n"><button class="btn sm co-s" type="button">Guardar</button></td></tr>`; }).join('')}
    </tbody></table></div>
    <h3>Cuotas de la suscripción</h3>
    ${fees.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Empresa</th><th>Mes</th><th>Periodo</th><th class="n">Cuota</th><th>Factura</th></tr></thead><tbody>${fees.map(f => { const i = finv.find(x => x.id === f.invoice_id); return `<tr><td>${esc(orgs.find(o => o.id === f.org_id)?.trade_name)}</td><td>${esc(monthName(f.month.slice(0, 7)))}</td><td class="small">${esc(fdate(f.period_from))} – ${esc(fdate(f.period_to))}</td><td class="n">${eur(f.base)}</td><td>${i ? `${esc(i.code)} <button type="button" class="linkb small" data-ipdf="${esc(i.id)}">PDF</button>` : `<span class="st cancelled">${esc(f.problem || 'Pendiente')}</span>`}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="mut small">Todavía no hay cuotas.</p>'}
    <p><button class="btn sm" type="button" id="co-fees">Crear y emitir las cuotas pendientes</button></p>
    <p class="mut small">Las cuotas se crean y se facturan solas cada día a las 6:41 (el mes en curso, prorrateado si la suscripción empieza o acaba ese mes). Si falta algún dato fiscal, la cuota queda pendiente y se emite en cuanto esté.</p>
    <p class="mut small">La comisión se guarda en la cuenta de proveedor de la empresa (propuesta: 10 % por reserva). La cuota mensual se factura aparte. Por los servicios del catálogo que la empresa añada a su colección, cobra su comisión de colaborador como siempre.</p>
    <p class="mut small">Los porcentajes se guardan al salir del campo. El descuento no puede superar la comisión de V Concierge de cada reserva.<br>Reparto: «Automático» (por defecto, 18 dic) paga a la empresa sin suscripción su % fijo de cada reserva del catálogo (10 % si no tiene otro fijado; 12 % como premio por volumen; nunca más de la mitad de lo que gana V Concierge en la reserva). Si la empresa tiene la colección privada activa y pide un servicio de nuestro catálogo, cobra el 50 % de lo que gana V Concierge en esa reserva: comisión, menos el descuento a sus clientes, menos la pasarela de pago. «% fijo» paga siempre su porcentaje; si la agencia trae a su propio concierge, se lo paga ella de su parte. «Tercios» es para cuando V Concierge trajo a la agencia y al concierge externo: lo que gana V Concierge en la reserva, después de la pasarela, se reparte a partes iguales entre los tres (la cifra se ajusta al conocer la comisión real de la pasarela).<br>«Colaborador externo» (personas o empresas sin contrato de colaboración): siempre el 50 % de la ganancia neta.<br>Rappel colaborador: por defecto, la mitad del rappel que V Concierge cobra a cada proveedor por las ventas netas del año que la empresa le trajo (rappel estándar 1 % desde 50.000 €, 2 % desde 150.000 € y 3 % desde 300.000 €). Un % fijo es la excepción y nunca supera el del proveedor. Se paga cuando el proveedor lo ha abonado.</p>` : '<p class="mut">Todavía no hay empresas clientes. Se dan de alta en «Soy empresa» (#/empresa).</p>'}`;
  $$('[data-os]').forEach(x => x.onclick = async () => { try { await q(sb.from('organizations').update({ status: x.dataset.v }).eq('id', x.dataset.os)); toast('Empresa actualizada'); render(); } catch (e) { fail(e); } });
  bindInvBtns(finv, false);
  $('#co-fees')?.addEventListener('click', async e => { const b = e.currentTarget; b.disabled = true;
    try { const r = await q(sb.rpc('issue_collection_fees')); const ok = r.filter(x => x.code).length, ko = r.filter(x => x.problem).length; toast(ok || ko ? `Facturas emitidas: ${ok}${ko ? ` · pendientes: ${ko}` : ''}` : 'No hay cuotas pendientes'); render(); }
    catch (er) { b.disabled = false; fail(er); } });
  $$('[data-col] .co-s').forEach(b => b.onclick = async () => {
    const tr = b.closest('tr'), id = tr.dataset.col, g = c => tr.querySelector(c).value;
    const row = { org_id: id, active: tr.querySelector('.co-a').checked, active_from: g('.co-f') || null, active_until: g('.co-u') || null, provider_org_id: g('.co-p') || null, monthly_fee: g('.co-m') === '' ? 650 : Number(g('.co-m')) };
    if (row.active_from && row.active_until && row.active_until < row.active_from) { toast('La fecha de baja no puede ser anterior a la de alta', true); return; }
    try {
      await q(sb.from('org_collections').upsert(row, { onConflict: 'org_id' }));
      const k = g('.co-k');
      if (row.provider_org_id && k !== '') {
        const ex = privs.find(x => x.org_id === row.provider_org_id);
        if (ex) await q(sb.from('organization_private').update({ commission_pct: Number(k) }).eq('org_id', row.provider_org_id));
        else await q(sb.from('organization_private').insert({ org_id: row.provider_org_id, commission_pct: Number(k) }));
      }
      toast('Colección privada guardada'); render();
    } catch (e) { fail(e); }
  });
  $$('[data-rm]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_private').update({ referral_mode: x.value }).eq('org_id', x.dataset.rm)); toast('Reparto guardado'); render(); } catch (e) { fail(e); } });
  $$('[data-crap]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_private').update({ collab_rappel_pct: x.value === '' ? null : Number(x.value) }).eq('org_id', x.dataset.crap)); toast('Rappel de colaborador guardado'); } catch (e) { fail(e); } });
  $$('[data-rp]').forEach(x => x.onchange = async () => { try { await q(sb.from('organization_private').update({ referral_partner_org: x.value || null }).eq('org_id', x.dataset.rp)); toast('Concierge externo guardado'); } catch (e) { fail(e); } });
  $$('[data-cd],[data-cr]').forEach(x => x.onchange = async () => {
    const k = x.dataset.cd ? 'client_discount_pct' : 'referral_pct', id = x.dataset.cd || x.dataset.cr;
    try { await q(sb.from('organization_private').update({ [k]: x.value === '' ? null : Number(x.value) }).eq('org_id', id)); toast('Condiciones guardadas'); } catch (e) { fail(e); }
  });
}

// ===== Plataforma: códigos promocionales =====
async function adminPromos(head, seq) {
  const [codes, uses] = await Promise.all([q(sb.from('promo_codes').select('*').order('created_at', { ascending: false })), q(sb.from('bookings').select('promo_code,discount_amount,status').not('promo_code', 'is', null))]);
  await loadCatalog();
  if (seq !== renderSeq) return;
  const given = c => uses.filter(u => u.promo_code === c && !['cancelled', 'refunded'].includes(u.status)).reduce((a, u) => a + Number(u.discount_amount), 0);
  app.innerHTML = head + `${codes.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Descuento</th><th>Condiciones</th><th>Usos</th><th class="n">Descontado</th><th>Estado</th><th></th></tr></thead><tbody>
    ${codes.map(c => `<tr><td><b>${esc(c.code)}</b><br><span class="mut small">${esc(c.description)}</span></td><td>${c.kind === 'pct' ? Number(c.value) + ' %' : eur(c.value)}<br><span class="mut small">Proveedor asume ${Number(c.provider_share_pct)} %</span></td>
      <td class="small">${[c.min_total > 0 ? 'Mínimo ' + eur(c.min_total) : '', c.category_id ? esc(S.cats.find(x => x.id === c.category_id)?.name_es) : '', c.valid_from || c.valid_to ? `${c.valid_from ? fdate(c.valid_from) : '…'} – ${c.valid_to ? fdate(c.valid_to) : '…'}` : '', c.per_client_once ? 'Una vez por cliente' : ''].filter(Boolean).join(' · ')}</td>
      <td>${c.uses}${c.max_uses ? ' / ' + c.max_uses : ''}</td><td class="n">${eur(given(c.code))}</td><td>${st(c.active ? 'active' : 'cancelled', { active: 'Activo', cancelled: 'Inactivo' })}</td>
      <td class="n"><button class="btn ghost sm" data-pt="${esc(c.code)}" data-v="${c.active ? '0' : '1'}">${c.active ? 'Desactivar' : 'Activar'}</button></td></tr>`).join('')}
    </tbody></table></div>` : '<p class="mut">Todavía no hay códigos promocionales.</p>'}
  <form class="form" id="pcf" style="margin-top:24px"><fieldset><legend>Nuevo código</legend><div class="grid2">
    <label>Código (letras y números)<input id="pc-c" required pattern="[A-Za-z0-9_-]{3,30}" style="text-transform:uppercase" placeholder="VERANO10"></label><label>Descripción<input id="pc-d" placeholder="Campaña de verano"></label>
    <label>Tipo<select id="pc-k"><option value="pct">Porcentaje</option><option value="amount">Importe fijo (€)</option></select></label><label>Valor<input id="pc-v" type="number" min="0.01" step="0.01" required></label>
    <label>Importe mínimo (€)<input id="pc-m" type="number" min="0" step="1" value="0"></label><label>Usos máximos (vacío: sin límite)<input id="pc-u" type="number" min="1"></label>
    <label>Válido desde<input id="pc-a" type="date"></label><label>Válido hasta<input id="pc-b" type="date"></label>
    <label>Solo para la categoría<select id="pc-cat"><option value="">Todas</option>${S.cats.map(c => `<option value="${esc(c.id)}">${esc(c.name_es)}</option>`).join('')}</select></label>
    <label>Parte del descuento que asume el proveedor (%)<input id="pc-s" type="number" min="0" max="100" step="5" value="0"></label></div>
    <label class="chk"><input type="checkbox" id="pc-o" checked>Una vez por cliente</label>
    <p class="mut small">La parte que no asume el proveedor sale de la comisión de V Concierge. No se aplica a ofertas last minute.</p>
    <button class="btn">Crear código</button></fieldset></form>`;
  $$('[data-pt]').forEach(x => x.onclick = async () => { try { await q(sb.from('promo_codes').update({ active: x.dataset.v === '1' }).eq('code', x.dataset.pt)); render(); } catch (e) { fail(e); } });
  $('#pcf').onsubmit = async ev => {
    ev.preventDefault(); const v = k => $('#' + k).value.trim();
    try {
      await q(sb.from('promo_codes').insert({ code: v('pc-c').toUpperCase(), description: v('pc-d') || null, kind: v('pc-k'), value: Number(v('pc-v')), min_total: Number(v('pc-m')) || 0, max_uses: v('pc-u') ? Number(v('pc-u')) : null,
        valid_from: v('pc-a') || null, valid_to: v('pc-b') || null, category_id: v('pc-cat') || null, provider_share_pct: Number(v('pc-s')) || 0, per_client_once: $('#pc-o').checked }));
      toast('Código creado'); render();
    } catch (e) { fail(e.code === '23505' ? new Error('Ese código ya existe') : e); }
  };
}

// ===== Arranque =====
let live;
function subscribeLive() {
  if (live) { sb.removeChannel(live); live = null; }
  if (!S.user) return;
  // Avisos en tiempo real: si cambia una reserva o llega un mensaje, se recarga la vista abierta.
  live = sb.channel('vc-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => { if (/^#\/(r\/|panel|mis-reservas|admin)/.test(location.hash)) render(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => { if (location.hash.startsWith('#/r/')) render(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'office_messages' }, () => { if (location.hash === '#/admin/chat') adminChat.refresh?.(); if (CH.open) chatLoad(true); chatBadge(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'concierge_messages' }, p => { $$('[data-chat]').forEach(el => { if (el.dataset.chat === p.new?.client_id && el.__draw) el.__draw(); }); })
    .subscribe();
}
async function boot() {
  demoBar();
  // Enlace de invitación con el nombre de la empresa (/h/<nombre>), por si llega aquí sin pasar por /h/index.html
  const hm = location.pathname.match(/^\/h\/([\w-]{1,80})\/?$/);
  if (hm) {
    try { const ps = new URLSearchParams(location.search), t = ps.get('q'); if (t && /^[0-9a-f]{8,64}$/.test(t)) sessionStorage.setItem('vc_qr', JSON.stringify({ k: hm[1], t, r: (ps.get('r') || '').slice(0, 20) })); } catch (e) { /* sin almacenamiento */ }
    location.replace('/#/coleccion/' + hm[1]); return;
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('/sw.js').catch(e => console.warn('sin app instalable', e));
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderNav(); });
  window.addEventListener('appinstalled', () => { installEvt = null; renderNav(); toast('App instalada'); });
  window.addEventListener('online', offlineBar); window.addEventListener('offline', offlineBar); offlineBar();
  // Enlaces de los emails de acceso con nuestro dominio (16 dic): https://vconcierge.es/?token_hash=…&type=…
  // (antes el enlace era de supabase.co y daba desconfianza). Se valida aquí y se limpia la dirección.
  { const q0 = new URLSearchParams(location.search), th = q0.get('token_hash'), tt = q0.get('type');
    if (th && /^(signup|invite|magiclink|recovery|email_change|email)$/.test(tt || '')) {
      const { error } = await sb.auth.verifyOtp({ token_hash: th, type: tt });
      // si el enlace falla, el formulario de entrada sale con el email de la cuenta del enlace (no el que recuerde el navegador)
      const em = q0.get('email'); if (error && em && /^[^@\s]+@[^@\s]+$/.test(em)) S.loginEmail = em;
      history.replaceState(null, '', location.pathname + (error ? '#/entrar' : tt === 'recovery' ? '#/nueva-clave' : '#/'));
      const okMsg = { signup: 'Email confirmado. Bienvenido a V Concierge.', invite: 'Invitación aceptada.', email_change: 'Email confirmado.', magiclink: 'Has entrado en tu cuenta.', email: 'Has entrado en tu cuenta.' }[tt];
      setTimeout(() => { if (error) toast('El enlace no es válido o ha caducado. Pide uno nuevo.', true); else if (okMsg) toast(okMsg); }, 400);
    } }
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  const clean = h => history.replaceState(null, '', location.pathname + h);
  const refc = new URLSearchParams(location.search).get('ref');
  if (refc && /^[A-Fa-f0-9]{8}$/.test(refc)) { try { localStorage.setItem('vc_ref', refc.toUpperCase()); } catch (e) { /* sin almacenamiento */ } history.replaceState(null, '', location.pathname + location.hash); }
  const baja = new URLSearchParams(location.search).get('baja');
  if (baja && /^[0-9a-f-]{36}$/i.test(baja)) { history.replaceState(null, '', location.pathname + '#/'); sb.rpc('waitlist_unsubscribe', { p_token: baja }).then(r => toast(r.data ? 'Te has dado de baja. No volveremos a escribirte.' : 'Este enlace de baja ya no es válido.', !r.data)); }
  const socio = new URLSearchParams(location.search).get('socio');
  if (socio && /^[A-Za-z0-9]{6,10}$/.test(socio)) { try { localStorage.setItem('vc_socio', socio.toUpperCase()); } catch (e) { /* sin almacenamiento */ } history.replaceState(null, '', location.pathname + (location.hash || '#/lista-espera')); if (!location.hash || location.hash === '#/') location.hash = '#/lista-espera'; }
  if (new URLSearchParams(location.search).get('pagar')) { S.autoPay = /^#\/r\//.test(location.hash); history.replaceState(null, '', location.pathname + location.hash); }
  if (new URLSearchParams(location.search).get('destacado') === 'ok') { history.replaceState(null, '', location.pathname + location.hash); setTimeout(() => toast('Pago recibido: tu anuncio ya está destacado'), 500); setTimeout(render, 4000); }
  if (new URLSearchParams(location.search).get('retencion') === 'ok') { history.replaceState(null, '', location.pathname + location.hash); setTimeout(() => toast('Importe retenido en tu tarjeta: se cobrará solo si el proveedor confirma'), 500); setTimeout(render, 4000); }
  const pay = new URLSearchParams(location.search).get('pago');
  if (pay) { history.replaceState(null, '', location.pathname + location.hash); setTimeout(() => pay === 'ok' ? celebrate() : toast('Pago cancelado. Puedes intentarlo de nuevo cuando quieras.', true), 500); if (pay === 'ok') setTimeout(render, 4000); }
  if (RECOVERY && data.session) clean('#/nueva-clave');
  else if (LINK_ERROR) { clean('#/entrar'); setTimeout(() => toast('El enlace no es válido o ha caducado. Pide uno nuevo.', true), 400); }
  else if (/access_token=|[?&]code=/.test(location.hash + location.search)) clean('#/');
  else if (LINK_MSG) {
    clean(data.session ? '#/cuenta/inicio' : '#/entrar');
    const other = /other email/i.test(LINK_MSG);
    setTimeout(() => toast(other ? 'Enlace confirmado. Para terminar el cambio de email, pulsa también el enlace que te hemos enviado a la otra dirección.' : 'Enlace confirmado.'), 400);
  }
  try { await loadUser(); } catch (e) { console.error(e); }
  if (S.user) q(sb.rpc('pay_gateway')).then(g => { S.gateway = g; }).catch(() => null);
  subscribeLive(); pushRefresh(); nativePushTaps();
  sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => onAuth(ev, session), 0); });
  async function onAuth(ev, session) {
    if (ev === 'PASSWORD_RECOVERY') { S.session = session; try { await loadUser(); } catch (e) { console.error(e); } location.hash = '#/nueva-clave'; return; }
    if ((session?.user?.id || null) === (S.user?.id || null) && ev !== 'USER_UPDATED') return;
    S.session = session;
    try { await loadUser(); } catch (e) { console.error(e); }
    subscribeLive(); pushRefresh();
    if (session) sb.rpc('log_signin', { p_device: actDevice() }).then(() => {}, () => {}); // registro de actividad: como mucho una entrada cada 30 min
    if (session && location.hash === '#/entrar') { const back = sessionStorage.getItem('vc_back') || '#/'; sessionStorage.removeItem('vc_back'); location.hash = back; }
    else render();
  }
  // Al cambiar de página, empezar arriba (si no, una ficha abierta desde abajo del catálogo se ve por el pie y sin la foto)
  window.addEventListener('hashchange', () => { render().then(() => { if (!/^#\/c\//.test(location.hash)) window.scrollTo(0, 0); }); });
  const openChat = new URLSearchParams(location.search).get('chat');
  const openConc = new URLSearchParams(location.search).get('concierge');
  if (openChat || openConc) history.replaceState(null, '', location.pathname + location.hash);
  await render();
  if (openChat && S.user) setTimeout(() => { try { CH.open || chatOpen(); } catch (e) { console.warn(e); } }, 600);
  if (openConc) setTimeout(() => { openConcierge().catch(e => console.warn(e)); }, 600);
}
// Página de entrada de la demostración: se elige con qué perfil se enseña la plataforma
function viewDemo() {
  app.innerHTML = `<section style="max-width:760px"><p class="eyebrow">Demostración</p><h1>Así funciona V Concierge</h1>
    <p class="mut">Elige un perfil para enseñar la plataforma. Todo lo que aparece son datos de ejemplo: las reservas, los clientes y los cambios se quedan solo en este navegador y se borran al salir. No se cobra nada, no se envían correos y los usuarios reales no ven nada de lo que hagas.</p>
    <div class="grid" style="display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:20px 0">${PERSONAS.map(p => `<button type="button" class="box" data-demo="${p.key}" style="text-align:left;cursor:pointer"><b>${esc(p.label)}</b><br><span class="mut small">${esc(p.desc)}</span></button>`).join('')}</div>
    ${DEMO ? '<p><button type="button" class="btn ghost" id="demo-out">Salir de la demostración</button></p>' : ''}</section>`;
  $$('[data-demo]').forEach(b => b.onclick = () => startDemo(b.dataset.demo));
  $('#demo-out') && ($('#demo-out').onclick = exitDemo);
}
boot();
