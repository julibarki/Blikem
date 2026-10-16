import React, { useState } from 'react';
import { Search, X, SlidersHorizontal, Plus, Check, Eye, ShieldAlert, Cpu, Sparkles, Layers, Pencil, AlertCircle } from 'lucide-react';
import { Product, ProductCategory, CategoryItem } from '../types';
import { formatCurrency, filterProducts, getApplicablePrice } from '../utils/quotation';

interface ProductCatalogProps {
  products: Product[];
  categories: CategoryItem[];
  isWholesale: boolean;
  onAddToCart: (product: Product, quantity?: number) => void;
  cartItemIds: Set<string>;
  onEditProduct?: (product: Product) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  categories,
  isWholesale,
  onAddToCart,
  cartItemIds,
  onEditProduct,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [copiedSku, setCopiedSku] = useState<string | null>(null);

  const filterTabs: { id: string; label: string }[] = [
    { id: 'all', label: 'Todos los Productos' },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
  ];

  const filteredProducts = filterProducts(products, searchQuery, selectedCategory, sortBy);

  const handleOpenDetail = (prod: Product) => {
    setActiveModalProduct(prod);
    setModalQuantity(1);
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
              Catálogo Oficial Blikem
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Insumos Eléctricos e Iluminación
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              Equipamiento homologado para instalaciones residenciales, comerciales e industriales. Precios transparentes con escalas mayoristas para profesionales.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">Lista de precios:</span>
            <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs">
              {isWholesale ? 'Precios Mayoristas (Escala B2B)' : 'Precios Minoristas (PVP)'}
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="featured">Destacados de Fábrica</option>
                <option value="price-asc">Menor Precio</option>
                <option value="price-desc">Mayor Precio</option>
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
              const currentPrice = getApplicablePrice(prod, 1, isWholesale);
              const isAdded = cartItemIds.has(prod.id);
              const stock = typeof prod.stockQuantity === 'number' ? prod.stockQuantity : (prod.inStock ? 10 : 0);
              const isAvailable = prod.inStock && stock > 0;

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-md group relative"
                >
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

                    {/* Stock and Featured Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                      {prod.isFeatured && (
                        <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-amber-900 bg-amber-400/90 rounded shadow-xs">
                          Destacado
                        </span>
                      )}
                      
                      {isAvailable ? (
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50/95 px-2 py-0.5 rounded border border-emerald-200/80 flex items-center gap-1 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Stock: {stock} un.</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-rose-800 bg-rose-50/95 px-2 py-0.5 rounded border border-rose-300 flex items-center gap-1 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <span>Agotado</span>
                        </span>
                      )}
                    </div>

                    {/* Admin Direct Edit Shortcut on the Card (Allows editing available or out-of-stock items) */}
                    {onEditProduct && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditProduct(prod);
                        }}
                        aria-label={`Editar ${prod.name} en panel de control`}
                        className="absolute top-3 right-3 px-2 py-1 bg-white/95 hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-lg shadow-xs border border-slate-200 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold opacity-80 group-hover:opacity-100 z-10"
                        title="Editar este producto existente (Disponible o Agotado)"
                      >
                        <Pencil className="w-3 h-3 text-amber-600 group-hover:text-slate-950" />
                        <span>Editar</span>
                      </button>
                    )}

                    {/* View Details Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(prod)}
                      aria-label={`Ver detalles de ${prod.name}`}
                      className="absolute bottom-3 right-3 p-2 bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 rounded-lg shadow-sm border border-slate-200 transition-colors opacity-90 group-hover:opacity-100 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Clean Unboxed Metadata with Typographic Separator */}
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

                      {/* Technical Specs Snapshot */}
                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                        {prod.specs.slice(0, 2).map((s, idx) => (
                          <div key={idx} className="truncate">
                            <span className="text-slate-400">{s.label}: </span>
                            <span className="font-medium text-slate-800">{s.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Price and Cart CTA */}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] text-slate-400 uppercase font-medium">
                          {isWholesale ? 'Precio Mayorista' : 'Precio Unitario'}
                        </div>
                        <div className="text-lg font-extrabold text-slate-950 font-mono-numbers">
                          {formatCurrency(currentPrice)}
                        </div>
                        {isWholesale ? (
                          <div className="text-[10px] text-emerald-600 font-medium">
                            Ahorrás {formatCurrency(prod.priceRetail - prod.priceWholesale)} por unidad
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">
                            Mayorista desde {prod.minWholesaleQty} un.
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToCart(prod)}
                          aria-label={`Agregar ${prod.name} al presupuesto`}
                          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : isAvailable
                              ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-xs'
                              : 'bg-amber-500 text-slate-950 hover:bg-amber-600 shadow-xs'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Agregado</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{isAvailable ? 'Presupuestar' : 'Consultar Stock'}</span>
                            </>
                          )}
                        </button>
                      </div>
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
          >
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl p-6 sm:p-8 relative">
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

                  {/* Stock Availability Callout in Modal */}
                  <div className={`mt-2 p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                    activeModalProduct.inStock && (activeModalProduct.stockQuantity ?? 1) > 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        activeModalProduct.inStock && (activeModalProduct.stockQuantity ?? 1) > 0
                          ? 'bg-emerald-500'
                          : 'bg-rose-500'
                      }`} />
                      <span className="font-semibold">
                        {activeModalProduct.inStock && (activeModalProduct.stockQuantity ?? 1) > 0
                          ? `Stock: ${activeModalProduct.stockQuantity} un. disponibles`
                          : 'Actualmente sin stock en depósito'}
                      </span>
                    </div>

                    {/* Edit this product button right from the modal */}
                    {onEditProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          const p = activeModalProduct;
                          setActiveModalProduct(null);
                          onEditProduct(p);
                        }}
                        className="px-2 py-0.5 text-[11px] font-bold text-amber-950 bg-amber-400 hover:bg-amber-500 rounded transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                        title="Abrir editor para este producto (Disponible u Agotado)"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Editar</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-3 text-2xl font-black text-slate-900 font-mono-numbers">
                    {formatCurrency(getApplicablePrice(activeModalProduct, modalQuantity, isWholesale))}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Minorista: {formatCurrency(activeModalProduct.priceRetail)} · Mayorista (≥ {activeModalProduct.minWholesaleQty} un): {formatCurrency(activeModalProduct.priceWholesale)}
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
                      {activeModalProduct.inStock && (activeModalProduct.stockQuantity ?? 1) > 0
                        ? `Agregar ${modalQuantity} al Presupuesto`
                        : `Presupuestar ${modalQuantity} (Bajo Pedido)`}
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
