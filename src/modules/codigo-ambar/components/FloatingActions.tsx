import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp, ShoppingBag } from 'lucide-react';
import logoEscudo from '../assets/logo-escudo.webp';

interface FloatingActionsProps {
  totalItems: number;
  totalSubtotal: number;
  hasOnlyQuoteItems: boolean;
  showScrollTop: boolean;
  hasCompareBar: boolean;
  hidden: boolean;
  reducedMotion: boolean;
  onOpenCart: () => void;
  onOpenReviews: () => void;
  onScrollTop: () => void;
}

/**
 * Columna fija inferior derecha (celular y escritorio) en orden estricto de arriba hacia abajo:
 * 1) Mi pedido (pastilla ámbar, solo si hay artículos)
 * 2) Opina (botón redondo 64 px con texto giratorio + escudo central)
 * 3) Volver arriba (botón 44 px hasta abajo, solo tras hacer scroll)
 * Se ocultan los tres cuando hay un modal abierto.
 */
export const FloatingActions: React.FC<FloatingActionsProps> = ({
  totalItems,
  totalSubtotal,
  hasOnlyQuoteItems,
  showScrollTop,
  hasCompareBar,
  hidden,
  reducedMotion,
  onOpenCart,
  onOpenReviews,
  onScrollTop,
}) => {
  if (hidden) return null;

  return (
    <div
      className={`fixed right-4 z-40 flex flex-col items-end gap-2.5 md:right-6 transition-all duration-200 ${
        hasCompareBar ? 'bottom-[92px] sm:bottom-[88px]' : 'bottom-4 sm:bottom-6'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* 1. MI PEDIDO (pastilla ámbar, aparece al agregar al carrito) */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.button
            type="button"
            initial={reducedMotion ? false : { y: 16, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            whileHover={reducedMotion ? undefined : { scale: 1.03 }}
            whileTap={reducedMotion ? undefined : { scale: 0.97 }}
            onClick={onOpenCart}
            aria-label={`Abrir mi pedido (${totalItems} piezas)`}
            className="flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#D97706]/30 bg-[#F59E0B] py-2 pr-2.5 pl-4 text-[#0F172A] shadow-[0_10px_28px_rgba(245,158,11,0.42)] hover:bg-[#FBBF24] cursor-pointer"
          >
            <ShoppingBag size={20} strokeWidth={2.4} className="shrink-0 text-[#0F172A]" />
            <div className="flex flex-col text-left leading-tight">
              <span className="text-[10px] font-extrabold tracking-wider uppercase text-[#0F172A]/80">
                MI PEDIDO
              </span>
              <span className="text-sm font-black tabular-nums text-[#0F172A]">
                {hasOnlyQuoteItems
                  ? 'Cotización'
                  : `$${totalSubtotal.toLocaleString('es-MX')}`}
              </span>
            </div>
            <span className="ml-1 flex h-7 min-w-[28px] items-center justify-center rounded-full bg-[#0F172A] px-1.5 text-xs font-extrabold text-white tabular-nums">
              {totalItems}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* 2. OPINA (64 px redondo blanco con texto circular girando + escudo al centro) */}
      <button
        type="button"
        onClick={onOpenReviews}
        aria-label="Abrir opiniones y dejar reseña"
        title="Déjanos tu opinión"
        className="group relative flex h-[54px] w-[54px] sm:h-[64px] sm:w-[64px] items-center justify-center rounded-full border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.16)] transition-transform hover:scale-105 hover:border-[#F59E0B] cursor-pointer"
      >
        <div
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            reducedMotion ? '' : 'animate-[spin_12s_linear_infinite]'
          }`}
        >
          <svg viewBox="0 0 100 100" className="h-full w-full fill-current text-[#475569]">
            <path
              id="ca-opina-circle"
              d="M 50, 50 m -30, 0 a 30,30 0 1,1 60,0 a 30,30 0 1,1 -60,0"
              fill="none"
            />
            <text className="text-[9.5px] font-extrabold tracking-[0.26em] uppercase">
              <textPath href="#ca-opina-circle" startOffset="0%">
                OPINA • OPINA • OPINA •
              </textPath>
            </text>
          </svg>
        </div>

        <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#FDE68A] bg-[#FFFBEB] shadow-xs transition-colors group-hover:bg-[#F59E0B]">
          <img
            src={logoEscudo}
            alt=""
            className="h-5 w-5 object-contain"
          />
        </span>
      </button>

      {/* 3. VOLVER ARRIBA (hasta abajo, 44 px, aparece al hacer scroll) */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            onClick={onScrollTop}
            aria-label="Volver arriba"
            title="Volver arriba"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0F172A] shadow-md transition-colors hover:border-[#F59E0B] hover:bg-[#FFFBEB] cursor-pointer"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
