import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Tag, X } from 'lucide-react';
import {
  DEFAULT_SITE_SETTINGS,
  fetchAdminSetting,
  saveAdminSetting,
  type AdminSiteSettings,
} from '../lib/adminSettingsApi';
import { btnGhost, btnPrimary, errorText, inputCls, labelCls, type Notify } from './ui';

export default function SettingsTab({ notify }: { notify: Notify }) {
  const [settings, setSettings] = useState<AdminSiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newBadge, setNewBadge] = useState('');

  useEffect(() => {
    fetchAdminSetting<AdminSiteSettings>('site_config', DEFAULT_SITE_SETTINGS)
      .then((val) => {
        if (val) setSettings({ ...DEFAULT_SITE_SETTINGS, ...val });
      })
      .catch((e) => notify('error', errorText(e)))
      .finally(() => setLoading(false));
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdminSetting('site_config', settings);
      notify('ok', 'Ajustes del negocio guardados.');
    } catch (e2) {
      notify('error', errorText(e2));
    } finally {
      setSaving(false);
    }
  };

  const addBadge = () => {
    const b = newBadge.trim();
    if (!b || settings.customBadges.includes(b)) return;
    setSettings((s) => ({ ...s, customBadges: [...s.customBadges, b] }));
    setNewBadge('');
  };

  const removeBadge = (badge: string) => {
    setSettings((s) => ({ ...s, customBadges: s.customBadges.filter((x) => x !== badge) }));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#FFB000]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-extrabold uppercase tracking-wide">
          Ajustes del negocio
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Actualiza WhatsApp de ventas, teléfonos, datos de transferencia SPEI y etiquetas disponibles para tus productos.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0E1218] p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFB000]">Contacto y entregas</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>WhatsApp (solo dígitos con lada 521)</label>
              <input value={settings.whatsappNumber} onChange={(e) => setSettings((s) => ({ ...s, whatsappNumber: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>WhatsApp visible</label>
              <input value={settings.displayWhatsapp} onChange={(e) => setSettings((s) => ({ ...s, displayWhatsapp: e.target.value }))} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Teléfonos fijos / ventas</label>
            <input value={settings.salesPhones} onChange={(e) => setSettings((s) => ({ ...s, salesPhones: e.target.value }))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Correo de ventas</label>
            <input value={settings.email} onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Dirección / Cita previa</label>
            <textarea rows={2} value={settings.address} onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))} className={inputCls} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Cobertura / Envío</label>
              <input value={settings.coverage} onChange={(e) => setSettings((s) => ({ ...s, coverage: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Horario</label>
              <input value={settings.hours} onChange={(e) => setSettings((s) => ({ ...s, hours: e.target.value }))} className={inputCls} />
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0E1218] p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFB000]">Datos bancarios (SPEI en carrito)</h2>
          <div>
            <label className={labelCls}>Banco</label>
            <input value={settings.bankName} onChange={(e) => setSettings((s) => ({ ...s, bankName: e.target.value }))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Titular / Razón social</label>
            <input value={settings.accountHolder} onChange={(e) => setSettings((s) => ({ ...s, accountHolder: e.target.value }))} className={inputCls} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>CLABE interbancaria</label>
              <input value={settings.clabe} onChange={(e) => setSettings((s) => ({ ...s, clabe: e.target.value }))} className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className={labelCls}>Número de cuenta</label>
              <input value={settings.accountNumber} onChange={(e) => setSettings((s) => ({ ...s, accountNumber: e.target.value }))} className={`${inputCls} font-mono`} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Nota para el cliente</label>
            <textarea rows={2} value={settings.bankNote} onChange={(e) => setSettings((s) => ({ ...s, bankNote: e.target.value }))} className={inputCls} />
          </div>
        </section>
      </div>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0E1218] p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFB000]">Etiquetas de productos</h2>
        <div className="flex flex-wrap gap-2">
          {settings.customBadges.map((b) => (
            <span key={b} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#07090D] px-3 py-1.5 text-xs font-semibold text-[#F2F4F7]">
              <Tag className="h-3.5 w-3.5 text-[#FFB000]" />
              {b}
              <button type="button" onClick={() => removeBadge(b)} className="ml-1 text-[#94A3B8] hover:text-rose-400" aria-label={`Quitar ${b}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex max-w-md gap-2">
          <input value={newBadge} onChange={(e) => setNewBadge(e.target.value)} placeholder="Nueva etiqueta (ej. Liquidación)" className={inputCls} />
          <button type="button" onClick={addBadge} className={btnGhost}>
            <Plus className="h-4 w-4" />
            Agregar
          </button>
        </div>
      </section>

      <div>
        <button type="submit" disabled={saving} className={btnPrimary}>
          <Save className="h-4 w-4" />
          Guardar todos los ajustes
        </button>
      </div>
    </form>
  );
}
