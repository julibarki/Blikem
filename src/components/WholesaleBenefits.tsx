import React from 'react';
import { Building2, Percent, Truck, FileCheck, Phone, ArrowUpRight } from 'lucide-react';
import { getWhatsAppUrl } from '../constants/contact';

interface WholesaleBenefitsProps {
  onEnableWholesale: () => void;
  onRequestQuote: () => void;
}

export const WholesaleBenefits: React.FC<WholesaleBenefitsProps> = ({
  onEnableWholesale,
  onRequestQuote,
}) => {
  return (
    <section id="mayorista" className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-lg">
          {/* Subtle geometric line accent */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />

          <div className="max-w-3xl relative z-10">
            <div className="text-xs font-semibold tracking-wider uppercase text-amber-400 mb-3">
              Fábrica Directa · Venta Exclusiva B2B
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-6">
              Provisión Directa para Locales de Iluminación, Electricidad y Grandes Obras
            </h2>

            <p className="text-base text-slate-300 leading-relaxed mb-10">
              En Blikem somos fabricantes directos. Abastecemos de forma exclusiva a comercios del gremio, arquitectos, instaladores y proyectos de mediana y gran envergadura. Cotizaciones técnicas inmediatas por WhatsApp o correo electrónico, logística directa y certificación IRAM de fábrica.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Escala Directa de Fábrica</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Condiciones comerciales sin intermediarios para locales de electricidad, iluminación y cómputos de obra.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Facturación A y Certificaciones IRAM</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Emisión de Factura A, ensayos de laboratorio, fichas técnicas y protocolos de seguridad para inspecciones.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Logística & Despacho a Pie de Obra</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Entregas programadas en obra o coordinación directa con expresos a depósitos de todo el país.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Canal Exclusivo para Comercios</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Atención dedicada para locales comerciales del rubro con reposición continua y soporte de ingeniería.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={onEnableWholesale}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-md transition-all cursor-pointer"
              >
                <span>Explorar Catálogo de Fabricación</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href={getWhatsAppUrl('Hola Blikem Fábrica! Quisiera consultar condiciones de provisión para mi comercio / obra.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>Conversar por WhatsApp con Fábrica</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
