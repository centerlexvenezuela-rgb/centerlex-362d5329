import { createClient } from "https://esm.sh/@supabase/supabase-js@2.74.0";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
export { corsHeaders };
import { notificationKeys, type BotKind } from "./notification-routing.ts";
export type { BotKind } from "./notification-routing.ts";

export const adminClient = () =>
  createClient(
    requiredEnv("SUPABASE_URL"),
    requiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
  );

function requiredEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}


export async function sendTelegram(kind: BotKind, text: string) {
  const admin = adminClient();
  const { tokenKey, chatKey } = notificationKeys(kind);
  const { data } = await admin
    .from("notification_settings")
    .select("key, value")
    .in("key", [tokenKey, chatKey]);

  const token = data?.find((r) => r.key === tokenKey)?.value?.trim();
  const chatId = data?.find((r) => r.key === chatKey)?.value?.trim();

  if (!token || !chatId) {
    console.warn(`Telegram (${kind}) no configurado`);
    return { sent: false, reason: "not_configured" };
  }

  const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
  if (!resp.ok) {
    const body = await resp.text();
    console.error(`Telegram (${kind}) error`, resp.status, body);
    return { sent: false, reason: body };
  }
  const result = await resp.json();
  if (!result.ok) return { sent: false, reason: "telegram_rejected" };
  return { sent: true };
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
