/**
 * Utilities for string normalization and Firestore-compliant ID slugification.
 */

/**
 * Normalizes text for search by removing accents, diacritics, and converting to lowercase.
 * Example: "Térmica Bipolar" -> "termica bipolar"
 */
export function normalizeSearchText(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Generates a clean, valid Firestore document ID matching ^[a-zA-Z0-9_-]+$
 * Handles Spanish accents, special characters, spaces, and duplicate hyphens.
 */
export function slugifyId(prefix: string, text: string): string {
  const cleanPrefix = prefix ? `${prefix}-` : '';
  const sanitized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);

  const fallback = sanitized || `item-${Date.now()}`;
  return `${cleanPrefix}${fallback}`;
}

/**
 * Checks if a string is a valid Firestore document ID
 */
export function isValidFirestoreId(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  return id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}
