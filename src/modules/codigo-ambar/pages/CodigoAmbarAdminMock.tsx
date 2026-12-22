import React, { useEffect, useMemo, useState } from 'react';
import {
  Lock, Package, Plus, FileSpreadsheet, ArrowLeft, Search,
  Eye, EyeOff, Edit2, Check, X, Upload, Download, AlertTriangle,
  CheckCircle2, RefreshCw, Image as ImageIcon,
} from 'lucide-react';
import { AmbarProduct, BrandName, CategoryId } from '../types';
import { BRANDS, CATEGORIES, codigoAmbarConfig } from '../config';
import { INITIAL_PRODUCTS } from '../data/products';
import logoEscudo from '../assets/logo-escudo.webp';

// Contraseña visible de demostración (sin base de datos real)
const DEMO_ADMIN_PIN = codigoAmbarConfig.adminDemoPassword; // '1212'

interface BulkPreviewRow {
  rowNum: number;
  sku: string;
  name: string;
  brand: string;
  oldPrice: string;
  newPrice: string;
  status: 'nuevo' | 'actualizado' | 'error';
  detail: string;
}

const SAMPLE_BULK_PREVIEW: BulkPreviewRow[] = [
  { rowNum: 2, sku: 'CA88RBA', name: 'Torreta LED Rojo/Azul con Control de Tráfico Ámbar CA88RBA', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$7,450 MXN', status: 'nuevo', detail: 'Alta lista con categoría Torretas' },
  { rowNum: 3, sku: 'CA-TE288', name: 'Torreta de Emergencia LED Ámbar 120 cm CA-TE288', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$4,390 MXN', status: 'nuevo', detail: 'Alta lista con categoría Torretas' },
  { rowNum: 4, sku: 'CA-B6547', name: 'Mini Torreta Preventiva Domo Policarbonato CA-B6547', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$980 MXN', status: 'nuevo', detail: 'Alta lista con categoría Mini torretas' },
  { rowNum: 5, sku: 'CA-B6548', name: 'Barra Compacta de Emergencia Ámbar CA-B6548', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$860 MXN', status: 'nuevo', detail: 'Alta lista con categoría Mini torretas' },
  { rowNum: 6, sku: 'CA952', name: 'Sirena Electrónica 200 W con Interconexión a Radio CA952', brand: 'Epcom', oldPrice: '—', newPrice: 'Cotizar', status: 'nuevo', detail: 'Marcado como Cotizar (flotilla)' },
  { rowNum: 7, sku: 'CA17', name: 'Bocina de Uso Rudo 200 W 12 VDC CA17', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$2,490 MXN', status: 'nuevo', detail: 'Alta lista en Sirenas y bocinas' },
  { rowNum: 8, sku: 'CA78RB', name: 'Luz Interior de Visera 2 Módulos 14 LEDs CA78RB', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$1,890 MXN', status: 'nuevo', detail: 'Alta lista en Visera y parrilla' },
  { rowNum: 9, sku: 'CA294RB', name: 'Luz Auxiliar de Parrilla 4 LEDs CA294RB', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$640 MXN', status: 'nuevo', detail: 'Alta lista en Visera y parrilla' },
  { rowNum: 10, sku: 'CA031', name: 'Sirena de Reversa Sellada 12–48 V CA031', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$690 MXN', status: 'nuevo', detail: 'Alta lista en Alarmas de reversa' },
  { rowNum: 11, sku: 'IC-F4003/18', name: 'Radio Portátil UHF 4 W 16 Canales ICOM IC-F4003/18', brand: 'ICOM', oldPrice: '—', newPrice: '$3,790 MXN', status: 'nuevo', detail: 'Alta lista en Radios y bicicleta' },
  { rowNum: 12, sku: 'CA62R', name: 'Barra de Luz de Advertencia LED CA62R', brand: 'Epcom', oldPrice: '—', newPrice: '$2,450 MXN', status: 'nuevo', detail: 'Alta lista en Barras LED' },
  { rowNum: 13, sku: 'CA48', name: 'Luz Delantera con Claxon para Bicicleta CA48', brand: 'Código Ámbar', oldPrice: '—', newPrice: '$780 MXN', status: 'nuevo', detail: 'Alta lista en Radios y bicicleta' },

  { rowNum: 14, sku: 'CA64RB', name: 'Torreta LED Bajo Perfil Rojo/Azul CA64RB', brand: 'ECCO', oldPrice: '$6,490 MXN', newPrice: '$6,290 MXN', status: 'actualizado', detail: 'Precio actualizado (-$200 MXN)' },
  { rowNum: 15, sku: 'CA293RB', name: 'Torreta LED Rojo/Azul 16 Patrones CA293RB', brand: 'Código Ámbar', oldPrice: '$4,250 MXN', newPrice: '$4,150 MXN', status: 'actualizado', detail: 'Precio de oferta actualizado' },
  { rowNum: 16, sku: 'CA-TE290', name: 'Torreta de Emergencia LED Ámbar Larga CA-TE290', brand: 'Código Ámbar', oldPrice: '$3,980 MXN', newPrice: '$3,890 MXN', status: 'actualizado', detail: 'Precio actualizado' },
  { rowNum: 17, sku: 'CA-B6545', name: 'Mini Torreta Preventiva LED Ámbar CA-B6545', brand: 'Código Ámbar', oldPrice: '$1,190 MXN', newPrice: '$1,150 MXN', status: 'actualizado', detail: 'Precio y stock actualizados' },
  { rowNum: 18, sku: 'CA109', name: 'Sirena Electrónica 100 W con 6 Tonos CA109', brand: 'Código Ámbar', oldPrice: '$1,850 MXN', newPrice: '$1,790 MXN', status: 'actualizado', detail: 'Precio actualizado' },
  { rowNum: 19, sku: 'CA56', name: 'Bocina Compacta 100 W (122 dB) CA56', brand: 'Código Ámbar', oldPrice: 'Agotado', newPrice: '$1,680 (18 pzas)', status: 'actualizado', detail: 'Reactivado en inventario' },
  { rowNum: 20, sku: 'CA56R', name: 'Barra de Luz de Advertencia LED 8 Módulos CA56R', brand: 'Epcom', oldPrice: 'Agotado', newPrice: '$2,690 (12 pzas)', status: 'actualizado', detail: 'Reactivado en inventario' },
  { rowNum: 21, sku: 'IC-F3003/18', name: 'Radio Portátil Analógico VHF ICOM IC-F3003/18', brand: 'ICOM', oldPrice: '$3,690 MXN', newPrice: '$3,590 MXN', status: 'actualizado', detail: 'Precio actualizado' },

  { rowNum: 22, sku: 'CA-SIN-PRECIO', name: 'Estrobo suelto reemplazo blanco', brand: 'Código Ámbar', oldPrice: '—', newPrice: '-$150', status: 'error', detail: 'Precio inválido (negativo). Corrige columna F.' },
  { rowNum: 23, sku: 'CA64RB', name: 'Duplicado Torreta Bajo Perfil CA64RB', brand: 'ECCO', oldPrice: '$6,490 MXN', newPrice: '$6,290 MXN', status: 'error', detail: 'SKU repetido dentro del mismo archivo (ver fila 14).' },
];

export default function CodigoAmbarAdminMock() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash.includes('unlocked=1');
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeTab, setActiveTab] = useState<'inventory' | 'new' | 'bulk'>('inventory');
  const [items, setItems] = useState<AmbarProduct[]>(() =>
    INITIAL_PRODUCTS.map((p) => ({ ...p, active: true }))
  );
  const [query, setQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<AmbarProduct | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Estado Nuevo Producto (con preview local)
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState<BrandName>('Código Ámbar');
  const [newCat, setNewCat] = useState<Exclude<CategoryId, 'all'>>('torretas');
  const [newQuoteOnly, setNewQuoteOnly] = useState(false);
  const [newPrice, setNewPrice] = useState('3490');
  const [newVoltage, setNewVoltage] = useState('12–24 VDC');
  const [newWarranty, setNewWarranty] = useState('5 años de garantía');
  const [newDesc, setNewDesc] = useState('');
  const [localPreviews, setLocalPreviews] = useState<string[]>([]);

  // Estado Carga Masiva Excel / CSV
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [bulkFilter, setBulkFilter] = useState<'all' | 'nuevo' | 'actualizado' | 'error'>('all');
  const [bulkApplied, setBulkApplied] = useState(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Panel Código Ámbar (Maqueta Demo)';
    const fontId = 'codigo-ambar-google-fonts';
    if (!document.getElementById(fontId)) {
      const link = document.createElement('link');
      link.id = fontId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEMO_ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError(`Contraseña incorrecta. Usa el PIN de demo: ${DEMO_ADMIN_PIN}`);
    }
  };

  const filteredItems = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q) ||
        i.brand.toLowerCase().includes(q)
    );
  }, [items, query]);

  const handleLocalFiles = (files: FileList | null) => {
    if (!files) return;
    const urls = Array.from(files)
      .slice(0, 4)
      .map((f) => URL.createObjectURL(f));
    setLocalPreviews((prev) => [...prev, ...urls].slice(0, 4));
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSku.trim()) {
      notify('Completa al menos SKU y Nombre del equipo');
      return;
    }
    const created: AmbarProduct = {
      id: `mock-${Date.now()}`,
      sku: newSku.trim().toUpperCase(),
      name: newName.trim(),
      shortDescription: newDesc.trim() || 'Equipo dado de alta en la maqueta del panel.',
      description: newDesc.trim() || 'Equipo dado de alta localmente en la sesión de demostración.',
      category: newCat,
      units: ['patrulla', 'grua'],
      brand: newBrand,
      price: newQuoteOnly ? null : Number(newPrice) || 1500,
      badge: 'Nuevo',
      active: true,
      lightMode: 'amber',
      images: localPreviews.length > 0 ? localPreviews : [INITIAL_PRODUCTS[3].images[0]],
      alt: newName.trim(),
      specs: {
        voltage: newVoltage,
        power: 'Alta salida LED',
        mounting: 'Universal incluido',
        protection: 'IP67',
        warranty: newWarranty,
      },
    };
    setItems((prev) => [created, ...prev]);
    setNewSku('');
    setNewName('');
    setNewDesc('');
    setLocalPreviews([]);
    setActiveTab('inventory');
    notify(`Producto ${created.sku} agregado a la vista previa del inventario`);
  };

  const downloadCsvTemplate = () => {
    const csvRows = [
      'SKU,Nombre,Categoria,Marca,Unidades,Precio_MXN_o_COTIZAR,Precio_Anterior,Disponible,Voltaje,Potencia,Garantia',
      'CA64RB,"Torreta LED Bajo Perfil Rojo/Azul CA64RB",torretas,ECCO,patrulla,6290,6890,SI,12-24 VDC,Módulos ICE,Hasta 5 años',
      'CA952,"Sirena Electrónica 200 W con Interconexión a Radio CA952",sirenas-bocinas,Epcom,"patrulla|ambulancia",COTIZAR,,SI,12 VDC,200 W,Hasta 4 años',
      'CA-TE290,"Torreta de Emergencia LED Ámbar Larga CA-TE290",torretas,Código Ámbar,grua,3890,,SI,12-24 VDC,LED 360,Hasta 4 años',
      'CA8663,"Sirena de Reversa Sellada 12-24 V CA8663",alarmas-reversa,Código Ámbar,"grua|montacargas",480,550,SI,12-24 VDC,107 dB,Hasta 3 años',
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_catalogo_codigo_ambar.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Plantilla CSV descargada con columnas oficiales');
  };

  const handleBulkFile = (fileName: string) => {
    setUploadedFileName(fileName);
    setBulkApplied(false);
    notify(`Archivo "${fileName}" analizado: 12 nuevos · 8 actualizados · 2 con error`);
  };

  const filteredBulkRows = useMemo(() => {
    if (bulkFilter === 'all') return SAMPLE_BULK_PREVIEW;
    return SAMPLE_BULK_PREVIEW.filter((r) => r.status === bulkFilter);
  }, [bulkFilter]);

  // ── PANTALLA DE ACCESO (MAQUETA CON PIN VISIBLE) ─────────────────────────
  if (!unlocked) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-[#07090D] p-4 text-[#F2F4F7]"
        style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
      >
        <div className="w-full max-w-md rounded-3xl border border-white/12 bg-[#0E1218] p-7 shadow-2xl">
          <div className="flex items-center gap-3">
            <img src={logoEscudo} alt="Escudo Código Ámbar" className="h-11 w-11 object-contain" />
            <div>
              <span
                className="block text-2xl font-extrabold tracking-wide text-white uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                PANEL CÓDIGO <span className="text-[#FFB000]">ÁMBAR</span>
              </span>
              <span className="text-xs text-[#94A3B8]">Maqueta interactiva de administración</span>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#FFB000]/35 bg-[#FFB000]/10 p-3.5 text-xs text-[#F2F4F7]">
            <p className="font-bold text-[#FFB000]">Modo demostración (sin base de datos)</p>
            <p className="mt-1 text-[#CBD5E1]">
              Contraseña de prueba: <strong className="font-mono text-white">{DEMO_ADMIN_PIN}</strong> (o entra directo con un toque).
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            {pinError && (
              <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
                {pinError}
              </p>
            )}
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={`Ingresa contraseña (${DEMO_ADMIN_PIN})`}
              aria-label="Contraseña del panel"
              className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#07090D] px-4 py-2.5 text-base text-white focus:border-[#FFB000] focus:outline-none"
            />
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFB000] px-5 py-3 text-xs font-extrabold tracking-wide text-[#07090D] uppercase hover:bg-[#FFC233] cursor-pointer"
            >
              <Lock size={15} />
              <span>Entrar al panel</span>
            </button>
            <button
              type="button"
              onClick={() => setUnlocked(true)}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/15 bg-[#141A22] px-4 py-2.5 text-xs font-bold text-white hover:border-[#FFB000] cursor-pointer"
            >
              Acceso rápido de demostración (PIN {DEMO_ADMIN_PIN})
            </button>
          </form>

          <a
            href="#/codigoambar"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
          >
            <ArrowLeft size={14} /> Volver al catálogo público
          </a>
        </div>
      </div>
    );
  }

  // ── PANEL DARK TOP-NAV ───────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen bg-[#07090D] text-[#F2F4F7]"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Top-Nav oscuro obligatorio */}
      <header className="sticky top-0 z-40 border-b border-white/12 bg-[#0E1218]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={logoEscudo} alt="Escudo Código Ámbar" className="h-9 w-9 object-contain" />
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="text-xl font-extrabold tracking-wide text-white uppercase"
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  >
                    ADMIN · CÓDIGO <span className="text-[#FFB000]">ÁMBAR</span>
                  </span>
                  <span className="rounded-md border border-[#FFB000]/40 bg-[#FFB000]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#FFB000] uppercase">
                    Maqueta Demo
                  </span>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Los cambios viven solo en esta sesión del navegador
                </p>
              </div>
            </div>

            <a
              href="#/codigoambar"
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#141A22] px-3 py-1.5 text-xs font-bold text-white sm:hidden"
            >
              <ArrowLeft size={14} /> Catálogo
            </a>
          </div>

          {/* Pestañas estilo Pill iluminadas (3 columnas visibles completas en móvil 390px) */}
          <nav className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold uppercase transition-all sm:px-4 sm:text-xs cursor-pointer ${
                activeTab === 'inventory'
                  ? 'bg-[#FFB000] text-[#07090D] shadow-[0_6px_20px_rgba(255,176,0,0.3)]'
                  : 'border border-white/10 bg-[#141A22] text-[#CBD5E1] hover:border-white/25'
              }`}
            >
              <Package size={14} className="shrink-0" />
              <span>Inventario ({items.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold uppercase transition-all sm:px-4 sm:text-xs cursor-pointer ${
                activeTab === 'new'
                  ? 'bg-[#FFB000] text-[#07090D] shadow-[0_6px_20px_rgba(255,176,0,0.3)]'
                  : 'border border-white/10 bg-[#141A22] text-[#CBD5E1] hover:border-white/25'
              }`}
            >
              <Plus size={14} className="shrink-0" />
              <span>Alta equipo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bulk')}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold uppercase transition-all sm:px-4 sm:text-xs cursor-pointer ${
                activeTab === 'bulk'
                  ? 'bg-[#FFB000] text-[#07090D] shadow-[0_6px_20px_rgba(255,176,0,0.3)]'
                  : 'border border-white/10 bg-[#141A22] text-[#CBD5E1] hover:border-white/25'
              }`}
            >
              <FileSpreadsheet size={14} className="shrink-0" />
              <span className="sm:hidden">Carga Excel</span>
              <span className="hidden sm:inline">Carga masiva (Excel)</span>
            </button>

            <a
              href="#/codigoambar"
              className="hidden min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#07090D] px-3.5 py-2 text-xs font-bold text-[#CBD5E1] hover:border-white/35 hover:text-white sm:flex"
            >
              <ArrowLeft size={14} />
              <span>Ver tienda</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* ── PESTAÑA 1: INVENTARIO (EDITAR / ACTIVAR / OCULTAR) ─────────── */}
        {activeTab === 'inventory' && (
          <div>
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1
                  className="text-3xl font-extrabold text-white uppercase"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  Inventario de productos
                </h1>
                <p className="text-xs text-[#94A3B8]">
                  Edita precios, alterna entre precio fijo y «Cotizar», marca agotados u oculta modelos con un clic.
                </p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filtrar por SKU, nombre o marca..."
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0E1218] pr-4 pl-10 text-sm text-white placeholder-[#94A3B8]/60 focus:border-[#FFB000] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredItems.map((p) => (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition-all sm:flex-row sm:items-center ${
                    p.active === false
                      ? 'border-white/5 bg-[#0E1218]/45 opacity-55'
                      : 'border-white/10 bg-[#0E1218]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={p.images[0]}
                      alt={p.alt}
                      className="h-14 w-18 shrink-0 rounded-xl bg-white p-1.5 object-contain"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-mono font-bold text-[#FFB000]">{p.sku}</span>
                        <span className="text-[#94A3B8]">· {p.brand}</span>
                        {p.outOfStock && (
                          <span className="rounded bg-rose-500/20 px-2 py-0.5 font-bold text-rose-300">
                            Agotado
                          </span>
                        )}
                        {p.active === false && (
                          <span className="rounded bg-zinc-700 px-2 py-0.5 font-bold text-zinc-300">
                            Oculto en tienda
                          </span>
                        )}
                      </div>
                      <h3 className="truncate text-sm font-bold text-white">{p.name}</h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <span className="min-w-[105px] text-right text-sm font-extrabold tabular-nums">
                      {p.price !== null ? (
                        <span className="text-white">${p.price.toLocaleString('es-MX')} MXN</span>
                      ) : (
                        <span className="text-[#FFB000]">Cotizar</span>
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, outOfStock: !x.outOfStock } : x
                          )
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-white/12 bg-[#141A22] px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] hover:border-white/30 cursor-pointer"
                    >
                      {p.outOfStock ? 'Reactivar stock' : 'Marcar agotado'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingProduct({ ...p })}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/12 bg-[#141A22] px-3 py-1.5 text-xs font-bold text-white hover:border-[#FFB000] cursor-pointer"
                    >
                      <Edit2 size={13} />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, active: x.active === false } : x
                          )
                        );
                        notify(
                          p.active === false
                            ? `${p.sku} visible en catálogo`
                            : `${p.sku} oculto temporalmente`
                        );
                      }}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/12 bg-[#141A22] px-3 py-1.5 text-xs font-bold text-[#CBD5E1] hover:text-white cursor-pointer"
                    >
                      {p.active === false ? <Eye size={14} /> : <EyeOff size={14} />}
                      <span>{p.active === false ? 'Activar' : 'Ocultar'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PESTAÑA 2: FORMULARIO DE ALTA CON SUBIDA DE FOTOS LOCAL ───── */}
        {activeTab === 'new' && (
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/12 bg-[#0E1218] p-6 sm:p-8">
            <h1
              className="text-3xl font-extrabold text-white uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              Alta individual de equipo
            </h1>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Sube fotografías desde tu celular o PC para previsualizar cómo lucirá la tarjeta.
            </p>

            <form onSubmit={handleCreateProduct} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#CBD5E1]">SKU / Modelo *</label>
                  <input
                    type="text"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="Ej. CA-770RB"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3.5 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#CBD5E1]">Marca *</label>
                  <select
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value as BrandName)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3 py-2 text-sm text-white focus:border-[#FFB000] focus:outline-none"
                  >
                    {BRANDS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#CBD5E1]">Categoría *</label>
                  <select
                    value={newCat}
                    onChange={(e) =>
                      setNewCat(e.target.value as Exclude<CategoryId, 'all'>)
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3 py-2 text-sm text-white focus:border-[#FFB000] focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CBD5E1]">
                  Nombre comercial del producto *
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder='Ej. Torreta Policial Interceptora 52" Rojo/Azul SAE Clase 1'
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3.5 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#CBD5E1]">
                    Modalidad de precio
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewQuoteOnly((v) => !v)}
                    className={`mt-1 flex min-h-[44px] w-full items-center justify-center rounded-xl border px-3 text-xs font-bold cursor-pointer ${
                      newQuoteOnly
                        ? 'border-[#FFB000] bg-[#FFB000]/15 text-[#FFB000]'
                        : 'border-white/15 bg-[#141A22] text-white'
                    }`}
                  >
                    {newQuoteOnly ? 'Modo «Cotizar» activo' : 'Precio visible en MXN'}
                  </button>
                </div>
                {!newQuoteOnly && (
                  <div>
                    <label className="block text-xs font-bold text-[#CBD5E1]">
                      Precio MXN *
                    </label>
                    <input
                      type="number"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3.5 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-[#CBD5E1]">Voltaje</label>
                  <input
                    type="text"
                    value={newVoltage}
                    onChange={(e) => setNewVoltage(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3.5 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CBD5E1]">
                  Descripción técnica
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Óptica, montaje, certificaciones SAE/IP67..."
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#07090D] px-3.5 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              {/* Subida de fotos con vista previa local */}
              <div>
                <span className="block text-xs font-bold text-[#CBD5E1]">
                  Fotografías del producto (vista previa local, hasta 4)
                </span>
                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/20 bg-[#07090D] p-6 text-center hover:border-[#FFB000]">
                  <ImageIcon size={26} className="text-[#FFB000]" />
                  <span className="mt-2 text-xs font-bold text-white">
                    Seleccionar imágenes desde tu dispositivo
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#94A3B8]">
                    En producción se comprimen automáticamente a WebP antes de subir
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleLocalFiles(e.target.files)}
                    className="hidden"
                  />
                </label>

                {localPreviews.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {localPreviews.map((src, idx) => (
                      <div
                        key={src}
                        className="relative h-20 w-24 overflow-hidden rounded-xl border border-white/15 bg-white p-1"
                      >
                        <img src={src} alt={`Preview ${idx + 1}`} className="h-full w-full object-contain" />
                        <button
                          type="button"
                          onClick={() =>
                            setLocalPreviews((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFB000] px-6 py-3 text-sm font-extrabold tracking-wide text-[#07090D] uppercase hover:bg-[#FFC233] cursor-pointer"
              >
                <Check size={18} />
                <span>Guardar equipo en catálogo (Demo)</span>
              </button>
            </form>
          </div>
        )}

        {/* ── PESTAÑA 3: CARGA MASIVA (EXCEL / CSV SIMULADA REALISTA) ────── */}
        {activeTab === 'bulk' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/12 bg-[#0E1218] p-6 sm:flex-row sm:items-center">
              <div>
                <h1
                  className="text-3xl font-extrabold text-white uppercase"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  Carga y actualización masiva por Excel / CSV
                </h1>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#94A3B8]">
                  Actualiza cientos de torretas, sirenas y radios de una sola vez: descarga la plantilla oficial, edita precios o existencias en Excel y suelta tu archivo aquí para revisar los cambios antes de publicar.
                </p>
              </div>

              <button
                type="button"
                onClick={downloadCsvTemplate}
                className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl border border-[#FFB000]/50 bg-[#FFB000]/12 px-5 py-2.5 text-xs font-extrabold text-[#FFB000] uppercase hover:bg-[#FFB000] hover:text-[#07090D] cursor-pointer"
              >
                <Download size={16} />
                <span>Descargar plantilla (.CSV)</span>
              </button>
            </div>

            {/* Zona Drag & Drop */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const f = e.dataTransfer.files?.[0];
                handleBulkFile(f ? f.name : 'inventario_codigo_ambar_dic2026.xlsx');
              }}
              className={`rounded-3xl border-2 border-dashed p-7 text-center transition-all ${
                isDragging
                  ? 'border-[#FFB000] bg-[#FFB000]/10'
                  : 'border-white/20 bg-[#0E1218]/80'
              }`}
            >
              <Upload size={32} className="mx-auto text-[#FFB000]" />
              <h2
                className="mt-3 text-2xl font-extrabold text-white uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                Suelta aquí tu archivo Excel (.xlsx) o .csv
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {uploadedFileName
                  ? `Archivo cargado: ${uploadedFileName}`
                  : 'Mostrando vista previa con lote de muestra (o selecciona un archivo real de tu equipo)'}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#FFB000] px-4 py-2 text-xs font-extrabold text-[#07090D] uppercase hover:bg-[#FFC233]">
                  <FileSpreadsheet size={15} />
                  <span>Elegir archivo Excel / CSV</span>
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleBulkFile(f.name);
                    }}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleBulkFile('lista_precios_flotillas_2026.xlsx')}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#141A22] px-4 py-2 text-xs font-bold text-white hover:border-[#FFB000] cursor-pointer"
                >
                  <RefreshCw size={14} />
                  <span>Probar simulación con lote de ejemplo</span>
                </button>
              </div>
            </div>

            {/* VISTA PREVIA DE CAMBIOS: 12 nuevos · 8 actualizados · 2 con error */}
            <div className="rounded-3xl border border-white/12 bg-[#0E1218] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-[#FFB000] uppercase">
                    Vista previa de validación antes de publicar
                  </span>
                  <h3
                    className="mt-0.5 text-2xl font-extrabold text-white uppercase"
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  >
                    12 nuevos · 8 actualizados · 2 con error
                  </h3>
                </div>

                {/* Filtros por estado */}
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setBulkFilter('all')}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 cursor-pointer ${
                      bulkFilter === 'all'
                        ? 'bg-white text-[#07090D]'
                        : 'bg-[#141A22] text-[#CBD5E1]'
                    }`}
                  >
                    Todos (22)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkFilter('nuevo')}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 cursor-pointer ${
                      bulkFilter === 'nuevo'
                        ? 'bg-[#10B981] text-[#07090D]'
                        : 'bg-[#10B981]/15 text-[#10B981]'
                    }`}
                  >
                    12 nuevos
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkFilter('actualizado')}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 cursor-pointer ${
                      bulkFilter === 'actualizado'
                        ? 'bg-[#1E6BFF] text-white'
                        : 'bg-[#1E6BFF]/15 text-[#60A5FA]'
                    }`}
                  >
                    8 actualizados
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkFilter('error')}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 cursor-pointer ${
                      bulkFilter === 'error'
                        ? 'bg-[#E5202E] text-white'
                        : 'bg-[#E5202E]/15 text-rose-300'
                    }`}
                  >
                    2 con error
                  </button>
                </div>
              </div>

              {/* Tabla de cambios */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#94A3B8]">
                      <th className="p-2.5">Fila</th>
                      <th className="p-2.5">Estado</th>
                      <th className="p-2.5">SKU</th>
                      <th className="p-2.5">Equipo</th>
                      <th className="p-2.5">Anterior</th>
                      <th className="p-2.5">Nuevo valor</th>
                      <th className="p-2.5">Diagnóstico</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBulkRows.map((row) => (
                      <tr key={row.rowNum} className="border-b border-white/6">
                        <td className="p-2.5 font-mono text-[#94A3B8]">#{row.rowNum}</td>
                        <td className="p-2.5">
                          {row.status === 'nuevo' && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#10B981]/15 px-2 py-0.5 font-bold text-[#10B981]">
                              <CheckCircle2 size={12} /> Nuevo
                            </span>
                          )}
                          {row.status === 'actualizado' && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#1E6BFF]/20 px-2 py-0.5 font-bold text-[#60A5FA]">
                              <RefreshCw size={12} /> Actualizado
                            </span>
                          )}
                          {row.status === 'error' && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#E5202E]/20 px-2 py-0.5 font-bold text-rose-300">
                              <AlertTriangle size={12} /> Error
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 font-mono font-bold text-white">{row.sku}</td>
                        <td className="p-2.5 font-medium text-[#F2F4F7]">
                          {row.name}{' '}
                          <span className="text-[#94A3B8]">({row.brand})</span>
                        </td>
                        <td className="p-2.5 text-[#94A3B8] tabular-nums">{row.oldPrice}</td>
                        <td className="p-2.5 font-bold text-white tabular-nums">{row.newPrice}</td>
                        <td className="p-2.5 text-[#CBD5E1]">{row.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Botón de confirmación simulada */}
              <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row">
                <p className="text-xs text-[#94A3B8]">
                  Las 2 filas con error se omiten de forma segura para no corromper precios en tienda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBulkApplied(true);
                    notify('Simulación exitosa: 20 registros válidos aplicados (12 nuevos, 8 actualizados)');
                  }}
                  className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#10B981] px-6 py-2.5 text-xs font-extrabold tracking-wide text-[#07090D] uppercase hover:bg-[#34D399] cursor-pointer"
                >
                  <Check size={16} />
                  <span>
                    {bulkApplied
                      ? '20 cambios aplicados en simulación'
                      : 'Aplicar 20 cambios válidos (12 nuevos · 8 actualizados)'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL DE EDICIÓN RÁPIDA */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editar producto"
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0E1218] p-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3
                className="text-2xl font-extrabold uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                Editar {editingProduct.sku}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Cerrar edición"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#141A22] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#CBD5E1]">Nombre</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CBD5E1]">
                  Precio MXN (deja vacío para «Cotizar»)
                </label>
                <input
                  type="number"
                  value={editingProduct.price ?? ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  placeholder="Cotizar"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#07090D] px-3 py-2 text-base text-white focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setItems((prev) =>
                    prev.map((x) => (x.id === editingProduct.id ? editingProduct : x))
                  );
                  notify(`Cambios guardados en ${editingProduct.sku}`);
                  setEditingProduct(null);
                }}
                className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFB000] px-5 py-2.5 text-xs font-extrabold text-[#07090D] uppercase cursor-pointer"
              >
                <Check size={16} />
                <span>Guardar cambios</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-4 bottom-5 z-50 rounded-2xl border border-[#FFB000]/40 bg-[#141A22] px-4 py-3 text-xs font-bold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
