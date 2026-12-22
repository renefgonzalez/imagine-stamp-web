import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileQuestion,
  FileSpreadsheet,
  HardDrive,
  History,
  ImagePlus,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { formatBytes } from '../lib/webpImage';
import {
  createBackup,
  deleteUnusedImages,
  getImageStorageReport,
  type StorageReport,
  fetchAllProductRows,
  listBackups,
  restoreBackup,
  updateProductFields,
  upsertProductRows,
  uploadProductImage,
  type ImportBackup,
} from '../lib/catalogApi';
import { buildImportPreview, COLUMNS, FIELD_LABELS, helpText, matchPhotoToSku, rowsToCsv, toCsv, type ImportPreview } from '../lib/bulkImport';
import type { CaProductRow } from '../lib/productMapper';
import { btnGhost, btnPrimary, ConfirmModal, errorText, money, type Notify } from './ui';

const download = (name: string, content: string, type = 'text/csv;charset=utf-8') => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const today = () => new Date().toISOString().slice(0, 10);

export default function BulkTab({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<CaProductRow[]>([]);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [fileName, setFileName] = useState('');
  const [applying, setApplying] = useState(false);
  const [backups, setBackups] = useState<ImportBackup[]>([]);
  const [restoreTarget, setRestoreTarget] = useState<ImportBackup | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const csvRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    try {
      const [r, b] = await Promise.all([fetchAllProductRows(), listBackups()]);
      setRows(r);
      setBackups(b);
    } catch (e) {
      notify('error', errorText(e));
    }
  }, [notify]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ─── Exportar ──────────────────────────────────────────────────────────────
  const exportCurrent = () => {
    download(`codigo-ambar-productos-${today()}.csv`, rowsToCsv(rows));
    notify('ok', `Descargados ${rows.length} productos. Ábrelo con Excel.`);
  };
  const exportTemplate = () => {
    const example = [
      'CA-EJEMPLO-01', 'Torreta LED de ejemplo 120 cm', 'torretas', 'patrulla|seguridad', 'Whelen', '4850', '', 'Nuevo', 'no', 'si',
      'Torreta de bajo perfil, 18 módulos', 'Descripción completa del producto', '12–24 VDC', '120 W', '', 'Fijo con kit de montaje',
      'IP67', '5 años', '120 × 30 × 7 cm', 'red-blue', 'no', '', '', 'Torreta LED rojo/azul para patrulla', '10',
    ];
    download('plantilla-productos-codigo-ambar.csv', toCsv([[...COLUMNS], example]));
  };
  const exportHelp = () => download('instrucciones-plantilla.txt', '\uFEFF' + helpText(), 'text/plain;charset=utf-8');

  // ─── Importar ──────────────────────────────────────────────────────────────
  const readCsv = async (file: File | undefined) => {
    if (!file) return;
    if (/\.xlsx?$/i.test(file.name)) {
      notify('error', 'Ese es un archivo de Excel (.xlsx). En Excel ve a Archivo → Guardar como → "CSV UTF-8" y sube ese.');
      return;
    }
    try {
      const fresh = await fetchAllProductRows();
      setRows(fresh);
      const text = await readTextSmart(file);
      setFileName(file.name);
      setPreview(buildImportPreview(text, fresh));
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      if (csvRef.current) csvRef.current.value = '';
    }
  };

  const apply = async () => {
    if (!preview || preview.changes.length === 0) return;
    setApplying(true);
    try {
      await createBackup(`Antes de cargar ${fileName}`);
      await upsertProductRows(preview.changes.map((c) => c.row));
      const nNew = preview.changes.filter((c) => c.kind === 'new').length;
      notify('ok', `Listo: ${nNew} nuevos y ${preview.changes.length - nNew} actualizados. Se guardó un respaldo.`);
      setPreview(null);
      await refresh();
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setApplying(false);
    }
  };

  const doRestore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      const n = await restoreBackup(restoreTarget.id);
      notify('ok', `Catálogo restaurado (${n} productos).`);
      setRestoreTarget(null);
      await refresh();
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-3xl font-bold uppercase tracking-wide">Carga masiva</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#94A3B8]">
          Cambia muchos precios o da de alta muchos productos de una vez con Excel. Se empata por <b className="text-white">SKU</b>: los que
          existen se actualizan, los nuevos se crean y los que no vengan en el archivo se quedan igual.
        </p>
      </header>

      {/* Paso 1 */}
      <Step n={1} title="Descarga tu lista en Excel">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button className={btnPrimary} onClick={exportCurrent} disabled={rows.length === 0}>
            <Download className="h-4 w-4" /> Mis productos actuales ({rows.length})
          </button>
          <button className={btnGhost} onClick={exportTemplate}>
            <FileSpreadsheet className="h-4 w-4" /> Plantilla vacía
          </button>
          <button className={btnGhost} onClick={exportHelp}>
            <FileQuestion className="h-4 w-4" /> Instrucciones
          </button>
        </div>
        <p className="mt-2 text-xs text-[#64748B]">
          Edita en Excel y guarda con <b>Archivo → Guardar como → "CSV UTF-8 (delimitado por comas)"</b>. Precio vacío = «Cotizar».
        </p>
      </Step>

      {/* Paso 2 */}
      <Step n={2} title="Sube el archivo y revisa los cambios antes de aplicarlos">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            readCsv(e.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragOver ? 'border-[#FFB000] bg-[#FFB000]/5' : 'border-white/15 hover:border-white/30'
          }`}
        >
          <Upload className="h-8 w-8 text-[#FFB000]" />
          <span className="font-semibold">Arrastra aquí tu archivo CSV o toca para elegirlo</span>
          <span className="text-xs text-[#64748B]">Todavía no se guarda nada: primero verás la vista previa.</span>
          <input ref={csvRef} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => readCsv(e.target.files?.[0])} />
        </label>

        {preview && <PreviewPanel preview={preview} fileName={fileName} applying={applying} onApply={apply} onCancel={() => setPreview(null)} />}
      </Step>

      {/* Fotos en lote */}
      <Step n={3} title="Fotos en lote (opcional)">
        <BulkPhotos rows={rows} notify={notify} onDone={refresh} />
      </Step>

      {/* Respaldos */}
      <section className="rounded-3xl border border-white/10 bg-[#0E1218] p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <History className="h-5 w-5 text-[#FFB000]" /> Respaldos automáticos
        </h2>
        <p className="mt-1 text-sm text-[#94A3B8]">Antes de cada carga se guarda una copia. Si algo salió mal, regresa el catálogo a como estaba.</p>
        {backups.length === 0 ? (
          <p className="mt-3 text-sm text-[#64748B]">Aún no hay respaldos.</p>
        ) : (
          <ul className="mt-3 divide-y divide-white/5">
            {backups.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-medium">{b.note || 'Respaldo'}</p>
                  <p className="text-xs text-[#64748B]">
                    {new Date(b.created_at).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })} · {b.row_count} productos
                  </p>
                </div>
                <button className={`${btnGhost} min-h-10`} onClick={() => setRestoreTarget(b)}>
                  <RotateCcw className="h-4 w-4" /> Restaurar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <StorageCard notify={notify} />

      <ConfirmModal
        open={!!restoreTarget}
        title="Restaurar respaldo"
        message={
          <>
            El catálogo quedará exactamente como estaba el{' '}
            <b className="text-white">{restoreTarget && new Date(restoreTarget.created_at).toLocaleString('es-MX')}</b> ({restoreTarget?.row_count}{' '}
            productos). Los productos creados después se eliminarán. Antes se guarda otro respaldo del estado actual.
          </>
        }
        confirmLabel="Restaurar"
        busy={restoring}
        onConfirm={doRestore}
        onClose={() => setRestoreTarget(null)}
      />
    </div>
  );
}

/** Espacio de fotos usado en el plan gratuito (1 GB) y limpieza de fotos que ya no usa nadie. */
function StorageCard({ notify }: { notify: Notify }) {
  const [report, setReport] = useState<StorageReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const check = async () => {
    setBusy(true);
    try {
      setReport(await getImageStorageReport());
    } catch (err) {
      notify('error', errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const clean = async () => {
    if (!report) return;
    setBusy(true);
    try {
      await deleteUnusedImages(report.unused);
      notify('ok', `Se liberaron ${formatBytes(report.unusedBytes)}.`);
      setConfirm(false);
      setReport(await getImageStorageReport());
    } catch (err) {
      notify('error', errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const pct = report ? Math.min(100, (report.bytes / FREE_STORAGE_BYTES) * 100) : 0;

  return (
    <section className="rounded-3xl border border-white/10 bg-[#0E1218] p-5">
      <h2 className="flex items-center gap-2 font-semibold">
        <HardDrive className="h-5 w-5 text-[#FFB000]" /> Espacio de fotos
      </h2>
      <p className="mt-1 text-sm text-[#94A3B8]">
        Las fotos se guardan en WebP (ligeras). Aquí ves cuánto ocupan y puedes borrar las que ya no usa ningún producto.
      </p>
      {report && (
        <div className="mt-3 space-y-2 text-sm">
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[#FFB000]" style={{ width: `${Math.max(pct, 1)}%` }} />
          </div>
          <p>
            <b>{formatBytes(report.bytes)}</b> de 1 GB gratis · {report.files} fotos
          </p>
          <p className="text-[#94A3B8]">
            {report.unused.length ? (
              <>
                <b className="text-white">{report.unused.length}</b> fotos sin usar ({formatBytes(report.unusedBytes)})
              </>
            ) : (
              'No hay fotos sin usar.'
            )}
          </p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={btnGhost} onClick={check} disabled={busy}>
          {busy && !confirm ? <Loader2 className="h-4 w-4 animate-spin" /> : <HardDrive className="h-4 w-4" />} Revisar espacio
        </button>
        {report && report.unused.length > 0 && (
          <button className={btnGhost} onClick={() => setConfirm(true)} disabled={busy}>
            <Trash2 className="h-4 w-4" /> Borrar fotos sin usar
          </button>
        )}
      </div>
      <ConfirmModal
        open={confirm}
        title="Borrar fotos sin usar"
        message={
          <>
            Se borrarán <b className="text-white">{report?.unused.length}</b> fotos que no aparecen en ningún producto ni en los respaldos. No se puede
            deshacer.
          </>
        }
        confirmLabel="Borrar"
        busy={busy}
        onConfirm={clean}
        onClose={() => setConfirm(false)}
      />
    </section>
  );
}

const FREE_STORAGE_BYTES = 1024 * 1024 * 1024;

/** Lee UTF-8; si trae caracteres rotos (CSV "normal" de Excel en Windows), reintenta como Windows-1252. */
async function readTextSmart(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const utf8 = new TextDecoder('utf-8').decode(buf);
  if (!utf8.includes('\uFFFD')) return utf8;
  try {
    return new TextDecoder('windows-1252').decode(buf);
  } catch {
    return utf8;
  }
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-[#0E1218] p-5">
      <h2 className="mb-4 flex items-center gap-3 font-semibold">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFB000] text-sm font-bold text-black">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function PreviewPanel({
  preview,
  fileName,
  applying,
  onApply,
  onCancel,
}: {
  preview: ImportPreview;
  fileName: string;
  applying: boolean;
  onApply: () => void;
  onCancel: () => void;
}) {
  const nNew = preview.changes.filter((c) => c.kind === 'new').length;
  const nUpd = preview.changes.length - nNew;

  if (preview.missingColumns.length) {
    return (
      <div className="mt-4 rounded-2xl border border-[#E5202E]/30 bg-[#E5202E]/10 p-4 text-sm" role="alert">
        <p className="font-semibold text-[#FCA5A5]">Al archivo le faltan columnas obligatorias: {preview.missingColumns.join(', ')}</p>
        <p className="mt-1 text-[#CBD5E1]">Descarga la plantilla y no cambies los encabezados de la primera fila.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      <p className="text-sm text-[#94A3B8]">
        Vista previa de <b className="text-white">{fileName}</b>
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Nuevos" value={nNew} tone="text-emerald-400" />
        <Stat label="Actualizados" value={nUpd} tone="text-[#FFB000]" />
        <Stat label="Sin cambios" value={preview.unchanged} tone="text-[#94A3B8]" />
        <Stat label="Con error" value={preview.errors.length} tone={preview.errors.length ? 'text-[#E5202E]' : 'text-[#94A3B8]'} />
      </div>

      {preview.errors.length > 0 && (
        <IssueList
          icon={<XCircle className="h-4 w-4 text-[#E5202E]" />}
          title={`Renglones que NO se cargarán (${preview.errors.length})`}
          items={preview.errors}
          tone="border-[#E5202E]/30 bg-[#E5202E]/5"
        />
      )}
      {preview.warnings.length > 0 && (
        <IssueList
          icon={<AlertTriangle className="h-4 w-4 text-[#FFB000]" />}
          title={`Avisos (se cargan de todos modos) (${preview.warnings.length})`}
          items={preview.warnings}
          tone="border-[#FFB000]/25 bg-[#FFB000]/5"
        />
      )}

      {preview.changes.length > 0 && (
        <div className="max-h-80 overflow-y-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-[#141A22] text-xs uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="px-3 py-2">Renglón</th>
                <th className="px-3 py-2">Producto</th>
                <th className="px-3 py-2">Cambio</th>
                <th className="px-3 py-2 text-right">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {preview.changes.map((c) => (
                <tr key={c.row.id}>
                  <td className="px-3 py-2 text-[#64748B]">{c.line}</td>
                  <td className="px-3 py-2">
                    <p className="font-medium">{c.row.name}</p>
                    <p className="text-xs text-[#64748B]">{c.row.sku}</p>
                  </td>
                  <td className="px-3 py-2 text-xs">
                    {c.kind === 'new' ? (
                      <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300">Nuevo</span>
                    ) : (
                      <span className="text-[#CBD5E1]">{c.changedFields.map((f) => FIELD_LABELS[f] ?? f).join(', ')}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                    {c.kind === 'update' && c.changedFields.includes('price') ? (
                      <span className="inline-flex items-center gap-1">
                        <span className="text-[#64748B] line-through">{money(c.priceBefore ?? null)}</span>
                        <ArrowRight className="h-3 w-3 text-[#64748B]" />
                        <b className="text-[#FFB000]">{money(c.priceAfter ?? null)}</b>
                      </span>
                    ) : (
                      money(c.row.price)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button className={btnGhost} onClick={onCancel} disabled={applying}>
          Cancelar
        </button>
        <button className={btnPrimary} onClick={onApply} disabled={applying || preview.changes.length === 0}>
          {applying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Aplicando…
            </>
          ) : preview.changes.length === 0 ? (
            'No hay cambios que aplicar'
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" /> Aplicar {preview.changes.length} cambios
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#07090D] p-3 text-center">
      <p className={`text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
      <p className="text-xs text-[#94A3B8]">{label}</p>
    </div>
  );
}

