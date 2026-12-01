import React, { useState } from 'react';
import { Lightbulb, Wrench, CheckCircle2, MessageSquare, Mail, Send, Clock, FileText, UserCheck } from 'lucide-react';
import { ProjectAdviceForm, Product } from '../types';
import { CONTACT_EMAIL, getWhatsAppUrl } from '../constants/contact';

interface PersonalizedAdviceProps {
  products?: Product[];
  onAddToCart?: (product: Product, quantity?: number) => void;
  isWholesale?: boolean;
}

export const PersonalizedAdvice: React.FC<PersonalizedAdviceProps> = () => {
  const [formState, setFormState] = useState<ProjectAdviceForm>({
    name: '',
    company: '',
    email: '',
    phone: '',
    projectType: 'comercial',
    stage: 'en_obra',
    details: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 500);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormState({
      name: '',
      company: '',
      email: '',
      phone: '',
      projectType: 'comercial',
      stage: 'en_obra',
      details: '',
    });
  };

  const whatsappAdviceUrl = getWhatsAppUrl(
    `Hola Blikem Fábrica! Mi nombre es ${formState.name}${formState.company ? ` (${formState.company})` : ''}. Quisiera solicitar asesoramiento técnico para un proyecto de tipo ${formState.projectType} en etapa ${formState.stage}. Detalle: ${formState.details || 'Requiero asesoramiento integral de obra'}`
  );

  const mailtoAdviceUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Ingeniería y Cómputo de Obra - ${formState.company || formState.name}`
  )}&body=${encodeURIComponent(
    `Nombre: ${formState.name}\nEmpresa / Local: ${formState.company || '-'}\nEmail: ${formState.email}\nTeléfono: ${formState.phone}\nTipo de Proyecto: ${formState.projectType}\nEtapa: ${formState.stage}\n\nDetalle del requerimiento:\n${formState.details}`
  )}`;

  return (
    <section id="asesoramiento" className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Context & Technical Value */}
          <div className="lg:col-span-5 space-y-6">
            <div className="text-xs font-semibold tracking-wider uppercase text-amber-600">
              Servicio de Ingeniería & Asesoría de Fábrica
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Atención Personalizada en Cada Proyecto
            </h2>

            {/* User's exact prompt quote highlighted */}
            <div className="p-5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-slate-900 shadow-sm">
              <p className="text-base sm:text-lg font-medium text-slate-800 leading-relaxed italic">
                “Contamos con personal capacitado para asesorarlo detalladamente en sus proyectos de iluminación o de electricidad.”
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs font-bold text-amber-800">
                <UserCheck className="w-4 h-4 text-amber-600" />
                <span>Equipo Técnico Blikem Fábrica</span>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Sabemos que cada obra y cada abastecimiento comercial requiere especificaciones exactas. Nuestro equipo técnico analiza sus planos, dimensiona protecciones y selecciona las luminarias con mejor rendimiento lumínico para proyectos de mediano y gran alcance.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-800 shrink-0 mt-0.5">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Estudio y Cálculo Lumínico</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Determinación de niveles de lux requeridos, temperatura de color (3000K, 4000K, 6500K) y distribución de haces para oficinas, locales y naves industriales.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-800 shrink-0 mt-0.5">
                  <Wrench className="w-4 h-4 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Selección Técnica de Luminarias</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Asesoramiento en paneles LED de embutir o sobreponer (Sistema 2 en 1, 60x60 y 120x30), marcos de aluminio y proyectores exteriores IP65.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-800 shrink-0 mt-0.5">
                  <FileText className="w-4 h-4 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Cómputo Directo de Fábrica</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Envíenos su cómputo o plano de obra y cotizamos provisión mayorista completa de paneles, marcos y reflectores LED.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Consultation Form */}
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">¡Solicitud Técnica Preparada!</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Gracias <strong>{formState.name}</strong>. Envíe ahora su requerimiento del proyecto <em>{formState.projectType}</em> por su canal directo preferido:
                </p>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 flex-wrap">
                  <a
                    href={whatsappAdviceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-sm transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Enviar por WhatsApp</span>
                  </a>
                  <a
                    href={mailtoAdviceUrl}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Enviar por Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Nueva solicitud
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Solicitar Asesoramiento Técnico</h3>
                    <p className="text-xs text-slate-500">Respuesta promedio en menos de 2 horas hábiles.</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Lunes a Viernes 8 a 18 hs</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="advice-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nombre y Apellido *
                    </label>
                    <input
                      id="advice-name"
                      type="text"
                      required
                      placeholder="Ej. Martín González"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="advice-company" className="block text-xs font-semibold text-slate-700 mb-1">
                      Empresa / Instalador (Opcional)
                    </label>
                    <input
                      id="advice-company"
                      type="text"
                      placeholder="Ej. González Instalaciones Eléctricas"
                      value={formState.company}
                      onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="advice-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      id="advice-email"
                      type="email"
                      required
                      placeholder="martin@ejemplo.com"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="advice-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="advice-phone"
                      type="tel"
                      required
                      placeholder="+54 11 1234-5678"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="advice-project-type" className="block text-xs font-semibold text-slate-700 mb-1">
                      Tipo de Proyecto
                    </label>
                    <select
                      id="advice-project-type"
                      value={formState.projectType}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          projectType: e.target.value as ProjectAdviceForm['projectType'],
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    >
                      <option value="residencial">Vivienda Residencial / Casa / Dpto</option>
                      <option value="comercial">Local Comercial / Oficinas</option>
                      <option value="industrial">Galpón / Industria / Depósito</option>
                      <option value="iluminacion">Proyecto de Iluminación Arquitectónica</option>
                      <option value="otro">Otro tipo de obra</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="advice-stage" className="block text-xs font-semibold text-slate-700 mb-1">
                      Etapa del Proyecto
                    </label>
                    <select
                      id="advice-stage"
                      value={formState.stage}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          stage: e.target.value as ProjectAdviceForm['stage'],
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    >
                      <option value="en_obra">En Obra / Canalización en Curso</option>
                      <option value="anteproyecto">Anteproyecto / Diseño Eléctrico</option>
                      <option value="remodelacion">Remodelación / Cambio de Línea</option>
                      <option value="mantenimiento">Mantenimiento Correctivo / Preventivo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="advice-details" className="block text-xs font-semibold text-slate-700 mb-1">
                    Detalles del Requerimiento o Lista de Materiales
                  </label>
                  <textarea
                    id="advice-details"
                    rows={3}
                    placeholder="Describa brevemente la superficie aproximada, cantidad de bocas, potencia requerida o dudas sobre la línea de materiales adecuada..."
                    value={formState.details}
                    onChange={(e) => setFormState({ ...formState, details: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Enviando consulta...' : 'Enviar Solicitud a Nuestro Equipo Técnico'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
