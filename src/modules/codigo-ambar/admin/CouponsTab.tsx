import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Ticket, Trash2 } from 'lucide-react';
import { DEFAULT_COUPONS, fetchAdminSetting, saveAdminSetting, type AdminCoupon } from '../lib/adminSettingsApi';
import { btnDanger, btnGhost, btnPrimary, errorText, inputCls, labelCls, money, type Notify } from './ui';

export default function CouponsTab({ notify }: { notify: Notify }) {
  const [coupons, setCoupons] = useState<AdminCoupon[]>(DEFAULT_COUPONS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('10');
  const [maxUses, setMaxUses] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  useEffect(() => {
    fetchAdminSetting<AdminCoupon[]>('coupons', DEFAULT_COUPONS)
      .then((list) => {
        if (Array.isArray(list)) setCoupons(list);
      })
      .catch((e) => notify('error', errorText(e)))
      .finally(() => setLoading(false));
  }, [notify]);

  const persist = async (next: AdminCoupon[], msg: string) => {
    setSaving(true);
    try {
      await saveAdminSetting('coupons', next);
      setCoupons(next);
      notify('ok', msg);
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, '');
    const val = Number(discountValue);
    if (!cleanCode || !Number.isFinite(val) || val <= 0) {
      notify('error', 'Ingresa un código y un descuento válido.');
      return;
    }
    if (coupons.some((c) => c.code === cleanCode)) {
      notify('error', `Ya existe un cupón con el código ${cleanCode}.`);
      return;
    }
    const created: AdminCoupon = {
      id: `cp-${Date.now()}`,
      code: cleanCode,
      discountType,
      discountValue: val,
      maxUses: maxUses.trim() ? Math.max(1, Number(maxUses)) : null,
      usesCount: 0,
      expiresAt: expiresAt || null,
      active: true,
      createdAt: new Date().toISOString(),
    };
    await persist([created, ...coupons], `Cupón ${cleanCode} guardado.`);
    setCode('');
    setMaxUses('');
    setExpiresAt('');
  };

  const toggleActive = (id: string) => {
    void persist(
      coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
      'Estado del cupón actualizado.',
    );
  };

  const remove = (c: AdminCoupon) => {
    if (!window.confirm(`¿Eliminar el cupón ${c.code}?`)) return;
    void persist(
      coupons.filter((x) => x.id !== c.id),
      `Cupón ${c.code} eliminado.`,
    );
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
          Cupones de descuento
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Los códigos activos funcionan directamente en el paso 2 del carrito del catálogo público.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-white/10 bg-[#0E1218] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className={labelCls}>Código *</label>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="EJ. FLOTILLA15" className={inputCls} required />
        </div>
        <div>
          <label className={labelCls}>Tipo</label>
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')} className={inputCls}>
            <option value="percentage">Porcentaje (%)</option>
            <option value="fixed">Monto fijo ($ MXN)</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Valor *</label>
          <input type="number" min="1" step="any" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className={inputCls} required />
        </div>
        <div>
          <label className={labelCls}>Usos máx. (opcional)</label>
          <input type="number" min="1" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Ilimitado" className={inputCls} />
        </div>
        <div className="flex flex-col justify-end">
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Plus className="h-4 w-4" />
            Crear cupón
          </button>
        </div>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <div key={c.id} className={`rounded-2xl border p-4 ${c.active ? 'border-white/10 bg-[#0E1218]' : 'border-white/5 bg-[#0E1218]/50 opacity-60'}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFB000]/15 text-[#FFB000]">
                  <Ticket className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-lg font-extrabold tracking-wide text-[#F2F4F7]">{c.code}</p>
                  <p className="text-xs font-semibold text-[#FFB000]">
                    {c.discountType === 'percentage' ? `${c.discountValue}% de descuento` : `${money(c.discountValue)} de descuento`}
                  </p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${c.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-[#94A3B8]'}`}>
                {c.active ? 'Activo' : 'Pausado'}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#94A3B8]">
              <span>Usos: {c.usesCount}{c.maxUses ? ` / ${c.maxUses}` : ' (ilimitado)'}</span>
              {c.expiresAt && <span>Vence: {c.expiresAt}</span>}
            </div>

            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => toggleActive(c.id)} className={`${btnGhost} min-h-9 flex-1 text-xs`}>
                {c.active ? 'Pausar' : 'Activar'}
              </button>
              <button type="button" onClick={() => remove(c)} className={`${btnDanger} min-h-9 px-3`} aria-label="Eliminar cupón">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
