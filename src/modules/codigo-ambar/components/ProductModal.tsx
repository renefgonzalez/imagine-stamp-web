import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Heart,
  ShoppingBag, CreditCard, BellRing, MessageSquareText,
  Lightbulb, ShieldCheck, Check, Scale, Play,
} from 'lucide-react';
import { AmbarProduct } from '../types';
import { UNIT_SCENES } from '../config';
import { formatBrandLabel, getLightGlowStyles } from './ProductCard';
import { getEmbedUrl } from '../utils/videoEmbed';

interface ProductModalProps {
  product: AmbarProduct | null;
  isFavorite: boolean;
  isCompared: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (product: AmbarProduct) => void;
  onAddToCart: (product: AmbarProduct) => void;
  onOpenNotify: (product: AmbarProduct) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  isFavorite,
  isCompared,
  reducedMotion,
  onClose,
  onToggleFavorite,
  onToggleCompare,
  onAddToCart,
  onOpenNotify,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [isLit, setIsLit] = useState(true);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const videoInfo = getEmbedUrl(product?.videoUrl);
  const slides: Array<
    | { type: 'video'; embedUrl: string; platform: 'youtube' | 'tiktok' }
    | { type: 'image'; src: string }
  > = product
    ? [
        ...(videoInfo ? [{ type: 'video' as const, ...videoInfo }] : []),
        ...product.images.map((src) => ({ type: 'image' as const, src })),
      ]
    : [];

