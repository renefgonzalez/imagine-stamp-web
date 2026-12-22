import React, { useEffect, useRef, useState } from 'react';
import { ScrollRail } from './ScrollRail';
import { motion } from 'motion/react';
import {
  Shield, Ambulance, Bike, Truck, Warehouse, ShieldAlert,
  LayoutGrid, Award, CheckCircle2, PhoneCall, Bot, ArrowDown,
  Volume2, VolumeX,
} from 'lucide-react';
import { BrandName, UnitId } from '../types';
import { BRANDS, UNIT_SCENES } from '../config';
import { BrandVideo } from './BrandVideo';
import heroMp4 from '../assets/video/robot-hero-16x9.mp4';
import heroMp4Mobile from '../assets/video/robot-hero-9x16.mp4';
import heroPoster from '../assets/video/robot-hero-poster.webp';
import heroPosterMobile from '../assets/video/robot-hero-poster-9x16.webp';

interface HeroAndUnitSelectorProps {
  selectedUnit: UnitId;
  onSelectUnit: (unit: UnitId) => void;
  selectedBrand: BrandName | 'all';
  onSelectBrand: (brand: BrandName | 'all') => void;
  onScrollToCatalog: () => void;
  onScrollToCall10Min: () => void;
  onOpenAssistant: () => void;
  isHeroAudioPlaying: boolean;
  heroRestartSignal: number;
  onToggleHeroAudio: () => void;
  onHeroAudioEnded: () => void;
  reducedMotion: boolean;
  unitCounts: Record<UnitId, number>;
  featuredSlot?: React.ReactNode;
}

const UNIT_ICONS: Record<UnitId, React.ComponentType<{ size?: number; className?: string }>> = {
  todos: LayoutGrid,
  patrulla: Shield,
  ambulancia: Ambulance,
  moto: Bike,
  grua: Truck,
  montacargas: Warehouse,
  seguridad: ShieldAlert,
  bicicleta: Bike,
};

const UNIT_ORDER: UnitId[] = [
  'todos',
  'patrulla',
  'ambulancia',
  'moto',
  'grua',
  'montacargas',
  'seguridad',
  'bicicleta',
];

/**
 * Portada principal (slot="hero" editable desde el panel -> pestaña Videos) + Selector de unidad
 * en arquitectura Double-Bezel.
 */
