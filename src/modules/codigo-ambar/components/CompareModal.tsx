import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Scale, ShoppingBag, MessageSquareText, Trash2 } from 'lucide-react';
import { AmbarProduct } from '../types';
import { UNIT_SCENES } from '../config';
import { formatBrandLabel } from './ProductCard';

interface CompareBarProps {
  items: AmbarProduct[];
  onOpenModal: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export const CompareFloatingBar: React.FC<CompareBarProps> = ({
  items,
  onOpenModal,
  onRemove,
  onClear,
}) => {
  if (items.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-[92px] z-30 mx-auto max-w-xl rounded-2xl border border-[#CBD5E1] bg-white/96 p-2.5 shadow-[0_18px_45px_rgba(15,23,42,0.18)] backdrop-blur-md sm:left-1/2 sm:right-auto sm:w-[94vw] sm:-translate-x-1/2 sm:p-3"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Scale size={18} className="shrink-0 text-[#1D4ED8]" />
          <span className="text-xs font-bold text-[#0F172A]">
            Comparador ({items.length}/3):
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {items.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] px-2 py-1 text-[11px] font-semibold text-[#334155]"
              >
                <span className="max-w-[72px] truncate">{p.sku}</span>
                <button
                  type="button"
                  onClick={() => onRemove(p.id)}
                  aria-label={`Quitar ${p.name} del comparador`}
                  className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onClear}
            aria-label="Limpiar comparador"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            onClick={onOpenModal}
            className="min-h-[38px] rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-extrabold text-[#0F172A] uppercase shadow-xs hover:bg-[#FBBF24] cursor-pointer"
          >
            Comparar
          </button>
        </div>
      </div>
    </div>
  );
};

interface CompareModalProps {
  isOpen: boolean;
  items: AmbarProduct[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onAddToCart: (product: AmbarProduct) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  items,
  onClose,
  onRemove,
  onAddToCart,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const specRows: { label: string; getValue: (p: AmbarProduct) => string }[] = [
    {
      label: 'Precio / Modalidad',
      getValue: (p) =>
        p.price !== null ? `$${p.price.toLocaleString('es-MX')} MXN` : 'Cotización directa',
    },
    { label: 'Línea / Marca', getValue: (p) => formatBrandLabel(p.brand) },
    { label: 'SKU', getValue: (p) => p.sku },
    {
      label: 'Unidades compatibles',
      getValue: (p) => p.units.map((u) => UNIT_SCENES[u]?.shortLabel || u).join(', '),
    },
    { label: 'Voltaje', getValue: (p) => p.specs.voltage },
    { label: 'Potencia / Salida', getValue: (p) => p.specs.power },
    { label: 'Presión sonora', getValue: (p) => p.specs.decibels || 'No aplica (óptico)' },
    { label: 'Protección', getValue: (p) => p.specs.protection },
    { label: 'Montaje', getValue: (p) => p.specs.mounting },
    { label: 'Garantía', getValue: (p) => p.specs.warranty },
  ];

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Comparador de productos"
        onClick={onClose}
        className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white text-[#0F172A] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F6F7F9] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <Scale size={20} className="text-[#1D4ED8]" />
              <h2
                className="text-2xl font-extrabold tracking-wide text-[#0F172A] uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                Comparador técnico lado a lado ({items.length}/3)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar comparador"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#0F172A] hover:bg-[#F6F7F9] cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="overflow-x-auto overflow-y-auto p-4 sm:p-6">
            {items.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#475569]">
                Selecciona hasta 3 equipos con el icono de balanza para compararlos.
              </p>
            ) : (
              <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                <thead>
                  <tr>
                    <th className="w-40 border-b border-[#E5E7EB] p-3 text-[#475569]">
                      Característica
                    </th>
                    {items.map((p) => (
                      <th key={p.id} className="border-b border-[#E5E7EB] p-3 align-top">
                        <div className="relative rounded-2xl border border-[#E5E7EB] bg-[#F6F7F9] p-3">
                          <button
                            type="button"
                            onClick={() => onRemove(p.id)}
                            aria-label={`Quitar ${p.name}`}
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#475569] hover:text-[#DC2626] cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-2">
                            <img
                              src={p.images[0]}
                              alt={p.alt}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <p className="mt-2 text-[11px] font-bold text-[#B45309] uppercase">
                            {formatBrandLabel(p.brand)}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs font-extrabold text-[#0F172A]">
                            {p.name}
                          </p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {specRows.map((row) => (
                    <tr key={row.label} className="border-b border-[#E5E7EB]">
                      <td className="p-3 font-bold text-[#475569]">{row.label}</td>
                      {items.map((p) => (
                        <td key={p.id + row.label} className="p-3 font-medium text-[#0F172A]">
                          {row.getValue(p)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-3 font-bold text-[#475569]">Acción</td>
                    {items.map((p) => (
                      <td key={p.id + '-cta'} className="p-3">
                        <button
                          type="button"
                          disabled={p.outOfStock}
                          onClick={() => onAddToCart(p)}
                          className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-3 py-2 text-xs font-extrabold text-[#0F172A] uppercase hover:bg-[#FBBF24] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          {p.price !== null ? (
                            <>
                              <ShoppingBag size={14} />
                              <span>Agregar</span>
                            </>
                          ) : (
                            <>
                              <MessageSquareText size={14} />
                              <span>Cotizar</span>
                            </>
                          )}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