  useEffect(() => {
    setSlideIndex(0);
    setZoomed(false);
    setIsLit(true);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && slides.length > 1) {
        setSlideIndex((i) => (i + 1) % slides.length);
      }
      if (e.key === 'ArrowLeft' && slides.length > 1) {
        setSlideIndex((i) => (i - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose, slides.length]);

  if (!product) return null;

  const activeSlide = slides[Math.min(slideIndex, Math.max(0, slides.length - 1))];
  const isVideoSlide = activeSlide?.type === 'video';
  const glow = getLightGlowStyles(product.lightMode);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || slides.length <= 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) {
      if (dx < 0) setSlideIndex((i) => (i + 1) % slides.length);
      else setSlideIndex((i) => (i - 1 + slides.length) % slides.length);
    }
    setTouchStartX(null);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={onClose}
        className="fixed inset-0 z-[95] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-[#E5E7EB] bg-white text-[#0F172A] shadow-2xl sm:rounded-3xl"
        >
          {/* Header fijo claro */}
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F6F7F9] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 font-bold text-[#92400E] uppercase">
                {formatBrandLabel(product.brand)}
              </span>
              <span className="font-medium text-[#475569]">SKU: {product.sku}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                aria-pressed={isCompared}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  isCompared
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-[#E5E7EB] bg-white text-[#334155] hover:border-[#0F172A]/30'
                }`}
              >
                <Scale size={15} />
                <span>{isCompared ? 'En comparador' : 'Comparar'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                  isFavorite
                    ? 'border-[#DC2626] bg-[#DC2626] text-white'
                    : 'border-[#E5E7EB] bg-white text-[#475569] hover:text-[#DC2626]'
                }`}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ficha de producto"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#0F172A] hover:bg-[#F6F7F9] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Cuerpo scrollable */}
          <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
            {/* Galería izquierda con halo visible sobre blanco */}
            <div className="flex flex-col justify-start gap-3 border-b border-[#E5E7EB] bg-[#F6F7F9] p-4 sm:p-5 lg:col-span-7 lg:border-r lg:border-b-0">
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border transition-all duration-500 ${
                  isVideoSlide
                    ? 'border-[#CBD5E1] bg-[#0F172A] p-0'
                    : isLit
                    ? 'border-slate-800 bg-[#0B1220] p-4'
                    : 'bg-white p-4'
                }`}
                style={{
                  borderColor: !isVideoSlide && isLit ? glow.border : '#E5E7EB',
                  boxShadow:
                    !isVideoSlide && isLit ? `${glow.cardShadow}, ${glow.stageRing}` : undefined,
                }}
              >
                {/* Halo de luz sobre blanco (≤ 0.7 Hz, seguro fotosensible) */}
                {!isVideoSlide && isLit && (
                  <>
                    {!reducedMotion ? (
                      <>
                        <motion.div
                          animate={{ opacity: [0.14, 0.42, 0.14] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background: `radial-gradient(circle at 24% 52%, ${glow.left}3D, transparent 60%)`,
                          }}
                        />
                        <motion.div
                          animate={{ opacity: [0.42, 0.14, 0.42] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background: `radial-gradient(circle at 76% 52%, ${glow.right}3D, transparent 60%)`,
                          }}
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-2.5 overflow-hidden">
                          <motion.div
                            animate={{ opacity: [0.45, 1, 0.45] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                            className="h-full w-1/2"
                            style={{ backgroundColor: glow.left }}
                          />
                          <motion.div
                            animate={{ opacity: [1, 0.45, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                            className="h-full w-1/2"
                            style={{ backgroundColor: glow.right }}
                          />
                        </div>
                      </>
                    ) : (
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5"
                        style={{
                          background: `linear-gradient(90deg, ${glow.left} 50%, ${glow.right} 50%)`,
                        }}
                      />
                    )}
                  </>
                )}

                {activeSlide?.type === 'video' ? (
                  <div
                    className={`relative z-[2] flex h-full w-full items-center justify-center ${
                      activeSlide.platform === 'tiktok' ? 'bg-[#0F172A]' : ''
                    }`}
                  >
                    <iframe
                      src={activeSlide.embedUrl}
                      title={`Video de ${product.name}`}
                      loading="lazy"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className={
                        activeSlide.platform === 'tiktok'
                          ? 'aspect-[9/16] h-full max-h-full w-auto border-0'
                          : 'h-full w-full border-0'
                      }
                    />
                  </div>
                ) : (
                  <img
                    src={activeSlide?.src}
                    alt={`${product.alt} — vista ${slideIndex + 1}`}
                    onClick={() => setZoomed((z) => !z)}
                    className={`relative z-[2] max-h-full max-w-full object-contain transition-all duration-300 ${
                      isLit ? 'rounded-xl bg-white/95 p-2 shadow-[0_0_24px_rgba(255,255,255,0.16)]' : ''
                    } ${
                      zoomed ? 'scale-[1.75] cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                    }`}
                  />
                )}

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((i) => (i - 1 + slides.length) % slides.length)
                      }
                      aria-label="Diapositiva anterior"
                      className="absolute top-1/2 left-2.5 z-[3] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#0F172A] shadow-md hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((i) => (i + 1) % slides.length)
                      }
                      aria-label="Diapositiva siguiente"
                      className="absolute top-1/2 right-2.5 z-[3] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#0F172A] shadow-md hover:bg-white cursor-pointer"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                {!isVideoSlide && (
                  <>
                    <div className="absolute top-3 left-3 z-[3] flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsLit((v) => !v)}
                        aria-pressed={isLit}
                        className={`flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold shadow-xs cursor-pointer ${
                          isLit
                            ? 'border-[#0F172A] bg-[#0F172A] text-[#F59E0B]'
                            : 'border-[#E5E7EB] bg-white text-[#0F172A]'
                        }`}
                      >
                        <Lightbulb size={14} />
                        <span>{isLit ? 'Simulación encendida' : 'Simular encendido'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setZoomed((z) => !z)}
                      aria-label={zoomed ? 'Reducir zoom' : 'Ampliar imagen'}
                      className="absolute right-3 bottom-4 z-[3] flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white/95 px-3 py-1 text-xs font-semibold text-[#0F172A] shadow-xs cursor-pointer"
                    >
                      {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                      <span>{zoomed ? '1×' : 'Zoom 2×'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Miniaturas (video primero si existe) */}
              {slides.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.type === 'video' ? 'video-slide' : slide.src + idx}
                      type="button"
                      onClick={() => {
                        setSlideIndex(idx);
                        setZoomed(false);
                      }}
                      aria-label={slide.type === 'video' ? 'Ver video del equipo' : `Ver foto ${idx + 1}`}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                        slide.type === 'video'
                          ? 'flex flex-col items-center justify-center gap-0.5 bg-[#0F172A] text-white'
                          : 'bg-white p-1'
                      } ${
                        idx === slideIndex
                          ? 'border-[#F59E0B] shadow-sm opacity-100'
                          : 'border-[#E5E7EB] opacity-75 hover:opacity-100'
                      }`}
                    >
                      {slide.type === 'video' ? (
                        <>
                          <Play size={16} fill="#F59E0B" className="text-[#F59E0B]" />
                          <span className="text-[10px] font-bold uppercase">Video</span>
                        </>
                      ) : (
                        <img src={slide.src} alt="" className="h-full w-full object-contain" />
                      )}
                    </button>
                  ))}
                  <span className="ml-auto text-[11px] text-[#475569]">
                    Desliza para ver más ángulos
                  </span>
                </div>
              )}
            </div>

            {/* Especificaciones técnicas y compra */}
            <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
              <div>
                <h2
                  className="text-2xl leading-tight font-extrabold text-[#0F172A] uppercase sm:text-3xl"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  {product.name}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {product.description}
                </p>

                <div className="mt-3.5">
                  <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                    Unidades recomendadas:
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {product.units.map((u) => (
                      <span
                        key={u}
                        className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] px-2.5 py-1 text-xs font-semibold text-[#0F172A]"
                      >
                        {UNIT_SCENES[u]?.label || u}
                      </span>
                    ))}
                  </div>
                </div>

                {product.kitIncludes && (
                  <div className="mt-3.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3">
                    <p className="text-xs font-extrabold text-[#92400E] uppercase">
                      Incluye en el paquete:
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {product.kitIncludes.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-xs text-[#0F172A]">
                          <Check size={14} className="shrink-0 text-[#059669]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-3">
                  <h3 className="mb-2 text-xs font-extrabold tracking-wider text-[#B45309] uppercase">
                    Especificaciones técnicas
                  </h3>
                  <dl className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2">
                      <dt className="text-[#475569]">Voltaje</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F172A]">{product.specs.voltage}</dd>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2">
                      <dt className="text-[#475569]">Potencia / Salida</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F172A]">{product.specs.power}</dd>
                    </div>
                    {product.specs.decibels && (
                      <div className="rounded-lg border border-[#E5E7EB] bg-white p-2">
                        <dt className="text-[#475569]">Nivel sonoro</dt>
                        <dd className="mt-0.5 font-semibold text-[#B45309]">
                          {product.specs.decibels}
                        </dd>
                      </div>
                    )}
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2">
                      <dt className="text-[#475569]">Protección</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F172A]">{product.specs.protection}</dd>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2 sm:col-span-2">
                      <dt className="text-[#475569]">Montaje</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F172A]">{product.specs.mounting}</dd>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2">
                      <dt className="text-[#475569]">Garantía</dt>
                      <dd className="mt-0.5 font-semibold text-[#047857]">
                        {product.specs.warranty}
                      </dd>
                    </div>
                    {product.specs.dimensions && (
                      <div className="rounded-lg border border-[#E5E7EB] bg-white p-2">
                        <dt className="text-[#475569]">Dimensiones</dt>
                        <dd className="mt-0.5 font-semibold text-[#0F172A]">
                          {product.specs.dimensions}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              {/* Pie de compra */}
              <div className="mt-4 border-t border-[#E5E7EB] pt-3.5">
                {product.price !== null ? (
                  <div className="mb-2.5 flex items-baseline justify-between">
                    <div>
                      {product.originalPrice && (
                        <span className="mr-2 text-sm text-[#64748B] line-through tabular-nums">
                          ${product.originalPrice.toLocaleString('es-MX')}
                        </span>
                      )}
                      <span className="text-3xl font-extrabold text-[#0F172A] tabular-nums">
                        ${product.price.toLocaleString('es-MX')}
                      </span>
                      <span className="ml-1.5 text-xs font-medium text-[#475569]">
                        MXN · Envío gratis
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857]">
                      <ShieldCheck size={14} /> Mejor precio
                    </span>
                  </div>
                ) : (
                  <div className="mb-2.5">
                    <span
                      className="text-2xl font-extrabold text-[#B45309] uppercase"
                      style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                    >
                      Cotización directa
                    </span>
                    <p className="text-xs text-[#475569]">
                      Agrégalo a tu lista y envíalo en un toque por WhatsApp; mejoramos cualquier cotización.
                    </p>
                  </div>
                )}

                {product.outOfStock ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenNotify(product);
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-3 text-sm font-extrabold text-[#991B1B] uppercase transition-all hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <BellRing size={18} />
                    <span>Producto agotado · Avísame cuando llegue</span>
                  </button>
                ) : product.price !== null ? (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product);
                        onClose();
                      }}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-sm transition-all hover:bg-[#FBBF24] cursor-pointer"
                    >
                      <ShoppingBag size={18} />
                      <span>Agregar al carrito</span>
                    </button>

                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-2 text-center">
                      <button
                        type="button"
                        disabled
                        className="flex min-h-[36px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-[#64748B]"
                      >
                        <CreditCard size={15} />
                        <span>Pagar con tarjeta</span>
                      </button>
                      <p className="mt-1 text-[11px] text-[#475569]">
                        Se activa al contratar el pago con tarjeta
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product);
                      onClose();
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase transition-all hover:bg-[#FBBF24] cursor-pointer"
                  >
                    <MessageSquareText size={18} />
                    <span>Agregar a mi cotización por WhatsApp</span>
                  </button>
                )}

                <p className="mt-2.5 text-center text-[11px] text-[#64748B]">
                  Precios y especificaciones de ejemplo (demo)
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
