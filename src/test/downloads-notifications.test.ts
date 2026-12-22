import { describe, expect, it } from "vitest";
import { downloadUrl } from "../lib/downloads";
import { notificationKeys, type BotKind } from "../../supabase/functions/_shared/notification-routing";
describe("Destino único de avisos", () => {
  it.each<BotKind>(["signups", "payments", "support", "contact", "inactive"])("%s usa exclusivamente el bot de soporte", kind => {
    expect(notificationKeys(kind)).toEqual({ tokenKey: "telegram_support_token", chatKey: "telegram_support_chat_id" });
  });
});
describe("Enlaces de descarga", () => {
  it("conserva el destino Microsoft Store existente", () => {
    const url = "https://apps.microsoft.com/detail/9n8p0m0pp0nj?hl=es-ES&gl=NI";
    expect(downloadUrl(url)).toBe(url);
  });
  it("admite APK externos sin alterar la URL", () => expect(downloadUrl("https://example.com/centerlex.apk")).toBe("https://example.com/centerlex.apk"));
  it("no habilita enlaces vacíos o ejecutables", () => {
    expect(downloadUrl("")).toBe("");
    expect(downloadUrl("javascript:alert(1)")).toBe("");
  });
});
