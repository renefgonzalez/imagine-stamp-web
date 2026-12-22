import { useEffect, useState } from 'react';
import type { AmbarProduct } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { encodeWebp } from './webpImage';
import {
  CA_BACKUPS_TABLE,
  CA_IMAGES_BUCKET,
  CA_PRODUCTS_TABLE,
  getCaSupabase,
} from './supabaseClient';
import { productToRow, rowToProduct, slugFromSku, type CaProductRow, type CaProductWrite } from './productMapper';

export type CatalogSource = 'supabase' | 'local';

const requireClient = () => {
  const sb = getCaSupabase();
  if (!sb) throw new Error('Supabase no está configurado (falta la llave pública en lib/supabaseClient.ts).');
  return sb;
};

// ─── Catálogo público ────────────────────────────────────────────────────────

/** Productos activos de Supabase ordenados; null si no hay conexión o la tabla está vacía. */
export async function fetchPublicProducts(): Promise<AmbarProduct[] | null> {
  const sb = getCaSupabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from(CA_PRODUCTS_TABLE)
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (error || !data || data.length === 0) return null;
  return (data as CaProductRow[]).map(rowToProduct);
}

/**
 * Hook para la página del catálogo. Arranca con los productos locales del demo
 * (pinta al instante, sin pantalla vacía) y los reemplaza por los de Supabase
 * en cuanto llegan. Si Supabase falla o está vacío, se queda con los locales.
 */
export function useAmbarProducts() {
  const [products, setProducts] = useState<AmbarProduct[]>(() =>
    INITIAL_PRODUCTS.filter((p) => p.active !== false),
  );
  const [source, setSource] = useState<CatalogSource>('local');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchPublicProducts()
      .then((remote) => {
        if (cancelled || !remote) return;
        setProducts(remote);
        setSource('supabase');
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { products, source, loading };
}

// ─── Panel de administración ────────────────────────────────────────────────

export async function fetchAllProductRows(): Promise<CaProductRow[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from(CA_PRODUCTS_TABLE)
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw error;
  return (data ?? []) as CaProductRow[];
}

export async function upsertProductRows(rows: CaProductWrite[]): Promise<void> {
  if (rows.length === 0) return;
  const sb = requireClient();
  // Lotes de 200 para no topar con el tamaño máximo de petición.
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await sb.from(CA_PRODUCTS_TABLE).upsert(rows.slice(i, i + 200), { onConflict: 'id' });
    if (error) throw error;
  }
}

export async function updateProductFields(id: string, fields: Partial<CaProductWrite>): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from(CA_PRODUCTS_TABLE).update(fields).eq('id', id);
  if (error) throw error;
}

export async function deleteProduct(id: string): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from(CA_PRODUCTS_TABLE).delete().eq('id', id);
  if (error) throw error;
}

/** Sube el catálogo de ejemplo del demo (data/products.ts) a la base. */
export async function seedDemoCatalog(): Promise<number> {
  const rows = INITIAL_PRODUCTS.map((p, index) => productToRow(p, (index + 1) * 10));
  await upsertProductRows(rows);
  return rows.length;
}

// ─── Respaldos para deshacer cargas masivas ──────────────────────────────────

export interface ImportBackup {
  id: number;
  created_at: string;
  created_by: string;
  note: string;
  row_count: number;
}

export async function createBackup(note: string): Promise<void> {
  const sb = requireClient();
  const rows = await fetchAllProductRows();
  const { error } = await sb
    .from(CA_BACKUPS_TABLE)
    .insert({ note, row_count: rows.length, snapshot: rows });
  if (error) throw error;
  await pruneBackups(MAX_BACKUPS);
}

/** Solo se guardan los últimos respaldos: así la base no crece sin control. */
const MAX_BACKUPS = 5;
async function pruneBackups(keep: number): Promise<void> {
  const sb = requireClient();
  const { data } = await sb.from(CA_BACKUPS_TABLE).select('id').order('created_at', { ascending: false }).range(keep, keep + 200);
  const old = (data ?? []).map((r) => r.id as number);
  if (old.length) await sb.from(CA_BACKUPS_TABLE).delete().in('id', old);
}

export async function listBackups(limit = 5): Promise<ImportBackup[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from(CA_BACKUPS_TABLE)
    .select('id, created_at, created_by, note, row_count')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as ImportBackup[];
}

