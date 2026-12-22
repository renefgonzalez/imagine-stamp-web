import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import type { ProductSpecs } from '../types';
import { BRANDS, CATEGORIES, UNIT_SCENES } from '../config';
import { upsertProductRows, uploadProductImage } from '../lib/catalogApi';
import { resolveImage, slugFromSku, type CaProductRow, type CaProductWrite } from '../lib/productMapper';
import { btnGhost, btnPrimary, errorText, inputCls, labelCls, Modal, type Notify } from './ui';

const LIGHT_MODES: { id: string; label: string }[] = [
  { id: 'red-blue', label: 'Rojo / azul (patrulla)' },
  { id: 'red', label: 'Rojo (ambulancia, bomberos)' },
  { id: 'red-white', label: 'Rojo / blanco' },
  { id: 'amber', label: 'Ámbar (grúa, montacargas)' },
  { id: 'blue', label: 'Azul' },
];
const BADGES = ['', 'Más vendido', 'Nuevo', 'Oferta'];
const UNITS = Object.values(UNIT_SCENES).filter((u) => u.id !== 'todos');

interface Draft {
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  units: string[];
  brand: string;
  price: string;
  originalPrice: string;
  badge: string;
  outOfStock: boolean;
  active: boolean;
  lightMode: string;
  images: string[];
  alt: string;
  specs: ProductSpecs;
  isKit: boolean;
  kitIncludes: string;
  kitSavings: string;
}

const numStr = (v: number | string | null | undefined) => (v === null || v === undefined ? '' : String(Number(v)));

function toDraft(row: CaProductRow | null): Draft {
  const specs = (row?.specs ?? {}) as Partial<ProductSpecs>;
  return {
    sku: row?.sku ?? '',
    name: row?.name ?? '',
    shortDescription: row?.short_description ?? '',
    description: row?.description ?? '',
    category: row?.category ?? 'torretas',
    units: row?.units ?? [],
    brand: row?.brand ?? BRANDS[0].name,
    price: numStr(row?.price),
    originalPrice: numStr(row?.original_price),
    badge: row?.badge ?? '',
    outOfStock: row?.out_of_stock ?? false,
    active: row?.active ?? true,
    lightMode: row?.light_mode ?? 'red-blue',
    images: row?.images ?? [],
    alt: row?.alt ?? '',
    specs: {
      voltage: specs.voltage ?? '',
      power: specs.power ?? '',
      decibels: specs.decibels ?? '',
      mounting: specs.mounting ?? '',
      protection: specs.protection ?? '',
      warranty: specs.warranty ?? '',
      dimensions: specs.dimensions ?? '',
    },
    isKit: row?.is_kit ?? false,
    kitIncludes: (row?.kit_includes ?? []).join('\n'),
    kitSavings: numStr(row?.kit_savings),
  };
}

const parseMoney = (v: string): number | null | 'invalid' => {
  const c = v.replace(/[$,\s]/g, '');
  if (c === '') return null;
  const n = Number(c);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 'invalid';
};

