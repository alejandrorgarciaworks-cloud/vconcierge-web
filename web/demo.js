// Modo demostración (19 dic 2026): para enseñar la plataforma a empleados de hoteles y empresas.
// Se entra por vconcierge.es/#/demo. En este modo la página NO usa la cuenta de nadie ni guarda nada en Supabase:
// - las lecturas públicas (catálogo, categorías…) se hacen sin sesión, como un visitante;
// - todo lo que se crea o cambia (reservas, clientes, servicios…) se guarda solo en este navegador y se borra al salir;
// - los pagos, los PDF, los correos y las funciones del servidor no se ejecutan.
const KEY = 'vc_demo', DB = 'vc_demo_db';
const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }, del: k => { try { sessionStorage.removeItem(k); } catch (e) { /* nada */ } } };
if (/[?&]demo(=|&|$)/.test(location.search) && !/^#\/demo/.test(location.hash)) history.replaceState(null, '', location.pathname + '#/demo');

export const PERSONAS = [
  { key: 'hotel', label: 'Hotel colaborador', desc: 'Recepción o conserjería de un hotel: guarda a sus huéspedes, reserva para ellos y ve sus comisiones.', home: '#/empresa/resumen' },
  { key: 'proveedor', label: 'Empresa proveedora', desc: 'Una empresa de yates: recibe reservas, las confirma, gestiona su catálogo y su facturación.', home: '#/panel/reservas' },
  { key: 'concierge', label: 'Concierge', desc: 'Atiende a sus clientes, sus solicitudes y sus mensajes.', home: '#/concierge/clientes' },
  { key: 'cliente', label: 'Cliente', desc: 'Un viajero que mira el catálogo, reserva y sigue sus reservas.', home: '#/mis-reservas' }];
export const DEMO = PERSONAS.find(p => p.key === ss.get(KEY)) || null;

export function startDemo(key) { ss.set(KEY, key); ss.del(DB); const p = PERSONAS.find(x => x.key === key); location.replace('/' + (p?.home || '#/')); location.reload(); }
export function exitDemo() { ss.del(KEY); ss.del(DB); location.replace('/#/'); location.reload(); }
export function resetDemo() { ss.del(DB); location.reload(); }
export const DEMO_MSG = 'Modo demostración: esto no se hace de verdad. En la plataforma real aquí se cobraría, se enviaría o se generaría el documento.';

const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const U = { cliente: id(101), hotel: id(102), proveedor: id(103), concierge: id(104), g1: id(111), g2: id(112) };
const HOTEL = id(201), PROV = id(202), CONC = id(301);
const S1 = id(401), S2 = id(402), S3 = id(403);
const day = (d, h = 10) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, 0, 0, 0); return x.toISOString(); };
const now = () => new Date().toISOString();
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
const ref = () => 'DEMO-' + Math.random().toString(36).slice(2, 6).toUpperCase();