/** Deja la tabla exactamente como estaba en el respaldo (incluye borrar lo que se agregó después). */
export async function restoreBackup(backupId: number): Promise<number> {
  const sb = requireClient();
  const { data, error } = await sb.from(CA_BACKUPS_TABLE).select('snapshot').eq('id', backupId).single();
  if (error) throw error;
  const snapshot = ((data?.snapshot ?? []) as CaProductRow[]).map(
    ({ created_at: _c, updated_at: _u, ...rest }) => rest as CaProductWrite,
  );

  // Respaldo del estado actual antes de restaurar, por si se arrepienten.
  await createBackup(`Antes de restaurar el respaldo #${backupId}`);

  const keep = new Set(snapshot.map((r) => r.id));
  const current = await fetchAllProductRows();
  const toDelete = current.filter((r) => !keep.has(r.id)).map((r) => r.id);
  if (toDelete.length) {
    const { error: delError } = await sb.from(CA_PRODUCTS_TABLE).delete().in('id', toDelete);
    if (delError) throw delError;
  }
  await upsertProductRows(snapshot);
  return snapshot.length;
}

// ─── Fotos ───────────────────────────────────────────────────────────────────

/** Convierte a WebP (máx. 1200 px, ~60–180 KB) y sube una foto; devuelve la URL pública. */
export async function uploadProductImage(file: File, sku: string): Promise<string> {
  const sb = requireClient();
  const { blob, ext, contentType } = await encodeWebp(file, 1200, 0.8);
  const folder = slugFromSku(sku) || 'sin-sku';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage
    .from(CA_IMAGES_BUCKET)
    // Caché de 1 año: el navegador no vuelve a descargarla (ahorra transferencia del plan gratis).
    .upload(path, blob, { contentType, cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return sb.storage.from(CA_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl;
}

// ─── Cuidar el plan gratuito ─────────────────────────────────────────────────

export interface StorageReport {
  files: number;
  bytes: number;
  unused: string[];
  unusedBytes: number;
}

const BUCKET_MARKER = `/storage/v1/object/public/${CA_IMAGES_BUCKET}/`;
const pathFromUrl = (url: string) => {
  const i = url.indexOf(BUCKET_MARKER);
  return i === -1 ? null : decodeURIComponent(url.slice(i + BUCKET_MARKER.length).split('?')[0]);
};

/**
 * Cuenta el espacio de fotos y detecta las que ya no usa ningún producto
 * ni ningún respaldo (fotos quitadas, productos borrados).
 */
export async function getImageStorageReport(): Promise<StorageReport> {
  const sb = requireClient();
  const bucket = sb.storage.from(CA_IMAGES_BUCKET);

  const all: { path: string; size: number }[] = [];
  const { data: top, error } = await bucket.list('', { limit: 1000 });
  if (error) throw error;
  for (const entry of top ?? []) {
    if (entry.id) {
      all.push({ path: entry.name, size: Number(entry.metadata?.size ?? 0) });
      continue;
    }
    // Carpeta (una por SKU)
    for (let offset = 0; ; offset += 1000) {
      const { data: files, error: e2 } = await bucket.list(entry.name, { limit: 1000, offset });
      if (e2) throw e2;
      for (const f of files ?? []) if (f.id) all.push({ path: `${entry.name}/${f.name}`, size: Number(f.metadata?.size ?? 0) });
      if (!files || files.length < 1000) break;
    }
  }

  const used = new Set<string>();
  const addRows = (rows: { images?: string[] | null }[]) =>
    rows.forEach((r) => (r.images ?? []).forEach((u) => {
      const p = pathFromUrl(u);
      if (p) used.add(p);
    }));
  addRows(await fetchAllProductRows());
  const { data: backups, error: e3 } = await sb.from(CA_BACKUPS_TABLE).select('snapshot');
  if (e3) throw e3;
  (backups ?? []).forEach((b) => addRows((b.snapshot ?? []) as CaProductRow[]));

  const unusedFiles = all.filter((f) => !used.has(f.path));
  return {
    files: all.length,
    bytes: all.reduce((s, f) => s + f.size, 0),
    unused: unusedFiles.map((f) => f.path),
    unusedBytes: unusedFiles.reduce((s, f) => s + f.size, 0),
  };
}

export async function deleteUnusedImages(paths: string[]): Promise<void> {
  const sb = requireClient();
  for (let i = 0; i < paths.length; i += 100) {
    const { error } = await sb.storage.from(CA_IMAGES_BUCKET).remove(paths.slice(i, i + 100));
    if (error) throw error;
  }
}
