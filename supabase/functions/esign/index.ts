// V Concierge · Firma electrónica.
// action "preview": devuelve el texto exacto que se va a firmar (contrato de alquiler o de colaboración).
// action "sign": comprueba que quien llama puede firmar ese documento, vuelve a comprobar su contraseña,
//   genera el PDF firmado (documento + firma dibujada + hoja de pruebas), lo guarda en el almacén privado
//   `signed-docs`, deja el registro inalterable en `e_signatures` y aplica la firma (contrato firmado, documento entregado…).
import * as PDFLib from "npm:pdf-lib@1.17.1";
import qrcode from "npm:qrcode-generator@1.4.4";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { buildSignedPdf, docText } from "./sigdoc.js";

const qrMatrix = (text: string) => { const q = qrcode(0, "M"); q.addData(text); q.make(); const n = q.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => q.isDark(r, c))); };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const URL_ = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SITE = (Deno.env.get("SITE_URL") || "https://vconcierge.es").replace(/\/$/, "");
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (data: Uint8Array | string) => hex(await crypto.subtle.digest("SHA-256", typeof data === "string" ? new TextEncoder().encode(data) : data));
const newRef = () => { const d = new Date(), a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(4));
  return `FE-${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}-${Array.from(r, (x) => a[x % a.length]).join("")}`; };
