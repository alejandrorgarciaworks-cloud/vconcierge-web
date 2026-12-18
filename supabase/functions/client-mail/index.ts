// V Concierge · Emails al cliente sobre su reserva (desde info@vconcierge.es, con Resend).
// La base de datos llama con {kind:"booking_event", id} al crearse un evento de reserva y con {kind:"pay_reminder", id, n}
// desde el recordatorio de pago (cada 15 min revisa las reservas a menos de 30 días sin pagar).
// Emails: reserva confirmada con botón «Pagar ahora», recordatorio de pago, pago no completado, pago recibido,
// plaza perdida porque otro cliente pagó antes, reserva cancelada y reembolso hecho. Español o inglés según el idioma del cliente.
// 18 dic (v8): en «confirmada» va la dirección con enlace al mapa; en «pago recibido», además, cómo llegar, quién le recibe
// (nombre y teléfono), detalles y la invitación a pedir un plan a medida a su concierge. Si el cliente lo ha aceptado
// (profiles.notify_whatsapp) y están los secretos de WhatsApp Cloud API, también se le envía por WhatsApp con una plantilla aprobada.
// Seguridad: solo filas recientes (10 min) y cada envío una sola vez (push_claim). Secretos: RESEND_API_KEY, NOTIFY_FROM, SITE_URL,
// y opcionales WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_TEMPLATE (por defecto vc_reserva_pagada).
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const FROM = Deno.env.get("NOTIFY_FROM") || "V Concierge <info@vconcierge.es>";
const REPLY = Deno.env.get("NOTIFY_EMAIL") || "info@vconcierge.es";
const SITE = (Deno.env.get("SITE_URL") || "https://vconcierge.es").replace(/\/$/, "");
const RECENT = 10 * 60e3;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const isId = (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);

