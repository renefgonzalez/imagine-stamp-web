import type { ProductSpecs } from '../types';
import { BRANDS, CATEGORIES, UNIT_SCENES } from '../config';
import { slugFromSku, type CaProductRow, type CaProductWrite } from './productMapper';

/**
 * Carga masiva por Excel (formato CSV, que Excel abre y guarda directo).
 * El cliente descarga sus productos, los edita en Excel y vuelve a subir el archivo.
 * Se empata por SKU: si el SKU existe se actualiza, si no existe se crea.
 * Lo que no viene en el archivo NO se borra. Las fotos no van en el Excel.
 */

// ─── Columnas ─────────────────────────────────────────────────────────────────

export const COLUMNS = [
  'sku',
  'nombre',
  'categoria',
  'unidades',
  'marca',
  'precio',
  'precio_anterior',
  'etiqueta',
  'agotado',
  'activo',
  'descripcion_corta',
  'descripcion',
  'voltaje',
  'potencia',
  'decibeles',
  'montaje',
  'proteccion',
  'garantia',
  'dimensiones',
  'color_luz',
  'es_kit',
  'incluye_kit',
  'ahorro_kit',
  'texto_alternativo',
  'orden',
] as const;
type Column = (typeof COLUMNS)[number];

const LIGHT_MODES = ['red-blue', 'red', 'amber', 'blue', 'red-white'] as const;
const BADGES = ['Más vendido', 'Nuevo', 'Oferta'] as const;
const LIST_SEP = '|';

const CATEGORY_IDS = CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id as string);
const UNIT_IDS = Object.keys(UNIT_SCENES).filter((u) => u !== 'todos');
const BRAND_NAMES = BRANDS.map((b) => b.name as string);

// ─── CSV ──────────────────────────────────────────────────────────────────────

const escapeCell = (value: string) =>
  /[",\r\n;]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

/** CSV con BOM UTF-8 y fin de línea de Windows para que Excel respete acentos. */
export function toCsv(rows: string[][]): string {
  return '\uFEFF' + rows.map((r) => r.map((c) => escapeCell(c ?? '')).join(',')).join('\r\n') + '\r\n';
}

/** Parser RFC 4180 con comillas; detecta separador "," o ";" (Excel en algunos equipos usa ";"). */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? '';
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += ch;
      continue;
    }
    if (ch === '"' && cell === '') inQuotes = true; // solo al inicio de la celda (como Excel)
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

// ─── Exportar ─────────────────────────────────────────────────────────────────

const yesNo = (v: boolean) => (v ? 'si' : 'no');
const numCell = (v: number | string | null | undefined) =>
  v === null || v === undefined || v === '' ? '' : String(Number(v));

export function rowsToCsv(rows: CaProductRow[]): string {
  const body = rows.map((r) => {
    const s = (r.specs ?? {}) as Partial<ProductSpecs>;
    const values: Record<Column, string> = {
      sku: r.sku,
      nombre: r.name,
      categoria: r.category,
      unidades: (r.units ?? []).join(LIST_SEP),
      marca: r.brand,
      precio: numCell(r.price),
      precio_anterior: numCell(r.original_price),
      etiqueta: r.badge ?? '',
      agotado: yesNo(!!r.out_of_stock),
      activo: yesNo(r.active !== false),
      descripcion_corta: r.short_description ?? '',
      descripcion: r.description ?? '',
      voltaje: s.voltage ?? '',
      potencia: s.power ?? '',
      decibeles: s.decibels ?? '',
      montaje: s.mounting ?? '',
      proteccion: s.protection ?? '',
      garantia: s.warranty ?? '',
      dimensiones: s.dimensions ?? '',
      color_luz: r.light_mode ?? '',
      es_kit: yesNo(!!r.is_kit),
      incluye_kit: (r.kit_includes ?? []).join(LIST_SEP),
      ahorro_kit: numCell(r.kit_savings),
      texto_alternativo: r.alt ?? '',
      orden: String(r.sort_order ?? 0),
    };
    return COLUMNS.map((c) => values[c]);
  });
  return toCsv([[...COLUMNS], ...body]);
}

