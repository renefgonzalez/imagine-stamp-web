/**
 * Aplica a la página pública lo que el cliente guarda en el panel:
 *  - «Ajustes»: WhatsApp, teléfonos, correo, dirección, horario y datos bancarios.
 *  - «Categorías»: nombres, orden y cuáles se muestran.
 *  - «Promo»: la ventana de promoción (o apagarla).
 * Se lee una vez por visita (3 filas de `ca_settings`), sin costo extra apreciable.
 */
import { CATEGORIES, codigoAmbarConfig } from '../config';
import type { CategoryId } from '../types';
import type { AdminCategory, AdminPromoConfig, AdminSiteSettings } from './adminSettingsApi';
import { getCaSupabase } from './supabaseClient';

export interface LiveSettings {
  promo: AdminPromoConfig | null;
}

const toWaNumber = (raw: string) => {
  const d = raw.replace(/\D/g, '');
  if (d.length === 10) return `521${d}`;
  if (d.length === 12 && d.startsWith('52')) return `521${d.slice(2)}`;
  return d.length >= 11 ? d : '';
};

function applySite(s: Partial<AdminSiteSettings>) {
  const wa = s.whatsappNumber ? toWaNumber(s.whatsappNumber) : '';
  if (wa) codigoAmbarConfig.whatsappNumber = wa;
  if (s.displayWhatsapp?.trim()) codigoAmbarConfig.displayWhatsapp = s.displayWhatsapp.trim();
  if (s.salesPhones?.trim()) codigoAmbarConfig.salesPhones = s.salesPhones.split(/\s*[/,;]\s*/).filter(Boolean);
  if (s.email?.trim()) codigoAmbarConfig.email = s.email.trim();
  if (s.address?.trim()) codigoAmbarConfig.address = s.address.trim();
  if (s.coverage?.trim()) codigoAmbarConfig.coverage = s.coverage.trim();
  if (s.hours?.trim()) codigoAmbarConfig.hours = s.hours.trim();
  const b = codigoAmbarConfig.bankInfo;
  if (s.bankName?.trim()) b.bankName = s.bankName.trim();
  if (s.accountHolder?.trim()) b.accountHolder = s.accountHolder.trim();
  if (s.clabe?.trim()) b.clabe = s.clabe.replace(/\s/g, '');
  if (s.accountNumber !== undefined) b.accountNumber = s.accountNumber.trim();
  if (s.bankNote !== undefined) b.note = s.bankNote.trim();
}

function applyCategories(list: AdminCategory[]) {
  const visible = list
    .filter((c) => c.active && c.id !== 'all' && c.label?.trim())
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((c) => ({ id: c.id as CategoryId, label: c.label.trim() }));
  if (visible.length) CATEGORIES.splice(1, CATEGORIES.length - 1, ...visible);
}

export async function loadLiveSettings(): Promise<LiveSettings> {
  const sb = getCaSupabase();
  if (!sb) return { promo: null };
  const { data, error } = await sb
    .from('ca_settings')
    .select('key,value')
    .in('key', ['site_config', 'categories', 'promo']);
  if (error || !data) return { promo: null };
  const byKey = new Map(data.map((r) => [r.key as string, r.value as unknown]));
  const site = byKey.get('site_config');
  if (site && typeof site === 'object') applySite(site as Partial<AdminSiteSettings>);
  const cats = byKey.get('categories');
  if (Array.isArray(cats)) applyCategories(cats as AdminCategory[]);
  const promo = byKey.get('promo');
  return { promo: promo && typeof promo === 'object' ? (promo as AdminPromoConfig) : null };
}
