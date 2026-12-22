export type BotKind = "payments" | "signups" | "inactive" | "support" | "contact";
/** All event types intentionally share the existing support bot credentials. */
export function notificationKeys(_kind: BotKind) {
  return { tokenKey: "telegram_support_token", chatKey: "telegram_support_chat_id" };
}
