/**
 * Centralized Contact Configuration
 * All WhatsApp interactions and display numbers route through here.
 */
export const WHATSAPP_PHONE_NUMBER = '5491153356203';
export const WHATSAPP_DISPLAY_PHONE = '+54 9 11 5335-6203';
export const CONTACT_EMAIL = 'ventas@blikem.com';

/**
 * Builds a direct wa.me link with pre-filled message text.
 */
export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_PHONE_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