function svc(i, title, en, price, unit, desc) {
  return { id: i, provider_id: PROV, category_id: 'boats', destination_id: 'ibiza', title_es: title, title_en: en, description_es: desc, description_en: null, zone: 'Marina Ibiza',
    price_from: price, price_unit: unit, currency: 'EUR', capacity: 12, min_units: 1, exclusive: true, booking_mode: 'on_request', extras: [], status: 'published', featured: false,
    commission_pct: null, open_from: '09:00:00', open_to: '20:00:00', cancel_policy: 'standard', deposit_amount: null, required_docs: [], i18n: {}, i18n_stale: false, created_at: now(), updated_at: now() };
}
function bk(n, s, client, status, start, extra = {}) {
  const total = s.price_from, pct = 15, vat = s.vat_pct ?? 21, comm = Math.round(total / (1 + vat / 100) * pct) / 100; // sobre la base sin IVA
  return { id: id(500 + n), ref: 'DEMO-' + (1000 + n), client_id: client.id, service_id: s.id, provider_id: PROV, destination_id: 'ibiza', starts_at: day(start), ends_at: day(start, 18), guests: 6,
    status, mode: 'on_request', price_unit: s.price_unit, unit_price: total, quantity: 1, extras: [], extras_total: 0, total, commission_pct: pct, commission_amount: comm, provider_amount: total - comm,
    currency: 'EUR', client_name: client.name, client_email: client.email, client_phone: '+34 600 000 000', notes: null, source: 'web', created_at: day(-3), updated_at: day(-1),
    discount_amount: 0, referral_amount: 0, credit_used: 0, hotel_markup: 0, hotel_markup_pct: 0, vat_pct: s.vat_pct ?? 21, paid_at: ['paid', 'completed'].includes(status) ? day(-1) : null, ...extra };
}
function seed(key) {
  const T = {};
  const svcs = [svc(S1, 'Yate de 24 metros con tripulación (demo)', '24-metre crewed yacht (demo)', 6500, 'day', 'Ejemplo para la demostración: tres camarotes, capitán, marinero y azafata.'),
    svc(S2, 'Lancha de 12 metros, día completo (demo)', '12-metre speedboat, full day (demo)', 1800, 'day', 'Ejemplo para la demostración: hasta 10 personas, con patrón.'),
    svc(S3, 'Catamarán al atardecer (demo)', 'Sunset catamaran (demo)', 950, 'service', 'Ejemplo para la demostración: tres horas con cava y aperitivo.')];
  T.services = svcs;
  T.organizations = [{ id: PROV, kind: 'provider', trade_name: 'Yates Demo Ibiza', slug: 'yates-demo', status: 'active', destination_id: 'ibiza', description_es: 'Empresa de demostración', created_at: now() },
    { id: HOTEL, kind: 'company', trade_name: 'Hotel Demo Ibiza', slug: 'hotel-demo', status: 'active', destination_id: 'ibiza', description_es: 'Hotel de demostración', created_at: now() }];
  T.organization_private = [{ org_id: HOTEL, legal_name: 'Hotel Demo Ibiza, S.L.', tax_id: 'B00000000', billing_email: 'demo@vconcierge.es', commission_pct: null, referral_pct: 10, invoice_mode: 'platform', rappel_pct: 0, collab_rappel_pct: 0 },
    { org_id: PROV, legal_name: 'Yates Demo Ibiza, S.L.', tax_id: 'B00000001', billing_email: 'demo@vconcierge.es', commission_pct: 15, rappel_pct: 0, collab_rappel_pct: 0, payout_frequency: 'monthly' }];
  const g1 = { id: U.g1, name: 'Sophie Martin', email: 'sophie.demo@example.com' }, g2 = { id: U.g2, name: 'James Taylor', email: 'james.demo@example.com' };
  const me = { cliente: { name: 'Laura Cliente (demo)' }, hotel: { name: 'Recepción Hotel Demo' }, proveedor: { name: 'Marta Yates Demo' }, concierge: { name: 'Carlos Concierge (demo)' } }[key];
  T.profiles = [{ id: U[key], full_name: me.name, email: 'demo@vconcierge.es', phone: '+34 600 000 000', lang: 'es', created_at: now() },
    { id: g1.id, full_name: g1.name, email: g1.email, phone: '+33 600 000 000', lang: 'fr' }, { id: g2.id, full_name: g2.name, email: g2.email, phone: '+44 7700 900000', lang: 'en' }];
  T.user_roles = [{ user_id: U[key], role: 'client' }];
  T.organization_members = [];
  const client = { id: U.cliente, name: 'Laura Cliente (demo)', email: 'demo@vconcierge.es' };
  if (key === 'hotel') {
    T.organization_members.push({ org_id: HOTEL, user_id: U.hotel, member_role: 'owner' }); T.user_roles.push({ user_id: U.hotel, role: 'company' });
    T.company_clients = [
      { id: id(601), org_id: HOTEL, name: 'Sophie', surname: 'Martin', email: g1.email, phone: '+33 600 000 000', lang: 'fr', room: '204', stay_from: day(-2).slice(0, 10), stay_to: day(5).slice(0, 10), guests: 2, created_at: day(-2) },
      { id: id(602), org_id: HOTEL, name: 'James', surname: 'Taylor', email: g2.email, phone: '+44 7700 900000', lang: 'en', room: '312', stay_from: day(0).slice(0, 10), stay_to: day(7).slice(0, 10), guests: 4, created_at: day(0) },
      { id: id(603), org_id: HOTEL, name: 'Familia', surname: 'Rossi', email: 'rossi.demo@example.com', phone: '+39 300 000 0000', lang: 'it', room: 'Suite 1', stay_from: day(3).slice(0, 10), stay_to: day(10).slice(0, 10), guests: 5, created_at: day(-1) }];
    const ref10 = b => ({ ...b, company_id: HOTEL, referral_amount: Math.min(Math.round(b.total / 1.21 * 10) / 100, b.commission_amount / 2) });
    T.bookings = [ref10(bk(1, svcs[0], g1, 'paid', 2, { company_client_id: id(601) })), ref10(bk(2, svcs[2], g2, 'requested', 4, { company_client_id: id(602) })), ref10(bk(3, svcs[1], g1, 'completed', -1, { company_client_id: id(601) }))];
  } else if (key === 'proveedor') {
    T.organization_members.push({ org_id: PROV, user_id: U.proveedor, member_role: 'owner' }); T.user_roles.push({ user_id: U.proveedor, role: 'provider' });
    T.bookings = [bk(1, svcs[0], client, 'requested', 6), bk(2, svcs[1], g2, 'awaiting_payment', 3), bk(3, svcs[2], g1, 'paid', 1), bk(4, svcs[0], g2, 'completed', -6)];
  } else if (key === 'concierge') {
    T.user_roles.push({ user_id: U.concierge, role: 'concierge' });
    T.concierges = [{ id: CONC, user_id: U.concierge, name: 'Carlos Concierge (demo)', kind: 'internal', title_es: 'Concierge en Ibiza', email: 'demo@vconcierge.es', phone: '+34 600 000 000', languages: ['es', 'en', 'fr'], active: true, status: 'active', destination_id: null, created_at: now() }];
    T.client_concierge = [{ client_id: g1.id, concierge_id: CONC, assigned_at: day(-5) }, { client_id: g2.id, concierge_id: CONC, assigned_at: day(-2) }];
    T.bookings = [bk(1, svcs[0], g1, 'paid', 2), bk(2, svcs[2], g2, 'requested', 4)];
    T.requests = [{ id: id(701), ref: 'DEMO-S1', kind: 'custom', status: 'new', client_id: g2.id, destination_id: 'ibiza', name: g2.name, email: g2.email, phone: '+44 7700 900000', lang: 'en', summary: 'Cena para 8 personas el sábado y mesa VIP después', payload: {}, assigned_to: U.concierge, created_at: day(-1), priority: 'normal' },
      { id: id(702), ref: 'DEMO-S2', kind: 'custom', status: 'in_progress', client_id: g1.id, destination_id: 'ibiza', name: g1.name, email: g1.email, phone: '+33 600 000 000', lang: 'fr', summary: 'Chófer del aeropuerto a la villa para 4 personas', payload: {}, assigned_to: U.concierge, created_at: day(-2), priority: 'normal' }];
    T.concierge_messages = [{ id: id(801), concierge_id: CONC, client_id: g1.id, body: 'Bonjour Carlos, ¿podemos cambiar la hora del barco a las 11?', sender_role: 'client', created_at: day(-1) },
      { id: id(802), concierge_id: CONC, client_id: g1.id, body: 'Claro, Sophie. Lo confirmo con la empresa y te escribo.', sender_role: 'concierge', created_at: day(-1, 11) }];
  } else {
    T.bookings = [bk(1, svcs[0], client, 'paid', 5), bk(2, svcs[2], client, 'requested', 8)];
  }
  return { t: T, del: {} };
}

