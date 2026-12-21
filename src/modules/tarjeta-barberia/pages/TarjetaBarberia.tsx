// ═══════════════════════════════════════════════════════════════════════════
// AGENDA DE CITAS & TARJETA DIGITAL — Gentleman's Cut Barbería (Demo Ficticio)
// Mobile-First (375px) · Selector Servicio → Día → Hora → WhatsApp en 1 mensaje
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar, Instagram, MapPin, Scissors,
  MessageCircle, Facebook, Clock, ChevronRight,
  Sparkles, Crown as CrownIcon, Pill, X, Check,
  CheckCircle2, Shield, User
} from 'lucide-react';
import { clientConfig } from '../config';

interface TarjetaBarberiaProps {
  className?: string;
}

const C = clientConfig.colors;

export default function TarjetaBarberia({ className = '' }: TarjetaBarberiaProps) {
  const servicesSectionRef = useRef<HTMLDivElement>(null);

  const [showModal, setShowModal] = useState(false);
  const [showServicePicker, setShowServicePicker] = useState(false);
  const [selectedService, setSelectedService] = useState<typeof clientConfig.services[0]>(
    clientConfig.services[1] || clientConfig.services[0]
  );
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [bookingSent, setBookingSent] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  // Próximos 6 días disponibles
  const availableDates = useMemo(() => {
    const daysShort = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const monthsShort = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const now = new Date();
    const list: { id: string; tag: string; sub: string; fullLabel: string }[] = [];

    for (let i = 0; i < 6; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      const dayName = daysShort[d.getDay()];
      const dayNum = d.getDate();
      const monthName = monthsShort[d.getMonth()];
      const tag = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : dayName;
      const sub = `${dayNum} ${monthName}`;
      const fullLabel = i === 0
        ? `Hoy (${dayName} ${dayNum} ${monthName})`
        : i === 1
        ? `Mañana (${dayName} ${dayNum} ${monthName})`
        : `${dayName} ${dayNum} ${monthName}`;
      list.push({ id: fullLabel, tag, sub, fullLabel });
    }
    return list;
  }, []);

  useEffect(() => {
    if (availableDates.length > 1 && !selectedDate) {
      setSelectedDate(availableDates[1].fullLabel);
    }
    if (clientConfig.timeSlots.length > 0 && !selectedTime) {
      setSelectedTime(clientConfig.timeSlots[0]);
    }
  }, [availableDates, selectedDate, selectedTime]);

  const openBookingForService = (service?: typeof clientConfig.services[0], pickServiceFirst = false) => {
    if (service) {
      setSelectedService(service);
    }
    setShowServicePicker(pickServiceFirst);
    setBookingSent(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setBookingSent(false);
  };

  const scrollToServices = () => {
    servicesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const confirmAppointment = () => {
    const cleanName = clientName.trim() || 'Cliente';
    const dayText = selectedDate || (availableDates[1]?.fullLabel ?? 'Mañana');
    const timeText = selectedTime || '17:30';

    const message =
      `Hola ${clientConfig.businessName}, quiero agendar cita:\n` +
      `• Servicio: ${selectedService.name} (${selectedService.price} · ${selectedService.duration})\n` +
      `• Día: ${dayText}\n` +
      `• Hora: ${timeText} hrs\n` +
      `• Cliente: ${cleanName}`;

    const waUrl = `https://wa.me/${clientConfig.phone}?text=${encodeURIComponent(clientConfig.demoTag + message)}`;
    setBookingSent(true);

    setTimeout(() => {
      window.location.href = waUrl;
    }, 520);
  };

  const renderIcon = (iconName: string, size = 20) => {
    switch (iconName) {
      case 'scissors': return <Scissors size={size} />;
      case 'sparkles': return <Sparkles size={size} />;
      case 'crown': return <CrownIcon size={size} />;
      case 'pill': return <Pill size={size} />;
      default: return <Scissors size={size} />;
    }
  };

  const socialItems = [
    { id: 'instagram', label: 'Instagram', icon: Instagram, href: clientConfig.instagramUrl },
    { id: 'facebook', label: 'Facebook', icon: Facebook, href: clientConfig.facebookUrl },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, href: `https://wa.me/${clientConfig.phone}?text=${encodeURIComponent(clientConfig.demoTag + 'Hola, quiero información de citas')}` },
  ];

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-0 sm:p-4 ${className}`}
      style={{ backgroundColor: C.bg, fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Contenedor central tipo móvil */}
      <div className="relative w-full max-w-md min-h-screen sm:min-h-0 sm:rounded-[2.5rem] sm:shadow-2xl sm:shadow-black/70 overflow-hidden border border-zinc-800/40">
        {/* Fondo con imagen y overlay de alto contraste */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${clientConfig.backgroundImage})` }}
        />
        <div className="absolute inset-0 bg-zinc-950/92 backdrop-blur-md" />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/95 via-zinc-950/88 to-zinc-950/98" />

        {/* Contenido Principal */}
        <div className="relative z-10 flex flex-col items-center px-4 py-6 min-h-screen sm:min-h-0">
          {/* ── HEADER / PERFIL ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center text-center w-full"
          >
            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-amber-500/90 shadow-[0_0_28px_rgba(245,158,11,0.38)]">
              <img
                src={clientConfig.profileImage}
                alt={clientConfig.businessName}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-1 right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-zinc-950" title="Agenda abierta 24/7" />
            </div>

            <h1
              className="mt-3 text-2xl font-black tracking-tight text-white flex items-center justify-center gap-1.5"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {clientConfig.businessName}
              <CheckCircle2 size={18} className="text-amber-400 inline-block fill-amber-400/20 shrink-0" />
            </h1>

            <p className="mt-0.5 text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {clientConfig.tagline}
            </p>

            {/* Badges de Confianza y Horarios */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Agenda abierta 24/7
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-800/60 border border-zinc-700/80 text-zinc-300 font-medium">
                <Clock size={11} className="text-amber-400" />
                {clientConfig.hours.split(',')[0]}
              </span>
            </div>
          </motion.div>

          {/* ── BOTÓN CTA PRINCIPAL: AGENDAR CITA EN 3 TOQUES ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            className="w-full mt-5"
          >
            <button
              type="button"
              id="btn-agendar-principal"
              onClick={() => openBookingForService(clientConfig.services[1], false)}
              className="group relative w-full flex items-center justify-between rounded-2xl px-4 py-3.5 text-zinc-950 font-extrabold text-[15px] transition-all active:scale-[0.98] shadow-lg shadow-amber-500/25 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, #fbbf24 0%, ${C.accent} 55%, ${C.accentGlow} 100%)`,
              }}
            >
              <span className="flex items-center gap-3">
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-950/15 text-zinc-950 shrink-0">
                  <Calendar size={20} />
                </span>
                <span className="text-left">
                  <span className="block text-zinc-950 leading-tight font-black">Agendar Cita en Línea</span>
                  <span className="block text-[11px] font-bold text-zinc-900/80">Elige servicio, día y hora en 15 seg</span>
                </span>
              </span>
              <ChevronRight size={20} className="text-zinc-950 shrink-0" />
            </button>
          </motion.div>

          {/* ── SECCIÓN: SERVICIOS CON BOTÓN DIRECTO DE AGENDAR ── */}
          <div ref={servicesSectionRef} className="w-full mt-6">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-zinc-300 flex items-center gap-1.5">
                <Scissors size={13} className="text-amber-400" />
                Elige tu servicio
              </h2>
              <button
                type="button"
                onClick={() => openBookingForService(undefined, true)}
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
              >
                Ver los {clientConfig.services.length} →
              </button>
            </div>

            <div className="space-y-2.5">
              {clientConfig.services.slice(0, 4).map((service) => (
                <button
                  type="button"
                  key={service.id}
                  data-service-id={service.id}
                  onClick={() => openBookingForService(service, false)}
                  className="group w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800/90 hover:border-amber-500/70 active:scale-[0.985] transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-500/15 text-amber-400 border border-amber-500/25">
                      {renderIcon(service.icon, 18)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-bold text-white truncate">
                          {service.name}
                        </span>
                        {service.badge && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 shrink-0">
                            {service.badge}
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] text-zinc-400 truncate mt-0.5">
                        {service.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2.5 flex flex-col items-end">
                    <span className="text-[15px] font-black text-amber-400 leading-tight">
                      {service.price}
                    </span>
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1 mt-0.5">
                      <Clock size={10} />
                      {service.duration}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ── ACCESOS RÁPIDOS (UBICACIÓN E INSTAGRAM) ── */}
          <div className="w-full mt-4 grid grid-cols-2 gap-2.5">
            <a
              href={clientConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-2xl p-3 bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-600 transition-colors"
            >
              <span className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-amber-400 shrink-0">
                <MapPin size={16} />
              </span>
              <span className="min-w-0 text-left">
                <span className="block text-xs font-bold text-white truncate">Ubicación</span>
                <span className="block text-[10px] text-zinc-400 truncate">Google Maps</span>
              </span>
            </a>

            <button
              type="button"
              onClick={scrollToServices}
              className="flex items-center gap-2.5 rounded-2xl p-3 bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-600 transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-amber-400 shrink-0">
                <Sparkles size={16} />
              </span>
              <span className="min-w-0 text-left">
                <span className="block text-xs font-bold text-white truncate">Paquetes</span>
                <span className="block text-[10px] text-zinc-400 truncate">Grooming & Facial</span>
              </span>
            </button>
          </div>

          {/* ── FOOTER DEL NEGOCIO (3 COLUMNAS COMPACTAS + AVISO PRIVACIDAD) ── */}
          <footer className="mt-7 pt-5 border-t border-zinc-800/50 flex flex-col items-center gap-3.5 w-full text-xs">
            <div className="grid grid-cols-3 gap-2 w-full text-left bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase text-amber-400">Dirección</p>
                <p className="text-[10px] text-zinc-300 mt-0.5 leading-snug">Av. Reforma 123, Centro, CDMX</p>
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase text-amber-400">Horario</p>
                <p className="text-[10px] text-zinc-300 mt-0.5 leading-snug">Lun–Sáb 10–20 h · Dom 11–17 h</p>
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase text-amber-400">Contacto</p>
                <p className="text-[10px] text-zinc-300 mt-0.5 leading-snug">{clientConfig.phoneNumber}</p>
              </div>
            </div>

            <div className="flex items-center justify-between w-full px-1">
              <div className="flex items-center gap-2">
                {socialItems.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-700/70 flex items-center justify-center text-zinc-300 hover:bg-amber-500 hover:text-zinc-950 transition-colors"
                  >
                    <social.icon size={15} />
                  </a>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 cursor-pointer"
              >
                <Shield size={12} />
                Aviso de privacidad
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 text-center pb-2">
              Diseñado por{' '}
              <a href="https://imagineandstamp.site" target="_blank" rel="noreferrer" className="font-bold text-zinc-300 hover:underline">
                IMAGINE &amp; STAMP
              </a>
            </p>
          </footer>
        </div>
      </div>

      {/* ── MODAL BOTTOM-SHEET: AGENDADOR SERVICIO → DÍA → HORA → WHATSAPP ── */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-full max-w-md max-h-[92vh] bg-zinc-950 border-t-2 sm:border-2 border-amber-500/90 rounded-t-[1.75rem] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 shrink-0" />

              {/* Header */}
              <div className="px-4 py-3.5 border-b border-zinc-800/70 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-extrabold text-white leading-tight truncate">
                      Agendar Cita · {clientConfig.businessName}
                    </h2>
                    <p className="text-[11px] text-zinc-400 truncate">
                      Confirmación inmediata por WhatsApp
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Cerrar"
                  className="w-8 h-8 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Cuerpo */}
              <div className="p-4 overflow-y-auto space-y-4">
                {bookingSent ? (
                  <div className="py-8 px-3 text-center space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
                      <Check size={28} />
                    </div>
                    <h3 className="text-lg font-black text-white">¡Cita armada!</h3>
                    <p className="text-xs text-zinc-300">
                      Abriendo WhatsApp con tu servicio, día y hora listos en un solo mensaje...
                    </p>
                  </div>
                ) : showServicePicker ? (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
                      1. Selecciona tu servicio
                    </p>
                    {clientConfig.services.map((srv) => {
                      const active = srv.id === selectedService.id;
                      return (
                        <button
                          type="button"
                          key={srv.id}
                          onClick={() => {
                            setSelectedService(srv);
                            setShowServicePicker(false);
                          }}
                          className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-500/15 border-amber-400'
                              : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <span className="block text-sm font-bold text-white truncate">{srv.name}</span>
                            <span className="block text-[11px] text-zinc-400 truncate">{srv.duration} · {srv.subtitle}</span>
                          </div>
                          <span className="text-sm font-black text-amber-400 shrink-0">{srv.price}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    {/* 1. Servicio seleccionado */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-300">
                          1. Servicio elegido
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowServicePicker(true)}
                          className="text-[11px] font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          Cambiar
                        </button>
                      </div>
                      <div className="p-3 rounded-2xl bg-amber-500/12 border border-amber-500/50 flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center shrink-0">
                            {renderIcon(selectedService.icon, 18)}
                          </div>
                          <div className="min-w-0">
                            <span className="block text-sm font-extrabold text-white truncate">
                              {selectedService.name}
                            </span>
                            <span className="block text-[11px] text-amber-200/80">
                              Duración: {selectedService.duration}
                            </span>
                          </div>
                        </div>
                        <span className="text-lg font-black text-amber-400 shrink-0 ml-2">
                          {selectedService.price}
                        </span>
                      </div>
                    </div>

                    {/* 2. Selector de Día */}
                    <div>
                      <span className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-300 mb-1.5">
                        2. Elige el día
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {availableDates.slice(0, 6).map((d) => {
                          const isSel = selectedDate === d.fullLabel;
                          return (
                            <button
                              type="button"
                              key={d.id}
                              data-date-tag={d.tag}
                              onClick={() => setSelectedDate(d.fullLabel)}
                              className={`py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-md shadow-amber-500/25'
                                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800 hover:border-zinc-700 font-semibold'
                              }`}
                            >
                              <span className="block text-xs leading-tight">{d.tag}</span>
                              <span className={`block text-[10px] mt-0.5 ${isSel ? 'text-zinc-900 font-bold' : 'text-zinc-400'}`}>
                                {d.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3. Selector de Horario */}
                    <div>
                      <span className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-300 mb-1.5">
                        3. Elige el horario
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {clientConfig.timeSlots.map((slot) => {
                          const isSel = selectedTime === slot;
                          return (
                            <button
                              type="button"
                              key={slot}
                              data-time-slot={slot}
                              onClick={() => setSelectedTime(slot)}
                              className={`py-2.5 px-2 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                isSel
                                  ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-md shadow-amber-500/25'
                                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800 hover:border-zinc-700 font-bold'
                              }`}
                            >
                              <Clock size={12} className={isSel ? 'text-zinc-950' : 'text-amber-400'} />
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 4. Nombre del cliente */}
                    <div>
                      <label htmlFor="barber-client-name" className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-300 mb-1.5">
                        4. Tu nombre
                      </label>
                      <div className="relative">
                        <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                          id="barber-client-name"
                          type="text"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Ej. Alejandro Morales"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {/* CTA Enviar cita ordenada a WhatsApp */}
                    <button
                      type="button"
                      id="btn-confirmar-cita-wa"
                      onClick={confirmAppointment}
                      className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-zinc-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/25 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <MessageCircle size={18} />
                      Enviar cita a WhatsApp · {selectedService.price}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL AVISO DE PRIVACIDAD (LFPDPPP) ── */}
      <AnimatePresence>
        {showPrivacy && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPrivacy(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-xs text-zinc-300 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-white">Aviso de Privacidad</h3>
                <button
                  type="button"
                  onClick={() => setShowPrivacy(false)}
                  className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="leading-relaxed">
                En cumplimiento con la LFPDPPP, los datos ingresados en este demo ({clientConfig.businessName}) se utilizan únicamente para generar el mensaje de solicitud de cita hacia WhatsApp y no se almacenan en bases de datos externas.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
