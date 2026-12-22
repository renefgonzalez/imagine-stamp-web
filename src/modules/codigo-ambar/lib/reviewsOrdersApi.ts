/**
 * Opiniones (`ca_reviews`) y pedidos (`ca_orders`) en tablas propias con RLS:
 *  - Opiniones: el público deja una como 'pending' y solo lee las aprobadas.
 *  - Pedidos: el público solo los crea (no puede leerlos); el admin los ve todos.
 * Nunca se guardan en `ca_settings`, porque esa tabla es de lectura pública.
 */
import type { ReviewItem } from '../types';
import type { AdminOrder, AdminReview, OrderStatus } from './adminSettingsApi';
import { getCaSupabase } from './supabaseClient';

const REVIEWS = 'ca_reviews';
const ORDERS = 'ca_orders';

interface ReviewRow {
  id: string;
  name: string;
  rating: number;
  comment: string;
  product_name: string | null;
  status: AdminReview['status'];
  created_at: string;
}

const clampRating = (n: number) => Math.min(5, Math.max(1, Math.round(n))) as ReviewItem['rating'];

export const relativeDate = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (!Number.isFinite(days) || days < 1) return 'Hoy';
  if (days < 7) return days === 1 ? 'Ayer' : `Hace ${days} días`;
  if (days < 30) return `Hace ${Math.round(days / 7)} sem.`;
  const months = Math.round(days / 30);
  return months <= 1 ? 'Hace 1 mes' : months < 12 ? `Hace ${months} meses` : new Date(iso).toLocaleDateString('es-MX');
};

const rowToReview = (r: ReviewRow): AdminReview => ({
  id: r.id,
  name: r.name,
  rating: clampRating(r.rating),
  comment: r.comment,
  productName: r.product_name ?? undefined,
  createdAt: relativeDate(r.created_at),
  isExample: false,
  status: r.status,
});

/** Traduce los errores de Supabase que el dueño del panel puede ver. */
function friendlyError(error: { message?: string; code?: string }): Error {
  const msg = error.message ?? '';
  if (error.code === 'PGRST205' || error.code === '42P01' || /schema cache|does not exist/i.test(msg)) {
    return new Error('Falta preparar la base de datos: corre completo el archivo sql/codigo-ambar-supabase.sql en el SQL Editor de Supabase.');
  }
  if (error.code === '42501' || /permission denied|row-level security/i.test(msg)) {
    return new Error('Sin permiso para esta acción: entra al panel con la cuenta de administrador.');
  }
  return new Error(msg || 'No se pudo completar. Intenta de nuevo.');
}

const requireClient = () => {
  const sb = getCaSupabase();
  if (!sb) throw new Error('Supabase no está configurado.');
  return sb;
};

// ─── Opiniones ───────────────────────────────────────────────────────────────

/** Público: solo aprobadas (la RLS no deja ver las demás). */
export async function fetchApprovedReviews(): Promise<ReviewItem[]> {
  const sb = getCaSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from(REVIEWS)
    .select('id,name,rating,comment,product_name,status,created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(60);
  if (error) throw friendlyError(error);
  return (data as ReviewRow[]).map(rowToReview);
}

/** Público: deja una opinión que espera aprobación. */
export async function submitReview(r: { name: string; rating: number; comment: string; productName?: string }): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from(REVIEWS).insert({
    name: r.name.trim().slice(0, 60),
    rating: clampRating(r.rating),
    comment: r.comment.trim().slice(0, 500),
    product_name: r.productName?.trim().slice(0, 140) || null,
    status: 'pending',
  });
  if (error) throw friendlyError(error);
}

/** Admin: todas, las pendientes primero. */
export async function fetchAllReviews(): Promise<AdminReview[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from(REVIEWS)
    .select('id,name,rating,comment,product_name,status,created_at')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw friendlyError(error);
  const list = (data as ReviewRow[]).map(rowToReview);
  return [...list.filter((r) => r.status === 'pending'), ...list.filter((r) => r.status !== 'pending')];
}

export async function countPendingReviews(): Promise<number> {
  const sb = getCaSupabase();
  if (!sb) return 0;
  const { count } = await sb.from(REVIEWS).select('id', { count: 'exact', head: true }).eq('status', 'pending');
  return count ?? 0;
}

