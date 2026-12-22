import React, { useEffect, useRef, useState } from 'react';
import { mergeVariant, useSiteMedia, type MediaSlot, type MediaVariant } from '../lib/siteMedia';

/**
 * Video de marca (intro / hero) que el cliente cambia desde el panel → pestaña «Videos».
 *
 * Uso:
 *   <BrandVideo slot="hero" fallback={{ desktop: heroMp4, mobile: heroVerticalMp4, poster: heroPoster }}
 *               className="absolute inset-0 h-full w-full" />
 *
 * - Siempre silenciado, en bucle y `playsInline` (requisito para autoplay en iPhone).
 * - Celular (≤ 767 px): usa el video vertical; si no hay, el horizontal.
 * - «Reducir movimiento» o «Ahorro de datos» → solo la imagen fija (poster).
 * - Solo descarga el video cuando está cerca de la pantalla y lo pausa al salir de ella
 *   (cuida la transferencia mensual gratuita de Supabase).
 * - Es decorativo (aria-hidden): los textos importantes van en HTML encima, no dentro del video.
 */
export function BrandVideo({
  slot,
  fallback,
  className = '',
  objectPosition = 'center',
  allowReducedMotion = false,
  restartSignal = 0,
  muted = true,
  paused = false,
  onEndedOnce,
}: {
  slot: MediaSlot;
  fallback: MediaVariant;
  className?: string;
  objectPosition?: string;
  allowReducedMotion?: boolean;
  restartSignal?: number;
  muted?: boolean;
  paused?: boolean;
  onEndedOnce?: () => void;
}) {
  const { media, loading } = useSiteMedia();
  const variant = mergeVariant(media?.[slot], fallback);

  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches);
  const [stillOnly, setStillOnly] = useState(false);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 767px)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const update = () => {
      setIsMobile(mqMobile.matches);
      setStillOnly((mqMotion.matches && !allowReducedMotion) || saveData);
    };
    update();
    mqMobile.addEventListener?.('change', update);
    mqMotion.addEventListener?.('change', update);
    return () => {
      mqMobile.removeEventListener?.('change', update);
      mqMotion.removeEventListener?.('change', update);
    };
  }, [allowReducedMotion]);

  // Cargar cuando está cerca de la pantalla; pausar cuando sale.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
        const v = videoRef.current;
        if (!v) return;
        if (entry.isIntersecting) v.play().catch(() => undefined);
        else v.pause();
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const src = isMobile ? variant.mobile || variant.desktop : variant.desktop || variant.mobile;
  // Mientras se consulta la base no se pide ningún video (evita bajar el local y luego el del cliente).
  const showVideo = !loading && variant.enabled !== false && !!src && !stillOnly && !failed;

  // Sincroniza reproducción/pausa/silencio cuando cambian props o termina de cargar.
  useEffect(() => {
    if (!showVideo || !near) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    v.defaultMuted = muted;
    if (muted) v.setAttribute('muted', '');
    else v.removeAttribute('muted');

    if (paused) {
      v.pause();
    } else {
      v.play().catch(() => {
        // Si el navegador bloqueó audio automático, reintenta en silencio
        if (!muted) {
          v.muted = true;
          v.play().catch(() => undefined);
        }
      });
    }
  }, [showVideo, near, src, muted, paused]);

  // Reinicia desde 0s cuando se solicita explícitamente.
  useEffect(() => {
    if (!restartSignal || !showVideo) return;
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    if (!paused) {
      v.play().catch(() => undefined);
    }
  }, [restartSignal, showVideo, paused]);

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`} aria-hidden="true">
      <div className="relative h-full w-full">
      {variant.poster && (
        <img
          src={variant.poster}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition }}
          decoding="async"
        />
      )}
      {showVideo && near && (
        <video
          ref={(el) => {
            videoRef.current = el;
            if (el) {
              el.muted = muted;
              el.defaultMuted = muted;
              if (muted) el.setAttribute('muted', '');
              else el.removeAttribute('muted');
            }
          }}
          key={src}
          src={src}
          poster={variant.poster ?? undefined}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition }}
          autoPlay={!paused}
          muted={muted}
          loop={muted}
          playsInline
          preload="metadata"
          disablePictureInPicture
          onEnded={() => {
            if (!muted) onEndedOnce?.();
          }}
          onError={() => setFailed(true)}
        />
      )}
      </div>
    </div>
  );
}

export default BrandVideo;