/** Hoja de instrucciones que acompaña la plantilla (valores válidos). */
export function helpText(): string {
  return [
    'CÓMO LLENAR LA PLANTILLA DE PRODUCTOS — Código Ámbar',
    '',
    '1. No cambies los nombres de la primera fila (encabezados).',
    '2. El SKU es la llave: si ya existe se actualiza, si es nuevo se crea. Productos que no estén en el archivo NO se borran.',
    '3. precio vacío = el producto aparece como "Cotizar". Escribe solo números: 1250 o 1250.50 (sin $ ni comas).',
    `4. categoria: ${CATEGORY_IDS.join(', ')}`,
    `5. unidades (varias separadas con |): ${UNIT_IDS.join(', ')}`,
    `6. marca: ${BRAND_NAMES.join(', ')}`,
    `7. etiqueta (opcional): ${BADGES.join(', ')}`,
    `8. color_luz: ${LIGHT_MODES.join(', ')}`,
    '9. agotado / activo / es_kit: si o no.',
    '10. incluye_kit: artículos del kit separados con |.',
    '11. Las fotos NO van en el Excel: súbelas en "Fotos en lote" con el SKU como nombre de archivo (ej. CA-TRX-PRO.jpg, CA-TRX-PRO-2.jpg).',
    '12. Al terminar: Archivo → Guardar como → "CSV UTF-8 (delimitado por comas)".',
  ].join('\r\n');
}

// ─── Importar: validar y comparar ─────────────────────────────────────────────

export interface ImportIssue {
  line: number; // renglón de Excel (1 = encabezados)
  sku: string;
  message: string;
}

export interface ImportChange {
  line: number;
  kind: 'new' | 'update';
  row: CaProductWrite;
  changedFields: string[];
  priceBefore?: number | null;
  priceAfter?: number | null;
}

export interface ImportPreview {
  changes: ImportChange[];
  unchanged: number;
  errors: ImportIssue[];
  warnings: ImportIssue[];
  missingColumns: string[];
}

const norm = (v: string) =>
  v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

const parseBool = (v: string, fallback: boolean): boolean | 'invalid' => {
  const n = norm(v);
  if (n === '') return fallback;
  if (['si', 's', 'yes', 'y', 'true', '1', 'x'].includes(n)) return true;
  if (['no', 'n', 'false', '0'].includes(n)) return false;
  return 'invalid';
};

