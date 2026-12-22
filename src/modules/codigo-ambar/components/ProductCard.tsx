import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Heart, ShoppingBag, MessageSquareText, BellRing,
  Scale, Lightbulb, Eye, Play, Share2, Plus, Minus, Check,
} from 'lucide-react';
import { AmbarProduct, LightGlowMode } from '../types';
import { getEmbedUrl } from '../utils/videoEmbed';

interface ProductCardProps {
  product: AmbarProduct;
  isFavorite: boolean;
  isCompared: boolean;
  cartQty: number;
  reducedMotion: boolean;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (product: AmbarProduct) => void;
  onAddToCart: (product: AmbarProduct) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onOpenDetail: (product: AmbarProduct) => void;
  onOpenNotify: (product: AmbarProduct) => void;
  onShare: (product: AmbarProduct) => void;
}

export function getLightGlowStyles(mode: LightGlowMode) {
  switch (mode) {
    case 'red-blue':
      return {
        left: '#DC2626',
        right: '#1D4ED8',
        border: '#1D4ED8',
        cardShadow:
          '0 20px 44px -12px rgba(29,78,216,0.32), 0 12px 28px -10px rgba(220,38,38,0.26)',
        stageRing:
          'inset 0 0 38px rgba(29,78,216,0.35), inset 16px 0 34px rgba(220,38,38,0.28)',
      };
    case 'red':
      return {
        left: '#DC2626',
        right: '#EF4444',
        border: '#DC2626',
        cardShadow: '0 20px 44px -12px rgba(220,38,38,0.34)',
        stageRing: 'inset 0 0 38px rgba(220,38,38,0.32)',
      };
    case 'red-white':
      return {
        left: '#DC2626',
        right: '#F59E0B',
        border: '#DC2626',
        cardShadow: '0 20px 44px -12px rgba(220,38,38,0.30)',
        stageRing: 'inset 0 0 38px rgba(220,38,38,0.28)',
      };
    case 'blue':
      return {
        left: '#1D4ED8',
        right: '#3B82F6',
        border: '#1D4ED8',
        cardShadow: '0 20px 44px -12px rgba(29,78,216,0.34)',
        stageRing: 'inset 0 0 38px rgba(29,78,216,0.32)',
      };
    case 'amber':
    default:
      return {
        left: '#F59E0B',
        right: '#EA580C',
        border: '#F59E0B',
        cardShadow: '0 20px 44px -12px rgba(245,158,11,0.36)',
        stageRing: 'inset 0 0 40px rgba(245,158,11,0.32)',
      };
  }
}

