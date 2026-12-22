import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CalendarClock, PhoneCall, Star, MapPin, Phone, Mail, Clock,
  Lock, QrCode, X, Heart, ShoppingBag, BellRing, Check, Copy,
  ShieldCheck, Truck, FileSpreadsheet, AlertCircle, Trash2,
} from 'lucide-react';
import { AmbarProduct } from '../types';
import { codigoAmbarConfig, DEMO_REVIEWS, DEMO_TAG } from '../config';
import type { AdminPromoConfig } from '../lib/adminSettingsApi';
import { formatBrandLabel } from './ProductCard';
import logoEscudo from '../assets/logo-escudo.webp';

// ── 1. BLOQUES CLAROS: TE LLAMAMOS EN 10 MINUTOS + CITA PREVIA ───────────
export const LeadCaptureBlocks: React.FC<{ sectionRef?: React.RefObject<HTMLElement | null> }> = ({
  sectionRef,
}) => {
  const [callName, setCallName] = useState('');
  const [callPhone, setCallPhone] = useState('');
  const [callUnit, setCallUnit] = useState('Patrulla / Seguridad Pública');
  const [callErr, setCallErr] = useState('');
  const [callSent, setCallSent] = useState(false);

  const [citaName, setCitaName] = useState('');
  const [citaPhone, setCitaPhone] = useState('');
  const [citaDate, setCitaDate] = useState('');
  // Código Ámbar solo vende (no instala): la cita es únicamente para recoger el pedido.
  const citaType = 'Recolección de pedido';
  const [citaErr, setCitaErr] = useState('');
  const [citaSent, setCitaSent] = useState(false);

  const submitCall10Min = (e: React.FormEvent) => {
    e.preventDefault();
    setCallErr('');
    if (!callName.trim() || callPhone.replace(/\D/g, '').length < 10) {
      setCallErr('Ingresa tu nombre y un teléfono de 10 dígitos.');
      return;
    }
    const msg = `${DEMO_TAG} ¡Hola *Código Ámbar*! Solicito que un asesor *me llame en los próximos 10 minutos*:\n\n• Nombre: ${callName.trim()}\n• Teléfono: ${callPhone.trim()}\n• Unidad a equipar: ${callUnit}`;
    setCallSent(true);
    setTimeout(() => {
      setCallSent(false);
      window.location.href = `https://wa.me/${codigoAmbarConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }, 500);
  };

  const submitCitaPrevia = (e: React.FormEvent) => {
    e.preventDefault();
    setCitaErr('');
    if (!citaName.trim() || citaPhone.replace(/\D/g, '').length < 10 || !citaDate) {
      setCitaErr('Completa tu nombre, WhatsApp de 10 dígitos y fecha deseada.');
      return;
    }
    const msg = `${DEMO_TAG} ¡Hola *Código Ámbar*! Quiero agendar *cita previa* en CDMX:\n\n• Motivo: ${citaType}\n• Nombre: ${citaName.trim()}\n• WhatsApp: ${citaPhone.trim()}\n• Fecha preferida: ${citaDate}`;
    setCitaSent(true);
    setTimeout(() => {
      setCitaSent(false);
      window.location.href = `https://wa.me/${codigoAmbarConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }, 500);
  };

  return (
    <section
      ref={sectionRef}
      id="ca-contacto"
      className="scroll-mt-20 border-t border-[#E5E7EB] bg-white py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Te llamamos en 10 minutos */}
          <div className="rounded-3xl border border-[#E5E7EB] bg-[#F6F7F9] p-6 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.07)] sm:p-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-xs font-extrabold text-[#92400E] uppercase">
              <PhoneCall size={14} className="text-[#D97706]" />
              <span>Respuesta inmediata</span>
            </div>
            <h3
              className="mt-3 text-3xl font-extrabold text-[#0F172A] uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              Te llamamos en 10 minutos
            </h3>
            <p className="mt-1.5 text-sm text-[#475569]">
              ¿Tienes dudas sobre voltajes, medidas o qué torreta le queda a tu unidad? Déjanos tu número y un asesor te llama de inmediato.
            </p>

            <form onSubmit={submitCall10Min} className="mt-5 space-y-3">
              {callErr && (
                <p className="flex items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  <AlertCircle size={14} /> {callErr}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={callName}
                  onChange={(e) => setCallName(e.target.value)}
                  placeholder="Tu nombre *"
                  aria-label="Tu nombre"
                  className="min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="tel"
                  value={callPhone}
                  onChange={(e) => setCallPhone(e.target.value)}
                  placeholder="Tu teléfono (10 dígitos) *"
                  aria-label="Tu teléfono de 10 dígitos"
                  className="min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <select
                value={callUnit}
                onChange={(e) => setCallUnit(e.target.value)}
                aria-label="Tipo de unidad o proyecto"
                className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="Patrulla / Seguridad Pública">Patrulla / Seguridad Pública</option>
                <option value="Ambulancia / Rescate">Ambulancia / Rescate</option>
                <option value="Grúa / Auxilio Vial">Grúa / Auxilio Vial</option>
                <option value="Montacargas / Industrial">Montacargas / Industrial</option>
                <option value="Motopatrulla / Escolta">Motopatrulla / Escolta</option>
                <option value="Flotilla Seguridad Privada">Flotilla Seguridad Privada</option>
              </select>
              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-sm transition-all hover:bg-[#FBBF24] cursor-pointer"
              >
                <PhoneCall size={17} />
                <span>{callSent ? 'Abriendo WhatsApp...' : 'Solicitar llamada en 10 min'}</span>
              </button>
            </form>
          </div>

          {/* Agenda tu cita previa */}
          <div className="rounded-3xl border border-[#E5E7EB] bg-[#F6F7F9] p-6 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.07)] sm:p-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-extrabold text-[#1D4ED8] uppercase">
              <CalendarClock size={14} />
              <span>Atención personalizada CDMX</span>
            </div>
            <h3
              className="mt-3 text-3xl font-extrabold text-[#0F172A] uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              Agenda cita para recoger tu pedido
            </h3>
            <p className="mt-1.5 text-sm text-[#475569]">
              En CDMX atendemos solo con cita previa. Agenda el día y pasa por tu equipo.
            </p>

            <form onSubmit={submitCitaPrevia} className="mt-5 space-y-3">
              {citaErr && (
                <p className="flex items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  <AlertCircle size={14} /> {citaErr}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={citaName}
                  onChange={(e) => setCitaName(e.target.value)}
                  placeholder="Nombre *"
                  aria-label="Nombre para cita"
                  className="min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="tel"
                  value={citaPhone}
                  onChange={(e) => setCitaPhone(e.target.value)}
                  placeholder="WhatsApp *"
                  aria-label="WhatsApp para cita"
                  className="min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="date"
                  value={citaDate}
                  onChange={(e) => setCitaDate(e.target.value)}
                  aria-label="Fecha deseada"
                  className="min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-sm transition-all hover:bg-[#FBBF24] cursor-pointer"
              >
                <CalendarClock size={17} />
                <span>{citaSent ? 'Confirmando en WhatsApp...' : 'Agendar cita por WhatsApp'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

// ── 2. RESEÑAS EN TEMA CLARO (MARCADAS COMO EJEMPLO) ─────────────────────
export const ReviewsSection: React.FC = () => (
  <section className="border-t border-[#E5E7EB] bg-[#F6F7F9] py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2
            className="text-3xl font-extrabold text-[#0F172A] uppercase sm:text-4xl"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            Flotillas y unidades equipadas
          </h2>
          <p className="mt-1 text-xs text-[#475569]">
            Testimonios ilustrativos de ejemplo para demostración del catálogo.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] shadow-2xs">
          <div className="flex text-[#F59E0B]">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={14} fill="currentColor" />
            ))}
          </div>
          <span>5.0 · Ejemplo demo</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DEMO_REVIEWS.map((rev) => (
          <article
            key={rev.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.06)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex text-[#F59E0B]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} size={13} fill="currentColor" />
                  ))}
                </div>
                <span className="text-[11px] text-[#64748B]">{rev.date}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#334155]">“{rev.comment}”</p>
            </div>
            <div className="mt-4 border-t border-[#E5E7EB] pt-3">
              <p className="text-xs font-bold text-[#0F172A]">{rev.author}</p>
              <p className="text-[11px] text-[#475569]">{rev.role}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

// ── 3. FOOTER EN #0F172A PARA CIERRE CON CONTRASTE ───────────────────────
export const CodigoAmbarFooter: React.FC<{
  onOpenPrivacy: () => void;
  onOpenQR: () => void;
}> = ({ onOpenPrivacy, onOpenQR }) => (
  <footer className="border-t border-slate-800 bg-[#0F172A] text-[#CBD5E1]">
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
      <div>
        <div className="flex items-center gap-3">
          <img
            src={logoEscudo}
            alt="Escudo Código Ámbar"
            className="h-11 w-11 object-contain"
          />
          <div>
            <span
              className="block text-2xl font-extrabold tracking-wide text-white uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              CÓDIGO <span className="text-[#F59E0B]">ÁMBAR</span>
            </span>
            <span className="text-xs text-[#94A3B8]">Iluminación y Señalización Vehicular</span>
          </div>
        </div>
        <p className="mt-3.5 text-xs leading-relaxed text-[#CBD5E1]">
          {codigoAmbarConfig.tagline}
        </p>
      </div>

      <div className="space-y-2.5 text-xs">
        <h3
          className="text-lg font-extrabold tracking-wide text-white uppercase"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          Contacto y atención
        </h3>
        <p className="flex items-start gap-2 text-[#E2E8F0]">
          <Phone size={15} className="mt-0.5 shrink-0 text-[#F59E0B]" />
          <span>
            Ventas CDMX: <strong>{codigoAmbarConfig.salesPhones.join(' · ')}</strong>
            <br />
            WhatsApp oficial: <strong>{codigoAmbarConfig.displayWhatsapp}</strong>
          </span>
        </p>
        <p className="flex items-center gap-2 text-[#E2E8F0]">
          <Mail size={15} className="shrink-0 text-[#F59E0B]" />
          <a href={`mailto:${codigoAmbarConfig.email}`} className="hover:text-[#FBBF24]">
            {codigoAmbarConfig.email}
          </a>
        </p>
        <p className="flex items-start gap-2 text-[#E2E8F0]">
          <MapPin size={15} className="mt-0.5 shrink-0 text-[#60A5FA]" />
          <span>{codigoAmbarConfig.address}</span>
        </p>
        <p className="flex items-start gap-2 text-[#CBD5E1]">
          <Clock size={15} className="mt-0.5 shrink-0 text-[#34D399]" />
          <span>{codigoAmbarConfig.hours}</span>
        </p>
      </div>

      <div>
        <h3
          className="text-lg font-extrabold tracking-wide text-white uppercase"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          Redes y catálogo QR
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={codigoAmbarConfig.socials.facebook}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-white/15 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#F59E0B]"
          >
            Facebook
          </a>
          <a
            href={codigoAmbarConfig.socials.instagram}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-white/15 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#F59E0B]"
          >
            Instagram
          </a>
          <a
            href={codigoAmbarConfig.socials.youtube}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-white/15 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#F59E0B]"
          >
            YouTube
          </a>
          <a
            href={codigoAmbarConfig.socials.twitter}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-white/15 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#F59E0B]"
          >
            X / Twitter
          </a>
        </div>

        <button
          type="button"
          onClick={onOpenQR}
          className="mt-4 flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-[#0F172A] hover:bg-[#FBBF24] cursor-pointer"
        >
          <QrCode size={16} />
          <span>Compartir código QR del catálogo</span>
        </button>
      </div>
    </div>

    <div className="border-t border-slate-800 bg-[#090E1A] px-4 pt-4 pb-28 text-xs text-[#94A3B8] sm:pb-4">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p>© 2026 {codigoAmbarConfig.businessName}. Todos los derechos reservados.</p>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="underline underline-offset-4 hover:text-white cursor-pointer"
          >
            Aviso de Privacidad (LFPDPPP)
          </button>
          <span>
            Diseñado por <strong className="text-white">IMAGINE &amp; STAMP</strong>
          </span>
          <a
            href="#/codigoambar/admin"
            aria-label="Abrir panel de administración"
            title="Panel de administración"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-slate-800 px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-[#F59E0B] hover:text-[#F59E0B]"
          >
            <Lock size={12} />
            <span>Panel</span>
          </a>
        </div>
      </div>
    </div>
  </footer>
);

// ── 4. MODAL PROMOCIÓN CLARO (1 SOLA VEZ POR SESIÓN) ─────────────────────
const PROMO_SESSION_KEY = 'codigo_ambar_promo_seen_v1';

export const PromoModal: React.FC<{
  enabled: boolean;
  onPasteQuoteClick: () => void;
  /** Promo guardada en el panel (pestaña «Promo»). null = la de fábrica. */
  promo?: AdminPromoConfig | null;
}> = ({ enabled, onPasteQuoteClick, promo }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!enabled || (promo && !promo.enabled)) return;
    try {
      if (sessionStorage.getItem(PROMO_SESSION_KEY)) return;
    } catch {}
    const t = setTimeout(() => setOpen(true), 9500);
    return () => clearTimeout(t);
  }, [enabled, promo]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(PROMO_SESSION_KEY, '1');
    } catch {}
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Promoción Código Ámbar"
        onClick={close}
        className="fixed inset-0 z-[98] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-6 text-[#0F172A] shadow-2xl"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar promoción"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F6F7F9] text-[#0F172A] hover:bg-[#E5E7EB] cursor-pointer"
          >
            <X size={16} />
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-xs font-extrabold text-[#92400E] uppercase">
            <ShieldCheck size={14} className="text-[#D97706]" />
            <span>{promo?.badge?.trim() || 'Garantía de precio Código Ámbar'}</span>
          </div>

          <h3
            className="mt-3 text-3xl leading-none font-extrabold text-[#0F172A] uppercase sm:text-4xl"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            {promo?.title?.trim() || '¡Te mejoramos cualquier cotización + Envío gratis!'}
          </h3>

          {promo ? (
            <>
              {promo.subtitle?.trim() && <p className="mt-3 text-sm leading-relaxed text-[#475569]">{promo.subtitle}</p>}
              {(promo.discountText?.trim() || promo.couponCode?.trim()) && (
                <div className="mt-4 rounded-2xl border border-dashed border-[#F59E0B] bg-[#FFFBEB] p-3 text-center">
                  {promo.discountText?.trim() && <p className="text-sm font-bold text-[#92400E]">{promo.discountText}</p>}
                  {promo.couponCode?.trim() && (
                    <p className="mt-1 text-xs text-[#475569]">
                      Cupón: <span className="font-mono text-base font-extrabold tracking-wider text-[#0F172A]">{promo.couponCode.trim().toUpperCase()}</span>
                    </p>
                  )}
                  {promo.validUntil?.trim() && <p className="mt-1 text-[11px] text-[#64748B]">{promo.validUntil}</p>}
                </div>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              En todos nuestros productos tenemos <strong>hasta 5 años de garantía</strong> y envío gratis a todo el país. Si ya tienes cotización de otro proveedor, pégala en el carrito y te la mejoramos.
            </p>
          )}

          <div className={`mt-4 grid-cols-2 gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F6F7F9] p-3 text-xs font-semibold text-[#334155] ${promo ? 'hidden' : 'grid'}`}>
            <div className="flex items-center gap-2">
              <Truck size={16} className="shrink-0 text-[#059669]" />
              <span>Envío gratis nacional</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="shrink-0 text-[#D97706]" />
              <span>Hasta 5 años de garantía</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                const code = promo?.couponCode?.trim();
                if (code) {
                  void navigator.clipboard?.writeText(code.toUpperCase()).catch(() => undefined);
                  setCopied(true);
                  setTimeout(close, 900);
                  return;
                }
                close();
                onPasteQuoteClick();
              }}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-[#0F172A] uppercase hover:bg-[#FBBF24] cursor-pointer"
            >
              <FileSpreadsheet size={15} />
              <span>
                {promo?.couponCode?.trim()
                  ? copied
                    ? '¡Cupón copiado! Pégalo en tu pedido'
                    : promo.ctaText?.trim() || 'Copiar cupón'
                  : 'Pegar mi cotización'}
              </span>
            </button>
            <button
              type="button"
              onClick={close}
              className="min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] hover:bg-[#F6F7F9] cursor-pointer"
            >
              Ver catálogo
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

// ── 5. MODAL DE FAVORITOS CLARO ──────────────────────────────────────────
export const FavoritesModal: React.FC<{
  isOpen: boolean;
  products: AmbarProduct[];
  onClose: () => void;
  onRemoveFavorite: (id: string) => void;
  onAddToCart: (p: AmbarProduct) => void;
  onOpenDetail: (p: AmbarProduct) => void;
}> = ({ isOpen, products, onClose, onRemoveFavorite, onAddToCart, onOpenDetail }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mis equipos favoritos"
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white text-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F6F7F9] px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart size={18} className="text-[#DC2626]" fill="currentColor" />
            <h3
              className="text-xl font-extrabold uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              Mis equipos guardados ({products.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar favoritos"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {products.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#475569]">
              Toca el corazón en cualquier torreta, kit o sirena para guardarla aquí.
            </p>
          ) : (
            products.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F6F7F9] p-3"
              >
                <img
                  src={p.images[0]}
                  alt={p.alt}
                  onClick={() => {
                    onClose();
                    onOpenDetail(p);
                  }}
                  className="h-16 w-20 shrink-0 cursor-pointer rounded-xl border border-[#E5E7EB] bg-white p-1.5 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-[#B45309] uppercase">
                    {formatBrandLabel(p.brand)} · {p.sku}
                  </p>
                  <p className="truncate text-xs font-bold text-[#0F172A]">{p.name}</p>
                  <p className="mt-0.5 text-xs font-extrabold text-[#334155]">
                    {p.price !== null ? `$${p.price.toLocaleString('es-MX')} MXN` : 'Cotizar'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {!p.outOfStock && (
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      aria-label={`Agregar ${p.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F59E0B] text-[#0F172A] cursor-pointer"
                    >
                      <ShoppingBag size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(p.id)}
                    aria-label={`Quitar ${p.name} de favoritos`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ── 6. MODAL "AVÍSAME" CLARO ─────────────────────────────────────────────
export const NotifyModal: React.FC<{
  product: AmbarProduct | null;
  onClose: () => void;
}> = ({ product, onClose }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) {
      setErr('Ingresa tu nombre y un WhatsApp de 10 dígitos.');
      return;
    }
    const msg = `${DEMO_TAG} ¡Hola *Código Ámbar*! Por favor avísenme en cuanto vuelva a estar disponible:\n\n• Equipo: *${product.name}* (${product.sku})\n• Nombre: ${name.trim()}\n• WhatsApp: ${phone.trim()}`;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      onClose();
      window.location.href = `https://wa.me/${codigoAmbarConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }, 500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notificar disponibilidad"
      onClick={onClose}
      className="fixed inset-0 z-[97] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-6 text-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#991B1B]">
            <BellRing size={14} /> Alerta de stock
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar alerta de disponibilidad"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <h3
          className="mt-3 text-2xl font-extrabold uppercase"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          Avísame cuando llegue
        </h3>
        <p className="mt-1 text-xs text-[#475569]">
          Equipo seleccionado: <strong>{product.name}</strong> ({product.sku})
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {err && (
            <p className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
              {err}
            </p>
          )}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre *"
            className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Tu WhatsApp (10 dígitos) *"
            className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
          />
          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-xs font-extrabold text-[#0F172A] uppercase hover:bg-[#FBBF24] cursor-pointer"
          >
            <BellRing size={16} />
            <span>{sending ? 'Abriendo WhatsApp...' : 'Activar aviso por WhatsApp'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

// ── 7. MODAL DE QR CLARO ─────────────────────────────────────────────────
export const QRModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#/codigoambar`
      : 'https://imagineandstamp.site/#/codigoambar';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(
    shareUrl
  )}&color=0F172A&bgcolor=FFFFFF`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Código QR del catálogo"
      onClick={onClose}
      className="fixed inset-0 z-[97] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl border border-[#E5E7EB] bg-white p-6 text-center text-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#B45309] uppercase">Compartir catálogo</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar código QR"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <h3
          className="mt-2 text-2xl font-extrabold uppercase"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          Escanea en celular
        </h3>

        <div className="mx-auto mt-4 flex h-56 w-56 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
          <img
            src={qrSrc}
            alt="Código QR para abrir el catálogo de Código Ámbar"
            className="h-full w-full object-contain"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-[#0F172A] hover:bg-[#FBBF24] cursor-pointer"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? 'Enlace copiado' : 'Copiar enlace del catálogo'}</span>
        </button>
      </div>
    </div>
  );
};

// ── 8. MODAL DE AVISO DE PRIVACIDAD CLARO ────────────────────────────────
export const PrivacyModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Aviso de Privacidad"
      onClick={onClose}
      className="fixed inset-0 z-[97] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E5E7EB] bg-white p-6 text-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3
            className="text-2xl font-extrabold uppercase"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            Aviso de Privacidad (LFPDPPP)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso de privacidad"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#475569]">
          <p>
            En cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), <strong>{codigoAmbarConfig.legalName}</strong> informa que los datos de contacto proporcionados en este catálogo (nombre, teléfono, domicilio de entrega y empresa) se utilizan exclusivamente para elaborar cotizaciones, procesar pedidos y agendar citas de recolección.
          </p>
          <p>
            Este catálogo envía las solicitudes mediante mensajería directa a WhatsApp sin almacenar datos de tarjetas bancarias en el navegador. Para ejercer sus derechos ARCO (Acceso, Rectificación, Cancelación u Oposición), puede escribir a <strong>{codigoAmbarConfig.email}</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};
