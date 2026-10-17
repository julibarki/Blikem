import React from 'react';
import { Zap, ShieldCheck, ArrowUp, Lock } from 'lucide-react';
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
            <div className="flex items-center gap-2.5 text-xl font-black tracking-tight text-white">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500 text-slate-950 font-black">
                <Zap className="w-4 h-4 fill-slate-950 stroke-slate-950" />
              </span>
              <span>BLIKEM</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Distribuidor mayorista y minorista de materiales eléctricos, iluminación LED e insumos de electrónica. Asesoramiento técnico personalizado en proyectos residenciales, comerciales e industriales.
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
                  Llaves de Luz y Bastidores
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Térmicas y Disyuntores DIN
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Iluminación LED y Paneles
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Cables y Conductores IRAM
                </a>
              </li>
              <li>
                <a href="#productos" className="hover:text-amber-400 transition-colors">
                  Sensores y Domótica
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
                  Cálculo Lumínico Computarizado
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
              Contacto Comercial
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <span className="block text-slate-200 font-semibold">Atención Telefónica:</span>
                +54 (11) 4567-8900
              </li>
              <li>
                <span className="block text-slate-200 font-semibold">WhatsApp Oficial:</span>
                <a
                  href={getWhatsAppUrl('Hola Blikem, quisiera realizar una consulta')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:text-amber-300 transition-colors inline-flex items-center gap-1 font-medium"
                >
                  {WHATSAPP_DISPLAY_PHONE}
                </a>
              </li>
              <li>
                <span className="block text-slate-200 font-semibold">Email:</span>
                ventas@blikem.com.ar
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar with exact requested copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 text-center sm:text-left leading-relaxed">
            Copyright © 2023 Blikem -Materiales Eléctricos - Distribuidor Mayorista y Minorista en Electricidad e Iluminación- Todos los derechos reservados.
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