export const formatBrandLabel = (brand: string) =>
  brand === 'Código Ámbar' ? 'Código Ámbar · línea propia' : brand;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  isCompared,
  cartQty,
  reducedMotion,
  onToggleFavorite,
  onToggleCompare,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onOpenDetail,
  onOpenNotify,
  onShare,
}) => {
  // La luz se prende y apaga SOLO con el foquito (antes también al pasar el mouse; en celular
  // el toque simulaba ese «pasar» y la luz ya no se podía apagar).
  const [manualLit, setManualLit] = useState(false);
  const isLit = manualLit;
  const glow = getLightGlowStyles(product.lightMode);
  const hasVideo = !!getEmbedUrl(product.videoUrl);

  const badgeColors: Record<string, string> = {
    'Más vendido': 'bg-[#F59E0B] text-[#0F172A]',
    Nuevo: 'bg-[#1D4ED8] text-white',
    Oferta: 'bg-[#DC2626] text-white',
  };

  return (
    <motion.article
      layout
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border bg-white transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
      style={{
        borderColor: isLit
          ? glow.border
          : cartQty > 0
          ? '#F59E0B'
          : '#E5E7EB',
        boxShadow: isLit
          ? glow.cardShadow
          : '0 10px 28px -8px rgba(15, 23, 42, 0.08)',
      }}
    >
      {/* ESCENARIO PANORÁMICO 16:10 CON MODO NOCHE AL ENCENDER TORRETA */}
      <div
        onClick={() => onOpenDetail(product)}
        className={`relative aspect-square sm:aspect-[16/10] w-full cursor-pointer overflow-hidden border-b p-3.5 transition-colors duration-500 sm:p-4 ${
          isLit
            ? 'border-slate-800 bg-[#0B1220]'
            : 'border-[#E5E7EB]/80 bg-white'
        }`}
        style={isLit ? { boxShadow: glow.stageRing } : undefined}
      >
        {/* Destellos nocturnos detrás de la torreta cuando está encendida (≤ 0.75 Hz) */}
        {isLit && (
          <>
            {!reducedMotion ? (
              <>
                <motion.div
                  animate={{ opacity: [0.22, 0.62, 0.22] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    background: `radial-gradient(circle at 26% 52%, ${glow.left}70, transparent 58%)`,
                  }}
                />
                <motion.div
                  animate={{ opacity: [0.62, 0.22, 0.62] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    background: `radial-gradient(circle at 74% 52%, ${glow.right}70, transparent 58%)`,
                  }}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex h-2 overflow-hidden">
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-1/2"
                    style={{
                      backgroundColor: glow.left,
                      boxShadow: `0 -6px 20px ${glow.left}`,
                    }}
                  />
                  <motion.div
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-1/2"
                    style={{
                      backgroundColor: glow.right,
                      boxShadow: `0 -6px 20px ${glow.right}`,
                    }}
                  />
                </div>
              </>
            ) : (
              <>
                <div
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    background: `radial-gradient(circle at 28% 52%, ${glow.left}4D, transparent 58%), radial-gradient(circle at 72% 52%, ${glow.right}4D, transparent 58%)`,
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-2"
                  style={{
                    background: `linear-gradient(90deg, ${glow.left} 50%, ${glow.right} 50%)`,
                  }}
                />
              </>
            )}
          </>
        )}

        <img
          src={product.images[0]}
          alt={product.alt}
          loading="lazy"
          className={`relative z-[2] h-full w-full object-contain transition-all duration-500 group-hover:scale-[1.05] ${
            isLit ? 'rounded-xl bg-white/95 p-1.5 shadow-[0_0_24px_rgba(255,255,255,0.16)]' : ''
          }`}
        />

        {/* Insignias superiores */}
        <div className="absolute top-2.5 left-2.5 z-[4] flex flex-wrap gap-1.5">
          {product.outOfStock ? (
            <span className="rounded-lg bg-[#0F172A] px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-rose-300 uppercase shadow-sm">
              Agotado
            </span>
          ) : product.badge ? (
            <span
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold tracking-wide uppercase shadow-sm ${
                badgeColors[product.badge] || 'bg-[#F59E0B] text-[#0F172A]'
              }`}
            >
              {product.badge}
            </span>
          ) : null}


          {hasVideo && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/95 px-2 py-1 text-[11px] font-extrabold text-[#92400E] shadow-xs">
              <Play size={10} fill="currentColor" />
              <span>Video</span>
            </span>
          )}

        </div>

        {/* Botones flotantes visibles: Favoritos + Compartir + Comparar */}
        <div className="absolute top-2.5 right-2.5 z-[4] flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(product.id);
            }}
            aria-label={
              isFavorite
                ? `Quitar ${product.name} de favoritos`
                : `Guardar ${product.name} en favoritos`
            }
            aria-pressed={isFavorite}
            className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border shadow-sm transition-all cursor-pointer ${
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
              onShare(product);
            }}
            aria-label={`Compartir ${product.name}`}
            title="Compartir equipo"
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#475569] shadow-sm transition-all hover:scale-105 hover:border-[#F59E0B] hover:text-[#B45309] cursor-pointer"
          >
            <Share2 size={16} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(product);
            }}
            aria-label={
              isCompared
                ? `Quitar ${product.name} del comparador`
                : `Comparar ${product.name}`
            }
            aria-pressed={isCompared}
            title="Comparar especificaciones (hasta 3)"
            className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border shadow-sm transition-all cursor-pointer ${
              isCompared
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                : 'border-[#E5E7EB] bg-white/95 text-[#475569] hover:scale-105 hover:border-[#1D4ED8]/40 hover:text-[#1D4ED8]'
            }`}
          >
            <Scale size={17} />
          </button>
        </div>

        {/* Controles inferiores sobre la imagen */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setManualLit((v) => !v);
          }}
          aria-pressed={manualLit}
          aria-label={isLit ? `Apagar la luz de ${product.name}` : `Probar encendido nocturno en ${product.name}`}
          className={`absolute bottom-3 left-2.5 z-[4] flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
            isLit
              ? 'border-[#F59E0B] bg-[#0F172A] text-[#F59E0B] shadow-[0_0_14px_rgba(245,158,11,0.35)]'
              : 'border-[#E5E7EB] bg-white/95 text-[#0F172A] shadow-xs hover:border-[#F59E0B]'
          }`}
        >
          <Lightbulb size={13} className={isLit ? 'text-[#F59E0B]' : 'text-[#D97706]'} />
          <span className="hidden sm:inline">{isLit ? 'Apagar luz' : 'Probar luz'}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetail(product);
          }}
          aria-label={`Abrir ficha completa de ${product.name}`}
          className="absolute right-2.5 bottom-3 z-[4] hidden sm:flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] shadow-xs hover:border-[#0F172A]/30 cursor-pointer"
        >
          <Eye size={13} />
          <span className="hidden sm:inline">Ficha</span>
        </button>
      </div>

      {/* CUERPO CLARO DE LA TARJETA */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#475569]">
            <span className="font-bold tracking-wider text-[#B45309] uppercase">
              {product.brand === 'Código Ámbar' ? `SKU ${product.sku}` : `${product.brand} · ${product.sku}`}
            </span>
          </div>

          <h3
            onClick={() => onOpenDetail(product)}
            className="mt-1 line-clamp-2 cursor-pointer text-base leading-tight font-extrabold text-[#0F172A] uppercase transition-colors hover:text-[#B45309] sm:text-lg"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            {product.name}
          </h3>

          <p className="mt-1 text-[11px] text-[#64748B]">{product.specs.warranty}</p>
        </div>

        {/* PRECIO / COTIZAR + ACCIÓN LIMPIA (CONTADOR INLINE TIPO SAHUMERIO SI ESTÁ EN EL CARRITO) */}
        <div className="mt-3 border-t border-[#E5E7EB] pt-3">
          {product.price !== null ? (
            <div className="flex items-baseline justify-between">
              <div>
                {product.originalPrice && (
                  <span className="mr-2 text-xs text-[#64748B] line-through tabular-nums">
                    ${product.originalPrice.toLocaleString('es-MX')}
                  </span>
                )}
                <span className="text-lg font-extrabold text-[#0F172A] tabular-nums sm:text-xl">
                  ${product.price.toLocaleString('es-MX')}
                </span>
                <span className="ml-1 text-[11px] font-medium text-[#475569]">MXN</span>
              </div>
            </div>
          ) : (
            <div className="flex items-baseline justify-between">
              <span
                className="text-lg font-extrabold tracking-wide text-[#B45309] uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                Precio a cotizar
              </span>
            </div>
          )}

          {product.outOfStock ? (
            <button
              type="button"
              onClick={() => onOpenNotify(product)}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-bold text-[#991B1B] transition-all hover:bg-[#FEE2E2] cursor-pointer"
            >
              <BellRing size={15} />
              <span>Avísame</span>
            </button>
          ) : cartQty > 0 ? (
            <div className="mt-2.5 flex h-[44px] w-full items-center justify-between rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-1.5">
              <button
                type="button"
                onClick={() =>
                  cartQty > 1 ? onUpdateCartQty(product.id, -1) : onRemoveFromCart(product.id)
                }
                aria-label={`Quitar una pieza de ${product.name}`}
                className="flex h-9 w-11 items-center justify-center rounded-lg text-[#0F172A] transition-colors hover:bg-[#F59E0B]/25 cursor-pointer"
              >
                <Minus size={16} strokeWidth={2.5} />
              </button>
              <span className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={() => onUpdateCartQty(product.id, 1)}
                aria-label={`Agregar otra pieza de ${product.name}`}
                className="flex h-9 w-11 items-center justify-center rounded-lg text-[#0F172A] transition-colors hover:bg-[#F59E0B]/25 cursor-pointer"
              >
                <Plus size={16} strokeWidth={2.5} />
              </button>
            </div>
          ) : product.price !== null ? (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-3 py-2 text-xs font-extrabold tracking-wide text-[#0F172A] uppercase shadow-xs transition-all hover:bg-[#FBBF24] active:scale-[0.98] cursor-pointer"
            >
              <ShoppingBag size={15} />
              <span>Agregar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] px-3 py-2 text-xs font-extrabold tracking-wide text-[#0F172A] uppercase transition-all hover:bg-[#F59E0B] active:scale-[0.98] cursor-pointer"
            >
              <MessageSquareText size={15} />
              <span>Cotizar</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};
