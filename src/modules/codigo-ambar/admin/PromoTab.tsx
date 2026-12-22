import React, { useEffect, useState } from 'react';
import { Flame, Loader2, Save } from 'lucide-react';
import { DEFAULT_PROMO, fetchAdminSetting, saveAdminSetting, type AdminPromoConfig } from '../lib/adminSettingsApi';
import { btnPrimary, errorText, inputCls, labelCls, type Notify } from './ui';

export default function PromoTab({ notify }: { notify: Notify }) {
  const [promo, setPromo] = useState<AdminPromoConfig>(DEFAULT_PROMO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAdminSetting<AdminPromoConfig>('promo', DEFAULT_PROMO)
      .then((val) => {
        if (val) setPromo({ ...DEFAULT_PROMO, ...val });
      })
      .catch((e) => notify('error', errorText(e)))
      .finally(() => setLoading(false));
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdminSetting('promo', promo);
      notify('ok', 'Promoción guardada correctamente.');
    } catch (e2) {
      notify('error', errorText(e2));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#FFB000]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-extrabold uppercase tracking-wide">
          Promoción de entrada
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Configura la oferta destacada que recibe al visitante con un cupón listo para aplicar.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-white/10 bg-[#0E1218] p-5">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#07090D] px-4 py-3">
            <div>
              <p className="text-sm font-bold text-[#F2F4F7]">Mostrar promoción activa</p>
              <p className="text-xs text-[#94A3B8]">Apaga este switch si no quieres mostrar banner/aviso promocional.</p>
            </div>
            <input
              type="checkbox"
              checked={promo.enabled}
              onChange={(e) => setPromo((p) => ({ ...p, enabled: e.target.checked }))}
              className="h-5 w-5 accent-[#FFB000]"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Etiqueta superior</label>
              <input value={promo.badge} onChange={(e) => setPromo((p) => ({ ...p, badge: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Cupón vinculado</label>
              <input
                value={promo.couponCode}
                onChange={(e) => setPromo((p) => ({ ...p, couponCode: e.target.value.toUpperCase() }))}
                className={inputCls}
                placeholder="Ej. DEMO10"
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Título principal</label>
            <input value={promo.title} onChange={(e) => setPromo((p) => ({ ...p, title: e.target.value }))} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Descripción</label>
            <textarea rows={2} value={promo.subtitle} onChange={(e) => setPromo((p) => ({ ...p, subtitle: e.target.value }))} className={inputCls} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Texto de descuento</label>
              <input value={promo.discountText} onChange={(e) => setPromo((p) => ({ ...p, discountText: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Vigencia</label>
              <input value={promo.validUntil} onChange={(e) => setPromo((p) => ({ ...p, validUntil: e.target.value }))} className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Texto del botón</label>
            <input value={promo.ctaText} onChange={(e) => setPromo((p) => ({ ...p, ctaText: e.target.value }))} className={inputCls} />
          </div>

          <button type="submit" disabled={saving} className={btnPrimary}>
            <Save className="h-4 w-4" />
            Guardar promoción
          </button>
        </form>

        <div className="rounded-2xl border border-white/10 bg-[#0E1218] p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Vista previa</p>
          <div className={`rounded-2xl border border-[#FFB000]/40 bg-gradient-to-br from-[#141A22] to-[#07090D] p-5 ${promo.enabled ? '' : 'opacity-45'}`}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB000]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFB000]">
              <Flame className="h-3.5 w-3.5" />
              {promo.badge || 'PROMO'}
            </span>
            <h2 className="mt-3 font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-extrabold uppercase leading-tight text-white">
              {promo.title}
            </h2>
            <p className="mt-2 text-sm text-[#CBD5E1]">{promo.subtitle}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#FFB000] px-2.5 py-1 font-mono text-xs font-extrabold text-[#07090D]">
                {promo.couponCode || 'SIN CUPÓN'}
              </span>
              <span className="text-xs font-semibold text-[#FFB000]">{promo.discountText}</span>
            </div>
            <p className="mt-3 text-xs text-[#94A3B8]">{promo.validUntil}</p>
            <div className="mt-4 rounded-xl bg-[#FFB000] px-4 py-2.5 text-center text-sm font-bold text-[#07090D]">
              {promo.ctaText || 'Ver catálogo'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
