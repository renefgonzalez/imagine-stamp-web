import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, DatabaseZap, Eye, EyeOff, ImageOff, Pencil, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../config';
import { deleteProduct, fetchAllProductRows, seedDemoCatalog, updateProductFields } from '../lib/catalogApi';
import { resolveImage, type CaProductRow } from '../lib/productMapper';
import ProductForm from './ProductForm';
import { btnGhost, btnPrimary, ConfirmModal, errorText, inputCls, money, type Notify } from './ui';

const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export default function ProductsTab({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<CaProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState<'todos' | 'activos' | 'ocultos' | 'agotados' | 'cotizar'>('todos');
  const [editing, setEditing] = useState<CaProductRow | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<CaProductRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [seedOpen, setSeedOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await fetchAllProductRows());
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    return rows.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (status === 'activos' && !r.active) return false;
      if (status === 'ocultos' && r.active) return false;
      if (status === 'agotados' && !r.out_of_stock) return false;
      if (status === 'cotizar' && r.price !== null) return false;
      if (!q) return true;
      const hay = `${r.name} ${r.sku} ${r.brand}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return hay.includes(q);
    });
  }, [rows, query, category, status]);

  const patch = async (row: CaProductRow, fields: Partial<CaProductRow>, okText: string) => {
    const before = rows;
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, ...fields } : r))); // optimista
    try {
      await updateProductFields(row.id, fields);
      notify('ok', okText);
    } catch (e) {
      setRows(before);
      notify('error', errorText(e));
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await deleteProduct(toDelete.id);
      setRows((rs) => rs.filter((r) => r.id !== toDelete.id));
      notify('ok', `"${toDelete.name}" eliminado.`);
      setToDelete(null);
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const seed = async () => {
    setBusy(true);
    try {
      const n = await seedDemoCatalog();
      notify('ok', `${n} productos de ejemplo cargados.`);
      setSeedOpen(false);
      await load();
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const stats = useMemo(
    () => ({
      total: rows.length,
      activos: rows.filter((r) => r.active).length,
      cotizar: rows.filter((r) => r.price === null).length,
      agotados: rows.filter((r) => r.out_of_stock).length,
    }),
    [rows],
  );

  return (
    <section aria-labelledby="ca-products-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="ca-products-title" className="font-['Barlow_Condensed','Oswald',sans-serif] text-3xl font-bold uppercase tracking-wide">
            Productos y precios
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            {stats.total} productos · {stats.activos} visibles · {stats.cotizar} a cotizar · {stats.agotados} agotados
          </p>
        </div>
        <div className="flex gap-2">
          <button className={btnGhost} onClick={load} disabled={loading} aria-label="Recargar lista">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className={btnPrimary} onClick={() => setEditing('new')}>
            <Plus className="h-4 w-4" /> Nuevo producto
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative block">
          <span className="sr-only">Buscar producto</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input className={`${inputCls} pl-10`} placeholder="Buscar por nombre, SKU o marca" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtrar por categoría">
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filtrar por estado">
          <option value="todos">Todos los estados</option>
          <option value="activos">Visibles</option>
          <option value="ocultos">Ocultos</option>
          <option value="agotados">Agotados</option>
          <option value="cotizar">Sin precio (cotizar)</option>
        </select>
      </div>

      {/* Lista */}
      <div className="mt-5">
        {loading && rows.length === 0 ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/[0.04]" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 p-8 text-center">
            <DatabaseZap className="mx-auto h-10 w-10 text-[#FFB000]" />
            <p className="mt-3 font-semibold">Tu catálogo en la base de datos está vacío</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#94A3B8]">
              Mientras esté vacío, la página pública muestra los productos de ejemplo. Puedes cargarlos aquí para editarlos, o subir los tuyos con
              «Carga masiva (Excel)».
            </p>
            <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
              <button className={btnPrimary} onClick={() => setSeedOpen(true)}>
                <DatabaseZap className="h-4 w-4" /> Cargar productos de ejemplo
              </button>
              <button className={btnGhost} onClick={() => setEditing('new')}>
                <Plus className="h-4 w-4" /> Crear el primero
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-white/10 p-6 text-center text-sm text-[#94A3B8]">Ningún producto coincide con la búsqueda.</p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((r) => (
              <ProductRow
                key={r.id}
                row={r}
                onEdit={() => setEditing(r)}
                onDelete={() => setToDelete(r)}
                onPrice={(price) => patch(r, { price }, `Precio de "${r.name}" actualizado.`)}
                onToggleActive={() => patch(r, { active: !r.active }, r.active ? 'Producto oculto del catálogo.' : 'Producto visible en el catálogo.')}
                onToggleStock={() => patch(r, { out_of_stock: !r.out_of_stock }, r.out_of_stock ? 'Marcado como disponible.' : 'Marcado como agotado.')}
              />
            ))}
          </ul>
        )}
      </div>

      <ProductForm
        open={editing !== null}
        initial={editing === 'new' ? null : editing}
        existingSkus={rows.map((r) => r.sku)}
        nextSortOrder={rows.reduce((m, r) => Math.max(m, r.sort_order), 0) + 10}
        onClose={() => setEditing(null)}
        onSaved={async (msg) => {
          notify('ok', msg);
          setEditing(null);
          await load();
        }}
        notify={notify}
      />

      <ConfirmModal
        open={!!toDelete}
        title="Eliminar producto"
        message={
          <>
            ¿Eliminar <b className="text-white">{toDelete?.name}</b> ({toDelete?.sku})? Si solo quieres que no se vea, mejor usa «Ocultar».
          </>
        }
        confirmLabel="Eliminar"
        danger
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />

      <ConfirmModal
        open={seedOpen}
        title="Cargar productos de ejemplo"
        message="Se agregarán a la base los productos del demo con sus fotos y precios de ejemplo. Después podrás editarlos o borrarlos."
        confirmLabel="Cargar"
        busy={busy}
        onConfirm={seed}
        onClose={() => setSeedOpen(false)}
      />
    </section>
  );
}

function ProductRow({
  row,
  onEdit,
  onDelete,
  onPrice,
  onToggleActive,
  onToggleStock,
}: {
  row: CaProductRow;
  onEdit: () => void;
  onDelete: () => void;
  onPrice: (price: number | null) => void;
  onToggleActive: () => void;
  onToggleStock: () => void;
}) {
  const [editingPrice, setEditingPrice] = useState(false);
  const [draft, setDraft] = useState('');
  const img = row.images?.[0] ? resolveImage(row.images[0]) : '';

  const startPrice = () => {
    setDraft(row.price === null ? '' : String(Number(row.price)));
    setEditingPrice(true);
  };
  const savePrice = () => {
    const cleaned = draft.replace(/[$,\s]/g, '');
    const value = cleaned === '' ? null : Number(cleaned);
    if (value !== null && (!Number.isFinite(value) || value < 0)) return;
    setEditingPrice(false);
    const before = row.price === null ? null : Number(row.price);
    if (value !== before) onPrice(value);
  };

  return (
    <li
      className={`flex flex-wrap items-center gap-3 rounded-2xl border p-3 transition sm:flex-nowrap sm:gap-4 ${
        row.active ? 'border-white/10 bg-[#0E1218]' : 'border-white/5 bg-[#0E1218]/50 opacity-70'
      }`}
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#07090D] ring-1 ring-white/10 sm:h-20 sm:w-20">
        {img ? (
          <img src={img} alt={row.alt || row.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#475569]">
            <ImageOff className="h-6 w-6" aria-label="Sin foto" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 basis-[calc(100%-5rem)] sm:basis-auto">
        <p className="truncate font-semibold">{row.name}</p>
        <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
          {row.sku} · {row.brand} · {categoryLabel(row.category)}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {!row.active && <Chip tone="muted">Oculto</Chip>}
          {row.out_of_stock && <Chip tone="red">Agotado</Chip>}
          {row.badge && <Chip tone="amber">{row.badge}</Chip>}
          {(row.images?.length ?? 0) === 0 && <Chip tone="muted">Sin foto</Chip>}
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-2 border-t border-white/5 pt-2 sm:w-auto sm:shrink-0 sm:border-0 sm:pt-0">
      {/* Precio editable en línea */}
      <div className="w-40 shrink-0 text-left sm:text-right">
        {editingPrice ? (
          <div className="flex items-center gap-1">
            <input
              autoFocus
              inputMode="decimal"
              aria-label={`Precio de ${row.name}`}
              placeholder="Vacío = Cotizar"
              className="w-full rounded-lg border border-[#FFB000] bg-[#07090D] px-2 py-2 text-right text-sm outline-none"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') savePrice();
                if (e.key === 'Escape') setEditingPrice(false);
              }}
            />
            <button onClick={savePrice} className="rounded-lg p-2 text-emerald-400 hover:bg-white/5" aria-label="Guardar precio">
              <Check className="h-4 w-4" />
            </button>
            <button onClick={() => setEditingPrice(false)} className="rounded-lg p-2 text-[#94A3B8] hover:bg-white/5" aria-label="Cancelar">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={startPrice}
            className="group w-full rounded-lg px-2 py-1.5 text-right hover:bg-white/5"
            aria-label={`Cambiar precio de ${row.name}`}
          >
            <span className={`block text-base font-bold tabular-nums ${row.price === null ? 'text-[#FFB000]' : 'text-white'}`}>{money(row.price)}</span>
            {row.original_price !== null && row.original_price !== undefined && (
              <span className="block text-xs text-[#64748B] line-through tabular-nums">{money(row.original_price)}</span>
            )}
            <span className="block text-[11px] text-[#64748B] group-hover:text-[#FFB000]">Toca para cambiar</span>
          </button>
        )}
      </div>

      <div className="flex shrink-0 gap-1">
        <IconBtn label={row.active ? 'Ocultar del catálogo' : 'Mostrar en catálogo'} onClick={onToggleActive}>
          {row.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </IconBtn>
        <IconBtn label={row.out_of_stock ? 'Marcar disponible' : 'Marcar agotado'} onClick={onToggleStock} active={row.out_of_stock}>
          <span className="text-[11px] font-bold">AG</span>
        </IconBtn>
        <IconBtn label="Editar producto" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
        </IconBtn>
        <IconBtn label="Eliminar producto" onClick={onDelete} danger>
          <Trash2 className="h-4 w-4" />
        </IconBtn>
      </div>
      </div>
    </li>
  );
}

function IconBtn({
  label,
  onClick,
  children,
  danger = false,
  active = false,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
        danger
          ? 'border-white/10 text-[#94A3B8] hover:border-[#E5202E]/50 hover:text-[#E5202E]'
          : active
            ? 'border-[#E5202E]/40 bg-[#E5202E]/10 text-[#FCA5A5]'
            : 'border-white/10 text-[#94A3B8] hover:border-[#FFB000]/50 hover:text-[#FFB000]'
      }`}
    >
      {children}
    </button>
  );
}

function Chip({ tone, children }: { tone: 'muted' | 'red' | 'amber'; children: React.ReactNode }) {
  const cls =
    tone === 'red' ? 'bg-[#E5202E]/15 text-[#FCA5A5]' : tone === 'amber' ? 'bg-[#FFB000]/15 text-[#FFB000]' : 'bg-white/[0.06] text-[#94A3B8]';
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{children}</span>;
}
