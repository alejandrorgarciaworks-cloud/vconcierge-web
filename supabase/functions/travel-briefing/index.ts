// V Concierge · Novedades diarias para el Asistente de viajes (18 dic 2026).
// La base de datos la llama cada día a las 05:37 UTC (vc-agent-briefing). Llamarla de más no gasta: solo trabaja
// para los sitios que aún no tienen novedades de hoy. Busca en la web noticias de las últimas 48 horas que afecten
// al turismo de lujo (huelgas, aeropuertos, tiempo, aperturas, cierres, eventos, normas, ventajas para clientes)
// en el mundo y en cada ciudad activa, y las guarda en agent_briefings para que el asistente las use.
// Secretos: ANTHROPIC_API_KEY (sin clave no hace nada).
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });
const MODEL = Deno.env.get("AGENT_MODEL") || "claude-sonnet-5-5";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

async function brief(key: string, place: string, label: string) {
  const day = today();
  const ask = place === "mundo"
    ? `Hoy es ${day}. Busca en la web las noticias de las últimas 48 horas que afecten a los viajeros de lujo en el mundo: huelgas y retrasos en aeropuertos y aerolíneas, alertas meteorológicas o sanitarias, cierres y cambios de normas de entrada o visados, grandes eventos, aperturas destacadas de hoteles y restaurantes, y destinos de moda.`
    : `Hoy es ${day}. Busca en la web las noticias de las últimas 48 horas sobre ${label} que afecten a un viajero de lujo: aeropuerto y transporte, huelgas, tiempo, aperturas y cierres de hoteles, restaurantes, beach clubs y clubs, eventos y fiestas, normas y tasas nuevas, y ventajas u ofertas para visitantes.`;
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL, max_tokens: 1500,
      system: "Eres el documentalista del equipo de concierge de V Concierge. Resumes noticias para que el asistente de viajes informe bien a clientes de lujo. Escribe en español, en viñetas cortas (máximo 12), cada una con la fecha del hecho. Solo hechos comprobados en las fuentes, nada inventado. Si no hay nada relevante, escribe «Sin novedades relevantes».",
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
      messages: [{ role: "user", content: ask }],
    }),
  });
  if (!r.ok) throw new Error(`Anthropic ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const d = await r.json();
  const text = (d.content || []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("").trim();
  const sources: { url: string; title: string }[] = [];
  for (const b of d.content || []) for (const c of b.citations || []) if (c.url && !sources.some((s) => s.url === c.url)) sources.push({ url: c.url, title: c.title || c.url });
  if (!text) throw new Error("respuesta vacía");
  await db.from("agent_briefings").upsert({ place, day, content: text.slice(0, 8000), sources: sources.slice(0, 20) }, { onConflict: "place,day" });
}

Deno.serve(async () => {
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ ok: false, reason: "no_key" });
  const day = today();
  const { data: dests } = await db.from("destinations").select("id,name,country").eq("active", true).order("sort");
  const places = [{ id: "mundo", label: "el mundo" }, ...(dests || []).map((d: any) => ({ id: d.id, label: `${d.name} (${d.country})` }))];
  const { data: done } = await db.from("agent_briefings").select("place").eq("day", day);
  const have = new Set((done || []).map((x: any) => x.place));
  const out: string[] = [];
  for (const p of places) {
    if (have.has(p.id)) { out.push(`${p.id}:ya`); continue; }
    try { await brief(key, p.id, p.label); out.push(`${p.id}:ok`); }
    catch (e) { console.error("novedades", p.id, (e as Error).message); out.push(`${p.id}:error`); }
  }
  return json({ ok: true, day, out });
});
