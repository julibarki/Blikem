/**
 * Centralized Contact Configuration
 * All WhatsApp interactions and display numbers route through here.
 */
export const WHATSAPP_PHONE_NUMBER = '5491140452442';
export const WHATSAPP_DISPLAY_PHONE = '+54 9 11 4045-2442';

/**
 * Builds a direct wa.me link with pre-filled message text.
 */
export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_PHONE_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