function IssueList({
  icon,
  title,
  items,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  items: { line: number; sku: string; message: string }[];
  tone: string;
}) {
  return (
    <details className={`rounded-2xl border p-3 text-sm ${tone}`} open={items.length <= 8}>
      <summary className="flex cursor-pointer items-center gap-2 font-semibold">
        {icon}
        {title}
      </summary>
      <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-[#CBD5E1]">
        {items.map((it, i) => (
          <li key={i}>
            <span className="text-[#64748B]">Renglón {it.line}</span>
            {it.sku && <span className="text-[#94A3B8]"> · {it.sku}</span>} — {it.message}
          </li>
        ))}
      </ul>
    </details>
  );
}

// ─── Fotos en lote ─────────────────────────────────────────────────────────────

interface PhotoJob {
  file: File;
  sku: string | null;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

function BulkPhotos({ rows, notify, onDone }: { rows: CaProductRow[]; notify: Notify; onDone: () => Promise<void> }) {
  const [jobs, setJobs] = useState<PhotoJob[]>([]);
  const [replace, setReplace] = useState(false);
  const [running, setRunning] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (files: FileList | null) => {
    if (!files) return;
    const skus = rows.map((r) => r.sku);
    const list = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }))
      .map<PhotoJob>((file) => ({ file, sku: matchPhotoToSku(file.name, skus), status: 'pending' }));
    setJobs(list);
    if (inputRef.current) inputRef.current.value = '';
  };

  const matched = jobs.filter((j) => j.sku);
  const unmatched = jobs.filter((j) => !j.sku);

  const run = async () => {
    setRunning(true);
    const bySku = new Map(rows.map((r) => [r.sku, r]));
    const uploaded = new Map<string, string[]>();
    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i];
      if (!job.sku) continue;
      setJobs((js) => js.map((j, k) => (k === i ? { ...j, status: 'uploading' } : j)));
      try {
        const url = await uploadProductImage(job.file, job.sku);
        uploaded.set(job.sku, [...(uploaded.get(job.sku) ?? []), url]);
        setJobs((js) => js.map((j, k) => (k === i ? { ...j, status: 'done' } : j)));
      } catch (e) {
        setJobs((js) => js.map((j, k) => (k === i ? { ...j, status: 'error', error: errorText(e) } : j)));
      }
    }
    let saved = 0;
    for (const [sku, urls] of uploaded) {
      const row = bySku.get(sku);
      if (!row) continue;
      try {
        await updateProductFields(row.id, { images: replace ? urls : [...(row.images ?? []), ...urls] });
        saved++;
      } catch (e) {
        notify('error', `${sku}: ${errorText(e)}`);
      }
    }
    setRunning(false);
    notify('ok', `Fotos asignadas a ${saved} productos.`);
    await onDone();
  };

  return (
    <div>
      <p className="mb-3 text-sm text-[#94A3B8]">
        Nombra cada foto con el SKU del producto: <code className="rounded bg-white/10 px-1">CA-TRX-PRO.jpg</code>,{' '}
        <code className="rounded bg-white/10 px-1">CA-TRX-PRO-2.jpg</code>… Selecciona todas juntas y se asignan solas. Se convierten a WebP
        ligero antes de subirse.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button className={btnGhost} onClick={() => inputRef.current?.click()} disabled={running || rows.length === 0}>
          <ImagePlus className="h-4 w-4" /> Elegir fotos
        </button>
        <label className="flex min-h-10 items-center gap-2 text-sm text-[#CBD5E1]">
          <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} className="h-4 w-4 accent-[#FFB000]" />
          Reemplazar las fotos que ya tienen (si no, se agregan)
        </label>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => pick(e.target.files)} />

      {jobs.length > 0 && (
        <div className="mt-4 space-y-3">
          <p className="text-sm">
            <b className="text-emerald-400">{matched.length}</b> fotos con producto ·{' '}
            <b className={unmatched.length ? 'text-[#E5202E]' : 'text-[#94A3B8]'}>{unmatched.length}</b> sin SKU reconocido
          </p>
          <ul className="max-h-60 space-y-1 overflow-y-auto rounded-2xl border border-white/10 p-2 text-sm">
            {jobs.map((j, i) => (
              <li key={i} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 odd:bg-white/[0.02]">
                <span className="truncate">{j.file.name}</span>
                <span className="shrink-0 text-xs">
                  {!j.sku ? (
                    <span className="text-[#FCA5A5]">SKU no encontrado</span>
                  ) : j.status === 'uploading' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#FFB000]" />
                  ) : j.status === 'done' ? (
                    <span className="text-emerald-400">✓ {j.sku}</span>
                  ) : j.status === 'error' ? (
                    <span className="text-[#FCA5A5]" title={j.error}>
                      Error
                    </span>
                  ) : (
                    <span className="text-[#94A3B8]">→ {j.sku}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <button className={btnPrimary} onClick={run} disabled={running || matched.length === 0 || jobs.every((j) => j.status === 'done' || !j.sku)}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Subiendo…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" /> Subir {matched.length} fotos
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