export const HeroAndUnitSelector: React.FC<HeroAndUnitSelectorProps> = ({
  selectedUnit,
  onSelectUnit,
  selectedBrand,
  onSelectBrand,
  onScrollToCatalog,
  onScrollToCall10Min,
  onOpenAssistant,
  isHeroAudioPlaying,
  heroRestartSignal,
  onToggleHeroAudio,
  onHeroAudioEnded,
  reducedMotion,
  unitCounts,
  featuredSlot,
}) => {
  const unitStripRef = useRef<HTMLDivElement>(null);
  const scene = UNIT_SCENES[selectedUnit];
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return (
    <section className="border-b border-[#E5E7EB] bg-[#F6F7F9]">
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-6 sm:px-6 lg:px-8 lg:pt-6">
        {/* 1. HERO CON VIDEO PRINCIPAL (slot="hero", editable en el panel) */}
        <div
          className="rounded-2xl bg-[#CBD5E1]/70 p-1.5 ring-1 ring-[#0F172A]/8 transition-shadow duration-500"
          style={{
            boxShadow: `0 22px 48px -18px ${scene.beamLeftHex}38, 0 12px 30px -14px ${scene.beamRightHex}32`,
          }}
        >
          <div className="relative overflow-hidden rounded-xl bg-[#070B14]">
            <div className="relative flex min-h-[540px] flex-col justify-end md:min-h-[410px] md:justify-center">
              <BrandVideo
                slot="hero"
                fallback={{
                  desktop: heroMp4,
                  mobile: heroMp4Mobile,
                  poster: isMobile ? heroPosterMobile : heroPoster,
                }}
                className="absolute inset-x-0 -top-16 bottom-0 h-[calc(100%+4rem)] w-full md:inset-0 md:h-full"
                objectPosition={isMobile ? '50% 30%' : '72% 14%'}
                allowReducedMotion
                muted={!isHeroAudioPlaying}
                restartSignal={heroRestartSignal}
                onEndedOnce={onHeroAudioEnded}
              />

              {/* Botón de audio bien visible directamente sobre el video del Hero */}
              <button
                type="button"
                onClick={onToggleHeroAudio}
                aria-pressed={isHeroAudioPlaying}
                aria-label={isHeroAudioPlaying ? 'Silenciar video del robot' : 'Escuchar video del robot'}
                className={`absolute top-3 left-3 z-20 flex min-h-[44px] sm:top-4 sm:right-4 sm:left-auto items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold uppercase shadow-lg backdrop-blur-md transition-all cursor-pointer ${
                  isHeroAudioPlaying
                    ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]'
                    : 'border-white/30 bg-[#0F172A]/85 text-white hover:border-[#F59E0B]'
                }`}
              >
                {isHeroAudioPlaying ? <Volume2 size={16} /> : <VolumeX size={16} className="text-[#F59E0B]" />}
                <span>{isHeroAudioPlaying ? 'Callar' : 'Escuchar video'}</span>
              </button>

              {/* Degradado de legibilidad: arriba libre para el robot en móvil; izquierda protegida en desktop */}
              <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(7,11,20,0.05)_0%,rgba(7,11,20,0.12)_42%,rgba(7,11,20,0.92)_66%,rgba(7,11,20,0.98)_100%)] md:bg-[linear-gradient(90deg,rgba(7,11,20,0.95)_0%,rgba(7,11,20,0.74)_48%,rgba(7,11,20,0.10)_78%,rgba(7,11,20,0)_100%)]" />

              <div className="relative z-10 max-w-xl p-5 pt-60 sm:p-8 md:pt-8 lg:p-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0F172A]/85 px-3 py-1 text-[10px] font-extrabold tracking-wider text-white uppercase backdrop-blur-md sm:px-3.5 sm:py-1.5 sm:text-[11px]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: scene.beamLeftHex }}
                  />
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: scene.beamRightHex }}
                  />
                  <span>{scene.badgeText}</span>
                </div>

                <h1
                  className="mt-2.5 max-w-lg text-[1.85rem] leading-[0.98] font-extrabold tracking-tight text-white uppercase sm:mt-3 sm:text-[2.65rem]"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  {scene.heroHeadline}
                </h1>

                <p className="mt-2 max-w-md text-xs leading-relaxed text-[#E2E8F0] sm:mt-2.5 sm:text-sm">
                  {scene.heroDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5">
                  <button
                    type="button"
                    onClick={onScrollToCatalog}
                    className="group flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#F59E0B] py-1.5 pr-2 pl-5 text-xs font-extrabold tracking-wide text-[#0F172A] uppercase shadow-[0_10px_28px_rgba(245,158,11,0.38)] transition-all hover:bg-[#FBBF24] active:scale-[0.98] cursor-pointer"
                  >
                    <span>Ver equipos ({unitCounts[selectedUnit]})</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A] text-[#F59E0B] transition-transform group-hover:translate-y-0.5">
                      <ArrowDown size={14} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAssistant}
                    className="flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 bg-[#0F172A]/85 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:border-[#F59E0B] cursor-pointer"
                  >
                    <Bot size={15} className="text-[#F59E0B]" />
                    <span>Asistente Robot</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Barra inferior LED de escena (≤ 0.7 Hz, estática en reducedMotion) */}
            <div className="relative z-10 flex h-2 w-full overflow-hidden bg-[#0F172A]">
              {!reducedMotion ? (
                <>
                  <motion.div
                    animate={{ opacity: [0.55, 1, 0.55] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-1/2"
                    style={{ backgroundColor: scene.beamLeftHex }}
                  />
                  <motion.div
                    animate={{ opacity: [1, 0.55, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-1/2"
                    style={{ backgroundColor: scene.beamRightHex }}
                  />
                </>
              ) : (
                <div
                  className="h-full w-full"
                  style={{
                    background: `linear-gradient(90deg, ${scene.beamLeftHex} 50%, ${scene.beamRightHex} 50%)`,
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* 1b. CARRUSEL DE DESTACADOS JUSTO DEBAJO DEL HERO */}
        {featuredSlot && <div className="mt-4">{featuredSlot}</div>}

        {/* 2. SELECTOR DE UNIDAD */}
        <div id="ca-unidades" className="mt-4 scroll-mt-24 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(15,23,42,0.06)] sm:p-5">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              className="text-lg font-extrabold tracking-wide text-[#0F172A] uppercase sm:text-xl"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              ¿Para qué unidad buscas equipo?
            </h2>
            <span className="hidden text-xs text-[#475569] sm:inline">
              Filtra el catálogo y ajusta las luces de prueba
            </span>
          </div>

          {/* Celular: tira deslizable compacta (antes 8 tarjetas grandes apiladas) */}
          <div ref={unitStripRef} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:hidden">
            {UNIT_ORDER.map((unitKey) => {
              const cfg = UNIT_SCENES[unitKey];
              const Icon = UNIT_ICONS[unitKey];
              const isActive = selectedUnit === unitKey;
              return (
                <button
                  key={unitKey}
                  type="button"
                  onClick={() => onSelectUnit(unitKey)}
                  aria-pressed={isActive}
                  className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                    isActive ? 'border-[#0F172A] bg-[#0F172A] text-white' : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#334155]'
                  }`}
                >
                  <span style={{ color: isActive ? cfg.primaryHex : undefined }}><Icon size={15} /></span>
                  <span>{cfg.shortLabel}</span>
                  <span className={`tabular-nums ${isActive ? 'text-[#FBBF24]' : 'text-[#94A3B8]'}`}>{unitCounts[unitKey]}</span>
                </button>
              );
            })}
          </div>
          <ScrollRail targetRef={unitStripRef} className="sm:hidden" />

          <div className="hidden grid-cols-4 gap-2 sm:grid lg:grid-cols-8">
            {UNIT_ORDER.map((unitKey) => {
              const cfg = UNIT_SCENES[unitKey];
              const Icon = UNIT_ICONS[unitKey];
              const isActive = selectedUnit === unitKey;
              return (
                <button
                  key={unitKey}
                  type="button"
                  onClick={() => onSelectUnit(unitKey)}
                  aria-pressed={isActive}
                  className={`group relative flex min-h-[64px] flex-col items-start justify-between rounded-xl border p-2.5 text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0F172A]'
                      : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                  }`}
                  style={
                    isActive
                      ? {
                          borderColor: cfg.primaryHex,
                          boxShadow: `0 10px 22px -8px ${cfg.primaryHex}45, inset 0 0 0 1px ${cfg.primaryHex}`,
                        }
                      : undefined
                  }
                >
                  <div className="flex w-full items-center justify-between">
                    <span style={{ color: isActive ? cfg.primaryHex : '#475569' }}>
                      <Icon
                        size={17}
                        className="transition-transform group-hover:scale-110"
                      />
                    </span>
                    <span className="flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: cfg.beamLeftHex }}
                      />
                      <span
                        className="h-2 w-2 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: cfg.beamRightHex }}
                      />
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <span className="block text-xs font-extrabold leading-tight text-[#0F172A]">
                      {cfg.shortLabel}
                    </span>
                    <span className="text-[11px] font-medium text-[#475569]">
                      {unitCounts[unitKey]} equipos
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export const BrandsFilterStrip: React.FC<{
  selectedBrand: BrandName | 'all';
  onSelectBrand: (brand: BrandName | 'all') => void;
}> = ({ selectedBrand, onSelectBrand }) => (
  <div className="mt-8 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-2xs">
    <span className="text-xs font-semibold text-[#475569]">
      Línea propia y marcas que manejamos:
    </span>
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => onSelectBrand('all')}
        className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-extrabold transition-all cursor-pointer ${
          selectedBrand === 'all'
            ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]'
            : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#334155] hover:border-[#CBD5E1]'
        }`}
      >
        Todas
      </button>
      {BRANDS.map((b) => {
        const active = selectedBrand === b.name;
        return (
          <button
            key={b.name}
            type="button"
            onClick={() => onSelectBrand(active ? 'all' : b.name)}
            title={`${b.name} · ${b.origin}`}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
              active
                ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]'
                : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#0F172A] hover:border-[#F59E0B]'
            }`}
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.92rem' }}
          >
            <Shield size={12} className="text-[#D97706]" />
            <span>{b.name}</span>
          </button>
        );
      })}
    </div>
  </div>
);

const WHY_ITEMS = [
  { big: '5 años', title: 'De garantía', text: 'Hasta 5 años en todos nuestros productos.', Icon: Award, tone: '#D97706' },
  { big: 'Gratis', title: 'Envío nacional', text: 'Te lo mandamos a cualquier parte del país.', Icon: Truck, tone: '#1D4ED8' },
  { big: 'Mejor', title: 'Precio que tu cotización', text: 'Pega la de otro proveedor en tu pedido y la mejoramos.', Icon: CheckCircle2, tone: '#059669' },
];

/** «Por qué Código Ámbar»: las promesas del negocio, dichas UNA sola vez en la página. */
export const TrustGuaranteeStrip: React.FC = () => (
  <section aria-labelledby="ca-porque" className="border-t border-[#E5E7EB] bg-[#F6F7F9] py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <p className="text-xs font-extrabold tracking-widest text-[#B45309] uppercase">Por qué Código Ámbar</p>
      <h2
        id="ca-porque"
        className="mt-1 text-3xl font-extrabold tracking-tight text-[#0F172A] uppercase sm:text-4xl"
        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
      >
        Equipa tu unidad sin riesgos
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4">
        {WHY_ITEMS.map(({ big, title, text, Icon, tone }) => (
          <div key={title} className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5">
            <Icon size={20} style={{ color: tone }} />
            <p
              className="mt-3 text-3xl leading-none font-extrabold text-[#0F172A] sm:text-4xl"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              {big}
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F172A]">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">{text}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
