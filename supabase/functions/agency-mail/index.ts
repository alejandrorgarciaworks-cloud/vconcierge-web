// V Concierge · Aviso al cliente en las reservas como agencia (19 dic 2026). Desde info@vconcierge.es, con Resend.
// La base de datos llama con {id} (la solicitud) cuando el concierge pulsa «Empezar a pagar al establecimiento»
// (función agency_start_payment). El cliente recibe: «Estamos procesando tu solicitud…» y sabe que ya no puede cancelar.
// Seguridad: solo si la marca es reciente (10 min) y una sola vez por solicitud (push_claim). Secretos: RESEND_API_KEY, NOTIFY_FROM, SITE_URL.
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const FROM = Deno.env.get("NOTIFY_FROM") || "V Concierge <info@vconcierge.es>";
const REPLY = Deno.env.get("NOTIFY_EMAIL") || "info@vconcierge.es";
const SITE = (Deno.env.get("SITE_URL") || "https://vconcierge.es").replace(/\/$/, "");
const RECENT = 10 * 60e3;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const T = {
  es: { title: "Estamos procesando tu solicitud", body: "En cuanto tu mesa o tus entradas estén confirmadas, te llegarán todos los datos de tu reserva y los códigos QR para presentarlos en la puerta. Desde este momento la reserva ya no se puede cancelar.",
    ref: "Referencia", open: "Ver mi solicitud", foot: "V Concierge · Ibiza · Si tienes cualquier duda, responde a este email." },
  en: { title: "We are processing your request", body: "As soon as your table or tickets are confirmed, you will receive all your booking details and the QR codes to show at the door. From now on this booking can no longer be cancelled.",
    ref: "Reference", open: "View my request", foot: "V Concierge · Ibiza · If you have any questions, just reply to this email." },
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: true });
  let body: { id?: string };
  try { body = await req.json(); } catch { return json({ ok: false }, 400); }
  if (!/^[0-9a-f-]{36}$/.test(String(body.id ?? ""))) return json({ ok: false, error: "input" }, 400);
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ ok: false, reason: "no_key" });
  const { data: r } = await sb.from("requests").select("id,ref,email,lang,client_id,agency_paying_at").eq("id", body.id).maybeSingle();
  if (!r?.agency_paying_at || Date.now() - new Date(r.agency_paying_at).getTime() > RECENT || !r.email) return json({ ok: false, reason: "stale" });
  const { data: ok } = await sb.rpc("push_claim", { p_kind: "mail", p_ref: `agency:${r.id}` });
  if (ok === false) return json({ ok: true, skip: "dup" });
  const { data: prof } = r.client_id ? await sb.from("profiles").select("lang,email").eq("id", r.client_id).maybeSingle() : { data: null };
  const l = ((prof?.lang || r.lang || "es") === "es" ? "es" : "en") as "es" | "en", t = T[l];
  const to = prof?.email || r.email, link = `${SITE}/#/solicitud/${r.id}`;
  const html = `<div style="background:#f4efe4;padding:24px 12px"><div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1408;max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden">
  <div style="background:#0b0a08;padding:16px 24px"><img src="${SITE}/img/logo-pdf.png" width="200" height="47" alt="V Concierge" style="display:block;border:0;width:200px;height:auto"></div>
  <div style="padding:24px"><h2 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 10px">${esc(t.title)}</h2>
    <p style="margin:0 0 16px">${esc(t.body)}</p><p style="margin:0;font-size:14px;color:#7a6a4a">${esc(t.ref)}: <b style="color:#1a1408">${esc(r.ref)}</b></p>
    <p style="margin:24px 0 4px"><a href="${esc(link)}" style="display:inline-block;background:#d4af5f;color:#1a1408;padding:12px 26px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(t.open)}</a></p></div>
  <div style="padding:14px 24px;border-top:1px solid #eadfc8;color:#7a6a4a;font-size:12px">${esc(t.foot)}</div></div></div>`;
  const text = [t.title, "", t.body, "", `${t.ref}: ${r.ref}`, "", `${t.open}: ${link}`].join("\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: REPLY, subject: `${t.title} · ${r.ref}`, html, text }),
  });
  if (!res.ok) { console.error("Resend", res.status, await res.text()); return json({ ok: false, error: "send" }, 502); }
  return json({ ok: true });
});
