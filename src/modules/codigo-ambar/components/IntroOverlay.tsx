import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ShieldCheck, Truck, Volume2, VolumeX, Award } from 'lucide-react';
import { BrandVideo } from './BrandVideo';
import logoEscudo from '../assets/logo-escudo.webp';
import introMp4 from '../assets/video/robot-intro-16x9.mp4';
import introMp4Mobile from '../assets/video/robot-intro-9x16.mp4';
import introPoster from '../assets/video/robot-intro-poster.webp';
import introPosterMobile from '../assets/video/robot-intro-poster-9x16.webp';

interface IntroOverlayProps {
  onEnter: () => void;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  reducedMotion: boolean;
}

const GREETING_SUBTITLES = [
  { start: 0, text: '¡Hola! Bienvenido a Código Ámbar.' },
  { start: 2600, text: 'Elige tu unidad y equipa tu flotilla con la mejor iluminación.' },
];

export const IntroOverlay: React.FC<IntroOverlayProps> = ({
  onEnter,
  reducedMotion,
}) => {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  const [subtitleIndex, setSubtitleIndex] = useState(0);
  const [introPlaying, setIntroPlaying] = useState(false);
  const [restartSignal, setRestartSignal] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Subtítulos sincronizados con el saludo del robot (9.5 s en bucle suave si está silenciado o hablando)
  useEffect(() => {
    if (reducedMotion) {
      setSubtitleIndex(0);
      return;
    }
    const timers: number[] = [];
    const runCycle = () => {
      setSubtitleIndex(0);
      timers.push(window.setTimeout(() => setSubtitleIndex(1), GREETING_SUBTITLES[1].start));
    };
    runCycle();
    const interval = window.setInterval(runCycle, 8000);
    return () => {
      window.clearInterval(interval);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reducedMotion, introPlaying]);

  return (
    <motion.section
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[90] flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#070B14] text-white"
      aria-label="Bienvenida a Código Ámbar"
    >
      {/* Video del robot (arranca en pausa/apagado; al tocar "Escuchar al robot" se reproduce con voz) */}
      <BrandVideo
        slot="intro"
        fallback={{
          desktop: introMp4,
          mobile: introMp4Mobile,
          poster: isMobile ? introPosterMobile : introPoster,
        }}
        className="absolute inset-0 h-full w-full"
        objectPosition={isMobile ? '50% 45%' : '70% 14%'}
        allowReducedMotion
        muted={!introPlaying}
        paused={!introPlaying}
        restartSignal={restartSignal}
        onEndedOnce={() => setIntroPlaying(false)}
      />

      {/* Degradado de legibilidad */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(7,11,20,0.80)_0%,rgba(7,11,20,0.06)_22%,rgba(7,11,20,0.20)_50%,rgba(7,11,20,0.95)_76%,rgba(7,11,20,0.99)_100%)] md:bg-[linear-gradient(90deg,rgba(7,11,20,0.95)_0%,rgba(7,11,20,0.74)_46%,rgba(7,11,20,0.08)_78%,rgba(7,11,20,0)_100%)]" />

      {/* Barra superior: solo marca */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-4 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <img
            src={logoEscudo}
            alt="Escudo oficial Código Ámbar"
            className="h-10 w-10 object-contain drop-shadow-[0_4px_14px_rgba(245,158,11,0.35)] sm:h-12 sm:w-12"
          />
          <div>
            <span
              className="block text-xl font-extrabold tracking-wider text-white uppercase sm:text-2xl"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              CÓDIGO <span className="text-[#F59E0B]">ÁMBAR</span>
            </span>
            <span className="block text-[11px] text-[#CBD5E1]">
              Equipamiento Vehicular de Emergencia
            </span>
          </div>
        </div>
      </div>

      {/* Subtítulo flotante del saludo del robot (discreto arriba del bloque de texto) */}
      <div className="pointer-events-none relative z-10 mx-auto hidden w-full max-w-7xl justify-end px-8 md:flex">
        <AnimatePresence mode="wait">
          <motion.div
            key={subtitleIndex}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="max-w-xs rounded-2xl border border-white/15 bg-[#0F172A]/80 px-4 py-2.5 text-xs font-medium text-[#E2E8F0] shadow-lg backdrop-blur-md"
          >
            <span className="mr-1.5 font-extrabold text-[#F59E0B]">Robot Código Ámbar:</span>
            <span>“{GREETING_SUBTITLES[subtitleIndex].text}”</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Contenido principal: abajo en celular para dejar visible al robot arriba; izquierda en desktop */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-end px-4 pb-3 md:items-center md:px-8 md:pb-0">
        <div className="max-w-xl text-left">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/45 bg-[#0F172A]/85 px-3 py-1 text-[11px] font-bold text-[#FBBF24] backdrop-blur-md sm:mb-3 sm:px-3.5 sm:py-1.5 sm:text-xs"
          >
            <ShieldCheck size={14} />
            <span>Hasta 5 años de garantía · Mejoramos cualquier cotización</span>
          </motion.div>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="text-[2.15rem] leading-[0.95] font-extrabold tracking-tight text-white uppercase sm:text-6xl lg:text-7xl"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            TORRETAS, SIRENAS E ILUMINACIÓN{' '}
            <span className="text-[#F59E0B]">DE EMERGENCIA</span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mt-2 max-w-md text-xs leading-relaxed text-[#E2E8F0] sm:mt-3 sm:text-base"
          >
            Patrullas, ambulancias, motos, grúas, montacargas y seguridad privada.
            Elige tu unidad, enciende cada torreta en modo noche y cotiza en segundos.
          </motion.p>

          {/* CTA principal + botón grande y visible para reproducir/callar el video del robot */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-4 flex flex-wrap items-center gap-3 sm:mt-7"
          >
            <button
              type="button"
              onClick={() => {
                setIntroPlaying(false);
                onEnter();
              }}
              className="group inline-flex min-h-[54px] items-center justify-center gap-3.5 rounded-full bg-[#F59E0B] py-2 pr-2.5 pl-6 text-base font-extrabold tracking-wide text-[#0F172A] uppercase shadow-[0_14px_34px_rgba(245,158,11,0.42)] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-[#FBBF24] active:scale-[0.98] cursor-pointer"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1.18rem' }}
            >
              <span>Ver catálogo</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F172A] text-[#F59E0B] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:scale-105">
                <ArrowRight size={18} />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (introPlaying) {
                  setIntroPlaying(false);
                } else {
                  setRestartSignal((n) => n + 1);
                  setIntroPlaying(true);
                }
              }}
              aria-pressed={introPlaying}
              className={`inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-full border px-5 py-2.5 text-sm font-extrabold tracking-wide uppercase backdrop-blur-md transition-all cursor-pointer ${
                introPlaying
                  ? 'border-[#F59E0B] bg-[#0F172A]/90 text-[#FBBF24] shadow-[0_0_24px_rgba(245,158,11,0.3)]'
                  : 'border-white/35 bg-[#0F172A]/80 text-white hover:border-[#F59E0B]'
              }`}
            >
              {introPlaying ? (
                <Volume2 size={18} className="text-[#F59E0B]" />
              ) : (
                <VolumeX size={18} className="text-[#F59E0B]" />
              )}
              <span>{introPlaying ? 'Callar video' : 'Reproducir con voz'}</span>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Pie de beneficios */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-4 sm:px-8 sm:pb-7">
        <div className="grid max-w-2xl grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-[#0F172A]/85 p-2.5 text-center backdrop-blur-md sm:gap-4 sm:p-3.5">
          <div className="flex flex-col items-center justify-center gap-0.5">
            <Award size={16} className="text-[#F59E0B]" />
            <span className="text-[11px] font-bold text-white sm:text-xs">Hasta 5 años</span>
            <span className="text-[10px] text-[#CBD5E1] sm:text-[11px]">de garantía</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5 border-x border-white/15 px-1">
            <Truck size={16} className="text-[#60A5FA]" />
            <span className="text-[11px] font-bold text-white sm:text-xs">Envío gratis</span>
            <span className="text-[10px] text-[#CBD5E1] sm:text-[11px]">a todo el país</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5">
            <ShieldCheck size={16} className="text-[#34D399]" />
            <span className="text-[11px] font-bold text-white sm:text-xs">Mejor precio</span>
            <span className="text-[10px] text-[#CBD5E1] sm:text-[11px]">¡Garantizado!</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