// ===== Base de datos en memoria =====
let db = null;
const load = () => { if (db) return db; try { db = JSON.parse(ss.get(DB) || 'null'); } catch (e) { db = null; } if (!db) { db = seed(DEMO.key); save(); } return db; };
const save = () => ss.set(DB, JSON.stringify(db));
const rows = t => (load().t[t] ||= []);
const deleted = t => new Set(load().del[t] || []);
const keyOf = r => r.id ?? (r.org_id && r.user_id ? r.org_id + '/' + r.user_id : r.org_id ?? (r.client_id && r.concierge_id ? r.client_id + '/' + r.concierge_id : r.user_id ? r.user_id + '/' + (r.role || r.service_id || r.plan_id || '') : JSON.stringify(r)));

const cmp = (a, b) => { if (a == null) return b == null ? 0 : -1; if (b == null) return 1; const na = Number(a), nb = Number(b); return !isNaN(na) && !isNaN(nb) && typeof a !== 'boolean' ? na - nb : String(a).localeCompare(String(b)); };
const like = (v, pat, ci) => { const re = new RegExp('^' + String(pat).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/\*/g, '.*') + '$', ci ? 'i' : ''); return re.test(String(v ?? '')); };
const val = (r, c) => c.includes('->') ? undefined : r[c];
function test(r, op, c, v) {
  const x = val(r, c);
  if (x === undefined && c.includes('->')) return true;
  switch (op) {
    case 'eq': return x != null && String(x) === String(v);
    case 'neq': return String(x) !== String(v);
    case 'gt': return x != null && cmp(x, v) > 0;
    case 'gte': return x != null && cmp(x, v) >= 0;
    case 'lt': return x != null && cmp(x, v) < 0;
    case 'lte': return x != null && cmp(x, v) <= 0;
    case 'in': { const arr = Array.isArray(v) ? v : String(v).replace(/^\(|\)$/g, '').split(',').map(s => s.replace(/^"|"$/g, '')); return arr.map(String).includes(String(x)); }
    case 'is': return v === null || v === 'null' ? x == null : String(x) === String(v);
    case 'like': return like(x, v, false);
    case 'ilike': return like(x, v, true);
    case 'cs': case 'contains': { const need = typeof v === 'string' ? v.replace(/^\{|\}$/g, '').split(',').filter(Boolean) : v; if (Array.isArray(need)) return Array.isArray(x) && need.every(n => x.map(String).includes(String(n))); return x && typeof x === 'object' && Object.entries(need || {}).every(([k, w]) => JSON.stringify(x[k]) === JSON.stringify(w)); }
    case 'ov': case 'overlaps': { const need = typeof v === 'string' ? v.replace(/^\{|\}$/g, '').split(',') : v; return Array.isArray(x) && need.some(n => x.map(String).includes(String(n))); }
    default: return true;
  }
}
// «a.eq.1,b.in.(x,y),and(c.gt.2,d.is.null)»
function splitTop(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } if (cur) out.push(cur); return out; }
function orTest(r, s, all = false) {
  const parts = splitTop(s).map(p => p.trim()).filter(Boolean);
  const one = p => {
    const m = p.match(/^(and|or)\((.*)\)$/); if (m) return orTest(r, m[2], m[1] === 'and');
    const [c, ...rest] = p.split('.'); let neg = false, op = rest.shift(); if (op === 'not') { neg = true; op = rest.shift(); }
    const res = test(r, op, c, rest.join('.')); return neg ? !res : res;
  };
  return all ? parts.every(one) : parts.some(one);
}

