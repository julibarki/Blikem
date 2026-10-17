import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { WHATSAPP_DISPLAY_PHONE, getWhatsAppUrl } from '../constants/contact';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setMessage('');
      setSent(false);
    }, 4000);
  };

  return (
    <section id="contacto" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs font-semibold tracking-wider uppercase text-amber-600 mb-2">
            Showroom & Atención Directa
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Contacte a Nuestros Especialistas
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3">
            Visítenos en nuestro centro de distribución o envíenos sus inquietudes técnicas. Personal capacitado a su disposición para resolver cualquier proyecto.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Contact Details Card */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              Canales de Comunicación Blikem
            </h3>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0 border border-amber-200/60">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase">Líneas de Atención</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    +54 (11) 4567-8900 / 0810-333-BLIKEM
                  </div>
                  <div className="text-xs text-emerald-600 font-medium mt-0.5">
                    WhatsApp Ventas:{' '}
                    <a
                      href={getWhatsAppUrl('Hola Blikem! Quisiera consultar por materiales eléctricos.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline font-semibold"
                    >
                      {WHATSAPP_DISPLAY_PHONE}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0 border border-amber-200/60">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase">Correos Electrónicos</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    ventas@blikem.com.ar
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    proyectos@blikem.com.ar (Ingeniería y Cómputos)
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0 border border-amber-200/60">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase">Horarios de Showroom y Depósito</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    Lunes a Viernes: 08:00 a 18:00 hs (Corrido)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Sábados: 08:30 a 13:00 hs
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0 border border-amber-200/60">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase">Centro de Distribución</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    Av. San Martín 4520, Parque Industrial
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Buenos Aires, Argentina (Fácil acceso y playa de carga para fletes y utilitarios)
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <a
                href={getWhatsAppUrl('Hola Blikem! Quisiera consultar por materiales eléctricos.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-2xs transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Conversar por WhatsApp con un Asesor</span>
              </a>
            </div>
          </div>

          {/* Quick Contact Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Envíenos un Mensaje Directo
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Complete el formulario para consultar presupuestos, aperturas de cuenta corriente o disponibilidad de materiales.
            </p>

            {sent ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">¡Mensaje Enviado con Éxito!</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Hemos recibido su consulta. Uno de nuestros operadores de atención personalizada se pondrá en contacto a la brevedad.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Su Nombre *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Nombre y Apellido"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="correo@ejemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1">
                    Consulta o Mensaje *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="Escriba su consulta sobre productos, cotizaciones mayoristas o asesoramiento técnico..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar Mensaje</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