// Logotipo de la cabecera (se descarga una vez por arranque)
let logoBytes: Uint8Array | null | undefined;
async function getLogo() {
  if (logoBytes !== undefined) return logoBytes;
  try { const r = await fetch(`${SITE}/img/logo-pdf.png`); logoBytes = r.ok ? new Uint8Array(await r.arrayBuffer()) : null; } catch { logoBytes = null; }
  return logoBytes;
}
class E extends Error { constructor(m: string, public status = 400) { super(m); } }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const auth = req.headers.get("Authorization") || "";
    const userClient = createClient(URL_, ANON, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) throw new E("Inicia sesión", 401);
    const body = await req.json().catch(() => ({}));
    const { action, kind, id } = body as { action?: string; kind?: string; id?: string };
    if (!["preview", "sign"].includes(action || "") || !["rental", "partner", "employee"].includes(kind || "") || !/^[0-9a-f-]{36}$/.test(id || "")) throw new E("input");
    const lang = body.lang === "es" ? "es" : "en";
    const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // ----- Qué se firma y si esta persona puede firmarlo -----
    let title = "", docRef = "", text = "", basePdf: Uint8Array | null = null, links: Record<string, string | null> = {};
    let apply: (sigId: string, ref: string, name: string, at: string, ua: string) => Promise<void>;
    if (kind === "rental") {
      const { data: b } = await userClient.from("bookings").select("*").eq("id", id).maybeSingle();
      if (!b) throw new E("Reserva no encontrada", 404);
      const { data: mem } = b.company_id ? await admin.from("organization_members").select("org_id").eq("user_id", user.id).eq("org_id", b.company_id) : { data: [] };
      if (b.client_id !== user.id && !(mem || []).length) throw new E("Solo el cliente puede firmar el contrato", 403);
      if (!(b.required_docs || []).includes("contract")) throw new E("Este servicio no pide contrato", 409);
      if (!["requested", "awaiting_payment", "paid"].includes(b.status)) throw new E("La reserva ya no admite documentos", 409);
      const { data: prev } = await admin.from("booking_documents").select("id").eq("booking_id", b.id).eq("kind", "contract").neq("status", "rejected");
      if ((prev || []).length) throw new E("El contrato ya está firmado", 409);
      const [{ data: svc }, { data: prov }] = await Promise.all([admin.from("services").select("title_es,title_en").eq("id", b.service_id).maybeSingle(), admin.from("organizations").select("trade_name").eq("id", b.provider_id).maybeSingle()]);
      text = docText("rental", lang, { b, svcName: (lang === "en" && svc?.title_en) || svc?.title_es || "Servicio", provName: prov?.trade_name });
      title = `${lang === "es" ? "Contrato de alquiler" : "Rental agreement"} · ${b.ref}`; docRef = title; links = { booking_id: b.id };
      apply = async (sigId, ref, name, at) => {
        const { error } = await admin.from("booking_documents").insert({ booking_id: b.id, kind: "contract", status: "approved", uploaded_by: user.id, data: { signed_name: name, signed_at: at, signature_id: sigId, signature_ref: ref, text } });
        if (error) throw error;
        await admin.from("booking_events").insert({ booking_id: b.id, status: b.status, actor_id: user.id, note: `Contrato firmado electrónicamente (${ref})` });
      };
    } else if (kind === "partner") {
      const { data: c } = await admin.from("crm_contracts").select("*").eq("id", id).maybeSingle();
      if (!c) throw new E("Contrato no encontrado", 404);
      const { data: mem } = await admin.from("organization_members").select("member_role").eq("user_id", user.id).eq("org_id", c.org_id).in("member_role", ["owner", "manager"]);
      if (!(mem || []).length) throw new E("Solo el titular o un gestor de la empresa puede firmar", 403);
      if (c.status !== "sent") throw new E(c.status === "signed" ? "El contrato ya está firmado" : "Este contrato no está pendiente de firma", 409);
      const [{ data: org }, { data: priv }] = await Promise.all([admin.from("organizations").select("kind,trade_name").eq("id", c.org_id).maybeSingle(), admin.from("organization_private").select("legal_name,tax_id,address,referral_mode,referral_pct,rappel_pct,collab_rappel_pct").eq("org_id", c.org_id).maybeSingle()]);
      text = docText("partner", lang, { c, org, priv });
      title = `${lang === "es" ? "Contrato de colaboración" : "Collaboration agreement"} · ${org?.trade_name || ""}`; docRef = `${title} · ${c.id.slice(0, 8).toUpperCase()}`; links = { org_id: c.org_id };
      apply = async () => {
        const { data, error } = await admin.from("crm_contracts").update({ status: "signed" }).eq("id", c.id).eq("status", "sent").select("id");
        if (error) throw error; if (!(data || []).length) throw new E("El contrato cambió mientras firmabas", 409);
      };
    } else {
      const { data: d } = await admin.from("emp_documents").select("*").eq("id", id).maybeSingle();
      const { data: emp } = await admin.from("employees").select("id,full_name").eq("user_id", user.id).eq("active", true).maybeSingle();
      if (!d || !emp || (d.employee_id && d.employee_id !== emp.id)) throw new E("Documento no encontrado", 404);
      if (!d.requires_signature) throw new E("Este documento no pide firma", 409);
      const { data: prev } = await admin.from("emp_signatures").select("document_id").eq("document_id", d.id).eq("employee_id", emp.id);
      if ((prev || []).length) throw new E("Ya has firmado este documento", 409);
      title = d.title; docRef = d.title + (d.period ? ` · ${d.period}` : ""); links = { employee_id: emp.id };
      if (d.storage_path) {
        const { data: f, error } = await admin.storage.from("employee-docs").download(d.storage_path);
        if (error || !f) throw new E("No se ha podido abrir el documento", 500);
        basePdf = new Uint8Array(await f.arrayBuffer());
      } else text = d.title;
      apply = async (_s, _r, name, _a, ua) => {
        const { error } = await admin.from("emp_signatures").insert({ document_id: d.id, employee_id: emp.id, signed_name: name, user_agent: ua });
        if (error) throw error;
      };
    }
    if (action === "preview") return json({ title, text, has_pdf: !!basePdf });

    // ----- Firma -----
    const name = String(body.name || "").trim().replace(/\s+/g, " ");
    if (name.length < 3 || name.length > 120) throw new E("Escribe tu nombre completo");
    if (body.accept !== true) throw new E("Marca que has leído el documento");
    const since = new Date(Date.now() - 15 * 60e3).toISOString();
    const { count } = await admin.from("esign_failures").select("id", { count: "exact", head: true }).eq("user_id", user.id).gt("created_at", since);
    if ((count || 0) >= 5) throw new E("Demasiados intentos. Espera 15 minutos y vuelve a probar.", 429);
    const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email: user.email, password: String(body.password || "") }) });
    if (!r.ok) { await admin.from("esign_failures").insert({ user_id: user.id }); throw new E("La contraseña no es correcta", 401); }
    let drawing: Uint8Array | null = null;
    const m = String(body.drawing || "").match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
    if (m && m[1].length < 400000) drawing = Uint8Array.from(atob(m[1]), (ch) => ch.charCodeAt(0));
    const ua = (req.headers.get("user-agent") || "").slice(0, 400), ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null;
    const sigId = crypto.randomUUID(), ref = newRef(), at = new Date();
    const content_sha256 = await sha(basePdf || text);
    const sig = { ref, signer_name: name, signer_email: user.email!, signer_id: user.id, signed_at: at, ip, ua, method: "password", content_sha256 };
    const { bytes } = await buildSignedPdf(PDFLib, qrMatrix, { lang, title, docRef, text, basePdf, sig, drawing, site: SITE, logo: await getLogo() });
    const pdf_sha256 = await sha(bytes);
    const path = `${sigId}.pdf`;
    const up = await admin.storage.from("signed-docs").upload(path, bytes, { contentType: "application/pdf", upsert: false });
    if (up.error) throw new E("No se ha podido guardar el documento firmado", 500);
    const { error: ie } = await admin.from("e_signatures").insert({ id: sigId, ref, kind, ref_id: id, ...links, document_title: docRef, signer_id: user.id, signer_name: name, signer_email: user.email,
      signed_at: at.toISOString(), ip, user_agent: ua, method: "password", content_sha256, pdf_sha256, storage_path: path, lang });
    if (ie) { await admin.storage.from("signed-docs").remove([path]); throw new E("No se ha podido registrar la firma", 500); }
    await apply(sigId, ref, name, at.toISOString(), ua);
    return json({ ok: true, id: sigId, ref, path });
  } catch (e) {
    const err = e as E; if (!(err instanceof E)) console.error(e);
    return json({ error: err instanceof E ? err.message : "No se ha podido firmar" }, err instanceof E ? err.status : 500);
  }
});