class Query {
  constructor(real, table) { this.real = real; this.table = table; this.ops = []; this.act = 'select'; this.cols = '*'; this.opts = {}; this.one = null; this.sel = false; }
  _f(m, a) { this.ops.push([m, a]); return this; }
  select(cols = '*', opts = {}) { if (this.act === 'select') { this.cols = cols; this.opts = opts || {}; } else this.sel = true; return this; }
  insert(v, o) { this.act = 'insert'; this.val = v; this.o = o; return this; }
  upsert(v, o) { this.act = 'upsert'; this.val = v; this.o = o || {}; return this; }
  update(v) { this.act = 'update'; this.val = v; return this; }
  delete() { this.act = 'delete'; return this; }
  single() { this.one = 'single'; return this; }
  maybeSingle() { this.one = 'maybe'; return this; }
  csv() { return this; } returns() { return this; } abortSignal() { return this; } throwOnError() { return this; }
  eq(c, v) { return this._f('eq', [c, v]); } neq(c, v) { return this._f('neq', [c, v]); } gt(c, v) { return this._f('gt', [c, v]); } gte(c, v) { return this._f('gte', [c, v]); }
  lt(c, v) { return this._f('lt', [c, v]); } lte(c, v) { return this._f('lte', [c, v]); } in(c, v) { return this._f('in', [c, v]); } is(c, v) { return this._f('is', [c, v]); }
  like(c, v) { return this._f('like', [c, v]); } ilike(c, v) { return this._f('ilike', [c, v]); } contains(c, v) { return this._f('contains', [c, v]); } overlaps(c, v) { return this._f('overlaps', [c, v]); }
  containedBy() { return this; }
  match(o) { Object.entries(o).forEach(([c, v]) => this._f('eq', [c, v])); return this; }
  not(c, op, v) { return this._f('not', [c, op, v]); }
  or(s, o) { return o?.foreignTable || o?.referencedTable ? this : this._f('or', [s]); }
  filter(c, op, v) { return this._f('filter', [c, op, v]); }
  textSearch() { return this; }
  order(c, o = {}) { if (o.foreignTable || o.referencedTable) return this; return this._f('order', [c, o]); }
  limit(n, o = {}) { if (o.foreignTable || o.referencedTable) return this; return this._f('limit', [n]); }
  range(a, b) { return this._f('range', [a, b]); }
  then(ok, ko) { return this.run().then(ok, ko); }
  catch(ko) { return this.run().catch(ko); }
  finally(f) { return this.run().finally(f); }
  pass(r) {
    for (const [m, a] of this.ops) {
      if (['order', 'limit', 'range'].includes(m)) continue;
      if (m === 'or') { if (!orTest(r, a[0])) return false; }
      else if (m === 'not') { if (test(r, a[1], a[0], a[2])) return false; }
      else if (m === 'filter') { if (!test(r, a[1], a[0], a[2])) return false; }
      else if (!test(r, m, a[0], a[1])) return false;
    }
    return true;
  }
  async realRows() {
    if (DEMO_ONLY.has(this.table)) return [];
    try {
      let b = this.real.from(this.table).select(this.cols, this.opts.count ? { count: this.opts.count } : undefined);
      for (const [m, a] of this.ops) if (!['limit', 'range'].includes(m) && typeof b[m] === 'function') b = b[m](...a);
      const { data, error } = await b.limit(1000);
      return error || !Array.isArray(data) ? [] : data;
    } catch (e) { return []; }
  }
  async matched() {
    const dl = deleted(this.table), mem = rows(this.table), mk = new Set(mem.map(keyOf));
    const real = (await this.realRows()).filter(r => !mk.has(keyOf(r)) && !dl.has(keyOf(r)));
    return real.concat(mem.filter(r => this.pass(r)));
  }
  shape(list) {
    for (const [m, a] of this.ops) if (m === 'order') { const [c, o] = a, asc = o.ascending !== false, nf = o.nullsFirst; list.sort((x, y) => { const vx = x[c], vy = y[c]; if (vx == null || vy == null) { if (vx == vy) return 0; return (vx == null) === (nf ?? !asc) ? -1 : 1; } return asc ? cmp(vx, vy) : cmp(vy, vx); }); }
    const multi = this.ops.filter(o => o[0] === 'order'); if (multi.length > 1) { list.sort((x, y) => { for (const [, [c, o]] of multi) { const d = o.ascending !== false ? cmp(x[c], y[c]) : cmp(y[c], x[c]); if (d) return d; } return 0; }); }
    const rg = this.ops.find(o => o[0] === 'range'); if (rg) list = list.slice(rg[1][0], rg[1][1] + 1);
    const lm = this.ops.find(o => o[0] === 'limit'); if (lm) list = list.slice(0, lm[1][0]);
    return list;
  }
  out(list) {
    if (this.one) { if (!list.length) return this.one === 'single' ? { data: null, error: { message: 'No encontrado', code: 'PGRST116' } } : { data: null, error: null }; return { data: list[0], error: null }; }
    return { data: list, error: null, count: list.length };
  }
  async run() {
    if (this._r) return this._r;
    return (this._r = this.exec());
  }
  async exec() {
    const t = this.table;
    if (this.act === 'select') { const list = this.shape(await this.matched()); if (this.opts.head) return { data: null, error: null, count: list.length }; return this.out(list); }
    if (this.act === 'insert' || this.act === 'upsert') {
      const arr = (Array.isArray(this.val) ? this.val : [this.val]).map(r => ({ ...(r.id || NOID.has(t) ? {} : { id: uuid() }), created_at: now(), ...r }));
      const mem = rows(t);
      for (const r of arr) {
        if (t === 'bookings' && !r.ref) r.ref = ref();
        const conflict = this.act === 'upsert' ? (this.o?.onConflict ? this.o.onConflict.split(',').map(s => s.trim()) : null) : null;
        const i = mem.findIndex(x => conflict ? conflict.every(c => String(x[c]) === String(r[c])) : keyOf(x) === keyOf(r));
        if (i >= 0) mem[i] = { ...mem[i], ...r }; else mem.push(r);
      }
      save(); return this.out(arr);
    }
    const hit = await this.matched();
    const mem = rows(t);
    if (this.act === 'update') {
      const done = hit.map(r => { const n = { ...r, ...this.val, updated_at: now() }; const i = mem.findIndex(x => keyOf(x) === keyOf(r)); if (i >= 0) mem[i] = n; else mem.push(n); return n; });
      save(); return this.out(done);
    }
    if (this.act === 'delete') {
      const ks = new Set(hit.map(keyOf)); db.t[t] = mem.filter(x => !ks.has(keyOf(x)));
      db.del[t] = [...new Set([...(db.del[t] || []), ...ks])]; save(); return this.out(hit);
    }
    return { data: null, error: null };
  }
}
// Tablas que en la demostración vienen solo de la memoria: así nunca se ven datos reales de personas o empresas.
const DEMO_ONLY = new Set(['payout_accounts', 'company_bank', 'bookings', 'profiles', 'user_roles', 'organization_members', 'organization_private', 'company_clients', 'concierges', 'client_concierge', 'requests', 'concierge_messages',
  'messages', 'memberships', 'member_credit', 'invoices', 'payouts', 'favorites', 'plan_favorites', 'cart_items', 'trips', 'planner_trips', 'planner_items', 'proposals', 'proposal_items', 'booking_events',
  'booking_documents', 'booking_handover', 'support_tickets', 'support_messages', 'office_threads', 'office_messages', 'org_collections', 'collection_services', 'collection_fees', 'org_invites', 'employees',
  'sales_reps', 'crm_accounts', 'crm_activities', 'crm_contracts', 'opportunities', 'job_applications', 'ethics_reports', 'ethics_messages', 'billing_settings', 'billing_alerts', 'ops_alerts', 'ticket_orders', 'tickets',
  'reviews', 'review_reports', 'service_views', 'concierge_offers', 'concierge_private', 'payouts', 'rappel_settlements', 'collab_rappels', 'featured_purchases', 'e_signatures', 'emp_documents', 'emp_signatures',
  'expenses', 'hr_requests', 'leave_requests', 'shifts', 'shift_swaps', 'time_entries', 'time_corrections', 'lm_alerts', 'lm_alert_hits', 'lm_log', 'announcement_reads', 'course_completions', 'plan_rescues',
  'ses_communications', 'service_arrival', 'availability_blocks', 'service_prices', 'waitlist', 'job_mail_queue', 'last_minute_offers', 'events', 'ticket_types', 'promo_codes', 'city_messages', 'hr_settings', 'holidays']);
