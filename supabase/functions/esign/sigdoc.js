// V Concierge · Textos de los contratos y PDF firmado (documento + hoja de firma con las pruebas).
// Sin dependencias propias: recibe pdf-lib y el generador de QR. Contratos en español o inglés.
// 18 dic (v17): rappel estándar por tramos 1/2/3 % (el % fijo es la excepción pactada), rappel de colaborador a medias
// (la mitad del que paga cada proveedor). 19 dic (v18): comisiones sobre el importe sin IVA; y comisión de colaboradores: 10 % estándar con tope de la mitad de la ganancia neta;
// 50 % neto con colección privada activa o para colaboradores externos.

const fd = (lang, s) => new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { timeZone: 'Europe/Madrid', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(s));
const fday = (lang, s) => new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { timeZone: 'Europe/Madrid', dateStyle: 'long' }).format(new Date(s + 'T12:00:00Z'));
const POL = { es: { standard: 'Estándar', moderate: 'Moderada', strict: 'Estricta', last_minute: 'Last minute' }, en: { standard: 'Standard', moderate: 'Moderate', strict: 'Strict', last_minute: 'Last minute' } };
// Importes con punto de millar (7.500,00 en español; 7,500.00 en inglés) (15 dic)
const n2 = (x, lang = 'es') => { const o = { minimumFractionDigits: 2, maximumFractionDigits: 2 }, l = lang === 'es' ? 'es-ES' : 'en-GB';
  try { return new Intl.NumberFormat(l, { ...o, useGrouping: 'always' }).format(Number(x || 0)); } catch { return new Intl.NumberFormat(l, o).format(Number(x || 0)); } };
// Importes enteros con punto de millar (50.000 / 50,000) y porcentajes (1,5 / 1.5) (16 dic)
const n0 = (x, lang = 'es') => { const l = lang === 'es' ? 'es-ES' : 'en-GB';
  try { return new Intl.NumberFormat(l, { maximumFractionDigits: 0, useGrouping: 'always' }).format(Number(x || 0)); } catch { return new Intl.NumberFormat(l, { maximumFractionDigits: 0 }).format(Number(x || 0)); } };
const pc = (x, lang = 'es') => new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', { maximumFractionDigits: 2 }).format(Number(x || 0));

// Escala estándar de rappel (18 dic): 1 % desde 50.000 €, 2 % desde 150.000 €, 3 % desde 300.000 €
const STD_TIERS = [[50000, 1], [150000, 2], [300000, 3]];

