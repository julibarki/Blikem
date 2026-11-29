import React, { useState, useEffect } from 'react';
import { Search, X, Plus, Minus, Check, Eye, ShieldAlert, Cpu } from 'lucide-react';
import { Product, ProductCategory, CategoryItem } from '../types';
import { filterProducts } from '../utils/quotation';

interface ProductCatalogProps {
  products: Product[];
  categories: CategoryItem[];
  isWholesale: boolean;
  onAddToCart: (product: Product, quantity?: number) => void;
  cartItemIds: Set<string>;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  categories,
  isWholesale,
  onAddToCart,
  cartItemIds,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});

  // Sync card quantities when switching mode
  useEffect(() => {
    setCardQuantities({});
  }, [isWholesale]);

  // Close product detail modal on Escape key
  useEffect(() => {
    if (!activeModalProduct) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalProduct(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalProduct]);

  const filterTabs: { id: string; label: string }[] = [
    { id: 'all', label: 'Todos los Productos' },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
  ];

  const filteredProducts = filterProducts(products, searchQuery, selectedCategory, sortBy);

  const getProductQty = (prod: Product): number => {
    if (typeof cardQuantities[prod.id] === 'number' && cardQuantities[prod.id] >= 1) {
      return cardQuantities[prod.id];
    }
    return prod.minWholesaleQty && prod.minWholesaleQty > 0 ? prod.minWholesaleQty : 1;
  };

  const setProductQty = (productId: string, qty: number) => {
    setCardQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(1, qty || 1),
    }));
  };

  const handleOpenDetail = (prod: Product) => {
    setActiveModalProduct(prod);
    setModalQuantity(getProductQty(prod));
  };

  const handleCopySku = (sku: string) => {
    navigator.clipboard?.writeText(sku);
    setCopiedSku(sku);
    setTimeout(() => setCopiedSku(null), 1800);
  };

  return (
    <section id="productos" className="py-20 bg-slate-50/60 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="text-xs font-semibold tracking-wider uppercase text-amber-600 mb-2">
              Línea de Fabricación Blikem
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Catálogo Oficial de Materiales e Iluminación
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              Fabricación directa de insumos eléctricos homologados. Provisión exclusiva para locales del gremio, arquitectos, empresas constructoras y obras de mediana y gran escala.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-lg bg-amber-400/20 border border-amber-400/40 text-xs font-bold text-slate-900 shadow-2xs">
              Venta Exclusiva a Locales y Proyectos
            </div>
          </div>
        </div>

        {/* Filter Bar & Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <label htmlFor="catalog-search" className="sr-only">
                Buscar por nombre, SKU o especificación
              </label>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="catalog-search"
                type="text"
                placeholder="Buscar por nombre, código SKU o norma (ej. 16A, LED, IRAM)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="sort-select" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                Ordenar por:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                <option value="featured">Destacados de Fábrica</option>
                <option value="name">Alfabético (A - Z)</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Tabs (Functional Buttons) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
            {filterTabs.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count & Active Filters */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-6">
          <span>Mostrando <strong>{filteredProducts.length}</strong> productos del catálogo</span>
          {searchQuery && (
            <span>Filtrado por: "{searchQuery}"</span>
          )}
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
            <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No encontramos productos con esos filtros</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Intente con otra palabra clave o comuníquese con nuestros asesores para consultar ítems especiales fuera de catálogo.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 text-xs font-bold text-slate-900 bg-amber-400 rounded-lg hover:bg-amber-500 cursor-pointer"
            >
              Restablecer Filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((prod) => {
              const currentQty = getProductQty(prod);
              const isAdded = cartItemIds.has(prod.id);

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-md group relative"
                >
                  {/* Top section: visual + info */}
                  <div>
                    {/* Product Visual Container (Zero-Broken-Image Policy with Fallback) */}
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden flex items-center justify-center p-4">
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        /* Styled Fallback Container */
                        <div className={`w-full h-full rounded-lg bg-gradient-to-br ${prod.fallbackGradient} flex flex-col items-center justify-center p-6 text-center border border-slate-200/60`}>
                          <Cpu className="w-12 h-12 text-slate-400/80 mb-2" />
                          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{prod.categoryLabel}</span>
                          <span className="text-[11px] text-slate-400 font-mono mt-1">{prod.sku}</span>
                        </div>
                      )}

                      {/* Factory Supply Badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                        {prod.isFeatured && (
                          <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-amber-900 bg-amber-400/90 rounded shadow-xs">
                            Línea Destacada
                          </span>
                        )}
                        
                        <span className="text-[11px] font-semibold text-slate-800 bg-white/95 px-2.5 py-0.5 rounded border border-slate-200/90 flex items-center gap-1.5 shadow-2xs font-mono-numbers">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>Fabricación Directa</span>
                        </span>
                      </div>

                      {/* View Details Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(prod)}
                        aria-label={`Ver ficha técnica de ${prod.name}`}
                        className="absolute bottom-3 right-3 p-2 bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 rounded-lg shadow-sm border border-slate-200 transition-colors opacity-90 group-hover:opacity-100 cursor-pointer"
                        title="Ver especificaciones técnicas completas"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Product Info */}
                    <div className="p-5 pb-0">
                      {/* Clean Metadata */}
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                        <span className="font-semibold text-amber-700">{prod.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-slate-400">{prod.sku}</span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-amber-600 transition-colors">
                        {prod.name}
                      </h3>

                      <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>

                      {/* Technical Specs Snapshot (Minimalist Pills) */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {prod.specs.slice(0, 2).map((s, idx) => {
                          const shortVal = s.value.split('(')[0].split('|')[0].trim();
                          return (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/80 text-[11px] text-slate-600"
                            >
                              <span className="text-slate-400">{s.label.split('/')[0].trim()}:</span>
                              <span className="font-semibold text-slate-800">{shortVal}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Minimalist Action Bar: Stepper + Add to Quote */}
                  <div className="p-5 pt-4 mt-auto">
                    <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                      <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50/60 overflow-hidden shrink-0">
                        <button
                          type="button"
                          onClick={() => setProductQty(prod.id, currentQty - 1)}
                          disabled={currentQty <= 1}
                          aria-label={`Restar unidad a ${prod.name}`}
                          className="px-2.5 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={currentQty}
                          onChange={(e) => setProductQty(prod.id, parseInt(e.target.value) || 1)}
                          className="w-10 text-center text-xs font-bold text-slate-900 bg-transparent font-mono-numbers focus:outline-none"
                          aria-label="Cantidad a presupuestar"
                        />
                        <button
                          type="button"
                          onClick={() => setProductQty(prod.id, currentQty + 1)}
                          aria-label={`Sumar unidad a ${prod.name}`}
                          className="px-2.5 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(prod, currentQty)}
                        aria-label={`Agregar ${currentQty} de ${prod.name} al presupuesto`}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Agregado ({currentQty})</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Cotizar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Product Detail Modal */}
        {activeModalProduct && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-prod-title"
            onClick={() => setActiveModalProduct(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl p-6 sm:p-8 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveModalProduct(null)}
                aria-label="Cerrar ficha técnica"
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                <div className="aspect-[4/3] bg-slate-100 rounded-xl p-4 flex items-center justify-center border border-slate-200">
                  {activeModalProduct.image ? (
                    <img
                      src={activeModalProduct.image}
                      alt={activeModalProduct.name}
                      referrerPolicy="no-referrer"
                      className="max-h-56 object-contain mix-blend-multiply"
                    />
                  ) : (
                    <div className="text-center p-6">
                      <Cpu className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                      <span className="text-xs text-slate-500 font-mono">{activeModalProduct.sku}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span>{activeModalProduct.brand}</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => handleCopySku(activeModalProduct.sku)}
                      className="text-amber-600 hover:underline font-mono cursor-pointer"
                      title="Copiar SKU"
                    >
                      {activeModalProduct.sku} {copiedSku === activeModalProduct.sku && '✓ copiado'}
                    </button>
                  </div>

                  <h3 id="modal-prod-title" className="text-xl font-bold text-slate-900 leading-snug">
                    {activeModalProduct.name}
                  </h3>

                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Directo de Fábrica · Cotización por Volumen</span>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                    {activeModalProduct.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-200 flex items-center gap-3">
                    <div className="flex items-center border border-slate-300 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setModalQuantity(Math.max(1, modalQuantity - 1))}
                        className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 py-1.5 text-sm font-bold text-slate-900 font-mono-numbers">
                        {modalQuantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setModalQuantity(modalQuantity + 1)}
                        className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(activeModalProduct, modalQuantity);
                        setActiveModalProduct(null);
                      }}
                      className="flex-1 py-2.5 px-4 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-xs transition-colors cursor-pointer"
                    >
                      Agregar {modalQuantity} un. al Presupuesto de Obra
                    </button>
                  </div>
                </div>
              </div>

              {/* Full Technical Specifications Table */}
              <div className="mt-8 pt-6 border-t border-slate-200">
                <h4 className="text-sm font-bold text-slate-900 mb-3">Ficha Técnica & Ensayos</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <tbody>
                      {activeModalProduct.specs.map((spec, i) => (
                        <tr key={i} className="border-b border-slate-100">
                          <td className="py-2.5 font-semibold text-slate-600 w-1/3">{spec.label}</td>
                          <td className="py-2.5 text-slate-900 font-medium">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
