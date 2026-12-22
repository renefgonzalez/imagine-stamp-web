import React, { useEffect, useMemo, useState } from 'react';
import { Check, EyeOff, Loader2, MessageSquare, Plus, Star, Trash2 } from 'lucide-react';
import type { AdminReview } from '../lib/adminSettingsApi';
import { addApprovedReview, deleteReview, fetchAllReviews, setReviewStatus } from '../lib/reviewsOrdersApi';
import { btnDanger, btnGhost, btnPrimary, errorText, inputCls, labelCls, type Notify } from './ui';

export default function ReviewsTab({ notify }: { notify: Notify }) {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'hidden'>('all');

  const [name, setName] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [productName, setProductName] = useState('');
  const [comment, setComment] = useState('');

  const load = React.useCallback(async () => {
    try {
      setReviews(await fetchAllReviews());
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (fn: () => Promise<void>, msg: string) => {
    setSaving(true);
    try {
      await fn();
      notify('ok', msg);
      await load();
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !comment.trim()) return;
    await run(
      () => addApprovedReview({ name, rating, comment, productName }),
      'Opinión agregada y publicada.',
    );
    setName('');
    setProductName('');
    setComment('');
    setRating(5);
  };

  const setStatus = (id: string, status: AdminReview['status'], msg: string) => {
    void run(() => setReviewStatus(id, status), msg);
  };

  const remove = (r: AdminReview) => {
    if (!window.confirm(`¿Borrar la opinión de ${r.name}? No se puede deshacer.`)) return;
    void run(() => deleteReview(r.id), 'Opinión borrada.');
  };

  const filtered = useMemo(
    () => reviews.filter((r) => (filter === 'all' ? true : r.status === filter)),
    [reviews, filter],
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#FFB000]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-extrabold uppercase tracking-wide">
            Opiniones y testimonios
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Las opiniones que dejan tus clientes en «Opina» llegan aquí como pendientes y no se ven en la página hasta que las apruebas.
          </p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className={`${inputCls} w-auto min-w-[170px]`}>
          <option value="all">Todas ({reviews.length})</option>
          <option value="approved">Aprobadas ({reviews.filter((r) => r.status === 'approved').length})</option>
          <option value="pending">Pendientes ({reviews.filter((r) => r.status === 'pending').length})</option>
          <option value="hidden">Ocultas ({reviews.filter((r) => r.status === 'hidden').length})</option>
        </select>
      </div>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-white/10 bg-[#0E1218] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={labelCls}>Cliente / Dependencia *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Protección Civil Querétaro" className={inputCls} required />
        </div>
        <div>
          <label className={labelCls}>Calificación</label>
          <select value={rating} onChange={(e) => setRating(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className={inputCls}>
            <option value={5}>5 estrellas</option>
            <option value={4}>4 estrellas</option>
            <option value={3}>3 estrellas</option>
            <option value={2}>2 estrellas</option>
            <option value={1}>1 estrella</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Producto (opcional)</label>
          <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Ej. Torreta CA64RB" className={inputCls} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelCls}>Comentario *</label>
          <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Escribe el testimonio del cliente..." className={inputCls} required />
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={saving} className={`${btnPrimary} w-full`}>
            <Plus className="h-4 w-4" />
            Publicar opinión
          </button>
        </div>
      </form>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0E1218] p-10 text-center text-sm text-[#94A3B8]">
          <MessageSquare className="mx-auto mb-2 h-8 w-8 text-[#FFB000]" />
          No hay opiniones en esta vista.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-2xl border border-white/10 bg-[#0E1218] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#F2F4F7]">{r.name}</p>
                  {r.productName && <p className="text-xs text-[#94A3B8]">{r.productName}</p>}
                </div>
                <div className="flex items-center gap-0.5 text-[#FFB000]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-[#FFB000]' : 'opacity-25'}`} />
                  ))}
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">{r.comment}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    r.status === 'approved'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : r.status === 'pending'
                        ? 'bg-[#FFB000]/15 text-[#FFB000]'
                        : 'bg-white/10 text-[#94A3B8]'
                  }`}
                >
                  {r.status === 'approved' ? 'Aprobada' : r.status === 'pending' ? 'Pendiente' : 'Oculta'}
                </span>
                <div className="flex gap-2">
                  {r.status !== 'approved' && (
                    <button type="button" onClick={() => setStatus(r.id, 'approved', 'Opinión aprobada.')} className={`${btnGhost} min-h-9 px-3 text-xs`}>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Aprobar
                    </button>
                  )}
                  {r.status !== 'hidden' && (
                    <button type="button" onClick={() => setStatus(r.id, 'hidden', 'Opinión ocultada.')} className={`${btnGhost} min-h-9 px-3 text-xs`}>
                      <EyeOff className="h-3.5 w-3.5" /> Ocultar
                    </button>
                  )}
                  <button type="button" onClick={() => remove(r)} className={`${btnDanger} min-h-9 px-3`} aria-label="Eliminar opinión">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