const NOID = new Set(['organization_members', 'user_roles', 'organization_private', 'client_concierge', 'org_collections', 'favorites', 'plan_favorites', 'billing_settings', 'concierge_private', 'hr_settings']);

// ===== Funciones de la base de datos =====
// Solo se piden al servidor las que únicamente leen (comprobado en la base el 19 dic); el resto se simula aquí.
const READ_RPC = new Set(['booking_undo_check', 'busy_ranges', 'cancel_quote', 'check_promo', 'client_tiers', 'collection_by_slug', 'esign_verify', 'invoice_chain_check', 'partner_name', 'planner_shared',
  'push_public_key', 'refund_fee_quote', 'similar_available', 'ticket_availability', 'waitlist_full']);
const memSvc = idv => rows('services').find(s => s.id === idv);
async function quote(real, a) {
  const s = memSvc(a.p_service_id);
  if (!s) { const { data } = await real.rpc('quote_booking', a); return data?.[0] || null; }
  const h = Math.max(1, (new Date(a.p_ends_at) - new Date(a.p_starts_at)) / 36e5), qty = { night: Math.max(1, Math.round(h / 24)), day: Math.max(1, Math.ceil(h / 24)), hour: Math.ceil(h), person: a.p_guests || 1 }[s.price_unit] || 1;
  return { unit_price: s.price_from, quantity: qty, extras: [], extras_total: 0, total: s.price_from * qty, currency: 'EUR' };
}
const RPC = {
  async quote_booking(real, a) { const r = await quote(real, a); return r ? [r] : []; },
  async create_booking(real, a) {
    const q0 = await quote(real, a); if (!q0) throw new Error('No se ha podido calcular el precio de la demostración');
    let s = memSvc(a.p_service_id); if (!s) { const { data } = await real.from('services').select('*').eq('id', a.p_service_id).maybeSingle(); s = data || {}; }
    const pct = Number(s.commission_pct) || 15, vat = Number(s.vat_pct ?? 21), comm = Math.round(q0.total / (1 + vat / 100) * pct) / 100, me = rows('profiles').find(p => p.id === U[DEMO.key]) || {};
    const cc = a.p_company_client_id ? rows('company_clients').find(c => c.id === a.p_company_client_id) : null;
    const b = { id: uuid(), ref: ref(), client_id: cc ? null : U[DEMO.key], service_id: a.p_service_id, provider_id: s.provider_id, destination_id: 'ibiza', starts_at: a.p_starts_at, ends_at: a.p_ends_at,
      guests: a.p_guests || 1, status: s.booking_mode === 'instant' ? 'awaiting_payment' : 'requested', mode: s.booking_mode || 'on_request', price_unit: s.price_unit, unit_price: q0.unit_price, quantity: q0.quantity,
      extras: [], extras_total: 0, total: q0.total, commission_pct: pct, commission_amount: comm, provider_amount: q0.total - comm, vat_pct: vat, currency: 'EUR',
      client_name: cc ? `${cc.name} ${cc.surname || ''}`.trim() : me.full_name, client_email: cc ? cc.email : me.email, client_phone: cc ? cc.phone : me.phone, notes: a.p_notes, source: 'demo',
      company_id: DEMO.key === 'hotel' ? HOTEL : null, company_client_id: cc?.id || null, referral_amount: DEMO.key === 'hotel' ? Math.min(Math.round(q0.total / (1 + vat / 100) * 10) / 100, comm / 2) : 0,
      discount_amount: 0, credit_used: 0, hotel_markup: 0, created_at: now(), updated_at: now() };
    rows('bookings').push(b); save(); return b;
  },
  async set_booking_status(real, a) { const b = rows('bookings').find(x => x.id === a.p_booking_id); if (b) { b.status = a.p_status; b.updated_at = now(); if (a.p_status === 'cancelled') b.cancelled_at = now(); if (a.p_status === 'paid') b.paid_at = now(); save(); } return b || null; },
  async org_account() { return [{ disabled_sections: [], manager_name: 'Gestor de cuenta (demo)', manager_email: null, manager_phone: null }]; },
  async my_collection() { return null; },
  async my_membership() { return []; },
  async pay_gateway() { return 'stripe'; },
  async log_signin() { return null; }
};

