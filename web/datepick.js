// V Concierge · Calendario y reloj propios (16 dic 2026, pedido del usuario).
// Sustituye en toda la web el calendario y el reloj del navegador por unos con el estilo de V Concierge.
// El campo original (date, time o datetime-local) se queda en la página, invisible, y sigue teniendo el valor,
// los límites (min / max / step) y la validación; el resto de la web no cambia.
(function () {
  'use strict';
  const TXT = {
    es: ['Elegir fecha', 'Elegir hora', 'Hoy', 'Borrar', 'Listo', 'Hora', 'Minutos'],
    en: ['Choose a date', 'Choose a time', 'Today', 'Clear', 'Done', 'Hour', 'Minutes'],
    de: ['Datum wählen', 'Uhrzeit wählen', 'Heute', 'Löschen', 'Fertig', 'Stunde', 'Minuten'],
    fr: ['Choisir une date', 'Choisir une heure', "Aujourd'hui", 'Effacer', 'OK', 'Heure', 'Minutes'],
    it: ['Scegli la data', "Scegli l'ora", 'Oggi', 'Cancella', 'Fatto', 'Ora', 'Minuti'],
    pt: ['Escolher data', 'Escolher hora', 'Hoje', 'Limpar', 'Concluído', 'Hora', 'Minutos'],
    nl: ['Kies een datum', 'Kies een tijd', 'Vandaag', 'Wissen', 'Klaar', 'Uur', 'Minuten'],
    sv: ['Välj datum', 'Välj tid', 'Idag', 'Rensa', 'Klar', 'Timme', 'Minuter'],
    nb: ['Velg dato', 'Velg tid', 'I dag', 'Tøm', 'Ferdig', 'Time', 'Minutter'],
    da: ['Vælg dato', 'Vælg tidspunkt', 'I dag', 'Ryd', 'Færdig', 'Time', 'Minutter'],
    ar: ['اختر التاريخ', 'اختر الوقت', 'اليوم', 'مسح', 'تم', 'الساعة', 'الدقائق'],
    he: ['בחירת תאריך', 'בחירת שעה', 'היום', 'ניקוי', 'סיום', 'שעה', 'דקות'],
    zh: ['选择日期', '选择时间', '今天', '清除', '完成', '小时', '分钟'],
    ja: ['日付を選択', '時刻を選択', '今日', 'クリア', '完了', '時', '分'],
    ko: ['날짜 선택', '시간 선택', '오늘', '지우기', '완료', '시', '분']
  };
  const lang = () => { let l = ''; try { l = localStorage.getItem('vc_lang') || ''; } catch (e) { /* sin almacenamiento */ }
    l = (l || document.documentElement.lang || 'es').slice(0, 2).toLowerCase(); return TXT[l] ? l : 'es'; };
  const TOM = { es: 'Mañana', en: 'Tomorrow', de: 'Morgen', fr: 'Demain', it: 'Domani', pt: 'Amanhã', nl: 'Morgen', sv: 'Imorgon', nb: 'I morgen', da: 'I morgen', ar: 'غدًا', he: 'מחר', zh: '明天', ja: '明日', ko: '내일', ru: 'Завтра' };
  const T = i => i === 7 ? (TOM[lang()] || TOM.en) : TXT[lang()][i];
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
  const ICON = {
    date: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    time: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>'
  };
  const kindOf = el => el.type === 'datetime-local' ? 'dt' : el.type === 'time' ? 'time' : 'date';

  // ---------- campo visible ----------
  function label(el) {
    const k = kindOf(el), v = el.value, loc = lang();
    if (!v) return { txt: k === 'time' ? T(1) : T(0), empty: true };
    if (k === 'time') return { txt: v.slice(0, 5), empty: false };
    const d = parseYmd(v); if (!d) return { txt: v, empty: false };
    const ds = d.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    return { txt: k === 'dt' ? `${ds} · ${v.slice(11, 16)}` : ds, empty: false };
  }
  function refresh(el) {
    const btn = el._dp; if (!btn) return;
    const key = `${el.value}|${el.disabled}|${lang()}`; if (btn._key === key) return; btn._key = key;
    const l = label(el); btn.querySelector('.dp-txt').textContent = l.txt; btn.classList.toggle('dp-empty', l.empty);
    btn.disabled = el.disabled;
  }
  function enhance(el) {
    if (el._dp || el.readOnly || el.dataset.native != null || !['date', 'time', 'datetime-local'].includes(el.type)) return;
    const wrap = document.createElement('span'); wrap.className = 'dp-wrap';
    el.parentNode.insertBefore(wrap, el); wrap.appendChild(el);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dp-field'; btn.setAttribute('translate', 'no');
    btn.innerHTML = `${kindOf(el) === 'time' ? ICON.time : ICON.date}<span class="dp-txt"></span>`;
    if (el.id) btn.setAttribute('aria-describedby', el.id);
    el.classList.add('dp-native'); el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
    wrap.appendChild(btn); el._dp = btn;
    btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open(el); });
    el.addEventListener('input', () => refresh(el)); el.addEventListener('change', () => refresh(el));
    el.addEventListener('invalid', () => { btn.classList.add('dp-bad'); setTimeout(() => btn.classList.remove('dp-bad'), 2500); });
    refresh(el);
  }
  function scan(root) { (root.querySelectorAll ? root : document).querySelectorAll('input[type=date],input[type=time],input[type=datetime-local]').forEach(enhance); }

  (() => { const c = document.createElement('style'); c.textContent = `
.dp-ym{display:flex;gap:6px;align-items:center;justify-content:center}
.dp-sm,.dp-sy{background:transparent;border:1px solid rgba(212,175,95,.35);border-radius:10px;color:var(--gold2,#E6C988);font:600 17px "Cormorant Garamond",Georgia,serif;padding:4px 8px;cursor:pointer;max-width:9.5em}
.dp-sy{max-width:5.6em;flex:none}.dp-quick{display:flex;gap:18px}.dp-sm{min-width:0}
.dp-sm{text-transform:capitalize}.dp-sm option,.dp-sy option{background:#14120e;color:#f3ead8;font:15px "DM Sans",system-ui,sans-serif}
.dp-sm:focus-visible,.dp-sy:focus-visible{outline:2px solid var(--gold2,#E6C988);outline-offset:2px}`; document.head.appendChild(c); })();

  // ---------- ventana ----------
  let pop = null, cur = null, st = null;
  function close() { if (pop) { pop.remove(); pop = null; } if (cur?._dp) cur._dp.setAttribute('aria-expanded', 'false'); cur = null; document.removeEventListener('pointerdown', outside, true); }
  function outside(e) { if (pop && !pop.contains(e.target) && e.target !== cur?._dp && !cur?._dp.contains(e.target)) close(); }
  function commit(val) {
    const el = cur; if (!el) return;
    el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    refresh(el); el._dp.classList.remove('dp-bad'); const b = el._dp; close(); b.focus();
  }
  function lim(el, which) { // devuelve {d: 'YYYY-MM-DD', t: 'HH:MM'} del min o max
    const v = el.getAttribute(which); if (!v) return null;
    if (el.type === 'time') return { d: null, t: v.slice(0, 5) };
    return { d: v.slice(0, 10), t: el.type === 'datetime-local' ? v.slice(11, 16) : null };
  }
  function open(el) {
    if (cur === el) { close(); return; }
    close(); cur = el; el._dp.setAttribute('aria-expanded', 'true');
    const k = kindOf(el), v = el.value, today = new Date();
    const sel = k === 'time' ? null : parseYmd(v);
    const minD = lim(el, 'min'), maxD = lim(el, 'max');
    const birth = el.dataset.dp === 'birth';
    const base = sel || (birth ? new Date(today.getFullYear() - 35, 0, 1, 12) : minD?.d && parseYmd(minD.d) > today ? parseYmd(minD.d) : maxD?.d && parseYmd(maxD.d) < today ? parseYmd(maxD.d) : today);
    const tm = k === 'time' ? v : k === 'dt' ? v.slice(11, 16) : '';
    st = { k, y: base.getFullYear(), m: base.getMonth(), date: sel ? ymd(sel) : null, h: tm ? +tm.slice(0, 2) : 20, mi: tm ? +tm.slice(3, 5) : 0, view: k === 'time' ? 'clock' : 'cal', face: 'h' };
    if (!tm && k === 'time' && el.getAttribute('value') === null) { st.h = 12; }
    pop = document.createElement('div'); pop.className = 'dp-pop'; pop.setAttribute('translate', 'no'); pop.setAttribute('role', 'dialog');
    (el.closest('dialog') || document.body).appendChild(pop);
    draw(); place();
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  }
  function place() {
    if (!pop || !cur) return;
    const r = cur._dp.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    if (vw < 560) { pop.classList.add('dp-sheet'); pop.style.left = pop.style.top = ''; return; }
    pop.classList.remove('dp-sheet');
    let left = Math.min(Math.max(8, r.left), vw - w - 8), top = r.bottom + 6;
    if (top + h > vh - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
    pop.style.left = left + 'px'; pop.style.top = Math.max(8, top) + 'px';
  }
  addEventListener('resize', place); addEventListener('scroll', () => place(), true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { const b = cur?._dp; close(); b?.focus(); } });

  function draw() {
    if (!pop) return;
    pop.innerHTML = st.view === 'cal' ? calHtml() : clockHtml();
    if (st.view === 'cal') bindCal(); else bindClock();
    place();
  }

  // ---------- calendario ----------
  function calHtml() {
    const loc = lang(), el = cur, first = new Date(st.y, st.m, 1, 12), today = ymd(new Date()), tmw = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); })();
    // Mes y año con desplegables (16 dic): para fechas lejanas (nacimiento, caducidad) sin pasar mes a mes.
    const nowY = new Date().getFullYear(), kind = el.dataset.dp || '';
    const mn = lim(el, 'min')?.d;
    let mx = lim(el, 'max')?.d;
    // 19 dic: todos los calendarios de «desde / hasta» llegan como mucho al año en curso + 2 (hoy, 2028).
    // Solo la fecha de nacimiento y la caducidad de documentos tienen otro rango.
    if (kind !== 'birth' && kind !== 'expiry') { const cap = `${nowY + 2}-12-31`; if (!mx || mx > cap) mx = cap; }
    const yMin = mn ? +mn.slice(0, 4) : kind === 'birth' ? nowY - 110 : nowY - 5; // con min explícito (nacimiento, carné) se respeta
    const yMax = kind === 'expiry' && !mx ? nowY + 15 : Math.max(mx ? +mx.slice(0, 4) : nowY + 2, yMin);
    const years = []; for (let y = yMax; y >= yMin; y--) years.push(y);
    if (!(mx && +mx.slice(0, 4) <= nowY)) years.reverse(); // nacimiento: del año actual hacia atrás; el resto, en orden
    const months = [...Array(12)].map((_, i) => new Date(2024, i, 1, 12).toLocaleDateString(loc, { month: 'long' }));
    const title = `<select class="dp-sm" data-sm aria-label="${T(0)}">${months.map((n, i) => `<option value="${i}"${i === st.m ? ' selected' : ''}>${n}</option>`).join('')}</select><select class="dp-sy" data-sy aria-label="${T(0)}">${years.map(y => `<option${y === st.y ? ' selected' : ''}>${y}</option>`).join('')}</select>`;
    const wd = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i, 12).toLocaleDateString(loc, { weekday: 'narrow' })); // 1 ene 2024 = lunes
    const off = (first.getDay() + 6) % 7, start = new Date(st.y, st.m, 1 - off, 12);
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12), s = ymd(d);
      const out = d.getMonth() !== st.m, dis = (mn && s < mn) || (mx && s > mx);
      cells += `<button type="button" class="dp-d${out ? ' dp-out' : ''}${s === today ? ' dp-today' : ''}${s === st.date ? ' dp-sel' : ''}" data-d="${s}"${dis ? ' disabled' : ''} aria-label="${d.toLocaleDateString(loc, { dateStyle: 'full' })}">${d.getDate()}</button>`;
    }
    const prevOk = !mn || ymd(new Date(st.y, st.m, 0, 12)) >= mn, nextOk = !mx || ymd(new Date(st.y, st.m + 1, 1, 12)) <= mx;
    return `<div class="dp-head"><button type="button" class="dp-nav" data-nav="-1"${prevOk ? '' : ' disabled'} aria-label="‹">‹</button><span class="dp-title dp-ym">${title}</span><button type="button" class="dp-nav" data-nav="1"${nextOk ? '' : ' disabled'} aria-label="›">›</button></div>
      <div class="dp-wd">${wd.map(x => `<span>${x}</span>`).join('')}</div><div class="dp-grid">${cells}</div>
      <div class="dp-foot"><span class="dp-quick">${(!mn || today >= mn) && (!mx || today <= mx) ? `<button type="button" class="dp-link" data-today>${T(2)}</button>` : ''}${(!mn || tmw >= mn) && (!mx || tmw <= mx) ? `<button type="button" class="dp-link" data-tmw>${T(7)}</button>` : ''}</span>${cur.required ? '' : `<button type="button" class="dp-link" data-clear>${T(3)}</button>`}</div>`;
  }
  function bindCal() {
    pop.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { st.m += +b.dataset.nav; if (st.m < 0) { st.m = 11; st.y--; } if (st.m > 11) { st.m = 0; st.y++; } draw(); });
    pop.querySelector('[data-sm]')?.addEventListener('change', e => { st.m = +e.target.value; draw(); });
    pop.querySelector('[data-sy]')?.addEventListener('change', e => { st.y = +e.target.value; draw(); });
    pop.querySelectorAll('[data-d]').forEach(b => b.onclick = () => pick(b.dataset.d));
    pop.querySelector('[data-today]')?.addEventListener('click', () => pick(ymd(new Date())));
    pop.querySelector('[data-tmw]')?.addEventListener('click', () => { const d = new Date(); d.setDate(d.getDate() + 1); pick(ymd(d)); });
    pop.querySelector('[data-clear]')?.addEventListener('click', () => commit(''));
    (pop.querySelector('.dp-sel') || pop.querySelector('.dp-today:not([disabled])') || pop.querySelector('.dp-d:not([disabled]):not(.dp-out)'))?.focus({ preventScroll: true });
    pop.querySelector('.dp-grid').addEventListener('keydown', e => {
      const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!mv) return;
      e.preventDefault(); const all = [...pop.querySelectorAll('.dp-d')], i = all.indexOf(document.activeElement); all[i + mv]?.focus();
    });
  }
  function pick(d) {
    st.date = d;
    if (st.k === 'date') return commit(d);
    st.view = 'clock'; st.face = 'h'; draw();
  }

  // ---------- reloj ----------
  function stepMin() { const s = Number(cur.getAttribute('step')) || 60; return Math.max(1, Math.round(s / 60)); }
  function timeOk(h, m) {
    const el = cur, mn = lim(el, 'min'), mx = lim(el, 'max'), t = `${pad(h)}:${pad(m)}`;
    if (m % stepMin()) return false;
    if (st.k === 'time') return !(mn?.t && t < mn.t) && !(mx?.t && t > mx.t);
    if (mn?.d && st.date === mn.d && mn.t && t < mn.t) return false;
    if (mx?.d && st.date === mx.d && mx.t && t > mx.t) return false;
    return true;
  }
  function clockHtml() {
    const R = 104, r2 = 68, c = 130, face = st.face, loc = lang();
    const dateLine = st.k === 'dt' && st.date ? `<button type="button" class="dp-link dp-back" data-back>‹ ${parseYmd(st.date).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' })}</button>` : '';
    let marks = '', hand = '';
    if (face === 'h') {
      for (let h = 0; h < 24; h++) {
        const inner = h === 0 || h > 12, a = (h % 12) / 12 * 2 * Math.PI, rad = inner ? r2 : R;
        const x = c + rad * Math.sin(a), y = c - rad * Math.cos(a), ok = [...Array(60)].some((_, m) => timeOk(h, m));
        marks += `<button type="button" class="dp-n${inner ? ' dp-in' : ''}${h === st.h ? ' dp-sel' : ''}" style="left:${x}px;top:${y}px" data-h="${h}"${ok ? '' : ' disabled'}>${pad(h)}</button>`;
      }
      const inner = st.h === 0 || st.h > 12, a = (st.h % 12) / 12 * 360;
      hand = `<span class="dp-hand" style="height:${inner ? r2 : R}px;transform:rotate(${a}deg)"></span>`;
    } else {
      for (let m = 0; m < 60; m += 5) {
        const a = m / 60 * 2 * Math.PI, x = c + R * Math.sin(a), y = c - R * Math.cos(a);
        marks += `<button type="button" class="dp-n${m === st.mi ? ' dp-sel' : ''}" style="left:${x}px;top:${y}px" data-m="${m}"${timeOk(st.h, m) ? '' : ' disabled'}>${pad(m)}</button>`;
      }
      if (stepMin() < 5) for (let m = 0; m < 60; m++) { if (m % 5 === 0) continue; const a = m / 60 * 2 * Math.PI, x = c + (R + 2) * Math.sin(a), y = c - (R + 2) * Math.cos(a);
        marks += `<button type="button" class="dp-tick${m === st.mi ? ' dp-sel' : ''}" style="left:${x}px;top:${y}px" data-m="${m}" aria-label="${pad(m)}"${timeOk(st.h, m) ? '' : ' disabled'}></button>`; }
      hand = `<span class="dp-hand" style="height:${R}px;transform:rotate(${st.mi * 6}deg)"></span>`;
    }
    return `${dateLine}<div class="dp-time"><button type="button" class="dp-seg${face === 'h' ? ' dp-on' : ''}" data-face="h" aria-label="${T(5)}">${pad(st.h)}</button><span>:</span><button type="button" class="dp-seg${face === 'm' ? ' dp-on' : ''}" data-face="m" aria-label="${T(6)}">${pad(st.mi)}</button></div>
      <div class="dp-clock"><span class="dp-dot"></span>${hand}${marks}</div>
      <div class="dp-foot">${cur.required ? '<span></span>' : `<button type="button" class="dp-link" data-clear>${T(3)}</button>`}<button type="button" class="dp-ok" data-ok${timeOk(st.h, st.mi) ? '' : ' disabled'}>${T(4)}</button></div>`;
  }
  function bindClock() {
    pop.querySelectorAll('[data-face]').forEach(b => b.onclick = () => { st.face = b.dataset.face; draw(); });
    pop.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { st.h = +b.dataset.h; if (!timeOk(st.h, st.mi)) { const s = stepMin(); st.mi = [...Array(Math.ceil(60 / s))].map((_, i) => i * s).find(m => timeOk(st.h, m)) ?? 0; } st.face = 'm'; draw(); });
    pop.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.mi = +b.dataset.m; draw(); });
    pop.querySelector('[data-back]')?.addEventListener('click', () => { st.view = 'cal'; draw(); });
    pop.querySelector('[data-clear]')?.addEventListener('click', () => commit(''));
    pop.querySelector('[data-ok]')?.addEventListener('click', () => { const t = `${pad(st.h)}:${pad(st.mi)}`; commit(st.k === 'time' ? t : `${st.date}T${t}`); });
    pop.querySelector('.dp-on')?.focus({ preventScroll: true });
  }

  // ---------- arranque: todos los campos de fecha y hora, también los que la web pinta después ----------
  const go = () => { scan(document);
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches?.('input')) enhance(n); else scan(n); } })
      .observe(document.body, { childList: true, subtree: true });
    setInterval(() => document.querySelectorAll('.dp-native').forEach(refresh), 400); // valores puestos desde el código
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
