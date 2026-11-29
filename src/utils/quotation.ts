import { normalizeSearchText } from './sanitize';

export interface CalculableProduct {
  id?: string;
  name: string;
  sku: string;
  category?: string;
  priceRetail?: number;
  priceWholesale?: number;
  minWholesaleQty?: number;
}

export interface CalculableCartItem {
  product: CalculableProduct;
  quantity: number;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function getApplicablePrice(
  product: CalculableProduct,
  quantity: number,
  _forcedWholesale: boolean = false
): number {
  const safeQty = Math.max(1, quantity || 1);
  const minQty = product.minWholesaleQty ?? 1;
  if (safeQty >= minQty) {
    return product.priceWholesale ?? product.priceRetail ?? 0;
  }
  return product.priceRetail ?? 0;
}

export function qualifiesForWholesale(
  product: CalculableProduct,
  quantity: number
): boolean {
  return Math.max(1, quantity || 1) >= (product.minWholesaleQty ?? 1);
}

export function calculateItemTotal(
  product: CalculableProduct,
  quantity: number,
  forcedWholesale: boolean = false
): number {
  const unitPrice = getApplicablePrice(product, quantity, forcedWholesale);
  return unitPrice * Math.max(1, quantity || 1);
}

export function calculateCartTotals(
  items: CalculableCartItem[],
  forcedWholesale: boolean = false
) {
  let subtotal = 0;
  let totalItemsCount = 0;
  let totalSavings = 0;

  for (const item of items) {
    const qty = Math.max(1, item.quantity || 1);
    const applicableUnitPrice = getApplicablePrice(item.product, qty, forcedWholesale);
    const lineTotal = applicableUnitPrice * qty;
    const standardLineTotal = (item.product.priceRetail ?? 0) * qty;

    subtotal += lineTotal;
    totalItemsCount += qty;
    totalSavings += Math.max(0, standardLineTotal - lineTotal);
  }

  return {
    subtotal,
    totalItemsCount,
    totalSavings,
    formattedSubtotal: formatCurrency(subtotal),
    formattedSavings: formatCurrency(totalSavings),
  };
}

export function filterProducts<T extends { name: string; description?: string; category: string; sku: string; priceRetail?: number; isFeatured?: boolean; brand?: string; specs?: { label: string; value: string }[] }>(
  products: T[],
  searchQuery: string,
  selectedCategory: string,
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'name' = 'featured'
): T[] {
  const normalizedQuery = normalizeSearchText(searchQuery);

  const filtered = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;

    const nameMatch = normalizeSearchText(p.name).includes(normalizedQuery);
    const skuMatch = normalizeSearchText(p.sku).includes(normalizedQuery);
    const descMatch = normalizeSearchText(p.description || '').includes(normalizedQuery);
    const brandMatch = normalizeSearchText(p.brand || '').includes(normalizedQuery);
    const specsMatch = (p.specs || []).some(
      (s) => normalizeSearchText(s.label).includes(normalizedQuery) || normalizeSearchText(s.value).includes(normalizedQuery)
    );

    return nameMatch || skuMatch || descMatch || brandMatch || specsMatch;
  });

  return filtered.sort((a, b) => {
    if (sortBy === 'price-asc') return (a.priceRetail ?? 0) - (b.priceRetail ?? 0);
    if (sortBy === 'price-desc') return (b.priceRetail ?? 0) - (a.priceRetail ?? 0);
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    // default: featured first
    if (a.isFeatured && !b.isFeatured) return -1;
    if (!a.isFeatured && b.isFeatured) return 1;
    return 0;
  });
}

export function generateWhatsAppQuoteMessage(
  customerName: string,
  items: CalculableCartItem[],
  _total?: number,
  projectNotes?: string
): string {
  const header = `Hola Blikem Fábrica! Mi nombre / Razón Social es *${customerName || 'Cliente / Empresa'}*. Quisiera solicitar cotización directa de fábrica para el siguiente cómputo de materiales:`;
  const itemList = items
    .map(
      (item, idx) =>
        `${idx + 1}. [${item.product.sku}] ${item.product.name} — *${item.quantity} unidades*`
    )
    .join('\n');
  const totalItems = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const summaryLine = `*Total de artículos solicitados:* ${totalItems} unidades distribuidas en ${items.length} productos.`;
  const notesLine = projectNotes ? `\n*Datos de la obra / Destino:* ${projectNotes}` : '';

  return `${header}\n\n${itemList}\n\n${summaryLine}${notesLine}\n\nQuedamos a la espera de su cotización comercial y plazos de entrega en planta/obra. Muchas gracias!`;
}
