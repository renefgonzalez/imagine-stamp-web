import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export const C = {
  bg: '#07090D',
  surface: '#0E1218',
  elevated: '#141A22',
  amber: '#FFB000',
  red: '#E5202E',
  blue: '#1E6BFF',
  text: '#F2F4F7',
  muted: '#94A3B8',
};

export const inputCls =
  'w-full rounded-xl border border-white/10 bg-[#07090D] px-3.5 py-2.5 text-sm text-[#F2F4F7] placeholder:text-[#64748B] outline-none transition focus:border-[#FFB000] focus:ring-2 focus:ring-[#FFB000]/25';
export const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]';
export const btnPrimary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#FFB000] px-4 py-2.5 text-sm font-bold text-[#07090D] transition hover:bg-[#FFC233] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB000] disabled:cursor-not-allowed disabled:opacity-50';
export const btnGhost =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-[#F2F4F7] transition hover:border-white/25 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB000] disabled:cursor-not-allowed disabled:opacity-50';
export const btnDanger =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#E5202E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#F0343F] disabled:opacity-50';

export const money = (n: number | string | null | undefined) =>
  n === null || n === undefined || n === ''
    ? 'Cotizar'
    : Number(n).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 });

export const errorText = (e: unknown) => {
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/row-level security|permission denied|not authorized/i.test(msg)) {
    return 'Tu usuario no tiene permiso de administrador (agrega tu correo a la tabla ca_admins).';
  }
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Sin conexión con la base de datos. Revisa tu internet.';
  return msg;
};

// ─── Avisos (toast) ───────────────────────────────────────────────────────────

export type ToastKind = 'ok' | 'error';
export interface ToastMsg {
  id: number;
  kind: ToastKind;
  text: string;
}
export type Notify = (kind: ToastKind, text: string) => void;

export function useToasts() {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const notify = useCallback<Notify>((kind, text) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3500);
  }, []);
  const dismiss = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));
  return { toasts, notify, dismiss };
}

export function Toasts({ toasts, dismiss }: { toasts: ToastMsg[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 pb-[env(safe-area-inset-bottom)]" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur ${
              t.kind === 'ok' ? 'border-emerald-400/30 bg-[#0E1218]/95 text-[#F2F4F7]' : 'border-[#E5202E]/40 bg-[#1A0B0D]/95 text-[#F2F4F7]'
            }`}
            role={t.kind === 'error' ? 'alert' : 'status'}
          >
            {t.kind === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E5202E]" />
            )}
            <span className="flex-1">{t.text}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Cerrar aviso" className="text-[#94A3B8] hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── Modal base ───────────────────────────────────────────────────────────────

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0E1218] shadow-2xl sm:rounded-3xl ${
              wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-['Barlow_Condensed','Oswald',sans-serif] text-xl font-bold uppercase tracking-wide text-[#F2F4F7]">{title}</h2>
              <button onClick={onClose} aria-label="Cerrar" className="rounded-lg p-2 text-[#94A3B8] hover:bg-white/5 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Confirmación dentro de la página (sin window.confirm). */
export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-5 text-sm text-[#CBD5E1]">
        <div>{message}</div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button className={btnGhost} onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button className={danger ? btnDanger : btnPrimary} onClick={onConfirm} disabled={busy}>
            {busy ? 'Procesando…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