export async function setReviewStatus(id: string, status: AdminReview['status']): Promise<void> {
  const { error } = await requireClient().from(REVIEWS).update({ status }).eq('id', id);
  if (error) throw friendlyError(error);
}

export async function deleteReview(id: string): Promise<void> {
  const { error } = await requireClient().from(REVIEWS).delete().eq('id', id);
  if (error) throw friendlyError(error);
}

/** Admin: agrega un testimonio ya aprobado (ej. uno que le mandaron por WhatsApp). */
export async function addApprovedReview(r: { name: string; rating: number; comment: string; productName?: string }): Promise<void> {
  const { error } = await requireClient().from(REVIEWS).insert({
    name: r.name.trim().slice(0, 60),
    rating: clampRating(r.rating),
    comment: r.comment.trim().slice(0, 500),
    product_name: r.productName?.trim().slice(0, 140) || null,
    status: 'approved',
  });
  if (error) throw friendlyError(error);
}

// ─── Pedidos ─────────────────────────────────────────────────────────────────

interface OrderRow {
  id: string;
  folio: string;
  customer_name: string;
  customer_phone: string;
  company: string | null;
  unit_type: string | null;
  items_summary: string;
  total: number | null;
  coupon_code: string | null;
  delivery: string | null;
  payment: string | null;
  notes: string;
  status: OrderStatus;
  source: 'web' | 'panel';
  created_at: string;
}

export interface NewOrder {
  folio: string;
  customerName: string;
  customerPhone: string;
  company?: string;
  unitType?: string;
  itemsSummary: string;
  total: number | null;
  couponCode?: string;
  delivery?: string;
  payment?: string;
  notes?: string;
}

/** Folio corto y legible para el cliente: CA-251222-7K3F */
export function newFolio(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CA-${ymd}-${rand}`;
}

const clip = (s: string | undefined, n: number) => (s ? s.trim().slice(0, n) : null);

/** Público: registra el pedido al mandarlo por WhatsApp. Nunca debe bloquear el envío. */
export async function createOrder(o: NewOrder, source: 'web' | 'panel' = 'web'): Promise<void> {
  const sb = getCaSupabase();
  if (!sb) return;
  const { error } = await sb.from(ORDERS).insert({
    folio: o.folio,
    customer_name: o.customerName.trim().slice(0, 80),
    customer_phone: o.customerPhone.replace(/[^\d+ ]/g, '').slice(0, 20),
    company: clip(o.company, 120),
    unit_type: clip(o.unitType, 60),
    items_summary: o.itemsSummary.slice(0, 3000),
    total: o.total !== null && o.total > 0 ? Math.round(o.total * 100) / 100 : null,
    coupon_code: clip(o.couponCode, 30),
    delivery: clip(o.delivery, 300),
    payment: clip(o.payment, 80),
    notes: (o.notes ?? '').trim().slice(0, 1000),
    status: 'pendiente',
    source,
  });
  if (error) throw friendlyError(error);
}

const rowToOrder = (r: OrderRow): AdminOrder => ({
  id: r.id,
  folio: r.folio,
  customerName: r.customer_name,
  customerPhone: r.customer_phone,
  unitType: r.unit_type ?? '',
  itemsSummary: r.items_summary,
  total: r.total ?? 0,
  couponCode: r.coupon_code ?? undefined,
  status: r.status,
  notes: [r.company && `Empresa: ${r.company}`, r.delivery && `Entrega: ${r.delivery}`, r.payment && `Pago: ${r.payment}`, r.notes]
    .filter(Boolean)
    .join(' · '),
  createdAt: r.created_at,
});

export async function fetchOrders(): Promise<AdminOrder[]> {
  const { data, error } = await requireClient().from(ORDERS).select('*').order('created_at', { ascending: false }).limit(500);
  if (error) throw friendlyError(error);
  return (data as OrderRow[]).map(rowToOrder);
}

export async function countNewOrders(): Promise<number> {
  const sb = getCaSupabase();
  if (!sb) return 0;
  const { count } = await sb.from(ORDERS).select('id', { count: 'exact', head: true }).eq('status', 'pendiente');
  return count ?? 0;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const { error } = await requireClient().from(ORDERS).update({ status }).eq('id', id);
  if (error) throw friendlyError(error);
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await requireClient().from(ORDERS).delete().eq('id', id);
  if (error) throw friendlyError(error);
}
