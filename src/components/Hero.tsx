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
          src="/src/assets/images/hero_electrical_distributor_1792159237867.jpg"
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
            <span>Distribuidor Oficial</span>
            <span aria-hidden="true">·</span>
            <span>Mayorista & Minorista</span>
            <span aria-hidden="true">·</span>
            <span>Desde 2023</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight mb-6">
            Materiales Eléctricos, Iluminación y Electrónica en un Solo Lugar
          </h1>

          <p className="text-base sm:text-lg text-slate-200 mb-8 leading-relaxed max-w-2xl">
            Soluciones integrales para instaladores, constructoras, comercios y particulares. Contamos con stock permanente en térmicas, disyuntores, llaves de luz, cables y luminarias LED de máxima confiabilidad con certificación IRAM.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-all shadow-md hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <span>Ver Catálogo de Productos</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onRequestAdvice}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors backdrop-blur-sm"
            >
              <span>Asesoramiento Personalizado</span>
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
              <h2 className="text-sm font-bold text-white">Atención Personalizada</h2>
              <p className="text-xs text-slate-300 mt-1">
                Técnicos especialistas en proyectos eléctricos y lumínicos.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Calidad Certificada</h2>
              <p className="text-xs text-slate-300 mt-1">
                Productos ensayados bajo rigurosa normativa IRAM e IEC.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Precios Mayoristas</h2>
              <p className="text-xs text-slate-300 mt-1">
                Descuentos por escala en volumen para obras y electricistas.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Entrega en Obra</h2>
              <p className="text-xs text-slate-300 mt-1">
                Logística programada en obra o retiro inmediato en showroom.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
