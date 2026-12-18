// V Concierge · Alarma de emergencia al móvil de dirección (18 dic 2026)
// - table "ops_alerts": envía con Pushover, en prioridad de emergencia, las alarmas recientes aún no enviadas.
//   Suena aunque el móvil esté en silencio (si se activa en la app) y se repite cada minuto hasta confirmarla.
// - table "check": comprueba que la web responde; si falla dos veces seguidas, crea una alarma «web caída».
// Nadie puede forzar alarmas falsas llamando a la función: solo envía filas de la tabla y solo crea
// la de «web caída» si la web falla de verdad (y no más de una cada 30 minutos).
// Secretos (los pone el dueño en Supabase, nunca en el chat): PUSHOVER_APP_TOKEN y PUSHOVER_USER_KEY.
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TOKEN = Deno.env.get("PUSHOVER_APP_TOKEN");
const USER = Deno.env.get("PUSHOVER_USER_KEY");
const SITE = (Deno.env.get("SITE_URL") || "https://vconcierge.es").replace(/\/$/, "");
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

async function sendPending() {
  const since = new Date(Date.now() - 3600e3).toISOString();
  // Reclamar las filas: solo las de la última hora y sin enviar, para no reenviar nunca alarmas viejas.
  const { data: rows, error } = await sb.from("ops_alerts").update({ sent_at: new Date().toISOString() })
    .is("sent_at", null).gte("created_at", since).select("id,kind,title,message");
  if (error) throw error;
  let sent = 0;
  for (const r of rows ?? []) {
    if (!TOKEN || !USER) { await sb.from("ops_alerts").update({ send_error: "Pushover sin configurar (faltan PUSHOVER_APP_TOKEN y PUSHOVER_USER_KEY)" }).eq("id", r.id); continue; }
    const form = new URLSearchParams({
      token: TOKEN, user: USER, title: `V Concierge · ${r.title}`, message: r.message,
      priority: "2", retry: "60", expire: "3600", sound: "siren", url: `${SITE}/#/admin/alarmas`, url_title: "Abrir alarmas",
    });
    try {
      const res = await fetch("https://api.pushover.net/1/messages.json", { method: "POST", body: form, signal: AbortSignal.timeout(10000) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.status !== 1) throw new Error((body.errors || [res.statusText]).join("; "));
      await sb.from("ops_alerts").update({ receipt: body.receipt ?? null, send_error: null }).eq("id", r.id);
      sent++;
    } catch (e) {
      await sb.from("ops_alerts").update({ send_error: String((e as Error).message || e).slice(0, 300) }).eq("id", r.id);
    }
  }
  return sent;
}

async function webOk() {
  try {
    const res = await fetch(`${SITE}/?salud=${Date.now()}`, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    return res.ok;
  } catch { return false; }
}

async function check() {
  if (await webOk()) return "ok";
  await new Promise((r) => setTimeout(r, 20000));
  if (await webOk()) return "ok tras reintento";
  const { count } = await sb.from("ops_alerts").select("id", { count: "exact", head: true })
    .eq("kind", "web_down").gte("created_at", new Date(Date.now() - 30 * 60e3).toISOString());
  if (!count) {
    await sb.from("ops_alerts").insert({ kind: "web_down", title: "La web no responde",
      message: `${SITE} no ha respondido en dos comprobaciones seguidas. Revisa Netlify y Supabase.` });
  }
  return "caída";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const b = await req.json().catch(() => ({}));
  try {
    if (b.table === "ops_alerts") return json({ sent: await sendPending() });
    if (b.table === "check") return json({ web: await check() });
    return json({ error: "Petición no válida" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
