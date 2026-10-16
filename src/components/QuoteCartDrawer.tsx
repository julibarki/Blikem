import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, MessageSquare, ArrowRight, Check, FileDown, Building2 } from 'lucide-react';
import { CartItem } from '../types';
import { calculateCartTotals, formatCurrency, generateWhatsAppQuoteMessage, getApplicablePrice } from '../utils/quotation';

interface QuoteCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  isWholesale: boolean;
  onToggleWholesale: () => void;
}

export const QuoteCartDrawer: React.FC<QuoteCartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  isWholesale,
  onToggleWholesale,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [projectNotes, setProjectNotes] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, isWholesale);

  const handleSendWhatsApp = () => {
    const rawMessage = generateWhatsAppQuoteMessage(
      customerName,
      items,
      totals.subtotal,
      `${projectNotes ? projectNotes + ' - ' : ''}Contacto: ${customerPhone || 'A coordinar'}`
    );
    const encoded = encodeURIComponent(rawMessage);
    window.open(`https://wa.me/5491155554321?text=${encoded}`, '_blank');
  };

  const handleCopySummary = () => {
    const text = generateWhatsAppQuoteMessage(
      customerName,
      items,
      totals.subtotal,
      projectNotes
    );
    navigator.clipboard?.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col">
          
          {/* Drawer Header */}
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 id="drawer-title" className="text-lg font-bold text-slate-900">
                Presupuesto de Materiales
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono-numbers">
                {totals.totalItemsCount} un.
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar presupuesto"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Wholesale Switcher in Drawer */}
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              {isWholesale ? 'Tarifa: Mayorista' : 'Tarifa: Minorista'}
            </span>
            <button
              type="button"
              onClick={onToggleWholesale}
              className="text-xs font-bold text-amber-700 hover:text-amber-800 underline flex items-center gap-1"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{isWholesale ? 'Ver como Minorista' : 'Aplicar Tarifa Mayorista'}</span>
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <p className="text-sm font-medium">El presupuesto está vacío</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">
                  Seleccione artículos del catálogo para calcular costos y pedir cotización inmediata.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-900 bg-amber-400 rounded-lg hover:bg-amber-500"
                >
                  Explorar Productos
                </button>
              </div>
            ) : (
              items.map((item) => {
                const applicableUnit = getApplicablePrice(item.product, item.quantity, isWholesale);
                const lineTotal = applicableUnit * item.quantity;

                return (
                  <div
                    key={item.product.id}
                    className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400">{item.product.sku}</span>
                        <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                          {item.product.name}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id)}
                        aria-label={`Eliminar ${item.product.name}`}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-slate-300 rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                          aria-label={`Reducir cantidad de ${item.product.name}`}
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-l-lg"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 py-1 text-xs font-bold text-slate-900 font-mono-numbers">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          aria-label={`Aumentar cantidad de ${item.product.name}`}
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-r-lg"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-extrabold text-slate-900 font-mono-numbers">
                          {formatCurrency(lineTotal)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatCurrency(applicableUnit)} c/u
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Quick Customer Inputs */}
            {items.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Datos para la Cotización
                </h4>

                <div>
                  <label htmlFor="quote-cust-name" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Su Nombre o Razón Social
                  </label>
                  <input
                    id="quote-cust-name"
                    type="text"
                    placeholder="Ej. Juan Pérez / Constructora Baires"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label htmlFor="quote-cust-phone" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Teléfono / WhatsApp de Contacto
                  </label>
                  <input
                    id="quote-cust-phone"
                    type="tel"
                    placeholder="Ej. 11 9876-5432"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label htmlFor="quote-notes" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Ubicación de entrega u observaciones
                  </label>
                  <input
                    id="quote-notes"
                    type="text"
                    placeholder="Ej. Entrega en obra Palermo, factura A"
                    value={projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer with Totals & Actions */}
          {items.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Subtotal estimado</span>
                  <span className="font-mono-numbers font-medium">{totals.formattedSubtotal}</span>
                </div>
                {totals.totalSavings > 0 && (
                  <div className="flex items-center justify-between text-xs text-emerald-600 font-medium">
                    <span>Ahorro por escala mayorista</span>
                    <span className="font-mono-numbers">-{totals.formattedSavings}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Estimado (ARS)</span>
                  <span className="font-mono-numbers text-lg text-slate-950">
                    {totals.formattedSubtotal}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  * Precios sujetos a confirmación de stock y tipo de cambio al momento de emisión de la orden.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-sm transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Enviar a WhatsApp para Cotizar</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="flex-1 py-2 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    {copiedSummary ? '✓ Copiado al portapapeles' : 'Copiar Texto del Pedido'}
                  </button>

                  <button
                    type="button"
                    onClick={onClearCart}
                    className="py-2 px-3 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    Vaciar
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
