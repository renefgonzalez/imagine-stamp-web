import { CATEGORIES, codigoAmbarConfig, DEMO_REVIEW_ITEMS } from '../config';
import type { ReviewItem } from '../types';
import { getCaSupabase } from './supabaseClient';

const CA_SETTINGS_TABLE = 'ca_settings';
const LOCAL_PREFIX = 'ca_admin_setting_';

export type AdminSettingKey = 'categories' | 'coupons' | 'orders' | 'reviews' | 'promo' | 'site_config';

export interface AdminCategory {
  id: string;
  label: string;
  emoji: string;
  active: boolean;
  sortOrder: number;
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number | null;
  usesCount: number;
  expiresAt: string | null;
  active: boolean;
  createdAt: string;
}

export type OrderStatus = 'pendiente' | 'contactado' | 'pagado' | 'entregado' | 'cancelado';

export interface AdminOrder {
  id: string;
  folio: string;
  customerName: string;
  customerPhone: string;
  unitType: string;
  itemsSummary: string;
  total: number;
  couponCode?: string;
  status: OrderStatus;
  notes: string;
  createdAt: string;
}

export interface AdminReview extends ReviewItem {
  status: 'pending' | 'approved' | 'hidden';
}

export interface AdminPromoConfig {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  discountText: string;
  couponCode: string;
  ctaText: string;
  validUntil: string;
}

export interface AdminSiteSettings {
  whatsappNumber: string;
  displayWhatsapp: string;
  salesPhones: string;
  email: string;
  address: string;
  coverage: string;
  hours: string;
  bankName: string;
  accountHolder: string;
  clabe: string;
  accountNumber: string;
  bankNote: string;
  customBadges: string[];
}

export const DEFAULT_CATEGORIES: AdminCategory[] = CATEGORIES.filter((c) => c.id !== 'all').map((c, idx) => ({
  id: c.id,
  label: c.label,
  emoji:
    c.id === 'kits'
      ? '🧰'
      : c.id === 'torretas'
        ? '🚨'
        : c.id === 'mini-burbujas'
          ? '💡'
          : c.id === 'sirenas-bocinas'
            ? '📢'
            : c.id === 'visera-parrilla-estrobos'
              ? '⚡'
              : c.id === 'barras-controladores'
                ? '🎛️'
                : c.id === 'alarmas-reversa'
                  ? '🔊'
                  : '📻',
  active: true,
  sortOrder: idx,
}));

export const DEFAULT_COUPONS: AdminCoupon[] = [
  {
    id: 'cp-demo10',
    code: 'DEMO10',
    discountType: 'percentage',
    discountValue: 10,
    maxUses: null,
    usesCount: 0,
    expiresAt: null,
    active: true,
    createdAt: new Date().toISOString(),
  },
];

export const DEFAULT_ORDERS: AdminOrder[] = [];

export const DEFAULT_REVIEWS: AdminReview[] = DEMO_REVIEW_ITEMS.map((r) => ({
  ...r,
  status: 'approved',
}));

export const DEFAULT_PROMO: AdminPromoConfig = {
  enabled: true,
  badge: 'PROMO DE BIENVENIDA',
  title: '10% DE DESCUENTO EN TU PRIMER EQUIPAMIENTO',
  subtitle: 'Aplica en torretas LED, sirenas, bocinas y kits completos para patrulla, grúa o ambulancia.',
  discountText: '10% OFF directo con cupón',
  couponCode: 'DEMO10',
  ctaText: 'Aplicar cupón y ver catálogo',
  validUntil: 'Válido este mes',
};

export const DEFAULT_SITE_SETTINGS: AdminSiteSettings = {
  whatsappNumber: codigoAmbarConfig.whatsappNumber,
  displayWhatsapp: codigoAmbarConfig.displayWhatsapp,
  salesPhones: codigoAmbarConfig.salesPhones.join(' / '),
  email: codigoAmbarConfig.email,
  address: codigoAmbarConfig.address,
  coverage: codigoAmbarConfig.coverage,
  hours: codigoAmbarConfig.hours,
  bankName: codigoAmbarConfig.bankInfo.bankName,
  accountHolder: codigoAmbarConfig.bankInfo.accountHolder,
  clabe: codigoAmbarConfig.bankInfo.clabe,
  accountNumber: codigoAmbarConfig.bankInfo.accountNumber,
  bankNote: codigoAmbarConfig.bankInfo.note,
  customBadges: ['Más vendido', 'Oferta', 'Nuevo'],
};

function readLocal<T>(key: AdminSettingKey, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${LOCAL_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: AdminSettingKey, value: T): void {
  try {
    localStorage.setItem(`${LOCAL_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export async function fetchAdminSetting<T>(key: AdminSettingKey, fallback: T): Promise<T> {
  const sb = getCaSupabase();
  if (!sb) return readLocal(key, fallback);
  const { data, error } = await sb.from(CA_SETTINGS_TABLE).select('value').eq('key', key).maybeSingle();
  if (error || !data || data.value === null || data.value === undefined) {
    return readLocal(key, fallback);
  }
  return data.value as T;
}

export async function saveAdminSetting<T>(key: AdminSettingKey, value: T): Promise<void> {
  writeLocal(key, value);
  const sb = getCaSupabase();
  if (!sb) return;
  const { error } = await sb.from(CA_SETTINGS_TABLE).upsert({ key, value }, { onConflict: 'key' });
  if (error) throw error;
}
