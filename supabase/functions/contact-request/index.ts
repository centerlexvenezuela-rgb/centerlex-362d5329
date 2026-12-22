import { z } from "npm:zod@3";
import { adminClient, corsHeaders, json, sendTelegram } from "../_shared/telegram.ts";
import { escapeTelegramHtml } from "../_shared/support.ts";
const schema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255).nullable().optional().or(z.literal("")),
  message: z.string().trim().min(5).max(5000),
});
// Public contact form: only validates and stores the visitor's own message, never returns private rows.
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Revise los datos del formulario", fields: parsed.error.flatten().fieldErrors }, 400);
    const { first_name, last_name, email, message } = parsed.data;
    const { error } = await adminClient().from("contact_messages").insert({ first_name, last_name, email: email || null, message });
    if (error) return json({ error: "No se pudo guardar su contacto" }, 500);
    let notified: { sent: boolean; reason?: string } = { sent: true };
    // Keep full 5000-character messages without exceeding Telegram's per-message limit.
    for (let offset = 0; offset < message.length; offset += 2500) {
      const part = message.slice(offset, offset + 2500);
      const result = await sendTelegram("contact", `📩 <b>Contacto${offset ? " (continuación)" : ""}</b>\nNombre: ${escapeTelegramHtml(first_name)} ${escapeTelegramHtml(last_name)}\nEmail: ${escapeTelegramHtml(email || "—")}\nMensaje: ${escapeTelegramHtml(part)}`);
      if (!result.sent) { notified = { sent: false, reason: "delivery_failed" }; break; }
    }
    return json({ ok: true, notified });
  } catch { return json({ error: "No se pudo procesar el contacto" }, 500); }
});