// Cláusula de rappel anual por volumen (16 dic): solo contratos de proveedores
function rappelClause(r, lang, num) {
  if (!r || !Array.isArray(r.tiers) || !r.tiers.length) r = { mode: 'standard', tiers: STD_TIERS, plus: 0, plus_from: 0 };
  const en = lang !== 'es', tiers = r.tiers.filter(t => Array.isArray(t) && t.length >= 2).sort((a, b) => a[0] - b[0]);
  const flat = tiers.length === 1 && Number(tiers[0][0]) === 0;
  const scale = flat ? (en ? `${pc(tiers[0][1], lang)} % of all net sales of the year` : `${pc(tiers[0][1], lang)} % de todas las ventas netas del año`) : tiers.length ? tiers.map(([from, p]) => en ? `from ${n0(from, lang)} EUR, ${pc(p, lang)} %` : `desde ${n0(from, lang)} €, ${pc(p, lang)} %`).join('; ') : (en ? 'no tiers' : 'sin tramos');
  const plus = Number(r.plus || 0), pf = Number(r.plus_from || 0);
  const plusTxt = plus > 0 ? (en ? `, plus ${pc(plus, lang)} additional percentage point(s)${pf > 0 ? ` once annual sales reach ${n0(pf, lang)} EUR` : ' in every tier'}`
    : `, más ${pc(plus, lang)} punto(s) adicional(es)${pf > 0 ? ` cuando la venta anual alcance ${n0(pf, lang)} €` : ' en todos los tramos'}`) : '';
  const origin = r.mode === 'standard' ? (en ? (flat ? 'rebate agreed with this provider as an exception to the standard scale' : 'V Concierge standard scale') : (flat ? 'rappel pactado con este proveedor como excepción a la escala estándar' : 'escala estándar de V Concierge'))
    : (en ? 'the rebate scale that the provider already applies to its intermediaries, which V Concierge adopts' : 'la escala de rappel que el proveedor ya aplica a sus intermediarios, que V Concierge adopta');
  const below = !flat && tiers.length && Number(tiers[0][0]) > 0 ? (en ? ` Below ${n0(tiers[0][0], lang)} EUR no rebate is due.` : ` Por debajo de ${n0(tiers[0][0], lang)} € no hay rappel.`) : '';
  return en
    ? `${num}. Annual volume rebate (rappel). In addition to the commission, the provider pays V Concierge a rebate on its net sales of each calendar year made through the platform (amount of completed bookings, excluding VAT and excluding cancelled or refunded bookings). ${flat ? 'Amount' : 'Scale'} (${origin}): ${scale}${plusTxt}.${below}${flat ? '' : ' When a tier is reached, its percentage applies to all sales of that year.'} After the year ends, V Concierge makes the calculation available in the provider's dashboard with the detail of the bookings; the provider has 15 days to review it, after which it is deemed accepted. The rebate is invoiced with its VAT and deducted from the following monthly settlements until it is covered; if there are not enough settlements in the next 3 months, the provider pays the remaining amount within 30 days of the invoice.${flat ? '' : ' In the first year and in the year the agreement ends, the tiers are reduced in proportion to the months in force.'}`
    : `${num}. Rappel anual por volumen. Además de la comisión, el proveedor abona a V Concierge un rappel sobre sus ventas netas de cada año natural hechas a través de la plataforma (importe de las reservas completadas, sin IVA y sin las canceladas o devueltas). ${flat ? 'Importe' : 'Escala'} (${origin}): ${scale}${plusTxt}.${below}${flat ? '' : ' Al alcanzar un tramo, su porcentaje se aplica a todas las ventas de ese año.'} Al terminar el año, V Concierge pone el cálculo a disposición del proveedor en su panel, con el detalle de las reservas; el proveedor tiene 15 días para revisarlo y, pasado ese plazo, se entiende conforme. El rappel se factura con su IVA y se descuenta de las liquidaciones mensuales siguientes hasta cubrirlo; si en los 3 meses siguientes no hay liquidaciones suficientes, el proveedor paga lo pendiente en los 30 días siguientes a la factura.${flat ? '' : ' El primer año y el año en que termine el contrato, los tramos se reducen en proporción a los meses de vigencia.'}`;
}

// Rappel de colaborador (17 dic; a medias desde el 18 dic): solo contratos de empresas colaboradoras
function collabRappelClause(pct, lang, num) {
  const fixed = pct != null && pct !== '' && !Number.isNaN(Number(pct));
  const es = fixed ? `un rappel del ${pc(pct, lang)} % de las ventas netas` : 'la mitad del rappel que V Concierge cobra por las ventas netas';
  const en = fixed ? `a rebate of ${pc(pct, lang)} % of the net sales` : "half of the rebate that V Concierge receives on the net sales";
  return lang !== 'es'
    ? `${num}. Annual collaborator rebate. In addition to its commission, V Concierge pays the company ${en} that the company's clients made with each provider in the calendar year through the platform (completed bookings, excluding VAT and excluding cancelled or refunded bookings). It is calculated separately for each provider, it is paid out of the annual rebate that V Concierge receives from that provider and never exceeds it. After the year ends, V Concierge shows the calculation in the company's dashboard and pays each amount within 30 days of receiving the rebate from the provider concerned. If a provider does not pay its rebate, nothing is owed for that provider.`
    : `${num}. Rappel anual de colaborador. Además de su comisión, V Concierge abona a la empresa ${es} que sus clientes hicieron con cada proveedor en el año natural a través de la plataforma (reservas completadas, sin IVA y sin las canceladas o devueltas). Se calcula por separado para cada proveedor, sale del rappel anual que V Concierge cobra a ese proveedor y nunca lo supera. Al terminar el año, V Concierge muestra el cálculo en el panel de la empresa y paga cada importe en los 30 días siguientes a cobrar el rappel del proveedor correspondiente. Si un proveedor no paga su rappel, no se debe nada por ese proveedor.`;
}

