import { normalizeSearchText } from './sanitize';

export interface CalculableProduct {
  id?: string;
  name: string;
  sku: string;
  category?: string;
  priceRetail: number;
  priceWholesale: number;
  minWholesaleQty: number;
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
  }).format(amount);
}

export function getApplicablePrice(
  product: CalculableProduct,
  quantity: number,
  forcedWholesale: boolean = false
): number {
  if (forcedWholesale || quantity >= product.minWholesaleQty) {
    return product.priceWholesale;
  }
  return product.priceRetail;
}

export function calculateItemTotal(
  product: CalculableProduct,
  quantity: number,
  forcedWholesale: boolean = false
): number {
  const unitPrice = getApplicablePrice(product, quantity, forcedWholesale);
  return unitPrice * Math.max(1, quantity);
}

export function calculateCartTotals(
  items: CalculableCartItem[],
  forcedWholesale: boolean = false
) {
  let subtotal = 0;
  let totalItemsCount = 0;
  let totalSavings = 0;

  for (const item of items) {
    const qty = Math.max(1, item.quantity);
    const applicableUnitPrice = getApplicablePrice(item.product, qty, forcedWholesale);
    const lineTotal = applicableUnitPrice * qty;
    const standardLineTotal = item.product.priceRetail * qty;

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

export function filterProducts<T extends { name: string; description?: string; category: string; sku: string; priceRetail: number; isFeatured?: boolean; brand?: string; specs?: { label: string; value: string }[] }>(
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
    if (sortBy === 'price-asc') return a.priceRetail - b.priceRetail;
    if (sortBy === 'price-desc') return b.priceRetail - a.priceRetail;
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
  total: number,
  projectNotes?: string
): string {
  const header = `Hola Blikem! Mi nombre es ${customerName || 'Cliente'}. Quisiera solicitar cotización para los siguientes materiales eléctricos:`;
  const itemList = items
    .map(
      (item, idx) =>
        `${idx + 1}. [${item.product.sku}] ${item.product.name} x${item.quantity} un.`
    )
    .join('\n');
  const totalLine = `*Total estimado:* ${formatCurrency(total)}`;
  const notesLine = projectNotes ? `\n*Detalles del proyecto:* ${projectNotes}` : '';

  return `${header}\n\n${itemList}\n\n${totalLine}${notesLine}\n\nQuedo a la espera de su confirmación de stock y asesoramiento. Gracias!`;
}
