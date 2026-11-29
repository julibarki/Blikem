import React from 'react';
import { ShieldCheck, ArrowUp, Lock } from 'lucide-react';
import { WHATSAPP_DISPLAY_PHONE, getWhatsAppUrl } from '../constants/contact';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center">
              <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-amber-400 shadow-xs">
                <img
                  src="/images/blikem_logo_dark.png"
                  alt="Blikem"
                  className="h-7 w-auto object-contain"
                />
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Fabricantes directos de materiales eléctricos, iluminación LED e ingeniería de producto. Venta exclusiva a locales de iluminación y electricidad, obras y proyectos de mediano y gran alcance.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Materiales certificados bajo Normas IRAM y Seguridad Eléctrica</span>
            </div>
          </div>

          {/* Column: Categorías */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Líneas de Productos
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Paneles LED Cuadrados 2 en 1 (10W a 30W)
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Paneles LED Redondos 2 en 1 (10W a 30W)
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Paneles LED 60x60 y 120x30 40W
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Marcos Sobrepuestos 60x60 y 300x1200
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Reflectores LED IP65 Exterior (20W y 30W)
                </a>
              </li>
            </ul>
          </div>

          {/* Column: Servicios */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Servicios Técnicos
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#asesoramiento" className="hover:text-amber-400 transition-colors">
                  Asesoramiento en Proyectos
                </a>
              </li>
              <li>
                <a href="#asesoramiento" className="hover:text-amber-400 transition-colors">
                  Ingeniería & Cómputos de Obra
                </a>
              </li>
              <li>
                <a href="#mayorista" className="hover:text-amber-400 transition-colors">
                  Cuentas Corrientes para Obras
                </a>
              </li>
              <li>
                <a href="#mayorista" className="hover:text-amber-400 transition-colors">
                  Cotización Rápida por Plano
                </a>
              </li>
              <li>
                <a href="#contacto" className="hover:text-amber-400 transition-colors">
                  Entrega Directa en Obra
                </a>
              </li>
            </ul>
          </div>

          {/* Column: Contacto rápido */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Canales Directos
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <span className="block text-slate-200 font-semibold mb-0.5">WhatsApp Técnico / Cotizaciones:</span>
                <a
                  href={getWhatsAppUrl('Hola Blikem, quisiera solicitar cotización de fábrica para mi local/proyecto.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:text-amber-300 transition-colors inline-flex items-center gap-1 font-medium"
                >
                  {WHATSAPP_DISPLAY_PHONE}
                </a>
              </li>
              <li>
                <span className="block text-slate-200 font-semibold mb-0.5">Email Obras y Locales:</span>
                <a
                  href="mailto:ventas@blikem.com.ar"
                  className="text-slate-300 hover:text-amber-400 transition-colors"
                >
                  ventas@blikem.com.ar
                </a>
              </li>
              <li>
                <span className="block text-slate-200 font-semibold mb-0.5">Email Dirección Técnica:</span>
                <a
                  href="mailto:proyectos@blikem.com.ar"
                  className="text-slate-300 hover:text-amber-400 transition-colors"
                >
                  proyectos@blikem.com.ar
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar with direct factory copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 text-center sm:text-left leading-relaxed">
            Copyright © {new Date().getFullYear()} Blikem - Fabricantes Directos de Materiales Eléctricos e Iluminación - Venta Exclusiva a Locales y Obras - Todos los derechos reservados.
          </p>

          <div className="flex items-center gap-3 shrink-0">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-500 hover:text-amber-400 transition-colors"
                title="Acceso Administración del Catálogo"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Acceso Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Volver arriba"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-lg border border-slate-800 transition-colors shrink-0"
            >
              <span>Subir</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
