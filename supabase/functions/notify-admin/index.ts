// V Concierge · Aviso por email de cada solicitud, cada reserva nueva y copia de cada mensaje entre cliente y concierge.
// La base de datos llama a esta función al crearse una fila en «requests» o «bookings» (solo envía el id).
// La función lee la fila con la clave de servicio, la marca como avisada (para no enviar dos veces)
// y manda el email con Resend. Secretos: RESEND_API_KEY (obligatorio), NOTIFY_EMAIL, NOTIFY_FROM, SITE_URL.
// Peticiones V Black («Lo que necesites»): el aviso va también al concierge asignado y, si es urgente, el asunto empieza por URGENTE.
// Si el cliente la marca «solo para mi concierge», el aviso va solo al concierge; si no tiene email, la oficina recibe el aviso sin el contenido.
// Avisos de facturación (billing_alerts): van al email de facturación (billing_settings.billing_email) o, si no hay, a la oficina.
// Portal de concierges (18 dic): altas nuevas → oficina; ofertas → cliente; solicitudes de ciudades con ofertas → concierges aprobados de la ciudad, sin datos de contacto.
// Prioridad por tipo de cliente: el asunto empieza por [V BLACK], [V PRIVÉ], [V CORPORATE] o [V SELECT] si el cliente tiene ese plan activo.
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TO = Deno.env.get("NOTIFY_EMAIL") || "vconciergeibiza@gmail.com";
const FROM = Deno.env.get("NOTIFY_FROM") || "V Concierge <info@vconcierge.es>";
const SITE = (Deno.env.get("SITE_URL") || "https://vconcierge.es").replace(/\/$/, "");

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
// Punto de millar también con 4 cifras (2.500 €): useGrouping "always", con respaldo si el entorno no lo admite (15 dic)
const eur = (n: unknown) => { const o: Intl.NumberFormatOptions = { style: "currency", currency: "EUR" }; try { return new Intl.NumberFormat("es-ES", { ...o, useGrouping: "always" } as Intl.NumberFormatOptions).format(Number(n) || 0); } catch { return new Intl.NumberFormat("es-ES", o).format(Number(n) || 0); } };
const fdt = (d: string) => new Date(d).toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const KIND: Record<string, string> = { custom: "A medida", service: "Servicio", membership: "Membresía", black: "V Black · Lo que necesites" };
const BST: Record<string, string> = { requested: "Solicitada (pendiente de confirmar)", awaiting_payment: "Confirmada, pendiente de pago" };
const PLAN: Record<string, string> = { black: "V BLACK", prive: "V PRIVÉ", corp: "V CORPORATE", select: "V SELECT" };
const RANK: Record<string, number> = { black: 3, prive: 2, corp: 2, select: 1 };
async function tierPrefix(uid: string | null | undefined): Promise<string> {
  if (!uid) return "";
  const { data } = await sb.from("memberships").select("plan_id").eq("user_id", uid).eq("status", "active");
  const best = (data || []).sort((a, b) => (RANK[b.plan_id] || 0) - (RANK[a.plan_id] || 0))[0];
  return best && PLAN[best.plan_id] ? `[${PLAN[best.plan_id]}] ` : "";
}

function page(title: string, rows: [string, string][], extra: string, link: string) {
  const tr = rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#7a6a4a;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${v}</td></tr>`).join("");
  return `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1a1408;max-width:620px">
    <div style="background:#0b0a08;padding:14px 20px;border-radius:10px;margin:0 0 16px"><img src="${SITE}/img/logo-pdf.png" width="180" height="42" alt="V Concierge" style="display:block;border:0;width:180px;height:auto"></div>
    <h2 style="font-family:Georgia,serif;margin:0 0 12px">${esc(title)}</h2>
    <table style="border-collapse:collapse">${tr}</table>${extra}
    <p style="margin-top:20px"><a href="${esc(link)}" style="background:#d4af5f;color:#1a1408;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold">Abrir en la plataforma</a></p></div>`;
}

