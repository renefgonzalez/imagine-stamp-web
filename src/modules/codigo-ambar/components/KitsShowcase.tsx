import React, { useRef } from 'react';
import { ScrollRail } from './ScrollRail';
import { Check, Eye, Heart, ShoppingBag, Layers } from 'lucide-react';
import { AmbarProduct } from '../types';
import { formatBrandLabel } from './ProductCard';

interface KitsShowcaseProps {
  kits: AmbarProduct[];
  accentHex: string;
  onAddToCart: (product: AmbarProduct) => void;
  onOpenDetail: (product: AmbarProduct) => void;
  /** Ids guardados en favoritos (mismo estado que las tarjetas del catálogo). */
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
}

export const KitsShowcase: React.FC<KitsShowcaseProps> = ({
  kits,
  onAddToCart,
  onOpenDetail,
  favoriteIds,
  onToggleFavorite,
}) => {
  const kitsStripRef = useRef<HTMLDivElement>(null);
  if (kits.length === 0) return null;
  // El ahorro máximo sale de los kits reales (antes era un texto fijo).
  const maxSavings = Math.max(0, ...kits.map((k) => k.kitSavings ?? 0));

  return (
    <section id="ca-kits" className="scroll-mt-20 border-y border-[#E5E7EB] bg-white py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              className="text-3xl font-extrabold tracking-tight text-[#0F172A] uppercase sm:text-4xl"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              ¿Vas a equipar la unidad completa?
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Torreta, sirena, bocina y herrajes en un solo kit: sale más barato que comprar por separado.
            </p>
          </div>
          {maxSavings > 0 && (
            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#92400E]">
              <Layers size={15} className="text-[#D97706]" />
              <span>Ahorra hasta ${maxSavings.toLocaleString('es-MX')} MXN por kit</span>
            </div>
          )}
        </div>

        <div ref={kitsStripRef} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {kits.map((kit) => {
            const isFavorite = favoriteIds.includes(kit.id);
            return (
              <article
                key={kit.id}
                className="group flex w-[84%] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white md:w-auto shadow-[0_10px_30px_-8px_rgba(15,23,42,0.08)] transition-all hover:border-[#F59E0B] hover:shadow-[0_18px_38px_-10px_rgba(245,158,11,0.22)]"
              >
                {/* Imagen grande 4:3 */}
                <div
                  onClick={() => onOpenDetail(kit)}
                  className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border-b border-[#E5E7EB]/80 bg-white p-4"
                >
                  <img
                    src={kit.images[0]}
                    alt={kit.alt}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  {kit.kitSavings && (
                    <span className="absolute top-3 left-3 rounded-lg bg-[#059669] px-2.5 py-1 text-xs font-extrabold text-white shadow-xs">
                      AHORRAS ${kit.kitSavings.toLocaleString('es-MX')}
                    </span>
                  )}

                  {/* Corazón de favoritos visible desde el inicio en todos los kits */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(kit.id);
                    }}
                    aria-label={
                      isFavorite
                        ? `Quitar ${kit.name} de favoritos`
                        : `Guardar ${kit.name} en favoritos`
                    }
                    aria-pressed={isFavorite}
                    className={`absolute top-2.5 right-2.5 z-[4] flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all cursor-pointer ${
                      isFavorite
                        ? 'border-[#DC2626] bg-[#DC2626] text-white'
                        : 'border-[#E5E7EB] bg-white/95 text-[#475569] hover:scale-105 hover:border-[#DC2626]/40 hover:text-[#DC2626]'
                    }`}
                  >
                    <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDetail(kit);
                    }}
                    aria-label={`Ver especificaciones de ${kit.name}`}
                    className="absolute right-3 bottom-3 flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs transition-colors hover:border-[#0F172A]/30 cursor-pointer"
                  >
                    <Eye size={14} />
                    <span>Ver ficha</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="font-bold text-[#B45309] uppercase">
                        {kit.brand === 'Código Ámbar' ? 'Kit' : formatBrandLabel(kit.brand)}
                      </span>
                      <span>SKU {kit.sku}</span>
                    </div>
                    <h3
                      onClick={() => onOpenDetail(kit)}
                      className="mt-1 cursor-pointer text-xl leading-snug font-extrabold text-[#0F172A] uppercase hover:text-[#B45309]"
                      style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                    >
                      {kit.name}
                    </h3>

                    {kit.kitIncludes && (
                      <ul className="mt-3 space-y-1.5 border-t border-[#E5E7EB] pt-3">
                        {kit.kitIncludes.map((inc) => (
                          <li key={inc} className="flex items-start gap-2 text-xs text-[#475569]">
                            <Check size={14} className="mt-0.5 shrink-0 text-[#059669]" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-5 border-t border-[#E5E7EB] pt-4">
                    <div className="flex items-baseline justify-between">
                      <div>
                        {kit.originalPrice && (
                          <span className="block text-xs text-[#64748B] line-through tabular-nums">
                            ${kit.originalPrice.toLocaleString('es-MX')} MXN
                          </span>
                        )}
                        <span className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
                          ${kit.price?.toLocaleString('es-MX')}{' '}
                          <span className="text-xs font-medium text-[#475569]">MXN</span>
                        </span>
                      </div>
                      <span className="text-[11px] text-[#64748B]">Precio ejemplo</span>
                    </div>

                    {/* Botón ámbar con texto oscuro #0F172A (contraste AAA) */}
                    <button
                      type="button"
                      onClick={() => onAddToCart(kit)}
                      className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-xs transition-all hover:bg-[#FBBF24] active:scale-[0.98] cursor-pointer"
                    >
                      <ShoppingBag size={16} />
                      <span>Agregar kit al carrito</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <ScrollRail targetRef={kitsStripRef} className="md:hidden" />
      </div>
    </section>
  );
};
