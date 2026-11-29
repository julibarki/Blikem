import React from 'react';
import { ArrowRight, ShieldCheck, Truck, Headphones, Award } from 'lucide-react';

interface HeroProps {
  onExploreProducts: () => void;
  onRequestAdvice: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreProducts, onRequestAdvice }) => {
  return (
    <section className="relative bg-slate-900 text-white overflow-hidden">
      {/* Background Image with Dark Scrim for high contrast */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero_electrical_distributor_1792159237867.jpg"
          alt="Centro de distribución y showroom de materiales eléctricos Blikem"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center brightness-[0.38] contrast-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-950/40" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-3xl">
          {/* Unboxed subtle kicker (Zero-Pill Discipline) */}
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wider uppercase text-amber-400 mb-4">
            <span>Fabricantes Directos</span>
            <span aria-hidden="true">·</span>
            <span>Venta Exclusiva B2B</span>
            <span aria-hidden="true">·</span>
            <span>Locales, Obras y Proyectos</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight mb-6">
            Fabricación y Provisión Directa de Materiales Eléctricos e Iluminación
          </h1>

          <p className="text-base sm:text-lg text-slate-200 mb-8 leading-relaxed max-w-2xl">
            Abastecimiento exclusivo para locales de electricidad e iluminación, empresas constructoras y proyectos de mediano y gran alcance. Línea completa homologada bajo normativa IRAM con cotización directa de fábrica.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-all shadow-md hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
            >
              <span>Explorar Catálogo Técnico</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onRequestAdvice}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors backdrop-blur-sm cursor-pointer"
            >
              <span>Ingeniería & Cómputos para Obra</span>
            </button>
          </div>
        </div>

        {/* Value Prop 4-Column Strip */}
        <div className="mt-16 pt-10 border-t border-slate-700/60 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Atención a Comercios</h2>
              <p className="text-xs text-slate-300 mt-1">
                Canal exclusivo para locales de electricidad e iluminación.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Calidad Homologada</h2>
              <p className="text-xs text-slate-300 mt-1">
                Línea ensayada bajo normas IRAM e IEC para exigencia de obra.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Fábrica Directa</h2>
              <p className="text-xs text-slate-300 mt-1">
                Cotización directa según escala de proyecto y volumen.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Despacho y Logística</h2>
              <p className="text-xs text-slate-300 mt-1">
                Entregas programadas directo en planta, depósito u obra.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