// Texto exacto que se firma (su huella SHA-256 queda en la hoja de firma)
export function docText(kind, lang, d) {
  const en = lang !== 'es';
  if (kind === 'rental') {
    const b = d.b;
    return en ? `RENTAL AGREEMENT · ${b.ref}
Provider: ${d.provName || 'the provider'}, through V Concierge.
Client: ${b.client_name} (${b.client_email}).
Service: ${d.svcName}. From ${fd(lang, b.starts_at)} to ${fd(lang, b.ends_at)}. Guests: ${b.guests || '-'}.
Price: ${n2(b.total, 'en')} EUR. Security deposit: ${n2(b.deposit_amount, 'en')} EUR, held on the card (not charged) and released after the return if there is no damage.
1. The client receives the service in good condition and returns it in the same condition, with the same fuel level where applicable.
2. Damage, missing items, fines or extra cleaning caused during the rental may be charged against the deposit, with the reason and evidence (photos at delivery and return).
3. Only the people declared may use the service. Drivers or skippers must hold a valid licence.
4. Cancellation follows the policy of the booking (${POL.en[b.cancel_policy || 'standard']}).
5. The client has read the service conditions and accepts them.`
      : `CONTRATO DE ALQUILER · ${b.ref}
Proveedor: ${d.provName || 'el proveedor'}, a través de V Concierge.
Cliente: ${b.client_name} (${b.client_email}).
Servicio: ${d.svcName}. Desde ${fd(lang, b.starts_at)} hasta ${fd(lang, b.ends_at)}. Personas: ${b.guests || '-'}.
Precio: ${n2(b.total, 'es')} €. Fianza: ${n2(b.deposit_amount, 'es')} €, retenida en la tarjeta (no se cobra) y liberada tras la devolución si no hay daños.
1. El cliente recibe el servicio en buen estado y lo devuelve en el mismo estado y, si aplica, con el mismo nivel de combustible.
2. Los daños, faltas, multas o limpieza extra causados durante el alquiler se podrán cobrar de la fianza, con el motivo y las pruebas (fotos en la entrega y la devolución).
3. Solo pueden usar el servicio las personas declaradas. Conductores o patrones con licencia en vigor.
4. La cancelación sigue la política de la reserva (${POL.es[b.cancel_policy || 'standard']}).
5. El cliente ha leído las condiciones del servicio y las acepta.`;
  }
  if (kind === 'partner') {
    const c = d.c, o = d.org, p = d.priv || {}, prov = o.kind === 'provider';
    const who = [p.legal_name || o.trade_name, p.tax_id ? (en ? `Tax ID ${p.tax_id}` : `CIF/NIF ${p.tax_id}`) : '', p.address].filter(Boolean).join(', ');
    const term = en ? `from ${fday(lang, c.starts_on)}${c.ends_on ? ` to ${fday(lang, c.ends_on)}` : ', with no end date'}` : `desde el ${fday(lang, c.starts_on)}${c.ends_on ? ` hasta el ${fday(lang, c.ends_on)}` : ', por tiempo indefinido'}`;
    const disc = Number(c.client_discount_pct || 0), refPct = Number(c.referral_pct ?? p.referral_pct ?? 10);
    const mode = p.referral_mode || 'half';
    const money = prov
      ? (en ? `V Concierge commission: ${Number(c.commission_pct)} % of the amount excluding VAT of each booking made through the platform (price ÷ (1 + the service's VAT rate)); it is never calculated on the VAT. It is deducted, together with the VAT on the commission, in the monthly settlement.`
        : `Comisión de V Concierge: ${Number(c.commission_pct)} % del importe sin IVA de cada reserva hecha a través de la plataforma (precio ÷ (1 + tipo de IVA del servicio)); nunca se calcula sobre el IVA. Se descuenta, junto con el IVA de la comisión, en la liquidación mensual.`)
      : mode === 'pct'
        ? (en ? `Discount for the company's clients: ${disc} %. Commission for the company on bookings made for its clients: ${refPct} % of the amount excluding VAT, never more than half of V Concierge's net earnings on that booking, paid in the monthly settlement.`
          : `Descuento para los clientes de la empresa: ${disc} %. Comisión para la empresa por las reservas de sus clientes: ${refPct} % del importe sin IVA, nunca más de la mitad de la ganancia neta de V Concierge en esa reserva, que se abona en la liquidación mensual.`)
        : mode === 'thirds'
        ? (en ? `Discount for the company's clients: ${disc} %. Commission for the company: one third of V Concierge's net earnings on each booking of its clients (V Concierge's commission, less the discount to its clients and the payment provider's fee), shared in equal parts with V Concierge and, where applicable, the external concierge. Paid in the monthly settlement.`
          : `Descuento para los clientes de la empresa: ${disc} %. Comisión para la empresa: un tercio de la ganancia neta de V Concierge en cada reserva de sus clientes (la comisión de V Concierge, menos el descuento a sus clientes y la comisión de la pasarela de pago), a partes iguales con V Concierge y, en su caso, con el concierge externo. Se abona en la liquidación mensual.`)
        : mode === 'external'
        ? (en ? `Discount for the company's clients: ${disc} %. Commission for the company: 50 % of V Concierge's net earnings on each booking of its clients, that is, V Concierge's commission less the discount to its clients and the payment provider's fee. Paid in the monthly settlement, with the detail of each booking.`
          : `Descuento para los clientes de la empresa: ${disc} %. Comisión para la empresa: el 50 % de la ganancia neta de V Concierge en cada reserva de sus clientes, es decir, la comisión de V Concierge menos el descuento a sus clientes y la comisión de la pasarela de pago. Se abona en la liquidación mensual, con el detalle de cada reserva.`)
        : (en ? `Discount for the company's clients: ${disc} %. Commission for the company on bookings of V Concierge's catalogue made for its clients: ${refPct} % of the amount excluding VAT of each booking, never more than half of V Concierge's net earnings on that booking (V Concierge's commission, less the discount to its clients and the payment provider's fee). While the company has an active private-collection subscription, it receives instead 50 % of those net earnings. Paid in the monthly settlement, with the detail of each booking.`
          : `Descuento para los clientes de la empresa: ${disc} %. Comisión para la empresa por las reservas del catálogo de V Concierge que haga para sus clientes: ${refPct} % del importe sin IVA de cada reserva, nunca más de la mitad de la ganancia neta de V Concierge en esa reserva (la comisión de V Concierge, menos el descuento a sus clientes y la comisión de la pasarela de pago). Mientras la empresa tenga activa la suscripción de colección privada, recibe en su lugar el 50 % de esa ganancia neta. Se abona en la liquidación mensual, con el detalle de cada reserva.`);
    const p1 = en ? (prov ? 'the provider' : 'the company') : (prov ? 'el proveedor' : 'la empresa');
    const P1 = p1.charAt(0).toUpperCase() + p1.slice(1);
    const de1 = prov ? 'del proveedor' : 'de la empresa', a1 = prov ? 'al proveedor' : 'a la empresa';
    // Los proveedores llevan la cláusula 6 de rappel y las siguientes se numeran a continuación (16 dic)
    const rap = prov ? rappelClause(c.rappel && Array.isArray(c.rappel.tiers) && c.rappel.tiers.length ? c.rappel
        : (p.rappel_pct != null ? { mode: 'standard', tiers: [[0, Number(p.rappel_pct)]], plus: 0, plus_from: 0 } : null), lang, 6)
      : collabRappelClause(p.collab_rappel_pct, lang, 6);
    let k = rap ? 7 : 6; const nx = () => k++;
    const lines = en ? [
      `COLLABORATION AGREEMENT · ${c.id.slice(0, 8).toUpperCase()}`,
      `Between V Concierge ("the platform") and ${who} ("${p1}"), trading as ${o.trade_name}.`,
      `Term: ${term}.`, money,
      prov ? `1. ${P1} publishes its services on the platform with accurate information, final prices and up-to-date availability, and confirms or rejects each booking request.`
        : `1. ${P1} books services on the platform for its clients and gives them accurate information about each booking.`,
      prov ? `2. ${P1} provides each service as described, with the licences, insurance and permits required by law, and is responsible for it towards the client.`
        : `2. ${P1} is responsible for the data it enters about its clients and for having their consent to share it with the providers.`,
      `3. Cancellations and refunds follow the cancellation policy of each booking shown to the client before paying.`,
      prov ? `4. If ${p1} cancels a booking that has already been paid, the client gets everything back and the cost of refunding the payment (the fee kept by the payment provider) is borne by ${p1} and deducted from its monthly settlement. If the deductions of a month exceed what is owed to ${p1}, the difference is deducted from the following settlements or, if there are none in the next 3 months, paid by ${p1} within 30 days of the invoice.`
        : `4. If ${p1} cancels a booking that has already been paid, the cost of refunding the payment (the fee kept by the payment provider) is deducted from the amount refunded, unless the refund goes to the V Concierge balance.`,
      prov ? `5. V Concierge notifies ${p1} of every new, paid or cancelled booking by email to the members of its team and in its dashboard. ${P1} keeps those email addresses up to date.`
        : `5. V Concierge notifies ${p1} by email to the members of its team and in its dashboard when a booking for its clients is confirmed by the provider, paid or cancelled. ${P1} keeps those email addresses up to date.`,
      ...(rap ? [rap] : []),
      `${nx()}. The parties will not use the platform's clients or providers to arrange bookings outside the platform during the term of this agreement.`,
      `${nx()}. Each party processes personal data under the GDPR. V Concierge shares with ${p1} only the client data needed for each booking.`,
      `${nx()}. Either party may terminate this agreement with 30 days' written notice. Bookings already confirmed will be honoured.`,
      `${nx()}. Spanish law applies. Any dispute will be settled by the courts of Ibiza.`,
    ] : [
      `CONTRATO DE COLABORACIÓN · ${c.id.slice(0, 8).toUpperCase()}`,
      `Entre V Concierge («la plataforma») y ${who} («${p1}»), con el nombre comercial ${o.trade_name}.`,
      `Vigencia: ${term}.`, money,
      prov ? `1. ${P1} publica sus servicios en la plataforma con información veraz, precios finales y disponibilidad actualizada, y confirma o rechaza cada solicitud de reserva.`
        : `1. ${P1} reserva servicios en la plataforma para sus clientes y les informa de cada reserva con datos veraces.`,
      prov ? `2. ${P1} presta cada servicio tal como se describe, con las licencias, seguros y permisos que exige la ley, y responde de él ante el cliente.`
        : `2. ${P1} responde de los datos que introduce de sus clientes y de contar con su consentimiento para compartirlos con los proveedores.`,
      `3. Las cancelaciones y devoluciones siguen la política de cancelación de cada reserva, que el cliente ve antes de pagar.`,
      prov ? `4. Si ${p1} cancela una reserva ya pagada, el cliente recupera todo y el gasto de devolución del pago (la comisión que retiene la pasarela de pago) corre a cargo ${de1} y se descuenta de su liquidación mensual. Si en un mes los descuentos superan lo que corresponde ${a1}, la diferencia se descuenta de las liquidaciones siguientes o, si no las hay en los 3 meses siguientes, la paga ${p1} en los 30 días siguientes a la factura.`
        : `4. Si ${p1} cancela una reserva ya pagada, el gasto de devolución del pago (la comisión que retiene la pasarela de pago) se descuenta del importe que se devuelve, salvo que la devolución se haga al saldo de V Concierge.`,
      prov ? `5. V Concierge avisa ${a1} de cada reserva nueva, pagada o cancelada por email a las personas de su equipo y en su panel. ${P1} mantiene actualizados esos emails.`
        : `5. V Concierge avisa ${a1} por email a las personas de su equipo y en su panel cuando el proveedor confirma, se paga o se cancela una reserva de sus clientes. ${P1} mantiene actualizados esos emails.`,
      ...(rap ? [rap] : []),
      `${nx()}. Las partes no usarán los clientes ni los proveedores de la plataforma para cerrar reservas fuera de ella mientras dure este contrato.`,
      `${nx()}. Cada parte trata los datos personales conforme al RGPD. V Concierge comparte con ${p1} solo los datos del cliente necesarios para cada reserva.`,
      `${nx()}. Cualquiera de las partes puede resolver este contrato avisando por escrito con 30 días de antelación. Se respetan las reservas ya confirmadas.`,
      `${nx()}. Se aplica la ley española. Cualquier conflicto se resolverá en los juzgados de Ibiza.`,
    ];
    if (c.notes) lines.push((en ? 'Additional conditions: ' : 'Condiciones adicionales: ') + c.notes);
    return lines.join('\n');
  }
  return '';
}