const parseMoney = (v: string): number | null | 'invalid' => {
  const cleaned = v.replace(/[$\s]/g, '').replace(/,(?=\d{3}(\D|$))/g, '');
  if (cleaned === '') return null;
  const n = Number(cleaned.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 'invalid';
};

const splitList = (v: string) =>
  v
    .split(/[|,;]/)
    .map((s) => s.trim())
    .filter(Boolean);

function matchCategory(v: string): string | null {
  const n = norm(v);
  const hit = CATEGORIES.find((c) => c.id !== 'all' && (norm(c.id) === n || norm(c.label) === n));
  return hit ? hit.id : null;
}

function matchUnit(v: string): string | null {
  const n = norm(v);
  const hit = Object.values(UNIT_SCENES).find(
    (u) => u.id !== 'todos' && (norm(u.id) === n || norm(u.label) === n || norm(u.shortLabel) === n),
  );
  return hit ? hit.id : null;
}

const sameValue = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export function buildImportPreview(csvText: string, existing: CaProductRow[]): ImportPreview {
  const table = parseCsv(csvText);
  const preview: ImportPreview = { changes: [], unchanged: 0, errors: [], warnings: [], missingColumns: [] };
  if (table.length === 0) {
    preview.errors.push({ line: 1, sku: '', message: 'El archivo está vacío.' });
    return preview;
  }

  const header = table[0].map((h) => norm(h).replace(/\s+/g, '_'));
  const idx = (col: Column) => header.indexOf(col);
  for (const required of ['sku', 'nombre', 'categoria'] as Column[]) {
    if (idx(required) === -1) preview.missingColumns.push(required);
  }
  if (preview.missingColumns.length) return preview;

  const bySku = new Map(existing.map((r) => [norm(r.sku), r]));
  const seen = new Set<string>();
  const maxSort = existing.reduce((m, r) => Math.max(m, r.sort_order ?? 0), 0);
  let nextSort = maxSort;

  table.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (col: Column) => (idx(col) === -1 ? undefined : (cells[idx(col)] ?? '').trim());
    const has = (col: Column) => idx(col) !== -1;
    const sku = get('sku') ?? '';
    const err = (message: string) => preview.errors.push({ line, sku, message });
    const warn = (message: string) => preview.warnings.push({ line, sku, message });

    if (!sku) return err('Falta el SKU.');
    const skuKey = norm(sku);
    if (seen.has(skuKey)) return err('SKU repetido en el archivo.');
    seen.add(skuKey);

    const current = bySku.get(skuKey);
    const name = get('nombre') ?? '';
    if (!name) return err('Falta el nombre.');

    const category = matchCategory(get('categoria') ?? '');
    if (!category) return err(`Categoría "${get('categoria')}" no existe. Usa: ${CATEGORY_IDS.join(', ')}.`);

    let units = current?.units ?? [];
    if (has('unidades')) {
      const raw = splitList(get('unidades') ?? '');
      const mapped = raw.map(matchUnit);
      const bad = raw.filter((_, k) => !mapped[k]);
      if (bad.length) return err(`Unidad no válida: ${bad.join(', ')}. Usa: ${UNIT_IDS.join(', ')}.`);
      units = mapped as string[];
    }
    if (units.length === 0) warn('Sin unidades: no aparecerá al filtrar por tipo de unidad.');

    const price = has('precio') ? parseMoney(get('precio') ?? '') : current ? current.price : null;
    if (price === 'invalid') return err(`Precio "${get('precio')}" no es un número.`);
    const originalPrice = has('precio_anterior')
      ? parseMoney(get('precio_anterior') ?? '')
      : current?.original_price ?? null;
    if (originalPrice === 'invalid') return err(`Precio anterior "${get('precio_anterior')}" no es un número.`);
    const kitSavings = has('ahorro_kit') ? parseMoney(get('ahorro_kit') ?? '') : current?.kit_savings ?? null;
    if (kitSavings === 'invalid') return err(`Ahorro de kit "${get('ahorro_kit')}" no es un número.`);

    let badge = current?.badge ?? null;
    if (has('etiqueta')) {
      const raw = get('etiqueta') ?? '';
      const hit = BADGES.find((b) => norm(b) === norm(raw));
      if (raw && !hit) return err(`Etiqueta "${raw}" no válida. Usa: ${BADGES.join(', ')} o déjala vacía.`);
      badge = hit ?? null;
    }

    const brand = has('marca') ? get('marca') ?? '' : current?.brand ?? '';
    if (brand && !BRAND_NAMES.includes(brand)) {
      const hit = BRAND_NAMES.find((b) => norm(b) === norm(brand));
      if (!hit) warn(`Marca "${brand}" no está en la lista (${BRAND_NAMES.join(', ')}).`);
    }
    const brandFinal = BRAND_NAMES.find((b) => norm(b) === norm(brand)) ?? brand;

    let lightMode = current?.light_mode ?? 'amber';
    if (has('color_luz') && get('color_luz')) {
      const hit = LIGHT_MODES.find((m) => m === norm(get('color_luz') ?? ''));
      if (!hit) return err(`color_luz "${get('color_luz')}" no válido. Usa: ${LIGHT_MODES.join(', ')}.`);
      lightMode = hit;
    }

    const bools: Record<'agotado' | 'activo' | 'es_kit', boolean> = {
      agotado: current?.out_of_stock ?? false,
      activo: current?.active ?? true,
      es_kit: current?.is_kit ?? false,
    };
    for (const col of ['agotado', 'activo', 'es_kit'] as const) {
      if (!has(col)) continue;
      const v = parseBool(get(col) ?? '', bools[col]);
      if (v === 'invalid') return err(`"${col}" debe ser si o no.`);
      bools[col] = v;
    }

    const prevSpecs = (current?.specs ?? {}) as Partial<ProductSpecs>;
    const specField = (col: Column, prev: string | undefined) => (has(col) ? get(col) ?? '' : prev ?? '');
    const specs: Partial<ProductSpecs> = {
      voltage: specField('voltaje', prevSpecs.voltage),
      power: specField('potencia', prevSpecs.power),
      mounting: specField('montaje', prevSpecs.mounting),
      protection: specField('proteccion', prevSpecs.protection),
      warranty: specField('garantia', prevSpecs.warranty),
    };
    const decibels = specField('decibeles', prevSpecs.decibels);
    const dimensions = specField('dimensiones', prevSpecs.dimensions);
    if (decibels) specs.decibels = decibels;
    if (dimensions) specs.dimensions = dimensions;

    let sortOrder = current?.sort_order ?? (nextSort += 10);
    if (has('orden') && get('orden')) {
      const n = Number(get('orden'));
      if (!Number.isFinite(n)) return err(`"orden" debe ser un número.`);
      sortOrder = Math.round(n);
    }

    const row: CaProductWrite = {
      id: current?.id ?? slugFromSku(sku),
      sku: current?.sku ?? sku,
      name,
      short_description: has('descripcion_corta') ? get('descripcion_corta') ?? '' : current?.short_description ?? '',
      description: has('descripcion') ? get('descripcion') ?? '' : current?.description ?? '',
      category,
      units,
      brand: brandFinal,
      price,
      original_price: originalPrice,
      badge,
      out_of_stock: bools.agotado,
      active: bools.activo,
      light_mode: lightMode,
      images: current?.images ?? [],
      alt: has('texto_alternativo') ? get('texto_alternativo') || name : current?.alt || name,
      specs,
      is_kit: bools.es_kit,
      kit_includes: has('incluye_kit') ? splitList(get('incluye_kit') ?? '') : current?.kit_includes ?? [],
      kit_savings: kitSavings,
      sort_order: sortOrder,
    };

    if (!row.id) return err('El SKU no genera un identificador válido (usa letras y números).');
    if (row.price !== null && row.original_price !== null && Number(row.original_price) <= Number(row.price)) {
      warn('El precio anterior debería ser mayor que el precio actual para mostrarse como oferta.');
    }

    if (!current) {
      preview.changes.push({ line, kind: 'new', row, changedFields: [], priceAfter: row.price as number | null });
      return;
    }

    const changedFields = (Object.keys(row) as (keyof CaProductWrite)[]).filter((k) => {
      const before = k === 'price' || k === 'original_price' || k === 'kit_savings'
        ? (current[k] === null ? null : Number(current[k]))
        : current[k];
      return !sameValue(before, row[k]);
    });
    if (changedFields.length === 0) {
      preview.unchanged++;
      return;
    }
    preview.changes.push({
      line,
      kind: 'update',
      row,
      changedFields,
      priceBefore: current.price === null ? null : Number(current.price),
      priceAfter: row.price as number | null,
    });
  });

  return preview;
}