const fakeChannel = () => { const c = { on: () => c, subscribe: () => c, unsubscribe: async () => 'ok', send: async () => 'ok' }; return c; };
export function demoClient(real) {
  const user = { id: U[DEMO.key], email: 'demo@vconcierge.es', app_metadata: {}, user_metadata: {}, aud: 'authenticated', created_at: now() };
  const session = { access_token: 'demo', token_type: 'bearer', user, expires_at: 9999999999 };
  const no = async () => ({ data: null, error: { message: 'En el modo demostración no se puede cambiar la cuenta. Para salir, pulsa «Salir de la demostración».' } });
  return {
    from: t => new Query(real, t),
    rpc: (name, args = {}) => {
      const p = (async () => {
        try {
          if (RPC[name]) return { data: await RPC[name](real, args), error: null };
          if (READ_RPC.has(name)) return await real.rpc(name, args);
          return { data: [], error: null };
        } catch (e) { return { data: null, error: { message: e.message || String(e) } }; }
      })();
      const w = { then: (a, b) => p.then(a, b), catch: f => p.catch(f), finally: f => p.finally(f), single: () => w, maybeSingle: () => w, select: () => w };
      return w;
    },
    functions: { invoke: async () => ({ data: null, error: { message: DEMO_MSG } }) },
    storage: { from: b => ({ upload: async path => ({ data: { path }, error: null }), remove: async () => ({ data: [], error: null }), getPublicUrl: p => real.storage.from(b).getPublicUrl(p),
      createSignedUrl: async () => ({ data: null, error: { message: DEMO_MSG } }), createSignedUrls: async () => ({ data: [], error: null }), list: async () => ({ data: [], error: null }), download: async () => ({ data: null, error: { message: DEMO_MSG } }) }) },
    channel: () => fakeChannel(), removeChannel: async () => 'ok', removeAllChannels: async () => [],
    auth: {
      getSession: async () => ({ data: { session }, error: null }), getUser: async () => ({ data: { user }, error: null }), refreshSession: async () => ({ data: { session, user }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => { exitDemo(); return { error: null }; },
      signInWithPassword: no, signUp: no, signInWithOtp: no, signInWithOAuth: no, resetPasswordForEmail: no, updateUser: no, verifyOtp: no,
      mfa: { getAuthenticatorAssuranceLevel: async () => ({ data: { currentLevel: 'aal1', nextLevel: 'aal1' }, error: null }), listFactors: async () => ({ data: { all: [], totp: [] }, error: null }),
        enroll: no, challenge: no, verify: no, challengeAndVerify: no, unenroll: no }
    }
  };
}

// Franja fija arriba: siempre se ve que es una demostración, con la persona elegida y la salida.
export function demoBar() {
  if (!DEMO || document.getElementById('demo-bar')) return;
  const st = document.createElement('style');
  st.textContent = '#demo-bar{position:sticky;top:0;z-index:9999;background:#D4AF5F;color:#0B0A08;font:600 14px/1.3 system-ui,sans-serif;padding:8px 14px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;text-align:center}#demo-bar a,#demo-bar button{color:#0B0A08;background:transparent;border:1px solid #0B0A08;border-radius:999px;padding:3px 12px;font:inherit;cursor:pointer;text-decoration:none}';
  const d = document.createElement('div'); d.id = 'demo-bar'; d.setAttribute('role', 'status');
  d.innerHTML = `<span>Modo demostración · ${DEMO.label} · nada de lo que hagas se guarda ni llega a nadie</span><a href="#/demo">Cambiar de perfil</a><button type="button" data-r>Empezar de nuevo</button><button type="button" data-x>Salir de la demostración</button>`;
  d.querySelector('[data-r]').onclick = resetDemo; d.querySelector('[data-x]').onclick = exitDemo;
  document.head.appendChild(st); document.body.prepend(d);
}