const T = {
  es: { page: 'Hoja de firma electrónica', doc: 'Documento', sigid: 'Identificador de la firma', signer: 'Firmante', email: 'Email', account: 'Cuenta', when: 'Fecha y hora (Madrid)', utc: 'Fecha y hora (UTC)',
    ip: 'Dirección IP', ua: 'Navegador', method: 'Identificación', mpass: 'Sesión iniciada y contraseña de la cuenta comprobada al firmar', mcode: 'Sesión iniciada y código enviado por email',
    hash: 'Huella del documento (SHA-256)', accept: 'Declaración', accepted: 'He leído el documento y lo firmo electrónicamente.', signhere: 'Firma',
    legal: 'Firma electrónica conforme al Reglamento (UE) n.º 910/2014 (eIDAS) y a la Ley 6/2020. V Concierge conserva este documento y las pruebas de la firma.',
    verify: 'Para comprobar que este PDF no se ha modificado, súbelo en', stamp: 'Firmado electrónicamente', of: 'de' },
  en: { page: 'Electronic signature page', doc: 'Document', sigid: 'Signature ID', signer: 'Signed by', email: 'Email', account: 'Account', when: 'Date and time (Madrid)', utc: 'Date and time (UTC)',
    ip: 'IP address', ua: 'Browser', method: 'Identification', mpass: 'Signed in and account password checked when signing', mcode: 'Signed in and code sent by email',
    hash: 'Document fingerprint (SHA-256)', accept: 'Statement', accepted: 'I have read the document and sign it electronically.', signhere: 'Signature',
    legal: 'Electronic signature under Regulation (EU) No 910/2014 (eIDAS) and Spanish Law 6/2020. V Concierge keeps this document and the evidence of the signature.',
    verify: 'To check that this PDF has not been modified, upload it at', stamp: 'Electronically signed', of: 'of' },
};
// Colores de la marca: la V y «Concierge» van siempre en dorado (15 dic: la V salía en crema)
const INK = [0.1, 0.08, 0.03], MUT = [0.45, 0.4, 0.3], GOLD = [0.72, 0.56, 0.24], DARK = [0.08, 0.067, 0.043], LINE = [0.86, 0.82, 0.74];

