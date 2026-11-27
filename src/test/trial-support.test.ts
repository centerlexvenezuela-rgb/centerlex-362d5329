import { describe, expect, it, vi, afterEach } from "vitest";
import { TRIAL_DAYS, trialEndsAt } from "../../supabase/functions/_shared/trial";
import { normalizeWhatsApp, supportWhatsAppLink, escapeTelegramHtml } from "../../supabase/functions/_shared/support";
import { isAccountBlocked, type LawyerProfile } from "@/hooks/useProfile";

afterEach(() => vi.useRealTimers());

describe("Prueba gratuita", () => {
  const start = Date.parse("2026-11-27T00:54:00Z");
  const profile: LawyerProfile = { first_name: null, last_name: null, ai_enabled: false, fees_enabled: false, prestaciones_enabled: false, islr_enabled: false, directory_enabled: false, account_active: true, trial_ends_at: trialEndsAt(start) };
  it("dura exactamente 15 días desde el registro", () => {
    expect(TRIAL_DAYS).toBe(15);
    expect(trialEndsAt(start)).toBe("2026-12-12T00:54:00.000Z");
  });
  it("bloquea a los 15 días, pero no antes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(start + 15 * 86400000 - 1);
    expect(isAccountBlocked(profile)).toBe(false);
    vi.setSystemTime(start + 15 * 86400000);
    expect(isAccountBlocked(profile)).toBe(true);
  });
  it("mantiene el acceso habilitado por el administrador sin prueba pendiente", () => {
    expect(isAccountBlocked({ ...profile, trial_ends_at: null })).toBe(false);
    expect(isAccountBlocked({ ...profile, account_active: false })).toBe(true);
  });
});

describe("Contacto de soporte", () => {
  it("elimina +, separadores y ceros iniciales sin borrar ceros propios del número", () => {
    expect(normalizeWhatsApp("+58 (414) 100-0200")).toBe("584141000200");
    expect(normalizeWhatsApp("0058 414 1000200")).toBe("584141000200");
    expect(normalizeWhatsApp("0414 1000200")).toBe("584141000200");
  });
  it("precarga el saludo de Alfonso Arena y la consulta original", () => {
    const link = new URL(supportWhatsAppLink("+584141000200", "No puedo entrar & necesito ayuda"));
    expect(link.origin + link.pathname).toBe("https://wa.me/584141000200");
    expect(link.searchParams.get("text")).toBe("Hola soy Alfonso Arena, encargado de soporte técnico de CenterLex, gracias por escribirnos.  Cuéntanos ¿En qué podemos ayudarte?\n\nTu consulta: No puedo entrar & necesito ayuda");
  });
  it("rechaza números vacíos o inválidos", () => {
    expect(() => normalizeWhatsApp("+000")).toThrow();
    expect(() => normalizeWhatsApp("hola")).toThrow();
  });
  it("impide que el mensaje inyecte enlaces o etiquetas en Telegram", () => {
    expect(escapeTelegramHtml('<a href="otro">&</a>')).toBe("&lt;a href=&quot;otro&quot;&gt;&amp;&lt;/a&gt;");
  });
});