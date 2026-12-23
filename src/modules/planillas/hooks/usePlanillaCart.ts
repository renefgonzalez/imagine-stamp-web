import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Planilla } from '../types';

interface CartItem extends Planilla {
  qty: number;
}

interface PlanillaCartState {
  items: CartItem[];
  addItem: (planilla: Planilla) => void;
  removeItem: (id: number) => void;
  clear: () => void;
  getTotal: () => number;
  getCount: () => number;
}

export const usePlanillaCart = create<PlanillaCartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (planilla) =>
        set((state) => {
          const exists = state.items.find((i) => i.id === planilla.id);
          if (exists) return state;
          return { items: [...state.items, { ...planilla, qty: 1 }] };
        }),
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
      getTotal: () => get().items.reduce((sum, i) => sum + i.precio * i.qty, 0),
      getCount: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    { name: 'planillas-cart' }
  )
);

// Selectores para uso fuera del store
export const selectCartCount = (state: PlanillaCartState) => state.items.reduce((sum, i) => sum + i.qty, 0);
export const selectCartTotal = (state: PlanillaCartState) => state.items.reduce((sum, i) => sum + i.precio * i.qty, 0);