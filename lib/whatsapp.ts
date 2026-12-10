/**
 * Turns whatever the seller typed (+91 98765 43210, 098765-43210, 9876543210 ...) into the
 * digits-only form wa.me wants, country code first. A bare 10 digit number is taken as Indian.
 * Returns null when it cannot be a phone number.
 */
export function normalizeWhatsappNumber(raw: unknown): string | null {
  const digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (!digits) return null;
  const full = digits.length === 10 ? `91${digits}` : digits;
  return full.length >= 11 && full.length <= 15 ? full : null;
}

export const DEFAULT_WHATSAPP_MESSAGE = "Hello, I have an enquiry.";

/** https://wa.me/919876543210?text=Hello%2C%20How%20are%20you%3F */
export function buildWhatsappUrl(number: string, message?: string | null): string {
  const text = (message || "").trim() || DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
