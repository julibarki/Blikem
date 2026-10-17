import React, { useState } from 'react';
import { ShoppingBag, Menu, X, PhoneCall, Zap, Building2, Lock } from 'lucide-react';
import { getWhatsAppUrl } from '../constants/contact';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  isWholesale: boolean;
  onToggleWholesale: () => void;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  isWholesale,
  onToggleWholesale,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8 h-20">
            {/* Zone 1: Single text element wordmark */}
            <a
              href="#"
              className="group flex items-center gap-2.5 text-2xl font-black tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md"
            >
              <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-500 text-slate-950 font-black shadow-sm group-hover:bg-amber-400 transition-colors">
                <Zap className="w-5 h-5 fill-slate-950 stroke-slate-950" />
              </span>
              <span>BLIKEM</span>
            </a>

            {/* Zone 2: 4-5 clean single-line text navigation links */}
            <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-700">
              <a
                href="#productos"
                className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Catálogo de Productos
              </a>
              <a
                href="#asesoramiento"
                className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Asesoramiento en Proyectos
              </a>
              <a
                href="#mayorista"
                className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Ventas Mayoristas
              </a>
              <a
                href="#contacto"
                className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Contacto y Showroom
              </a>
            </nav>

            {/* Zone 3: 1 primary action + Wholesale mode toggle + Admin trigger */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Abrir panel de administración"
                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                title="Acceso Administración (Cargar / Editar productos)"
              >
                <Lock className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleWholesale}
                aria-pressed={isWholesale}
                className={`hidden sm:flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                  isWholesale
                    ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                }`}
                title="Alternar entre lista de precios mayorista y minorista"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">
                  {isWholesale ? 'Modo Mayorista Activo' : 'Ver Precios Mayoristas'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Ver presupuesto con ${cartCount} ítems`}
                className="relative flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-all shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                <span>Presupuesto</span>
                {cartCount > 0 && (
                  <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-slate-950 bg-amber-400 rounded-full font-mono-numbers">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile hamburger trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
                className="lg:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs text-slate-500 font-medium">Tarifa activa:</span>
              <button
                type="button"
                onClick={onToggleWholesale}
                className={`text-xs font-bold px-3 py-1.5 rounded-md border ${
                  isWholesale
                    ? 'bg-amber-500 text-slate-950 border-amber-600'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {isWholesale ? 'Precios Mayoristas' : 'Precios Minoristas'}
              </button>
            </div>

            <nav className="flex flex-col space-y-2">
              <a
                href="#productos"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-base font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
              >
                Catálogo de Productos
              </a>
              <a
                href="#asesoramiento"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-base font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
              >
                Asesoramiento en Proyectos
              </a>
              <a
                href="#mayorista"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-base font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
              >
                Ventas Mayoristas y Profesionales
              </a>
              <a
                href="#contacto"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-base font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
              >
                Contacto y Ubicación
              </a>
            </nav>

            <div className="pt-2 space-y-2">
              <a
                href={getWhatsAppUrl('Hola Blikem, quisiera hacer una consulta')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-slate-900 bg-amber-400 hover:bg-amber-500 rounded-lg transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Atención Rápida por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="flex items-center justify-center gap-2 w-full px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Panel de Administración (Carga / Edición)</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
