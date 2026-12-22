import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { ReviewItem } from '../types';

export interface ReviewsModalProps {
  open: boolean;
  onClose: () => void;
  reviews: ReviewItem[];
  loading?: boolean;
  products: { id: string; name: string }[];
  onSubmit: (r: {
    name: string;
    rating: number;
    comment: string;
    productId?: string;
  }) => Promise<void>;
}

export const ReviewsModal: React.FC<ReviewsModalProps> = ({
  open,
  onClose,
  reviews,
  loading = false,
  products,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [productId, setProductId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showAllModal, setShowAllModal] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAllModal) setShowAllModal(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, showAllModal]);

  const stats = useMemo(() => {
    const total = reviews.length;
    if (total === 0) {
      return {
        total: 0,
        average: '5.0',
        distribution: [5, 4, 3, 2, 1].map((s) => ({ s, count: 0, pct: '0%' })),
      };
    }
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const average = (sum / total).toFixed(1);
    const distribution = [5, 4, 3, 2, 1].map((s) => {
      const count = reviews.filter((r) => r.rating === s).length;
      return { s, count, pct: `${Math.round((count / total) * 100)}%` };
    });
    return { total, average, distribution };
  }, [reviews]);

  if (!open) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!name.trim()) {
      setSubmitError('Por favor escribe tu nombre.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setSubmitError('Selecciona de 1 a 5 estrellas.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        rating,
        comment: comment.trim(),
        productId: productId || undefined,
      });
      setSubmitSuccess(true);
      setName('');
      setComment('');
      setProductId('');
      setRating(5);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar tu opinión en este momento. Intenta de nuevo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Opiniones de clientes y formulario"
          onClick={onClose}
          className="fixed inset-0 z-[97] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 18 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#0F172A] shadow-2xl"
          >
            {/* Barra superior del modal */}
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-5 py-3.5">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-[#D97706]" />
                <h2
                  className="text-xl font-extrabold tracking-wide text-[#0F172A] uppercase sm:text-2xl"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  Opiniones y reseñas
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar modal de opiniones"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#0F172A] hover:bg-white cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Cuerpo scrollable: en celular primero resumen (order-1) y luego formulario (order-2); en escritorio izquierda formulario, derecha resumen */}
            <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-4 sm:p-6 md:grid-cols-12">
              {/* COLUMNA IZQUIERDA (Desktop) / SEGUNDA (Móvil): FORMULARIO */}
              <div className="order-2 flex flex-col md:order-1 md:col-span-6">
                <div className="flex h-full flex-col rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xs sm:p-5">
                  {submitSuccess ? (
                    <div className="my-auto flex flex-col items-center justify-center py-8 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                        <CheckCircle2 size={32} />
                      </div>
                      <h3
                        className="mt-3 text-2xl font-extrabold text-[#0F172A] uppercase"
                        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                      >
                        ¡Gracias!
                      </h3>
                      <p className="mt-1.5 max-w-xs text-sm text-[#475569]">
                        Tu opinión se publicará cuando la revisemos.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitSuccess(false)}
                        className="mt-5 min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] px-5 py-2 text-xs font-bold text-[#0F172A] hover:border-[#F59E0B] cursor-pointer"
                      >
                        Escribir otra opinión
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h3
                          className="text-xl font-extrabold text-[#0F172A] uppercase"
                          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                        >
                          Cuéntanos tu experiencia
                        </h3>
                        <div
                          className="flex items-center gap-1"
                          role="radiogroup"
                          aria-label="Calificación en estrellas"
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              role="radio"
                              aria-checked={rating === star}
                              aria-label={`${star} ${star === 1 ? 'estrella' : 'estrellas'}`}
                              onClick={() => setRating(star)}
                              className="flex h-11 w-9 items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                            >
                              <Star
                                size={24}
                                fill={rating >= star ? '#F59E0B' : 'none'}
                                className={
                                  rating >= star ? 'text-[#F59E0B]' : 'text-[#CBD5E1]'
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <form onSubmit={handleFormSubmit} className="mt-3 flex flex-1 flex-col gap-3">
                        {submitError && (
                          <p
                            role="alert"
                            className="flex items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]"
                          >
                            <AlertCircle size={14} className="shrink-0" />
                            <span>{submitError}</span>
                          </p>
                        )}

                        <div>
                          <label htmlFor="review-name" className="block text-xs font-bold text-[#334155]">
                            Tu nombre *
                          </label>
                          <input
                            id="review-name"
                            type="text"
                            required
                            maxLength={60}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ej. Cmdte. Luis Hernández"
                            className="mt-1 min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="review-product" className="block text-xs font-bold text-[#334155]">
                            ¿Qué compraste? (opcional)
                          </label>
                          <select
                            id="review-product"
                            value={productId}
                            onChange={(e) => setProductId(e.target.value)}
                            className="mt-1 min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#F59E0B] focus:bg-white focus:outline-none"
                          >
                            <option value="">Selecciona un equipo (opcional)</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="review-comment" className="block text-xs font-bold text-[#334155]">
                            Comentario (opcional)
                          </label>
                          <textarea
                            id="review-comment"
                            rows={3}
                            maxLength={500}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Cuéntanos sobre la calidad, brillo o atención..."
                            className="mt-1 w-full resize-none rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div className="mt-auto pt-1">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-xs transition-all hover:bg-[#FBBF24] disabled:opacity-50 cursor-pointer"
                          >
                            {submitting ? 'Enviando...' : 'Enviar opinión'}
                          </button>
                          <p className="mt-2 text-center text-[11px] text-[#475569]">
                            Tu opinión se revisa antes de publicarse.
                          </p>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </div>

              {/* COLUMNA DERECHA (Desktop) / PRIMERA (Móvil): RESUMEN + CARRUSEL */}
              <div className="order-1 flex min-w-0 flex-col justify-between md:order-2 md:col-span-6">
                <div>
                  <h3
                    className="text-xl font-extrabold text-[#0F172A] uppercase"
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  >
                    Opiniones de nuestros clientes
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Experiencias sobre nuestros equipos y la atención.
                  </p>

                  {/* Tarjeta de promedio y barras 5->1 */}
                  <div className="mt-3 flex items-center gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
                    <div className="flex shrink-0 flex-col items-center border-r border-[#E5E7EB] pr-4">
                      <span className="text-4xl font-black leading-none text-[#0F172A] tabular-nums">
                        {stats.average}
                      </span>
                      <div className="mt-1.5 flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            fill={Number(stats.average) >= s ? '#F59E0B' : 'none'}
                            className={
                              Number(stats.average) >= s ? 'text-[#F59E0B]' : 'text-[#CBD5E1]'
                            }
                          />
                        ))}
                      </div>
                      <span className="mt-1 text-[11px] font-bold text-[#475569]">
                        {stats.total} {stats.total === 1 ? 'opinión' : 'opiniones'}
                      </span>
                    </div>

                    <div className="flex-1 space-y-1">
                      {stats.distribution.map((row) => (
                        <div key={row.s} className="flex items-center gap-2 text-[11px]">
                          <span className="flex w-6 shrink-0 items-center gap-0.5 font-bold text-[#475569]">
                            {row.s}
                            <Star size={10} fill="#F59E0B" className="text-[#F59E0B]" />
                          </span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F6F7F9]">
                            <div
                              className="h-full rounded-full bg-[#F59E0B] transition-all"
                              style={{ width: row.pct }}
                            />
                          </div>
                          <span className="w-5 shrink-0 text-right font-bold text-[#475569] tabular-nums">
                            {row.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Carrusel horizontal deslizable de tarjetas */}
                <div className="mt-4">
                  {loading ? (
                    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center text-xs text-[#475569]">
                      Cargando opiniones...
                    </div>
                  ) : reviews.length === 0 ? (
                    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center text-xs text-[#475569]">
                      Aún no hay opiniones publicadas. ¡Sé el primero en opinar!
                    </div>
                  ) : (
                    <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                      {reviews.map((rev) => (
                        <article
                          key={rev.id}
                          className="flex w-[225px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-3.5 shadow-2xs"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-black text-[#0F172A] uppercase">
                                  {rev.name ? rev.name.charAt(0) : 'C'}
                                </span>
                                <span className="truncate text-xs font-bold text-[#0F172A]">
                                  {rev.name}
                                </span>
                              </div>
                              <div className="flex shrink-0 gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    size={10}
                                    fill={rev.rating >= s ? '#F59E0B' : 'none'}
                                    className={
                                      rev.rating >= s ? 'text-[#F59E0B]' : 'text-[#CBD5E1]'
                                    }
                                  />
                                ))}
                              </div>
                            </div>

                            {rev.comment && (
                              <p className="mt-2 line-clamp-4 text-xs leading-relaxed text-[#475569]">
                                “{rev.comment}”
                              </p>
                            )}
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-[#E5E7EB] pt-2 text-[10px] text-[#64748B]">
                            <span>{rev.createdAt}</span>
                            {rev.isExample && (
                              <span className="rounded bg-[#FFFBEB] px-1.5 py-0.5 font-semibold text-[#92400E]">
                                Testimonio de ejemplo
                              </span>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                {reviews.length > 0 && (
                  <div className="mt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllModal(true)}
                      className="min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold tracking-wide text-[#B45309] uppercase hover:bg-white cursor-pointer"
                    >
                      Ver todas las opiniones ({reviews.length})
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Submodal: Todas las opiniones */}
      <AnimatePresence>
        {showAllModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Todas las opiniones"
            onClick={() => setShowAllModal(false)}
            className="fixed inset-0 z-[105] flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-3xl border border-[#E5E7EB] bg-[#F6F7F9] p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3
                  className="flex items-center gap-2 text-xl font-extrabold text-[#0F172A] uppercase"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  <Star size={18} fill="#F59E0B" className="text-[#F59E0B]" />
                  <span>Todas las opiniones ({reviews.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllModal(false)}
                  aria-label="Cerrar lista de opiniones"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#0F172A] cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3 overflow-y-auto pr-1">
                {reviews.map((r) => (
                  <article
                    key={r.id}
                    className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-black text-[#0F172A] uppercase">
                          {r.name ? r.name.charAt(0) : 'C'}
                        </span>
                        <div>
                          <span className="block text-xs font-bold text-[#0F172A]">{r.name}</span>
                          {r.productName && (
                            <span className="block text-[10px] text-[#475569]">{r.productName}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            fill={r.rating >= s ? '#F59E0B' : 'none'}
                            className={r.rating >= s ? 'text-[#F59E0B]' : 'text-[#CBD5E1]'}
                          />
                        ))}
                      </div>
                    </div>
                    {r.comment && (
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">“{r.comment}”</p>
                    )}
                    <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B]">
                      <span>{r.createdAt}</span>
                      {r.isExample && (
                        <span className="rounded bg-[#FFFBEB] px-1.5 py-0.5 font-semibold text-[#92400E]">
                          Testimonio de ejemplo
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
