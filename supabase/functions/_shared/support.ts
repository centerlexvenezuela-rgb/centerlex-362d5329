export const SUPPORT_GREETING = "Hola soy Alfonso Arena, encargado de soporte técnico de CenterLex, gracias por escribirnos.  Cuéntanos ¿En qué podemos ayudarte?";

export function normalizeWhatsApp(input: string): string {
  let digits = input.replace(/\D/g, "").replace(/^0+/, "");
  // Venezuelan local mobile numbers need the international country code.
  if (/^4\d{9}$/.test(digits)) digits = `58${digits}`;
  if (!/^[1-9]\d{7,14}$/.test(digits)) {
    throw new Error("Introduzca un WhatsApp válido con código de país (por ejemplo, +58 414 1234567).");
  }
  return digits;
}

export function supportWhatsAppLink(phone: string, message: string): string {
  const reply = `${SUPPORT_GREETING}\n\nTu consulta: ${message}`;
  return `https://wa.me/${normalizeWhatsApp(phone)}?text=${encodeURIComponent(reply)}`;
}

export function escapeTelegramHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}