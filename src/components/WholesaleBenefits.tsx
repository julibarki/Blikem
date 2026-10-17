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
              Canal B2B & Obras
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-6">
              Distribución Mayorista para Electricistas, Constructoras e Industrias
            </h2>

            <p className="text-base text-slate-300 leading-relaxed mb-10">
              En Blikem entendemos los plazos de obra y la necesidad de contar con stock garantizado al mejor costo por volumen. Proveemos listas de precios especiales, remitos directos a pie de obra y un asesor comercial exclusivo para su cuenta.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Descuentos Progresivos por Bulto</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Precios diferenciales en bobinas de cable, cajas cerradas de térmicas DIN, bastidores y paneles LED.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Facturación A y Certificados de Calidad</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Emisión inmediata de Factura A, certificados de fabricación IRAM y hojas de datos para inspección de obra.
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
                    Entregas programadas en el AMBA y coordinación directa con transportes y expresos a todo el país.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Cuenta Corriente para Profesionales</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Líneas de crédito a 30 días para constructoras y matriculados calificados según historial comercial.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={onEnableWholesale}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-md transition-all"
              >
                <span>Activar Lista Mayorista en Catálogo</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href={getWhatsAppUrl('Hola Blikem! Quisiera abrir cuenta mayorista y solicitar la lista de precios gremio.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>Hablar con Ejecutivo Mayorista</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
