import type { AmbarProduct, BrandName, ProductSpecs } from '../types';
import placeholderImage from '../assets/logo-escudo.webp';

/** Fila tal como vive en la tabla `ca_products`. */
export interface CaProductRow {
  id: string;
  sku: string;
  name: string;
  short_description: string;
  description: string;
  category: string;
  units: string[];
  brand: string;
  price: number | string | null;
  original_price: number | string | null;
  badge: string | null;
  out_of_stock: boolean;
  active: boolean;
  light_mode: string;
  images: string[];
  alt: string;
  specs: Partial<ProductSpecs> | null;
  is_kit: boolean;
  kit_includes: string[];
  kit_savings: number | string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type CaProductWrite = Omit<CaProductRow, 'created_at' | 'updated_at'>;

/**
 * Fotos locales del demo (src/modules/codigo-ambar/assets/products/*).
 * En la base se guarda solo el nombre de archivo ("torreta-vtg48rb-1.webp") y aquí
 * se convierte a la URL que genera Vite. Las fotos que sube el cliente se guardan
 * como URL completa de Supabase Storage y se usan tal cual.
 */
const LOCAL_IMAGE_URLS = import.meta.glob('../assets/products/*.{webp,jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const fileNameOf = (path: string) => path.split('/').pop() ?? path;

const URL_BY_FILENAME = new Map<string, string>();
const FILENAME_BY_URL = new Map<string, string>();
for (const [path, url] of Object.entries(LOCAL_IMAGE_URLS)) {
  URL_BY_FILENAME.set(fileNameOf(path), url);
  FILENAME_BY_URL.set(url, fileNameOf(path));
}

const isAbsoluteUrl = (value: string) => /^(https?:)?\/\//i.test(value) || value.startsWith('data:');

/** Nombre de archivo o URL guardada en la base → URL lista para <img src>. */
export function resolveImage(stored: string): string {
  if (!stored) return stored;
  if (isAbsoluteUrl(stored)) return stored;
  return URL_BY_FILENAME.get(stored) ?? stored;
}

/** URL importada por Vite (de INITIAL_PRODUCTS) → nombre de archivo estable para la base. */
export function toStoredImage(url: string): string {
  const exact = FILENAME_BY_URL.get(url);
  if (exact) return exact;
  // Respaldo: "/assets/torreta-x-AbC123xy.webp" (build con hash) → "torreta-x.webp"
  const base = fileNameOf(url.split('?')[0]);
  if (URL_BY_FILENAME.has(base)) return base;
  const unhashed = base.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)$/i, '$1');
  return URL_BY_FILENAME.has(unhashed) ? unhashed : url;
}

const toNumberOrNull = (value: number | string | null | undefined): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
};

const EMPTY_SPECS: ProductSpecs = {
  voltage: '',
  power: '',
  mounting: '',
  protection: '',
  warranty: '',
};

export function rowToProduct(row: CaProductRow): AmbarProduct {
  const originalPrice = toNumberOrNull(row.original_price);
  const kitSavings = toNumberOrNull(row.kit_savings);
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    shortDescription: row.short_description ?? '',
    description: row.description ?? '',
    category: row.category as AmbarProduct['category'],
    units: (row.units ?? []) as AmbarProduct['units'],
    brand: row.brand as BrandName,
    price: toNumberOrNull(row.price),
    ...(originalPrice !== null ? { originalPrice } : {}),
    ...(row.badge ? { badge: row.badge as AmbarProduct['badge'] } : {}),
    outOfStock: !!row.out_of_stock,
    active: row.active !== false,
    lightMode: (row.light_mode || 'amber') as AmbarProduct['lightMode'],
    // Sin foto todavía → escudo de la marca (las tarjetas siempre esperan al menos una imagen)
    images: row.images?.length ? row.images.map(resolveImage) : [placeholderImage],
    alt: row.alt || row.name,
    specs: { ...EMPTY_SPECS, ...(row.specs ?? {}) },
    isKit: !!row.is_kit,
    ...(row.kit_includes?.length ? { kitIncludes: row.kit_includes } : {}),
    ...(kitSavings !== null ? { kitSavings } : {}),
  };
}

export function productToRow(product: AmbarProduct, sortOrder: number): CaProductWrite {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    short_description: product.shortDescription ?? '',
    description: product.description ?? '',
    category: product.category,
    units: [...(product.units ?? [])],
    brand: product.brand,
    price: product.price ?? null,
    original_price: product.originalPrice ?? null,
    badge: product.badge ?? null,
    out_of_stock: !!product.outOfStock,
    active: product.active !== false,
    light_mode: product.lightMode,
    images: (product.images ?? []).map(toStoredImage),
    alt: product.alt ?? product.name,
    specs: { ...product.specs },
    is_kit: !!product.isKit,
    kit_includes: [...(product.kitIncludes ?? [])],
    kit_savings: product.kitSavings ?? null,
    sort_order: sortOrder,
  };
}

/** id URL-safe a partir del SKU (los productos nuevos usan su SKU como id). */
export function slugFromSku(sku: string): string {
  return sku
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
