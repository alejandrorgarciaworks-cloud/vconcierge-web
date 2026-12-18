// V Concierge · Trabaja con nosotros (18 dic 2026)
// - table "job_mail_queue": envía la plantilla al candidato (o el aviso a la oficina) y marca la fila como enviada.
//   Solo filas recientes y aún no enviadas: nadie puede reenviar emails antiguos llamando a la función.
// - table "cleanup": borra las candidaturas caducadas o retiradas con su CV, y los CV subidos que nunca se enviaron.
// Secretos: RESEND_API_KEY (obligatorio para enviar), NOTIFY_EMAIL, CAREERS_EMAIL (opcional), NOTIFY_FROM, SITE_URL.
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const OFFICE = Deno.env.get("CAREERS_EMAIL") || Deno.env.get("NOTIFY_EMAIL") || "info@vconcierge.es";
const FROM = Deno.env.get("NOTIFY_FROM") || "V Concierge <info@vconcierge.es>";
const SITE = (Deno.env.get("SITE_URL") || "https://vconcierge.es").replace(/\/$/, "");
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function html(body: string) {
  const paras = esc(body).split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, "<br>").replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#7a5a12">$1</a>')}</p>`).join("");
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1408;max-width:620px">
    <div style="background:#0b0a08;padding:14px 20px;border-radius:10px;margin:0 0 18px"><img src="${SITE}/img/logo-pdf.png" width="180" height="42" alt="V Concierge" style="display:block;border:0;width:180px;height:auto"></div>${paras}</div>`;
}

async function send(key: string, m: Record<string, unknown>) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, ...m }) });
  if (!r.ok) { const t = await r.text(); console.error("Resend", r.status, t); return t.slice(0, 300) || String(r.status); }
  return null;
}

async function cleanup() {
  const now = new Date().toISOString();
  const { data: old } = await sb.from("job_applications").select("id,cv_path").lte("delete_after", now).limit(500);
  let removed = 0;
  if (old?.length) {
    await sb.storage.from("cv").remove(old.map((a) => a.cv_path));
    const { error } = await sb.from("job_applications").delete().in("id", old.map((a) => a.id));
    if (error) console.error(error); else removed = old.length;
  }
  // CV subidos hace más de un día que nunca se llegaron a enviar
  const { data: files } = await sb.storage.from("cv").list("nuevos", { limit: 1000 });
  const day = Date.now() - 86400e3;
  const stale = (files || []).filter((f) => f.created_at && new Date(f.created_at).getTime() < day).map((f) => `nuevos/${f.name}`);
  let orphans = 0;
  if (stale.length) {
    const { data: used } = await sb.from("job_applications").select("cv_path").in("cv_path", stale);
    const keep = new Set((used || []).map((u) => u.cv_path));
    const del = stale.filter((p) => !keep.has(p));
    if (del.length) { await sb.storage.from("cv").remove(del); orphans = del.length; }
  }
  return { removed, orphans };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: true });
  let body: { table?: string; id?: string };
  try { body = await req.json(); } catch { return json({ ok: false, error: "json" }, 400); }
  if (body.table === "cleanup") return json({ ok: true, ...(await cleanup()) });
  if (body.table !== "job_mail_queue" || typeof body.id !== "string" || !/^[0-9a-f-]{36}$/.test(body.id)) return json({ ok: false, error: "input" }, 400);
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) { console.log("Falta RESEND_API_KEY"); return json({ ok: false, reason: "no_key" }); }

  const since = new Date(Date.now() - 3600e3).toISOString();
  const { data: q, error } = await sb.from("job_mail_queue").update({ notified_at: new Date().toISOString() })
    .eq("id", body.id).is("notified_at", null).gt("created_at", since).select("*").maybeSingle();
  if (error) { console.error(error); return json({ ok: false }, 500); }
  if (!q) return json({ ok: true, skipped: true });

  const { data: a } = await sb.from("job_applications").select("*").eq("id", q.application_id).maybeSingle();
  if (!a || a.status === "withdrawn") return json({ ok: true, skipped: "no_app" });
  const { data: op } = a.opening_id ? await sb.from("job_openings").select("title").eq("id", a.opening_id).maybeSingle() : { data: null };
  const en = a.lang !== "es";
  const puesto = op?.title || (en ? "Open application" : "Candidatura espontánea");

  let err: string | null;
  if (q.to_office) {
    const { data: url } = await sb.storage.from("cv").createSignedUrl(a.cv_path, 7 * 86400);
    const text = `Nueva candidatura ${a.ref}\n\nPuesto: ${puesto}\nNombre: ${a.full_name}\nEmail: ${a.email}\nTeléfono: ${a.phone || "-"}\nCiudad: ${a.city || "-"}\nIdiomas: ${a.languages || "-"}\nÁrea: ${a.area || "-"}\nLinkedIn: ${a.linkedin || "-"}\nAcepta conservar el CV para futuros procesos: ${a.consent_future ? "sí (12 meses)" : "no (6 meses como máximo)"}\n\n${a.message || ""}\n\nCV (enlace válido 7 días): ${url?.signedUrl || "en la plataforma"}\nGestionar: ${SITE}/#/admin/empleo`;
    err = await send(key, { to: [OFFICE], reply_to: a.email, subject: `[EMPLEO] ${puesto} · ${a.full_name}`, text, html: html(text) });
  } else {
    const { data: t } = await sb.from("job_templates").select("*").eq("key", q.template_key).maybeSingle();
    if (!t) { await sb.from("job_mail_queue").update({ error: "plantilla" }).eq("id", q.id); return json({ ok: false, error: "template" }); }
    const retirar = `${SITE}/#/empleo/retirar/${a.withdraw_token}`;
    const fut = a.consent_future
      ? (en ? " and, as you agreed, to consider you for future vacancies for up to 12 months" : " y, como nos autorizaste, para tenerte en cuenta en futuras vacantes durante 12 meses como máximo")
      : (en ? ". We will delete it when the process ends, within 6 months at the latest" : ". Los borraremos al terminar el proceso, en un plazo máximo de 6 meses");
    const futRej = a.consent_future
      ? (en ? "As you agreed, we will keep your CV for future vacancies for up to 12 months. You can ask us to delete it at any time: " + retirar : "Como nos autorizaste, guardaremos tu CV para futuras vacantes durante 12 meses como máximo. Puedes pedir que lo borremos cuando quieras: " + retirar)
      : (en ? "We will delete your data within one month." : "Borraremos tus datos en el plazo de un mes.");
    const fill = (s: string) => s.replaceAll("{nombre}", a.full_name.split(" ")[0]).replaceAll("{puesto}", puesto).replaceAll("{ref}", a.ref)
      .replaceAll("{retirar}", retirar).replaceAll("{futuros_rechazo}", futRej).replaceAll("{futuros}", fut);
    const subject = fill(en ? t.subject_en : t.subject_es), text = fill(en ? t.body_en : t.body_es);
    err = await send(key, { to: [a.email], reply_to: OFFICE, subject, text, html: html(text) });
  }
  if (err) { await sb.from("job_mail_queue").update({ notified_at: null, error: err }).eq("id", q.id); return json({ ok: false, error: "send" }, 502); }
  return json({ ok: true });
});
