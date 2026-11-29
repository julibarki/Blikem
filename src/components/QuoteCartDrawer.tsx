import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, MessageSquare, Check } from 'lucide-react';
import { CartItem } from '../types';
import { calculateCartTotals, generateWhatsAppQuoteMessage } from '../utils/quotation';
import { getWhatsAppUrl } from '../constants/contact';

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
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [projectNotes, setProjectNotes] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isConfirmingClear) {
          setIsConfirmingClear(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirmingClear, onClose]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, isWholesale);

  const rawMessage = generateWhatsAppQuoteMessage(
    customerName,
    items,
    totals.subtotal,
    `${projectNotes ? projectNotes + ' - ' : ''}Contacto: ${customerPhone || 'A coordinar'}`
  );
  const whatsappUrl = getWhatsAppUrl(rawMessage);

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
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col relative overflow-hidden">
          
          {/* Custom Confirmation Modal for Clearing Budget */}
          {isConfirmingClear && (
            <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-6 animate-fadeIn">
              <div className="w-full max-w-xs bg-white rounded-2xl p-6 shadow-2xl border border-slate-100 flex flex-col items-center text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shadow-xs">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    ¿Vaciar presupuesto?
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Se eliminarán <span className="font-semibold text-slate-700">{totals.totalItemsCount} {totals.totalItemsCount === 1 ? 'artículo' : 'artículos'}</span> del presupuesto actual. Esta acción no se puede deshacer.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 w-full pt-2">
                  <button
                    type="button"
                    onClick={() => setIsConfirmingClear(false)}
                    className="flex-1 py-2.5 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCart();
                      setIsConfirmingClear(false);
                    }}
                    className="flex-1 py-2.5 px-3 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Sí, vaciar</span>
                  </button>
                </div>
              </div>
            </div>
          )}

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

            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsConfirmingClear(true)}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-200 hover:border-rose-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Eliminar todos los productos del presupuesto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Vaciar todo</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar presupuesto"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Wholesale Switcher Removed - Factory Direct B2B Notice */}
          <div className="px-6 py-2.5 bg-amber-50/70 border-b border-amber-200/80 flex items-center justify-between text-xs text-amber-950 font-semibold">
            <span>🏭 Provisión Directa de Fábrica a Comercios y Obras</span>
            <span className="text-[10px] bg-amber-200/80 px-2 py-0.5 rounded font-mono">B2B</span>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <p className="text-sm font-medium">El presupuesto está vacío</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">
                  Seleccione artículos del catálogo para calcular el cómputo y solicitar cotización inmediata a fábrica.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 rounded-lg cursor-pointer"
                >
                  Explorar Catálogo
                </button>
              </div>
            ) : (
              items.map((item) => {
                return (
                  <div
                    key={item.product.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col gap-2.5 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400">{item.product.sku}</span>
                        <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                          {item.product.name}
                        </h4>
                        <span className="text-[11px] text-amber-700 font-medium">{item.product.brand}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id)}
                        aria-label={`Eliminar ${item.product.name}`}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Quitar ítem"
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
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 py-1 text-xs font-bold text-slate-900 font-mono-numbers">
                          {item.quantity} un.
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          aria-label={`Aumentar cantidad de ${item.product.name}`}
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200/60">
                        A cotizar por volumen
                      </span>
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
                    Razón Social / Nombre Comercial *
                  </label>
                  <input
                    id="quote-cust-name"
                    type="text"
                    placeholder="Ej. Electro Baires S.A. / Constructora Norte"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label htmlFor="quote-cust-phone" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Teléfono / WhatsApp de Contacto *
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
                    Destino de entrega / Nombre de la obra
                  </label>
                  <input
                    id="quote-notes"
                    type="text"
                    placeholder="Ej. Obra Torre Palermo, entrega en depósito"
                    value={projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer with Cómputo Summary & WhatsApp Action */}
          {items.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-4">
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Total de unidades solicitadas:</span>
                  <span className="font-bold text-slate-900 font-mono-numbers">
                    {totals.totalItemsCount} unidades
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Variedad de artículos:</span>
                  <span className="font-semibold text-slate-800">
                    {items.length} productos
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[11px] text-amber-800 font-medium flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-amber-600" />
                  <span>Respuesta comercial con lista mayorista y plazos de entrega</span>
                </div>
              </div>
              <div className="space-y-2">
                {/* Native anchor to open WhatsApp without window.open */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Enviar a WhatsApp para Cotizar</span>
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="flex-1 py-2 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {copiedSummary ? '✓ Copiado al portapapeles' : 'Copiar Texto del Pedido'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsConfirmingClear(true)}
                    className="py-2 px-3 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                    title="Vaciar presupuesto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Vaciar</span>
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