type L = "es" | "en";
// Punto de millar también con 4 cifras (2.500 €): useGrouping "always", con respaldo si el entorno no lo admite (15 dic)
const eur = (n: unknown, l: L) => { const loc = l === "es" ? "es-ES" : "en-GB", o: Intl.NumberFormatOptions = { style: "currency", currency: "EUR" }; try { return new Intl.NumberFormat(loc, { ...o, useGrouping: "always" } as Intl.NumberFormatOptions).format(Number(n) || 0); } catch { return new Intl.NumberFormat(loc, o).format(Number(n) || 0); } };
const fdt = (d: string, l: L) => new Date(d).toLocaleString(l === "es" ? "es-ES" : "en-GB", { timeZone: "Europe/Madrid", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const T = {
  es: {
    ref: "Referencia", svc: "Servicio", when: "Fechas", guests: "Personas", total: "Total", due: "Pendiente de pago", refund: "Devolución",
    pay: "Pagar ahora", open: "Ver mi reserva", foot: "V Concierge · Ibiza · Si tienes cualquier duda, responde a este email.",
    urgent: "Para asegurar la plaza es necesario realizar el pago lo antes posible. Hasta que no se paga, la plaza sigue libre: si otro cliente paga antes, podrías perder la reserva.",
    methods: "Puedes pagar con tarjeta, Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum.",
    confirmed: ["Tu reserva está confirmada", "El proveedor ha confirmado tu reserva. Ya puedes pagarla para dejarla asegurada."],
    reminder: ["Tu reserva está pendiente de pago", "Todavía no hemos recibido el pago de tu reserva."],
    failed: ["El pago no se ha completado", "El pago de tu reserva no se ha completado y no se te ha cobrado nada. Puedes intentarlo de nuevo."],
    paid: ["Pago recibido: reserva asegurada", "Hemos recibido el pago. Tu reserva queda asegurada. Aquí tienes todo lo que necesitas para el día."],
    lost: ["Has perdido la plaza", "Otro cliente ha pagado antes la misma fecha y la plaza ya no está disponible, así que tu reserva se ha cancelado. No se te ha cobrado nada."],
    cancelled: ["Reserva cancelada", "Tu reserva se ha cancelado."],
    refunded: ["Reembolso hecho", "Hemos hecho el reembolso. El dinero vuelve a tu método de pago en unos días."],
    creditBack: "El saldo V Concierge que habías usado vuelve a tu cuenta.",
    alt: "Opciones parecidas disponibles en esas fechas:", talk: "Hablar con mi concierge", noalt: "Ahora mismo no hay otra opción libre esas fechas. Tu concierge te busca una alternativa.",
    late: ["Te hemos devuelto el pago", "Tu pago ha llegado cuando otro cliente ya había pagado la misma fecha, así que te lo hemos devuelto íntegro. El dinero vuelve a tu método de pago en unos días."],
    where: "Dónde", map: "Abrir en el mapa", how: "Cómo llegar", host: "Te recibe", phone: "Teléfono", details: "Detalles",
    hostLater: "El contacto de quien te recibe y los detalles de llegada te llegan al confirmar el pago.",
    custom: ["¿Te preparamos el resto del viaje?", "Tu concierge puede diseñarte un plan a medida: mesas, barcos, noche, traslados y experiencias privadas. Te envía una propuesta en menos de 24 horas.", "Pedir un plan a medida"],
  },
  en: {
    ref: "Reference", svc: "Service", when: "Dates", guests: "Guests", total: "Total", due: "Amount due", refund: "Refund",
    pay: "Pay now", open: "View my booking", foot: "V Concierge · Ibiza · If you have any questions, just reply to this email.",
    urgent: "To secure your place, please pay as soon as possible. Until it is paid, the place is still available: if another client pays first, you could lose the booking.",
    methods: "You can pay by card, Apple Pay, Google Pay, PayPal, Link, Revolut Pay or Bizum.",
    confirmed: ["Your booking is confirmed", "The provider has confirmed your booking. You can now pay to secure it."],
    reminder: ["Your booking is awaiting payment", "We have not received the payment for your booking yet."],
    failed: ["Payment not completed", "The payment for your booking was not completed and you have not been charged. You can try again."],
    paid: ["Payment received: booking secured", "We have received your payment. Your booking is secured. Here is everything you need for the day."],
    lost: ["Your place is no longer available", "Another client paid first for the same date, so your booking has been cancelled. You have not been charged."],
    cancelled: ["Booking cancelled", "Your booking has been cancelled."],
    refunded: ["Refund issued", "We have issued your refund. The money will return to your payment method within a few days."],
    creditBack: "The V Concierge balance you used has been returned to your account.",
    alt: "Similar options available on those dates:", talk: "Talk to my concierge", noalt: "There is no other option available on those dates right now. Your concierge will find you an alternative.",
    late: ["Your payment has been refunded", "Your payment arrived after another client had already paid for the same date, so we have refunded it in full. The money will return to your payment method within a few days."],
    where: "Where", map: "Open in maps", how: "How to get there", host: "Your host", phone: "Phone", details: "Details",
    hostLater: "Your host's contact and arrival details will be sent once payment is confirmed.",
    custom: ["Shall we plan the rest of your trip?", "Your concierge can design a tailor-made plan: tables, boats, nights out, transfers and private experiences. You get a proposal within 24 hours.", "Ask for a tailor-made plan"],
  },
};

type Arrival = { address: string | null; maps_url: string | null; how_to_get: string | null; contact_name: string | null; contact_role: string | null; contact_phone: string | null; notes: string | null };

async function arrivalFor(serviceId: string, l: L): Promise<Arrival | null> {
  const { data: a } = await sb.from("service_arrival").select("*").eq("service_id", serviceId).maybeSingle();
  if (!a) return null;
  const pick = (es: string | null, en: string | null) => l === "en" ? en || es : es || en;
  const maps = a.maps_url || (a.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address)}` : null);
  return { address: a.address, maps_url: maps, how_to_get: pick(a.how_to_get_es, a.how_to_get_en), contact_name: a.contact_name, contact_role: a.contact_role, contact_phone: a.contact_phone, notes: pick(a.notes_es, a.notes_en) };
}

function arrivalHtml(a: Arrival, l: L, full: boolean) {
  const t = T[l], tel = (a.contact_phone || "").replace(/[^0-9+]/g, "");
  const row = (k: string, v: string) => v ? `<tr><td style="padding:6px 14px 6px 0;color:#7a6a4a;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0">${v}</td></tr>` : "";
  const rows = [
    row(t.where, a.address ? `${esc(a.address)}${a.maps_url ? `<br><a href="${esc(a.maps_url)}" style="color:#8a6420;font-weight:bold">${esc(t.map)}</a>` : ""}` : (a.maps_url ? `<a href="${esc(a.maps_url)}" style="color:#8a6420;font-weight:bold">${esc(t.map)}</a>` : "")),
    full ? row(t.how, esc(a.how_to_get || "").replace(/\n/g, "<br>")) : "",
    full ? row(t.host, esc([a.contact_name, a.contact_role].filter(Boolean).join(" · "))) : "",
    full && tel ? row(t.phone, `<a href="tel:${esc(tel)}" style="color:#8a6420">${esc(a.contact_phone)}</a> · <a href="https://wa.me/${esc(tel.replace(/^\+/, ""))}" style="color:#8a6420">WhatsApp</a>`) : "",
    full ? row(t.details, esc(a.notes || "").replace(/\n/g, "<br>")) : "",
  ].join("");
  if (!rows) return "";
  return `<div style="margin:20px 0 0;padding:14px 16px;background:#faf6ec;border-radius:10px"><table style="border-collapse:collapse;font-size:14px">${rows}</table>${full ? "" : `<p style="margin:10px 0 0;color:#5a4c30;font-size:13px">${esc(t.hostLater)}</p>`}</div>`;
}

function customHtml(l: L) {
  const c = T[l].custom;
  return `<div style="margin:22px 0 0;padding:16px;border:1px solid #eadfc8;border-radius:10px"><p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px">${esc(c[0])}</p><p style="margin:0 0 12px;color:#5a4c30;font-size:14px">${esc(c[1])}</p><a href="${SITE}/#/a-medida" style="color:#8a6420;font-weight:bold">${esc(c[2])} →</a></div>`;
}

function page(l: L, title: string, intro: string, rows: [string, string][], notes: string[], button: [string, string], extra = "") {
  const tr = rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#7a6a4a;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0">${v}</td></tr>`).join("");
  const nt = notes.filter(Boolean).map((n, i) => `<p style="margin:14px 0 0;${i === 0 && n === T[l].urgent ? "background:#f6efe0;border-left:3px solid #d4af5f;padding:10px 12px;" : "color:#5a4c30;font-size:14px"}">${esc(n)}</p>`).join("");
  return `<div style="background:#f4efe4;padding:24px 12px"><div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1408;max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden">
  <div style="background:#0b0a08;padding:16px 24px"><img src="${SITE}/img/logo-pdf.png" width="200" height="47" alt="V Concierge" style="display:block;border:0;width:200px;height:auto"></div>
  <div style="padding:24px">
    <h2 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 10px">${esc(title)}</h2>
    <p style="margin:0 0 16px">${esc(intro)}</p>
    <table style="border-collapse:collapse;font-size:14px">${tr}</table>${nt}${extra}
    <p style="margin:24px 0 4px"><a href="${esc(button[1])}" style="display:inline-block;background:#d4af5f;color:#1a1408;padding:12px 26px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(button[0])}</a></p>
  </div>
  <div style="padding:14px 24px;border-top:1px solid #eadfc8;color:#7a6a4a;font-size:12px">${esc(T[l].foot)}</div></div></div>`;
}

// WhatsApp Cloud API: solo con plantilla aprobada por Meta y con el consentimiento del cliente. Sin secretos no hace nada.
async function sendWhatsApp(phone: string, l: L, params: string[]) {
  const token = Deno.env.get("WHATSAPP_TOKEN"), pid = Deno.env.get("WHATSAPP_PHONE_ID");
  if (!token || !pid) return "no_config";
  const to = phone.replace(/[^0-9]/g, "");
  if (to.length < 8) return "no_phone";
  const r = await fetch(`https://graph.facebook.com/v21.0/${pid}/messages`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "template", template: {
      name: Deno.env.get("WHATSAPP_TEMPLATE") || "vc_reserva_pagada", language: { code: l === "en" ? "en" : "es" },
      components: [{ type: "body", parameters: params.map((p) => ({ type: "text", text: (p || "-").replace(/\s+/g, " ").slice(0, 500) })) }] } }),
  });
  if (!r.ok) { console.error("WhatsApp", r.status, (await r.text()).slice(0, 300)); return "error"; }
  return "sent";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: true });
  let body: { kind?: string; id?: string; n?: number };
  try { body = await req.json(); } catch { return json({ ok: false }, 400); }
  // Los eventos de reserva tienen id numérico; los recordatorios llevan el id (uuid) de la reserva (arreglado el 15 dic)
  const okId = body.kind === "booking_event" ? /^[0-9]{1,18}$/.test(String(body.id ?? "")) : body.kind === "pay_reminder" && isId(body.id);
  if (!okId) return json({ ok: false, error: "input" }, 400);
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ ok: false, reason: "no_key" });

  // Qué ha pasado
  let bookingId: string, kind: string, note = "", claimRef: string;
  if (body.kind === "pay_reminder") {
    const n = Number(body.n);
    const { data: b0 } = await sb.from("bookings").select("id,status,pay_reminders,pay_notice_at").eq("id", body.id).maybeSingle();
    if (!b0 || b0.status !== "awaiting_payment" || b0.pay_reminders !== n || !b0.pay_notice_at || Date.now() - new Date(b0.pay_notice_at).getTime() > RECENT) return json({ ok: false, reason: "stale" });
    bookingId = b0.id; kind = "reminder"; claimRef = `rem:${b0.id}:${n}`;
  } else {
    const { data: ev } = await sb.from("booking_events").select("*").eq("id", body.id).maybeSingle();
    if (!ev || Date.now() - new Date(ev.created_at).getTime() > RECENT) return json({ ok: false, reason: "stale" });
    bookingId = ev.booking_id; note = String(ev.note || ""); claimRef = `ev:${ev.id}`;
    switch (ev.status) {
      case "awaiting_payment":
        if (/no se complet/i.test(note)) kind = "failed";
        else if (/^Saldo aplicado/i.test(note)) return json({ ok: true, skip: "credit" });
        else kind = "confirmed";
        break;
      case "paid": if (!(/^Pagad/i.test(note) || /saldo/i.test(note))) return json({ ok: true, skip: "paid-note" }); kind = "paid"; break;
      case "cancelled": case "refunded":
        if (/^Pago recibido cuando la plaza/i.test(note)) { kind = "late"; break; }
        if (ev.status === "refunded") { kind = "refunded"; break; }
        if (/^Reembolso/i.test(note)) return json({ ok: true, skip: "refund-note" });
        kind = /Plaza ocupada/i.test(note) ? "lost" : "cancelled"; break;
      default: return json({ ok: true, skip: ev.status });
    }
  }

  const { data: b } = await sb.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!b || !b.client_email || b.trip_id && kind === "confirmed") return json({ ok: true, skip: "nobooking" });
  if (kind === "confirmed" && b.status !== "awaiting_payment") return json({ ok: true, skip: "moved-on" });
  if (kind === "confirmed" && b.hold_status === "held") return json({ ok: true, skip: "held" }); // se cobra la retención y llega «pagada»
  const { data: prof } = b.client_id ? await sb.from("profiles").select("lang,notify_email,notify_whatsapp,phone").eq("id", b.client_id).maybeSingle() : { data: null };
  if (!b.company_client_id && prof?.notify_email === false && !(kind === "paid" && prof?.notify_whatsapp)) return json({ ok: true, skip: "opt-out" });
  const { data: ok } = await sb.rpc("push_claim", { p_kind: "mail", p_ref: claimRef });
  if (ok === false) return json({ ok: true, skip: "dup" });

  const l: L = (prof?.lang || "es") === "es" ? "es" : "en", t = T[l];
  const { data: s } = await sb.from("services").select("title_es,title_en,exclusive").eq("id", b.service_id).maybeSingle();
  const title = (l === "en" && s?.title_en) || s?.title_es || "V Concierge";
  const due = Math.max(0, Number(b.total) - Number(b.credit_used || 0));
  const soon = new Date(b.starts_at).getTime() < Date.now() + 30 * 864e5;
  const link = `${SITE}/#/r/${b.id}`, payLink = `${SITE}/?pagar=1#/r/${b.id}`;
  const rows: [string, string][] = [[t.ref, `<b>${esc(b.ref)}</b>`], [t.svc, esc(title)], [t.when, `${esc(fdt(b.starts_at, l))} – ${esc(fdt(b.ends_at, l))}`], [t.guests, esc(b.guests)]];
  const notes: string[] = [];
  let head: string[], button: [string, string] = [t.open, link], extra = "";
  let arr: Arrival | null = null;

  if (kind === "confirmed" || kind === "reminder" || kind === "failed") {
    head = t[kind];
    rows.push([t.total, esc(eur(b.total, l))]);
    if (due !== Number(b.total)) rows.push([t.due, `<b>${esc(eur(due, l))}</b>`]);
    if (soon && s?.exclusive) notes.push(t.urgent);
    notes.push(t.methods);
    button = [`${t.pay} · ${eur(due, l)}`, payLink];
    if (kind === "confirmed") { arr = await arrivalFor(b.service_id, l); if (arr) extra = arrivalHtml(arr, l, false); }
  } else if (kind === "paid") {
    head = t.paid; rows.push([t.total, esc(eur(b.total, l))]);
    arr = await arrivalFor(b.service_id, l);
    extra = (arr ? arrivalHtml(arr, l, true) : "") + customHtml(l);
  } else if (kind === "late" || kind === "lost") {
    head = kind === "late" ? t.late : t.lost;
    if (kind === "lost" && Number(b.credit_used) > 0) notes.push(t.creditBack);
    // Alternativas libres esas fechas y acceso directo al concierge
    const { data: alts } = await sb.rpc("similar_available", { p_booking: b.id, p_limit: 3 });
    const fmt = (v: { price_from: number; currency: string }) => v.price_from ? ` · ${eur(v.price_from, l)}` : "";
    extra = (alts || []).length
      ? `<p style="margin:20px 0 8px;font-weight:bold">${esc(t.alt)}</p><ul style="margin:0;padding-left:20px">${(alts || []).map((v: any) =>
          `<li style="margin:6px 0"><a href="${esc(`${SITE}/#/s/${v.id}`)}" style="color:#8a6420">${esc((l === "en" && v.title_en) || v.title_es)}</a>${esc(v.zone ? ` · ${v.zone}` : "")}${esc(fmt(v))}</li>`).join("")}</ul>`
      : `<p style="margin:16px 0 0">${esc(t.noalt)}</p>`;
    button = [t.talk, `${SITE}/?concierge=1#/`];
  } else if (kind === "cancelled") {
    head = t.cancelled;
    if (b.refund_amount != null && Number(b.refund_amount) > 0) rows.push([t.refund, `<b>${esc(eur(b.refund_amount, l))}</b>`]);
  } else {
    head = t.refunded; if (b.refund_amount != null) rows.push([t.refund, `<b>${esc(eur(b.refund_amount, l))}</b>`]);
  }

  let wa = "";
  if (kind === "paid" && prof?.notify_whatsapp) {
    const phone = b.client_phone || prof?.phone || "";
    wa = await sendWhatsApp(phone, l, [title, fdt(b.starts_at, l), b.ref,
      arr?.address ? `${arr.address}${arr.maps_url ? ` ${arr.maps_url}` : ""}` : (arr?.maps_url || link),
      arr?.contact_name ? `${arr.contact_name}${arr.contact_phone ? ` ${arr.contact_phone}` : ""}` : "V Concierge", link]);
  }
  if (!b.company_client_id && prof?.notify_email === false) return json({ ok: true, mail: "opt-out", wa });

  const subject = `${head[0]} · ${title} · ${b.ref}`;
  const html = page(l, head[0], head[1], rows, notes, button, extra);
  const arrText = arr ? [arr.address ? `${t.where}: ${arr.address}` : "", arr.maps_url ? `${t.map}: ${arr.maps_url}` : "",
    kind === "paid" && arr.how_to_get ? `${t.how}: ${arr.how_to_get}` : "", kind === "paid" && arr.contact_name ? `${t.host}: ${[arr.contact_name, arr.contact_role, arr.contact_phone].filter(Boolean).join(" · ")}` : "",
    kind === "paid" && arr.notes ? `${t.details}: ${arr.notes}` : ""].filter(Boolean) : [];
  const text = [head[0], "", head[1], "", ...rows.map(([k, v]) => `${k}: ${v.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&")}`), "", ...arrText, "", ...notes,
    ...(kind === "paid" ? ["", `${t.custom[0]} ${t.custom[1]} ${SITE}/#/a-medida`] : []), "", `${button[0]}: ${button[1]}`].join("\n");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [b.client_email], reply_to: REPLY, subject, html, text }),
  });
  if (!r.ok) { console.error("Resend", r.status, await r.text()); return json({ ok: false, error: "send" }, 502); }
  return json({ ok: true, wa });
});
