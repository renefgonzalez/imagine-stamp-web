import React, { useRef, useState } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { AmbarProduct } from '../types';

interface FeaturedCarouselProps {
  products: AmbarProduct[];
  reducedMotion: boolean;
  onAddToCart: (product: AmbarProduct) => void;
  onOpenDetail: (product: AmbarProduct) => void;
}

/**
 * Carrusel continuo tipo Sahumerio Sagrado para «Destacados para tu flotilla».
 * Gira automáticamente de forma fluida y se detiene al pasar el mouse o tocar una tarjeta.
 */
export const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({
  products,
  onAddToCart,
  onOpenDetail,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  if (products.length === 0) return null;

  const badgeStyles: Record<string, string> = {
    'Más vendido': 'bg-[#F59E0B] text-[#0F172A]',
    Oferta: 'bg-[#DC2626] text-white',
    Nuevo: 'bg-[#1D4ED8] text-white',
  };

  // Duplicamos la lista para loop infinito continuo sin cortes (desplazamiento suave sin destellos).
  const loopItems = [...products, ...products];
  const durationSec = Math.max(20, products.length * 4.2);

  return (
    <section
      aria-label="Equipos destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="py-2"
    >
      <style>{`
        @keyframes caMarqueeScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      <div className="w-full">
        <div className="mb-3 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-[#B45309] uppercase">
            <Sparkles size={15} className="text-[#F59E0B]" />
            <span>Destacados para tu flotilla</span>
          </div>

        </div>

        <div
          className="overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 3%, black 97%, transparent)',
            maskImage:
              'linear-gradient(to right, transparent, black 3%, black 97%, transparent)',
          }}
        >
          <div
            ref={trackRef}
            className="flex w-max gap-3.5 py-1 will-change-transform"
            style={{
              animation: `caMarqueeScroll ${durationSec}s linear infinite`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          >
            {loopItems.map((item, idx) => (
              <article
                key={`${item.id}-${idx}`}
                onClick={() => onOpenDetail(item)}
                className="group flex w-[285px] shrink-0 cursor-pointer items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-2.5 shadow-[0_6px_20px_-6px_rgba(15,23,42,0.06)] transition-all hover:border-[#F59E0B] hover:shadow-md sm:w-[315px]"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-1.5 sm:h-22 sm:w-22">
                  <img
                    src={item.images[0]}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-[10px] font-bold text-[#B45309] uppercase">
                      {item.sku}
                    </span>
                    {item.badge && (
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] leading-none font-extrabold uppercase ${
                          badgeStyles[item.badge] || 'bg-[#F59E0B] text-[#0F172A]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-[#0F172A]">
                    {item.name}
                  </h3>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#0F172A] tabular-nums">
                      {item.price !== null
                        ? `$${item.price.toLocaleString('es-MX')}`
                        : 'Cotizar'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(item);
                      }}
                      className="flex min-h-[36px] items-center gap-1 rounded-xl bg-[#F59E0B] px-3 py-1.5 text-[11px] font-extrabold text-[#0F172A] uppercase transition-colors hover:bg-[#FBBF24] cursor-pointer"
                    >
                      <ShoppingBag size={12} />
                      <span>{item.price !== null ? 'Agregar' : 'Cotizar'}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