export async function buildSignedPdf(PDFLib, qrMatrix, o) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const L = T[o.lang === 'es' ? 'es' : 'en'], C = a => rgb(a[0], a[1], a[2]);
  const pdf = o.basePdf ? await PDFDocument.load(o.basePdf, { updateMetadata: false }) : await PDFDocument.create();
  pdf.setTitle(o.title); pdf.setAuthor('V Concierge'); pdf.setCreator('V Concierge'); pdf.setProducer('V Concierge');
  pdf.setSubject(`${L.stamp} · ${o.sig.ref}`); pdf.setCreationDate(o.sig.signed_at); pdf.setModificationDate(o.sig.signed_at);
  const F = await pdf.embedFont(StandardFonts.Helvetica), FB = await pdf.embedFont(StandardFonts.HelveticaBold), FS = await pdf.embedFont(StandardFonts.TimesRomanBold), FM = await pdf.embedFont(StandardFonts.Courier);
  // Solo caracteres que las fuentes estándar saben dibujar; el resto se sustituye
  const okc = new Map();
  const cc = (...c) => String.fromCharCode(...c), SP = new RegExp('[' + cc(0x202f, 0x2009, 0x2007, 0xa0) + ']', 'g'), DS = new RegExp('[' + cc(0x2212, 0x2010, 0x2011) + ']', 'g'), AR = new RegExp(cc(0x2192), 'g'), INV = new RegExp('[' + cc(0x200e, 0x200f, 0x2066, 0x2067, 0x2068, 0x2069, 0xfe0f) + ']', 'g');
  const safe = (s, font = F) => Array.from(String(s ?? '').replace(SP, ' ').replace(DS, '-').replace(AR, '>')
    .replace(INV, '')).map(ch => {
      const k = font.name + ch; if (!okc.has(k)) { try { font.encodeText(ch); okc.set(k, true); } catch { okc.set(k, false); } }
      return okc.get(k) ? ch : ch.codePointAt(0) > 0xffff ? '' : '?';
    }).join('');
  const W = 595.28, H = 841.89, M = 56, CW = W - 2 * M;
  // Logotipo (V en círculo + CONCIERGE, dorado) en la cabecera; si no se puede cargar, texto en dorado (15 dic)
  let logo = null; if (o.logo) { try { logo = await pdf.embedPng(o.logo); } catch { logo = null; } }
  const wrap = (text, font, size, width) => {
    const out = [];
    for (const para of safe(text, font).split('\n')) {
      let line = '';
      for (const w of para.split(' ')) {
        const t = line ? line + ' ' + w : w;
        if (font.widthOfTextAtSize(t, size) <= width) line = t;
        else { if (line) out.push(line); let r = w; while (font.widthOfTextAtSize(r, size) > width) { let k = r.length; while (k > 1 && font.widthOfTextAtSize(r.slice(0, k), size) > width) k--; out.push(r.slice(0, k)); r = r.slice(k); } line = r; }
      }
      out.push(line);
    }
    return out;
  };
  const head = (pg, title) => {
    pg.drawRectangle({ x: 0, y: H - 64, width: W, height: 64, color: C(DARK) });
    if (logo) { const lh = 30, lw = logo.width * lh / logo.height; pg.drawImage(logo, { x: M, y: H - 32 - lh / 2, width: lw, height: lh }); }
    else {
      pg.drawText('V', { x: M, y: H - 41, size: 22, font: FS, color: C(GOLD) });
      pg.drawText('Concierge', { x: M + FS.widthOfTextAtSize('V ', 22), y: H - 41, size: 22, font: FS, color: C(GOLD) });
    }
    const t = safe(title, FB).toUpperCase(); let tt = t; while (FB.widthOfTextAtSize(tt, 9) > CW - 160 && tt.length > 4) tt = tt.slice(0, -2);
    if (tt !== t) tt += '...';
    pg.drawText(tt, { x: W - M - FB.widthOfTextAtSize(tt, 9), y: H - 38, size: 9, font: FB, color: C(GOLD) });
  };
  // 1) Documento: el texto del contrato, o el PDF original del empleado
  if (!o.basePdf) {
    let pg = pdf.addPage([W, H]); head(pg, o.title); let y = H - 100;
    const lines = o.text.split('\n');
    lines.forEach((para, i) => {
      const first = i === 0, size = first ? 16 : 10.5, font = first ? FS : F;
      for (const l of wrap(para, font, size, CW)) {
        if (y - size < 80) { pg = pdf.addPage([W, H]); head(pg, o.title); y = H - 100; }
        pg.drawText(l, { x: M, y: y - size, size, font, color: C(INK) }); y -= size + (first ? 6 : 4.5);
      }
      y -= first ? 10 : 6;
    });
  }
  const docPages = pdf.getPageCount();
  // 2) Hoja de firma
  const pg = pdf.addPage([W, H]); head(pg, L.page); let y = H - 96;
  pg.drawText(safe(L.page, FS), { x: M, y: y - 20, size: 20, font: FS, color: C(INK) }); y -= 34;
  for (const l of wrap(o.title, F, 11, CW)) { pg.drawText(l, { x: M, y: y - 11, size: 11, font: F, color: C(MUT) }); y -= 15; }
  y -= 8;
  // Recuadro de la firma
  const bh = 118; pg.drawRectangle({ x: M, y: y - bh, width: CW, height: bh, borderColor: C(LINE), borderWidth: 0.8, color: rgb(1, 1, 1) });
  pg.drawText(safe(L.signhere).toUpperCase(), { x: M + 12, y: y - 18, size: 8, font: FB, color: C(GOLD) });
  if (o.drawing) {
    try {
      const img = await pdf.embedPng(o.drawing), maxW = CW - 24, maxH = bh - 44, s = Math.min(maxW / img.width, maxH / img.height, 1);
      pg.drawImage(img, { x: M + 12, y: y - 26 - img.height * s, width: img.width * s, height: img.height * s });
    } catch (e) { /* firma dibujada no válida: queda el nombre */ }
  }
  pg.drawLine({ start: { x: M + 12, y: y - bh + 26 }, end: { x: M + CW - 12, y: y - bh + 26 }, thickness: 0.5, color: C(LINE) });
  pg.drawText(safe(o.sig.signer_name, FB), { x: M + 12, y: y - bh + 12, size: 10.5, font: FB, color: C(INK) });
  const wn = safe(fd(o.lang, o.sig.signed_at)); pg.drawText(wn, { x: M + CW - 12 - F.widthOfTextAtSize(wn, 9), y: y - bh + 12, size: 9, font: F, color: C(MUT) });
  y -= bh + 18;
  const rows = [[L.sigid, o.sig.ref], [L.doc, o.docRef || o.title], [L.signer, o.sig.signer_name], [L.email, o.sig.signer_email], [L.account, o.sig.signer_id],
    [L.when, fd(o.lang, o.sig.signed_at)], [L.utc, new Date(o.sig.signed_at).toISOString()], [L.ip, o.sig.ip || '-'], [L.ua, (o.sig.ua || '-').slice(0, 220)],
    [L.method, o.sig.method === 'email_code' ? L.mcode : L.mpass], [L.accept, L.accepted], [L.hash, o.sig.content_sha256]];
  for (const [k, v] of rows) {
    const mono = k === L.hash || k === L.account, font = mono ? FM : F, size = mono ? 8.5 : 9.5;
    const ls = wrap(v, font, size, CW - 160);
    pg.drawText(safe(k), { x: M, y: y - 9.5, size: 8.5, font: F, color: C(MUT) });
    ls.forEach((l, i) => pg.drawText(l, { x: M + 160, y: y - 9.5 - i * (size + 3), size, font, color: C(INK) }));
    y -= ls.length * (size + 3) + 5;
  }
  y -= 8;
  const qTop = y;
  for (const l of wrap(L.legal, F, 8.5, CW - 110)) { pg.drawText(l, { x: M, y: y - 8.5, size: 8.5, font: F, color: C(MUT) }); y -= 12; }
  const vurl = `${o.site}/#/verificar/${o.sig.ref}`;
  for (const l of wrap(`${L.verify} ${o.site.replace(/^https?:\/\//, '')}/#/verificar`, F, 8.5, CW - 110)) { pg.drawText(l, { x: M, y: y - 8.5, size: 8.5, font: F, color: C(MUT) }); y -= 12; }
  const qm = qrMatrix(vurl), qn = qm.length, qs = 86, cell = qs / (qn + 2), qx = W - M - qs, qy = Math.max(40, qTop - qs);
  pg.drawRectangle({ x: qx, y: qy, width: qs, height: qs, color: rgb(1, 1, 1) });
  for (let r = 0; r < qn; r++) for (let c = 0; c < qn; c++) if (qm[r][c]) pg.drawRectangle({ x: qx + (c + 1) * cell, y: qy + qs - (r + 2) * cell, width: cell + 0.05, height: cell + 0.05, color: C(INK) });
  // 3) Sello en el pie de cada página
  const total = pdf.getPageCount();
  pdf.getPages().forEach((p, i) => {
    const { width } = p.getSize(), s = safe(`${L.stamp} · ${o.sig.ref} · ${i + 1} ${L.of} ${total}`);
    p.drawText(s, { x: Math.max(20, width - 36 - F.widthOfTextAtSize(s, 7.5)), y: 18, size: 7.5, font: F, color: C(MUT) });
  });
  return { bytes: await pdf.save(), docPages };
}
