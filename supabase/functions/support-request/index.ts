import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { sendTelegram } from "../_shared/telegram.ts";
import { escapeTelegramHtml, normalizeWhatsApp, supportWhatsAppLink } from "../_shared/support.ts";

const schema = z.object({
  message: z.string().trim().min(5, "Escriba una consulta de al menos 5 caracteres.").max(1500, "La consulta admite hasta 1500 caracteres."),
  whatsapp: z.string().trim().min(1, "Introduzca su WhatsApp.").max(40),
});

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

// Public by design: visitors and blocked accounts must also be able to request support.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Método no permitido" }, 405);
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return response({ error: parsed.error.issues[0]?.message ?? "Solicitud inválida" }, 400);
    const { message, whatsapp } = parsed.data;
    let phone: string;
    try { phone = normalizeWhatsApp(whatsapp); }
    catch (error) { return response({ error: (error as Error).message }, 400); }
    const link = supportWhatsAppLink(phone, message);
    const text = `🛟 <b>Solicitud de soporte — CenterLex</b>\n\n${escapeTelegramHtml(message)}\n\nWhatsApp: ${phone}\n<a href="${escapeTelegramHtml(link)}">Responder por WhatsApp</a>`;
    const result = await sendTelegram("support", text);
    if (!result.sent) return response({ error: result.reason === "not_configured"
      ? "El soporte aún no está configurado. Inténtelo más tarde."
      : "No se pudo enviar la consulta a Telegram. Inténtelo nuevamente." }, 503);
    return response({ ok: true });
  } catch {
    return response({ error: "No se pudo enviar la solicitud. Inténtelo nuevamente." }, 500);
  }
});