export default function ProductForm({
  open,
  initial,
  existingSkus,
  nextSortOrder,
  onClose,
  onSaved,
  notify,
}: {
  open: boolean;
  initial: CaProductRow | null;
  existingSkus: string[];
  nextSortOrder: number;
  onClose: () => void;
  onSaved: (msg: string) => void | Promise<void>;
  notify: Notify;
}) {
  const [d, setD] = useState<Draft>(() => toDraft(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setD(toDraft(initial));
      setErrors({});
    }
  }, [open, initial]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setSpec = (k: keyof ProductSpecs, v: string) => setD((x) => ({ ...x, specs: { ...x.specs, [k]: v } }));

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    if (!d.sku.trim()) {
      setErrors((e) => ({ ...e, sku: 'Escribe el SKU antes de subir fotos.' }));
      return;
    }
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    setUploading((n) => n + list.length);
    for (const file of list) {
      try {
        const url = await uploadProductImage(file, d.sku);
        setD((x) => ({ ...x, images: [...x.images, url] }));
      } catch (e) {
        notify('error', `${file.name}: ${errorText(e)}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const moveImage = (i: number, dir: -1 | 1) =>
    setD((x) => {
      const imgs = [...x.images];
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return x;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...x, images: imgs };
    });

  const save = async () => {
    const e: Record<string, string> = {};
    const sku = d.sku.trim();
    if (!sku) e.sku = 'Obligatorio.';
    else if (!slugFromSku(sku)) e.sku = 'Usa letras y números.';
    else if (!initial && existingSkus.some((s) => s.toLowerCase() === sku.toLowerCase())) e.sku = 'Ya existe un producto con ese SKU.';
    if (!d.name.trim()) e.name = 'Obligatorio.';
    if (d.units.length === 0) e.units = 'Elige al menos una unidad.';
    const price = parseMoney(d.price);
    const originalPrice = parseMoney(d.originalPrice);
    const kitSavings = parseMoney(d.kitSavings);
    if (price === 'invalid') e.price = 'Solo números (ej. 2450).';
    if (originalPrice === 'invalid') e.originalPrice = 'Solo números.';
    else if (typeof originalPrice === 'number' && price === null)
      e.originalPrice = 'Sin precio (Cotizar) no se puede tachar: pon el precio o quita el tachado.';
    else if (typeof originalPrice === 'number' && typeof price === 'number' && originalPrice <= price)
      e.originalPrice = 'Debe ser mayor que el precio actual.';
    if (kitSavings === 'invalid') e.kitSavings = 'Solo números.';
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    const specs: Partial<ProductSpecs> = { ...d.specs };
    if (!specs.decibels) delete specs.decibels;
    if (!specs.dimensions) delete specs.dimensions;

    const row: CaProductWrite = {
      id: initial?.id ?? slugFromSku(sku),
      sku: initial?.sku ?? sku,
      name: d.name.trim(),
      short_description: d.shortDescription.trim(),
      description: d.description.trim(),
      category: d.category,
      units: d.units,
      brand: d.brand,
      price: price as number | null,
      original_price: originalPrice as number | null,
      badge: d.badge || null,
      out_of_stock: d.outOfStock,
      active: d.active,
      light_mode: d.lightMode,
      images: d.images,
      alt: d.alt.trim() || d.name.trim(),
      specs,
      is_kit: d.isKit,
      kit_includes: d.isKit
        ? d.kitIncludes
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      kit_savings: d.isKit ? (kitSavings as number | null) : null,
      sort_order: initial?.sort_order ?? nextSortOrder,
    };

    setSaving(true);
    try {
      await upsertProductRows([row]);
      await onSaved(initial ? 'Cambios guardados.' : `"${row.name}" creado.`);
    } catch (err) {
      notify('error', errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-[#FCA5A5]">{errors[k]}</p>;

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar producto' : 'Nuevo producto'} wide>
      <div className="space-y-6">
        {/* Básicos */}
        <Group title="Datos principales">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SKU / Modelo" id="f-sku">
              <input
                id="f-sku"
                className={inputCls}
                value={d.sku}
                disabled={!!initial}
                onChange={(e) => set('sku', e.target.value)}
                placeholder="CA-TRX-PRO"
              />
              {initial && <p className="mt-1 text-xs text-[#64748B]">El SKU no se cambia: es la llave para la carga masiva.</p>}
              {err('sku')}
            </Field>
            <Field label="Nombre" id="f-name">
              <input id="f-name" className={inputCls} value={d.name} onChange={(e) => set('name', e.target.value)} />
              {err('name')}
            </Field>
            <Field label="Categoría" id="f-cat">
              <select id="f-cat" className={inputCls} value={d.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Marca" id="f-brand">
              <select id="f-brand" className={inputCls} value={d.brand} onChange={(e) => set('brand', e.target.value)}>
                {BRANDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
                {!BRANDS.some((b) => b.name === d.brand) && d.brand && <option value={d.brand}>{d.brand}</option>}
              </select>
            </Field>
          </div>
          <fieldset className="mt-4">
            <legend className={labelCls}>Para qué unidades</legend>
            <div className="flex flex-wrap gap-2">
              {UNITS.map((u) => {
                const on = d.units.includes(u.id);
                return (
                  <button
                    type="button"
                    key={u.id}
                    aria-pressed={on}
                    onClick={() => set('units', on ? d.units.filter((x) => x !== u.id) : [...d.units, u.id])}
                    className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold transition ${
                      on ? 'border-[#FFB000] bg-[#FFB000]/15 text-[#FFB000]' : 'border-white/10 text-[#94A3B8] hover:border-white/30'
                    }`}
                  >
                    {u.shortLabel}
                  </button>
                );
              })}
            </div>
            {err('units')}
          </fieldset>
        </Group>

        {/* Precio */}
        <Group title="Precio y estado">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Precio (vacío = Cotizar)" id="f-price">
              <input id="f-price" inputMode="decimal" className={inputCls} value={d.price} onChange={(e) => set('price', e.target.value)} placeholder="Cotizar" />
              {err('price')}
            </Field>
            <Field label="Precio tachado (antes)" id="f-oprice">
              <div className="flex gap-2">
                <input
                  id="f-oprice"
                  inputMode="decimal"
                  className={inputCls}
                  value={d.originalPrice}
                  onChange={(e) => set('originalPrice', e.target.value)}
                  placeholder="Sin tachado"
                />
                {d.originalPrice && (
                  <button type="button" className={`${btnGhost} shrink-0 px-3`} onClick={() => set('originalPrice', '')} aria-label="Quitar precio tachado">
                    Quitar
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-[#64748B]">Se muestra rayado arriba del precio. Vacío = no se raya nada.</p>
              {err('originalPrice')}
            </Field>
            <Field label="Etiqueta" id="f-badge">
              <select id="f-badge" className={inputCls} value={d.badge} onChange={(e) => set('badge', e.target.value)}>
                {BADGES.map((b) => (
                  <option key={b} value={b}>
                    {b || 'Sin etiqueta'}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            <Toggle label="Visible en el catálogo" checked={d.active} onChange={(v) => set('active', v)} />
            <Toggle label="Agotado" checked={d.outOfStock} onChange={(v) => set('outOfStock', v)} />
          </div>
        </Group>

        {/* Fotos */}
        <Group title="Fotos">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {d.images.map((src, i) => (
              <div key={src + i} className="group relative aspect-square overflow-hidden rounded-xl bg-[#07090D] ring-1 ring-white/10">
                <img src={resolveImage(src)} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-[#FFB000] px-1.5 text-[10px] font-bold text-black">PRINCIPAL</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 p-1">
                  <button type="button" onClick={() => moveImage(i, -1)} aria-label="Mover a la izquierda" className="rounded p-1.5 text-white hover:bg-white/10">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => set('images', d.images.filter((_, k) => k !== i))}
                    aria-label="Quitar foto"
                    className="rounded p-1.5 text-[#FCA5A5] hover:bg-white/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => moveImage(i, 1)} aria-label="Mover a la derecha" className="rounded p-1.5 text-white hover:bg-white/10">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {Array.from({ length: uploading }).map((_, i) => (
              <div key={`up-${i}`} className="flex aspect-square items-center justify-center rounded-xl bg-white/[0.04]">
                <Loader2 className="h-6 w-6 animate-spin text-[#FFB000]" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-white/15 text-xs text-[#94A3B8] transition hover:border-[#FFB000] hover:text-[#FFB000]"
            >
              <ImagePlus className="h-6 w-6" />
              Agregar
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addPhotos(e.target.files)} />
          <p className="mt-2 text-xs text-[#64748B]">Se comprimen solas antes de subir. La primera es la principal.</p>
          <div className="mt-3">
            <Field label="Texto alternativo (para Google y accesibilidad)" id="f-alt">
              <input id="f-alt" className={inputCls} value={d.alt} onChange={(e) => set('alt', e.target.value)} placeholder={d.name || 'Ej. Torreta LED rojo/azul para patrulla'} />
            </Field>
          </div>
        </Group>

        {/* Descripción */}
        <Group title="Descripción">
          <Field label="Descripción corta (tarjeta)" id="f-short">
            <input id="f-short" className={inputCls} value={d.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} />
          </Field>
          <div className="mt-4">
            <Field label="Descripción completa (ficha)" id="f-desc">
              <textarea id="f-desc" rows={4} className={inputCls} value={d.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Color de las luces (efecto en la tarjeta)" id="f-light">
              <select id="f-light" className={inputCls} value={d.lightMode} onChange={(e) => set('lightMode', e.target.value)}>
                {LIGHT_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Group>

        {/* Especificaciones */}
        <Group title="Especificaciones">
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ['voltage', 'Voltaje', '12–24 VDC'],
                ['power', 'Potencia', '100 W'],
                ['decibels', 'Decibeles (opcional)', '115 dB'],
                ['mounting', 'Montaje', 'Magnético / fijo'],
                ['protection', 'Protección', 'IP67'],
                ['warranty', 'Garantía', '5 años'],
                ['dimensions', 'Medidas (opcional)', '120 × 30 × 7 cm'],
              ] as const
            ).map(([k, label, ph]) => (
              <Field key={k} label={label} id={`f-${k}`}>
                <input id={`f-${k}`} className={inputCls} value={d.specs[k] ?? ''} onChange={(e) => setSpec(k, e.target.value)} placeholder={ph} />
              </Field>
            ))}
          </div>
        </Group>

        {/* Kit */}
        <Group title="Kit">
          <Toggle label="Este producto es un kit" checked={d.isKit} onChange={(v) => set('isKit', v)} />
          {d.isKit && (
            <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr]">
              <Field label="Qué incluye (uno por renglón)" id="f-kit">
                <textarea id="f-kit" rows={4} className={inputCls} value={d.kitIncludes} onChange={(e) => set('kitIncludes', e.target.value)} />
              </Field>
              <Field label="Ahorro del kit ($)" id="f-ksave">
                <input id="f-ksave" inputMode="decimal" className={inputCls} value={d.kitSavings} onChange={(e) => set('kitSavings', e.target.value)} />
                {err('kitSavings')}
              </Field>
            </div>
          )}
        </Group>

        <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-col-reverse gap-2 border-t border-white/10 bg-[#0E1218] px-5 py-4 sm:flex-row sm:justify-end">
          <button className={btnGhost} onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button className={btnPrimary} onClick={save} disabled={saving || uploading > 0}>
            {saving ? 'Guardando…' : uploading > 0 ? 'Subiendo fotos…' : initial ? 'Guardar cambios' : 'Crear producto'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#FFB000]">{title}</h3>
      {children}
    </section>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
      <span className="relative inline-flex">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-white/10 transition peer-checked:bg-[#FFB000] peer-focus-visible:ring-2 peer-focus-visible:ring-[#FFB000]/50" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5" />
      </span>
      {label}
    </label>
  );
}