export const FIELD_LABELS: Partial<Record<keyof CaProductWrite, string>> = {
  name: 'nombre',
  short_description: 'descripción corta',
  description: 'descripción',
  category: 'categoría',
  units: 'unidades',
  brand: 'marca',
  price: 'precio',
  original_price: 'precio anterior',
  badge: 'etiqueta',
  out_of_stock: 'agotado',
  active: 'activo',
  light_mode: 'color de luz',
  alt: 'texto alternativo',
  specs: 'especificaciones',
  is_kit: 'kit',
  kit_includes: 'contenido del kit',
  kit_savings: 'ahorro del kit',
  sort_order: 'orden',
};

/** Empata nombres de archivo de fotos con SKUs: "CA-TRX-PRO.jpg", "ca-trx-pro-2.webp". */
export function matchPhotoToSku(fileName: string, skus: string[]): string | null {
  const base = norm(fileName.replace(/\.[a-z0-9]+$/i, ''));
  const bySlug = new Map(skus.map((s) => [slugFromSku(s), s]));
  const direct = bySlug.get(slugFromSku(base));
  if (direct) return direct;
  const withoutSuffix = base.replace(/[-_ ]\(?\d{1,2}\)?$/, '');
  return bySlug.get(slugFromSku(withoutSuffix)) ?? null;
}
