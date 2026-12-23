import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCart, Tag, Sparkles } from 'lucide-react';
import type { Planilla, PlanillaTipo } from '../types';
import { usePlanillaCart } from '../hooks/usePlanillaCart';

const TIPO_LABEL: Record<PlanillaTipo, string> = {
  uv: 'DTF UV',
  textil: 'DTF Textil',
};

const TIPO_ICON = {
  uv: Sparkles,
  textil: Tag,
};

export function PlanillaCard({ planilla }: { planilla: Planilla }) {
  const { items, addItem } = usePlanillaCart();
  const inCart = items.some((i) => i.id === planilla.id);
  const Icon = TIPO_ICON[planilla.tipo];

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden shadow-sm border border-neutral-200 dark:border-neutral-700 transition-shadow hover:shadow-xl"
    >
      <div className="relative aspect-[1/1.25] bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
        <img
          src={planilla.preview_url}
          alt={`Vista previa ${planilla.codigo}: ${planilla.titulo}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <span
          className={`absolute top-3 left-3 px-2 py-1 text-xs font-semibold rounded-full ${planilla.tipo === 'uv' ? 'bg-secondary text-white' : 'bg-emerald-500 text-white'}`}
        >
          {TIPO_LABEL[planilla.tipo]}
        </span>
        {planilla.tema && (
          <span className="absolute top-3 right-3 px-2 py-1 text-xs font-medium bg-white/90 dark:bg-neutral-900/90 backdrop-blur rounded-full">
            {planilla.tema}
          </span>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-headline text-lg font-semibold text-neutral-900 dark:text-white line-clamp-1">
            {planilla.titulo}
          </h3>
          <span className="text-sm font-mono text-neutral-500 dark:text-neutral-400">{planilla.codigo}</span>
        </div>

        <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">{planilla.descripcion}</p>

        <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-xl font-bold text-neutral-900 dark:text-white">${planilla.precio.toLocaleString()}</span>
          <button
            onClick={() => inCart ? undefined : addItem(planilla)}
            disabled={inCart}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              inCart
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 cursor-default'
                : 'bg-secondary text-white hover:bg-secondary/90'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            {inCart ? 'En carrito' : 'Agregar'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}