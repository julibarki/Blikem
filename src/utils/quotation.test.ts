import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getApplicablePrice,
  calculateItemTotal,
  calculateCartTotals,
  filterProducts,
  generateWhatsAppQuoteMessage,
} from './quotation.ts';

const mockProduct = {
  id: 'p-1',
  name: 'Interruptor Termomagnético Bipolar 16A',
  sku: 'BLK-TM-216',
  category: 'protection',
  description: 'Termomagnética curva C para riel DIN IRAM',
  priceRetail: 12000,
  priceWholesale: 9600,
  minWholesaleQty: 10,
  isFeatured: true,
};

test('applies retail price when quantity is below wholesale threshold and not forced', () => {
  const price = getApplicablePrice(mockProduct, 3, false);
  assert.equal(price, 12000);
});

test('applies wholesale price when quantity reaches or exceeds threshold', () => {
  const price = getApplicablePrice(mockProduct, 10, false);
  assert.equal(price, 9600);
});

test('applies retail price when quantity is below wholesale threshold even with forced wholesale', () => {
  const price = getApplicablePrice(mockProduct, 2, true);
  assert.equal(price, 12000);
});

test('calculates correct item totals', () => {
  const totalRetail = calculateItemTotal(mockProduct, 2, false);
  assert.equal(totalRetail, 24000);

  const totalWholesale = calculateItemTotal(mockProduct, 10, false);
  assert.equal(totalWholesale, 96000);
});

test('calculates cart totals and computes customer savings accurately', () => {
  const cart = [
    { product: mockProduct, quantity: 10 }, // wholesale price applied
  ];
  const result = calculateCartTotals(cart, false);
  assert.equal(result.subtotal, 96000);
  assert.equal(result.totalItemsCount, 10);
  assert.equal(result.totalSavings, 24000); // 12000*10 - 96000 = 24000
});

test('filters products by category and search keyword', () => {
  const products = [
    mockProduct,
    {
      id: 'p-2',
      name: 'Panel LED 60x60 Embutir 40W',
      sku: 'BLK-LED-6060',
      category: 'lighting',
      description: 'Luminaria LED blanca 4000K',
      priceRetail: 28000,
      priceWholesale: 22400,
      minWholesaleQty: 5,
      isFeatured: false,
    },
  ];

  const filteredLighting = filterProducts(products, '', 'lighting');
  assert.equal(filteredLighting.length, 1);
  assert.equal(filteredLighting[0].sku, 'BLK-LED-6060');

  const filteredQuery = filterProducts(products, 'bipolar', 'all');
  assert.equal(filteredQuery.length, 1);
  assert.equal(filteredQuery[0].id, 'p-1');
});

test('generates structured WhatsApp quote message', () => {
  const cart = [{ product: mockProduct, quantity: 2 }];
  const message = generateWhatsAppQuoteMessage('Esteban', cart, 24000, 'Obra en Colegiales');
  assert.match(message, /Esteban/);
  assert.match(message, /BLK-TM-216/);
  assert.match(message, /Obra en Colegiales/);
});