async function sendMail(key: string, m: Record<string, unknown>) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, ...m }) });
  if (!r.ok) console.error("Resend", r.status, await r.text());
  return r.ok;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: true });
  let body: { table?: string; id?: string };
  try { body = await req.json(); } catch { return json({ ok: false, error: "json" }, 400); }
  const { table, id } = body;
  if (!table || !["requests", "bookings", "concierge_messages", "ticket_orders", "support_messages", "review_reports", "office_messages", "billing_alerts", "concierge_offers", "concierges"].includes(table) || typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return json({ ok: false, error: "input" }, 400);
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) { console.log("Falta RESEND_API_KEY: no se envía el aviso de", table, id); return json({ ok: false, reason: "no_key" }); }

  // Reclama la fila: solo filas recientes y aún no avisadas. Así nadie puede reenviar avisos antiguos.
  const since = new Date(Date.now() - 3600e3).toISOString();
  const { data: row, error } = await sb.from(table).update({ notified_at: new Date().toISOString() })
    .eq("id", id).is("notified_at", null).gt("created_at", since).select("*").maybeSingle();
  if (error) { console.error(error); return json({ ok: false }, 500); }
  if (!row) return json({ ok: true, skipped: true });

  let subject: string, html: string, text: string, replyTo: string;
  let cc: string[] = [];
  let onlyConcierge = false;
  let tierUid: string | null = ["requests", "concierge_messages", "bookings"].includes(table) ? row.client_id : null;
  let toList: string[] | null = null; // destinatarios distintos de la oficina (avisos de facturación)
  if (table === "billing_alerts") {
    const { data: bs } = await sb.from("billing_settings").select("billing_email").limit(1).maybeSingle();
    toList = [bs?.billing_email || TO];
    const KINDS: Record<string, string> = { hold_placed: "Retención puesta", hold_expiring: "Retención a punto de caducar", hold_captured: "Retención cobrada",
      hold_released: "Retención liberada", hold_failed: "Sin retención: pago pendiente", manual: "Acción manual" };
    const { data: tr } = row.trip_id ? await sb.from("trips").select("id,ref,client_id").eq("id", row.trip_id).maybeSingle() : { data: null };
    const { data: bk } = row.booking_id ? await sb.from("bookings").select("id,ref,client_name").eq("id", row.booking_id).maybeSingle() : { data: null };
    const urgent = ["hold_expiring", "manual", "hold_failed"].includes(row.kind);
    subject = `${urgent ? "URGENTE · " : ""}[FACTURACIÓN] ${row.title}`;
    replyTo = TO;
    const link = tr ? `${SITE}/#/viaje/${tr.id}` : bk ? `${SITE}/#/r/${bk.id}` : `${SITE}/#/admin/facturacion`;
    html = page(subject, [["Aviso", esc(KINDS[row.kind] || row.kind)], ["Carrito", esc(tr?.ref)], ["Reserva", esc(bk?.ref)], ["Cliente", esc(bk?.client_name)],
      ["Importe", row.amount != null ? `<b>${esc(eur(row.amount))}</b>` : ""], ["Caduca", row.due_at ? esc(fdt(row.due_at)) : ""], ["Detalle", esc(row.details)]],
      `<p style="margin-top:14px;color:#7a6a4a;font-size:13px">Márcalo como hecho en Plataforma → Facturación → Avisos.</p>`, link);
    text = `${subject}\n\n${row.details || ""}\n${row.amount != null ? "Importe: " + eur(row.amount) + "\n" : ""}${row.due_at ? "Caduca: " + fdt(row.due_at) + "\n" : ""}\n${link}`;
    tierUid = tr?.client_id || null;
  } else if (table === "requests") {
    const urgent = row.priority === "urgent";
    if (row.kind === "black" && row.assigned_to) {
      const { data: con } = await sb.from("concierges").select("email").eq("user_id", row.assigned_to).maybeSingle();
      if (con?.email && con.email !== TO) cc = [con.email];
    }
    const priv = !!row.concierge_only;
    onlyConcierge = priv && cc.length > 0;
    // Petición privada sin email del concierge: la oficina solo sabe que existe, no lo que pide
    const hide = priv && !onlyConcierge;
    subject = `${urgent ? "URGENTE · " : ""}${priv ? "Petición privada " : "Nueva solicitud "}${row.ref} · ${KIND[row.kind] || row.kind}${hide ? "" : ` · ${row.name}`}`;
    replyTo = hide ? TO : row.email;
    html = page(`${urgent ? "URGENTE · " : ""}${priv ? "Petición privada para su concierge" : "Nueva solicitud"} · ${KIND[row.kind] || row.kind}`, [
      ["Referencia", `<b>${esc(row.ref)}</b>`], ["Cliente", hide ? "" : esc(row.name)],
      ["Email", hide ? "" : `<a href="mailto:${esc(row.email)}">${esc(row.email)}</a>`], ["Teléfono", hide ? "" : esc(row.phone)],
      ["Prioridad", urgent ? "<b style=\"color:#b3261e\">Urgente</b>" : ""],
      ["Recibida", esc(fdt(row.created_at))]],
      hide ? `<p style="background:#f6efe0;padding:12px;border-radius:8px">El cliente ha pedido que esta petición la vea solo su concierge, pero su concierge no tiene email. Avísale para que la abra en la plataforma.</p>`
        : `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:#f6efe0;padding:12px;border-radius:8px">${esc(row.summary)}</pre>${priv ? `<p style="color:#7a6a4a;font-size:13px">El cliente ha pedido que esta petición la veas solo tú: la oficina no la recibe.</p>` : ""}`,
      row.kind === "black" ? `${SITE}/#/concierge` : `${SITE}/#/admin/solicitudes`);
    text = hide ? `${subject}\n\nPetición privada: el contenido solo lo ve su concierge en la plataforma.` : `${subject}\n\n${row.summary}\n\nEmail: ${row.email}\nTeléfono: ${row.phone || "-"}\n\n${row.kind === "black" ? `${SITE}/#/concierge` : `${SITE}/#/admin/solicitudes`}`;
    // Ciudades con reparto por ofertas: aviso aparte a los concierges aprobados de la ciudad, sin datos del cliente
    if (!row.assigned_to && !row.concierge_only && row.client_id && ["custom", "service"].includes(row.kind) && row.destination_id) {
      const { data: d } = await sb.from("destinations").select("name,concierge_market").eq("id", row.destination_id).maybeSingle();
      if (d?.concierge_market) {
        const { data: cons } = await sb.from("concierges").select("email").eq("destination_id", row.destination_id).eq("status", "approved").eq("active", true);
        const bcc = [...new Set((cons || []).map((c) => c.email).filter(Boolean))].slice(0, 49) as string[];
        if (bcc.length) {
          const clean = String(row.summary || "").split("\n").filter((l) => !/(email|e-mail|correo|tel[eé]fono|phone|m[oó]vil|whatsapp|@|\+?[0-9][0-9 ]{7,})/i.test(l)).join("\n");
          const t = `Nueva solicitud en ${d.name}: envía tu oferta · New request in ${d.name}: send your offer`;
          await sendMail(key, { to: [FROM.replace(/^.*<|>.*$/g, "")], bcc, reply_to: TO, subject: `${t} · ${row.ref}`,
            html: page(t, [["Referencia · Reference", `<b>${esc(row.ref)}</b>`], ["Tipo · Type", esc(KIND[row.kind] || row.kind)], ["Recibida · Received", esc(fdt(row.created_at))], ["Idioma del cliente · Client language", esc(String(row.lang || "es").toUpperCase())]],
              `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:#f6efe0;padding:12px;border-radius:8px">${esc(clean)}</pre><p style="color:#7a6a4a;font-size:13px">Los datos del cliente se ven cuando acepta tu oferta. · The client's details are shown when they accept your offer.</p>`, `${SITE}/#/concierge/ofertas`),
            text: `${t} · ${row.ref}\n\n${clean}\n\n${SITE}/#/concierge/ofertas` });
        }
      }
    }
  } else if (table === "concierges") {
    const [{ data: d }, { data: pv }] = await Promise.all([
      sb.from("destinations").select("name,country,pending").eq("id", row.destination_id).maybeSingle(),
      sb.from("concierge_private").select("entity,legal_name").eq("concierge_id", row.id).maybeSingle()]);
    subject = `Nueva alta de concierge · ${row.name} · ${d?.name || row.destination_id}${d?.pending ? " (ciudad nueva)" : ""}`;
    replyTo = row.email || TO;
    html = page("Nueva alta de concierge pendiente de revisar", [
      ["Nombre", esc(row.name)], ["Ciudad", `${esc(d?.name)}${d?.country ? ` · ${esc(d.country)}` : ""}${d?.pending ? " · <b>ciudad nueva, pendiente de abrir</b>" : ""}`],
      ["Tipo", pv?.entity === "company" ? "Empresa" : "Autónomo"], ["Nombre fiscal", esc(pv?.legal_name)], ["Idiomas", esc((row.languages || []).join(", ").toUpperCase())],
      ["Email", `<a href="mailto:${esc(row.email)}">${esc(row.email)}</a>`], ["Teléfono", esc(row.phone)]],
      `<p style="color:#7a6a4a;font-size:13px">Revisa los documentos y apruébalo o recházalo en Plataforma → Concierges → Altas.</p>`, `${SITE}/#/admin/concierges`);
    text = `${subject}\n\n${SITE}/#/admin/concierges`;
    tierUid = null;
  } else if (table === "concierge_offers") {
    const { data: rq } = await sb.from("requests").select("id,ref,email,name,client_id,lang").eq("id", row.request_id).maybeSingle();
    const { data: con } = await sb.from("concierges").select("name").eq("id", row.concierge_id).maybeSingle();
    if (!rq?.email) return json({ ok: true, skipped: true });
    toList = [rq.email];
    tierUid = null;
    // En español si el cliente usa la web en español; si no, en inglés
    const es = !rq.lang || rq.lang === "es";
    const W = es ? { s: "Nueva propuesta para tu solicitud", h: "Tienes una nueva propuesta", r: "Solicitud", f: "Su tarifa", e: "Coste estimado de los servicios", v: "Válida hasta", n: "Compara las propuestas y acepta la que prefieras en tu solicitud." }
      : { s: "New proposal for your request", h: "You have a new proposal", r: "Request", f: "Concierge fee", e: "Estimated cost of services", v: "Valid until", n: "Compare the proposals and accept the one you prefer in your request." };
    subject = `${W.s} ${rq.ref} · ${eur(row.fee)}`;
    replyTo = TO;
    html = page(W.h, [[W.r, `<b>${esc(rq.ref)}</b>`], ["Concierge", esc(con?.name)], [W.f, `<b>${esc(eur(row.fee))}</b>`],
      [W.e, row.services_estimate != null ? esc(eur(row.services_estimate)) : ""], [W.v, esc(fdt(row.valid_until))]],
      `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:#f6efe0;padding:12px;border-radius:8px">${esc(row.message)}</pre><p style="color:#7a6a4a;font-size:13px">${W.n}</p>`,
      `${SITE}/#/solicitud/${rq.id}`);
    text = `${subject}\n\n${row.message}\n\n${SITE}/#/solicitud/${rq.id}`;
  } else if (table === "support_messages") {
    const { data: tk } = await sb.from("support_tickets").select("*").eq("id", row.ticket_id).maybeSingle();
    tierUid = tk?.user_id || null;
    const [{ data: who }, { count }, { data: org }] = await Promise.all([
      sb.from("profiles").select("full_name,email").eq("id", tk?.user_id).maybeSingle(),
      sb.from("support_messages").select("id", { count: "exact", head: true }).eq("ticket_id", row.ticket_id),
      tk?.org_id ? sb.from("organizations").select("trade_name").eq("id", tk.org_id).maybeSingle() : Promise.resolve({ data: null })]);
    const first = (count || 0) <= 1;
    subject = `${first ? "Nueva incidencia" : "Respuesta en incidencia"} ${tk?.ref || ""} · ${tk?.subject || ""}`;
    replyTo = who?.email || TO;
    html = page(first ? "Nueva incidencia" : "Nueva respuesta del cliente", [
      ["Incidencia", `<b>${esc(tk?.ref)}</b> · ${esc(tk?.subject)}`], ["Tema", esc(tk?.topic)], ["Cliente", `${esc(who?.full_name || "")} · ${esc(who?.email || "")}`],
      ["Empresa", esc(org?.trade_name)], ["Reserva", esc(tk?.booking_ref)], ["Enviado", esc(fdt(row.created_at))]],
      `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:#f6efe0;padding:12px;border-radius:8px">${esc(row.body)}</pre>`,
      `${SITE}/#/soporte/${row.ticket_id}`);
    text = `${subject}\n\n${row.body}\n\n${SITE}/#/soporte/${row.ticket_id}`;
  } else if (table === "office_messages") {
    const { data: th } = await sb.from("office_threads").select("*").eq("id", row.thread_id).maybeSingle();
    tierUid = th?.side === "client" ? th.user_id : null;
    const [{ data: who }, { data: org }] = await Promise.all([
      sb.from("profiles").select("full_name,email").eq("id", th?.user_id).maybeSingle(),
      th?.org_id ? sb.from("organizations").select("trade_name").eq("id", th.org_id).maybeSingle() : Promise.resolve({ data: null })]);
    const SIDE: Record<string, string> = { client: "Cliente", provider: "Proveedor", company: "Empresa cliente" };
    const name = who?.full_name || who?.email || "Usuario";
    subject = `Chat ${th?.ref || ""} · ${SIDE[th?.side] || ""} · ${org?.trade_name || name}`;
    replyTo = TO;
    html = page("Nuevo mensaje en el chat", [
      ["Conversación", `<b>${esc(th?.ref)}</b>`], ["Quién", `${esc(SIDE[th?.side] || "")}${org ? ` · ${esc(org.trade_name)}` : ""}`],
      ["Persona", `${esc(name)}${who?.email ? ` · ${esc(who.email)}` : ""}`], ["Enviado", esc(fdt(row.created_at))]],
      `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:#f6efe0;padding:12px;border-radius:8px">${esc(row.body)}</pre>
      <p style="color:#7a6a4a;font-size:13px">Los siguientes mensajes de esta conversación no envían email durante 30 minutos: respóndelos desde Plataforma → Chat.</p>`,
      `${SITE}/#/admin/chat`);
    text = `${subject}\n\n${row.body}\n\n${SITE}/#/admin/chat`;
  } else if (table === "review_reports") {
    const { data: rv } = await sb.from("reviews").select("*").eq("id", row.review_id).maybeSingle();
    const [{ data: svc }, { data: org }] = await Promise.all([
      sb.from("services").select("title_es").eq("id", rv?.service_id).maybeSingle(),
      sb.from("organizations").select("trade_name").eq("id", rv?.provider_id).maybeSingle()]);
    const WHY: Record<string, string> = { false: "Falsa o engañosa", offensive: "Ofensiva", personal_data: "Datos personales", not_a_client: "No fue cliente", spam: "Spam o publicidad", other: "Otro motivo" };
    const WHO: Record<string, string> = { client: "Cliente", provider: "Proveedor", admin: "V Concierge" };
    subject = `Opinión denunciada · ${svc?.title_es || "Servicio"} · ${WHY[row.reason] || row.reason}`;
    replyTo = TO;
    html = page("Opinión denunciada", [
      ["Servicio", esc(svc?.title_es)], ["Proveedor", esc(org?.trade_name)], ["Motivo", esc(WHY[row.reason] || row.reason)],
      ["Denuncia", esc(WHO[row.reporter_role] || row.reporter_role)], ["Detalle", esc(row.details)],
      ["Opinión", `${"★".repeat(rv?.rating || 0)} · ${esc(rv?.author_name)}<br>${esc(rv?.comment)}`]], "", `${SITE}/#/admin/opiniones`);
    text = `${subject}\n\n${rv?.comment || ""}\n\n${SITE}/#/admin/opiniones`;
  } else if (table === "ticket_orders") {
    const [{ data: ev }, { data: tks }] = await Promise.all([
      sb.from("events").select("title_es,starts_at").eq("id", row.event_id).maybeSingle(),
      sb.from("tickets").select("holder_name,price,type_id").eq("order_id", row.id)]);
    subject = `Entradas ${row.ref} · ${ev?.title_es || "Evento"} · ${tks?.length || 0} × · ${eur(row.total)}`;
    replyTo = row.buyer_email || TO;
    html = page("Nueva compra de entradas", [
      ["Pedido", `<b>${esc(row.ref)}</b>`], ["Evento", esc(ev?.title_es)], ["Fecha", ev ? esc(fdt(ev.starts_at)) : ""],
      ["Entradas", esc(tks?.length || 0)], ["Total", `<b>${esc(eur(row.total))}</b>`], ["Comisión V Concierge", `${esc(eur(row.commission_amount))} (${esc(Number(row.commission_pct))} %)`],
      ["Estado", row.status === "paid" ? "Pagado" : "Pendiente de pago"], ["Comprador", esc(row.buyer_name)],
      ["Email", `<a href="mailto:${esc(row.buyer_email)}">${esc(row.buyer_email)}</a>`]], "", `${SITE}/#/admin/eventos`);
    text = `${subject}\n\n${ev?.title_es || ""}\nComprador: ${row.buyer_name} · ${row.buyer_email}\n\n${SITE}/#/admin/eventos`;
  } else if (table === "concierge_messages") {
    const [{ data: cli }, { data: con }] = await Promise.all([
      sb.from("profiles").select("full_name,email").eq("id", row.client_id).maybeSingle(),
      sb.from("concierges").select("name,email").eq("id", row.concierge_id).maybeSingle()]);
    const cn = cli?.full_name || cli?.email || "Cliente", kn = con?.name || "Concierge";
    const dir = row.sender_role === "client" ? `${cn} → ${kn}` : row.sender_role === "concierge" ? `${kn} → ${cn}` : `V Concierge → ${cn}`;
    subject = `${row.flagged ? "⚠ ALERTA · " : ""}Mensaje ${dir}`;
    replyTo = TO;
    html = page(row.flagged ? "⚠ Mensaje con alerta" : "Copia de mensaje", [
      ["Conversación", esc(dir)], ["Cliente", `${esc(cn)}${cli?.email ? ` · ${esc(cli.email)}` : ""}`], ["Concierge", esc(kn)],
      ["Enviado", esc(fdt(row.created_at))], ["Alerta", row.flagged ? `<b style="color:#b3261e">${esc(row.flag_reason)}</b>` : ""]],
      `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:${row.flagged ? "#fbe3e1" : "#f6efe0"};padding:12px;border-radius:8px">${esc(row.body)}</pre>`,
      `${SITE}/#/admin/conversaciones`);
    text = `${subject}\n\n${row.body}\n\n${row.flagged ? "Alerta: " + row.flag_reason + "\n\n" : ""}${SITE}/#/admin/conversaciones`;
  } else {
    const [{ data: svc }, { data: org }] = await Promise.all([
      sb.from("services").select("title_es").eq("id", row.service_id).maybeSingle(),
      sb.from("organizations").select("trade_name").eq("id", row.provider_id).maybeSingle()]);
    subject = `Nueva reserva ${row.ref} · ${svc?.title_es || "Servicio"} · ${eur(row.total)}`;
    replyTo = row.client_email;
    html = page("Nueva reserva", [
      ["Referencia", `<b>${esc(row.ref)}</b>`], ["Servicio", esc(svc?.title_es)], ["Proveedor", esc(org?.trade_name)],
      ["Fechas", `${esc(fdt(row.starts_at))} – ${esc(fdt(row.ends_at))}`], ["Personas", esc(row.guests)],
      ["Total", `<b>${esc(eur(row.total))}</b>`], ["Comisión V Concierge", `${esc(eur(row.commission_amount))} (${esc(Number(row.commission_pct))} %)`],
      ["Estado", esc(BST[row.status] || row.status)], ["Cliente", esc(row.client_name)],
      ["Email", `<a href="mailto:${esc(row.client_email)}">${esc(row.client_email)}</a>`], ["Teléfono", esc(row.client_phone)],
      ["Notas", esc(row.notes)]], "", `${SITE}/#/r/${row.id}`);
    text = `${subject}\n\n${svc?.title_es || ""} · ${org?.trade_name || ""}\n${fdt(row.starts_at)} – ${fdt(row.ends_at)}\nCliente: ${row.client_name} · ${row.client_email}\n\n${SITE}/#/r/${row.id}`;
  }
  // Prioridad por tipo de cliente en el asunto
  try { subject = (await tierPrefix(tierUid)) + subject; } catch (e) { console.error("plan del cliente", (e as Error).message); }

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: toList || (onlyConcierge ? cc : [TO, ...cc]), reply_to: replyTo, subject, html, text }),
  });
  if (!r.ok) {
    console.error("Resend", r.status, await r.text());
    await sb.from(table).update({ notified_at: null }).eq("id", id); // se puede reintentar
    return json({ ok: false, error: "send" }, 502);
  }
  return json({ ok: true });
});
