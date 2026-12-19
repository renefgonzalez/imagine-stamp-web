import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  FileSpreadsheet,
  Lock,
  MessageCircle,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sun,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { DEFAULT_DEMO_TAG, DEMO_WHATSAPP, PETITION_CATALOG } from '../data/demoData';
import { ParsedRosterResult, parseSpreadsheetFile, parseTextRoster } from '../lib/excelParser';
import {
  buildFollowUpWhatsappMessage,
  buildPetitionWhatsappMessage,
  createWhatsappHref,
  formatFolio,
  loadCoordinacionState,
  normalizeText,
  normalizeWhatsappNumber,
  resetCoordinacionToDemo,
  saveCoordinacionState,
  shiftShortLabel,
  updateDelegateInList,
  updatePetitionStatusInList,
  upsertOperatorsList,
} from '../lib/repository';
import {
  CoordinacionState,
  Delegate,
  Operator,
  PetitionKind,
  PetitionRecord,
  PetitionStatus,
  Shift,
  SwapMode,
} from '../types';

type ActiveTab = 'nueva' | 'pendientes' | 'base';

const MODULE_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.gb-app {
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  color: #0f172a;
  background-color: #f4f6f9;
  selection-background-color: #e0e7ff;
}
.gb-app ::selection {
  background: #c7d2fe;
  color: #1e1b4b;
}
.gb-num {
  font-variant-numeric: tabular-nums;
}
`;

function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `Hace ${days} d`;
}

export default function GustavoBazCoordinacion() {
  const [state, setState] = useState<CoordinacionState>(() => loadCoordinacionState());
  const [tab, setTab] = useState<ActiveTab>('nueva');

  // Buscador de operador
  const [query, setQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<'todos' | Shift>('todos');
  const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);

  // Formulario de Cambio de turno
  const [petitionKind] = useState<PetitionKind>('cambio_turno');
  const [swapMode, setSwapMode] = useState<SwapMode>('permuta');
  const [targetDate, setTargetDate] = useState('');
  const [partnerOrSchedule, setPartnerOrSchedule] = useState('');
  const [partnerSearchOpen, setPartnerSearchOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [selectedDelegateId, setSelectedDelegateId] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // Seguimiento / Historial
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'pendiente' | 'todos'>('pendiente');
  const [historyShiftFilter, setHistoryShiftFilter] = useState<'todos' | Shift>('todos');
  const [historyQuery, setHistoryQuery] = useState('');

  // Base & Delegados (importación Excel / alta manual)
  const [pasteText, setPasteText] = useState('');
  const [fallbackImportShift, setFallbackImportShift] = useState<Shift>('manana');
  const [importPreview, setImportPreview] = useState<ParsedRosterResult | null>(null);
  const [importError, setImportError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [newOpName, setNewOpName] = useState('');
  const [newOpCode, setNewOpCode] = useState('');
  const [newOpShift, setNewOpShift] = useState<Shift>('manana');
  const [newOpSchedule, setNewOpSchedule] = useState('07:00 - 15:00');
  const [newOpArea, setNewOpArea] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Feedback visual (sin alert())
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' } | null>(null);
  const [isSendingWa, setIsSendingWa] = useState(false);

  useEffect(() => {
    document.title = 'Coordinación Sindical · Gustavo Baz';
  }, []);

  useEffect(() => {
    saveCoordinacionState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
  };

  // Contadores de pendientes por delegado para equilibrar carga
  const pendingByDelegate = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of state.delegates) counts[d.id] = 0;
    for (const p of state.petitions) {
      if (p.status === 'pendiente') {
        counts[p.delegateId] = (counts[p.delegateId] || 0) + 1;
      }
    }
    return counts;
  }, [state.delegates, state.petitions]);

  const totalPending = useMemo(
    () => state.petitions.filter((p) => p.status === 'pendiente').length,
    [state.petitions],
  );

  // Delegados permitidos únicamente para el turno del operador seleccionado
  const allowedDelegates = useMemo(() => {
    if (!selectedOperator) return [];
    return state.delegates.filter((d) => d.shift === selectedOperator.shift);
  }, [selectedOperator, state.delegates]);

  // Al cambiar de operador, auto-seleccionar el delegado de ESE turno con menos pendientes
  useEffect(() => {
    if (!selectedOperator) {
      setSelectedDelegateId('');
      return;
    }
    const matching = state.delegates.filter((d) => d.shift === selectedOperator.shift);
    if (matching.length === 0) {
      setSelectedDelegateId('');
      return;
    }
    const sorted = [...matching].sort(
      (a, b) => (pendingByDelegate[a.id] || 0) - (pendingByDelegate[b.id] || 0),
    );
    setSelectedDelegateId(sorted[0].id);
    setFormError('');
  }, [selectedOperator, state.delegates, pendingByDelegate]);

  // Resultados del buscador principal
  const filteredOperators = useMemo(() => {
    const q = normalizeText(query);
    return state.operators
      .filter((op) => (shiftFilter === 'todos' ? true : op.shift === shiftFilter))
      .filter((op) => {
        if (!q) return true;
        return (
          normalizeText(op.name).includes(q) ||
          normalizeText(op.employeeCode).includes(q) ||
          normalizeText(op.area || '').includes(q) ||
          normalizeText(op.schedule).includes(q)
        );
      })
      .slice(0, 14);
  }, [state.operators, query, shiftFilter]);

  // Sugerencias de compañero para permuta
  const partnerSuggestions = useMemo(() => {
    if (swapMode !== 'permuta' || !partnerSearchOpen) return [];
    const q = normalizeText(partnerOrSchedule);
    if (!q || q.length < 2) return [];
    return state.operators
      .filter((op) => op.id !== selectedOperator?.id)
      .filter(
        (op) =>
          normalizeText(op.name).includes(q) ||
          normalizeText(op.employeeCode).includes(q),
      )
      .slice(0, 5);
  }, [swapMode, partnerSearchOpen, partnerOrSchedule, state.operators, selectedOperator]);

  const activeDelegate = useMemo(
    () => allowedDelegates.find((d) => d.id === selectedDelegateId) || allowedDelegates[0] || null,
    [allowedDelegates, selectedDelegateId],
  );

  // Vista previa en vivo del mensaje de WhatsApp
  const draftRecord = useMemo<PetitionRecord | null>(() => {
    if (!selectedOperator || !activeDelegate) return null;
    const now = new Date().toISOString();
    return {
      id: 'draft',
      folio: formatFolio(state.nextFolioNumber),
      createdAt: now,
      updatedAt: now,
      kind: petitionKind,
      status: 'pendiente',
      operatorId: selectedOperator.id,
      operatorName: selectedOperator.name,
      operatorCode: selectedOperator.employeeCode,
      shift: selectedOperator.shift,
      operatorSchedule: selectedOperator.schedule,
      delegateId: activeDelegate.id,
      delegateName: activeDelegate.name,
      delegateWhatsapp: activeDelegate.whatsapp,
      swapMode,
      targetDate: targetDate.trim() || 'Por confirmar fecha',
      requestedScheduleOrPartner:
        partnerOrSchedule.trim() ||
        (swapMode === 'permuta' ? 'Compañero(a) por confirmar' : 'Horario solicitado por confirmar'),
      notes: notes.trim(),
    };
  }, [
    selectedOperator,
    activeDelegate,
    state.nextFolioNumber,
    petitionKind,
    swapMode,
    targetDate,
    partnerOrSchedule,
    notes,
  ]);

  const previewMessage = useMemo(() => {
    if (!draftRecord) return '';
    return buildPetitionWhatsappMessage(draftRecord, state.demoTag);
  }, [draftRecord, state.demoTag]);

  const validateAndSavePetition = (): { record: PetitionRecord; message: string } | null => {
    if (!selectedOperator || !activeDelegate) {
      setFormError('Selecciona primero al operador para identificar su turno.');
      return null;
    }
    if (!targetDate.trim()) {
      setFormError('Indica la fecha o días en que aplica el cambio de turno.');
      return null;
    }
    if (!partnerOrSchedule.trim()) {
      setFormError(
        swapMode === 'permuta'
          ? 'Escribe o elige el nombre del compañero(a) con quien hace la permuta.'
          : 'Escribe el nuevo horario o descanso solicitado.',
      );
      return null;
    }

    setFormError('');
    const now = new Date().toISOString();
    const record: PetitionRecord = {
      id: `pet-${Date.now()}`,
      folio: formatFolio(state.nextFolioNumber),
      createdAt: now,
      updatedAt: now,
      kind: petitionKind,
      status: 'pendiente',
      operatorId: selectedOperator.id,
      operatorName: selectedOperator.name,
      operatorCode: selectedOperator.employeeCode,
      shift: selectedOperator.shift,
      operatorSchedule: selectedOperator.schedule,
      delegateId: activeDelegate.id,
      delegateName: activeDelegate.name,
      delegateWhatsapp: activeDelegate.whatsapp,
      swapMode,
      targetDate: targetDate.trim(),
      requestedScheduleOrPartner: partnerOrSchedule.trim(),
      notes: notes.trim(),
    };

    const message = buildPetitionWhatsappMessage(record, state.demoTag);

    setState((prev) => ({
      ...prev,
      petitions: [record, ...prev.petitions],
      nextFolioNumber: prev.nextFolioNumber + 1,
    }));

    // Limpiar campos de la solicitud para la siguiente gestión
    setTargetDate('');
    setPartnerOrSchedule('');
    setNotes('');
    setSelectedOperator(null);
    setQuery('');

    return { record, message };
  };

  const handleSendToDelegateWhatsapp = () => {
    const result = validateAndSavePetition();
    if (!result) return;
    const href = createWhatsappHref(result.record.delegateWhatsapp, result.message);
    setIsSendingWa(true);
    showToast(`Guardado ${result.record.folio}. Abriendo WhatsApp de ${result.record.delegateName}...`);
    window.setTimeout(() => {
      setIsSendingWa(false);
      window.location.href = href;
    }, 500);
  };

  const handleCopyAndSave = async () => {
    const result = validateAndSavePetition();
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      showToast(`Folio ${result.record.folio} guardado y texto copiado al portapapeles.`);
    } catch {
      showToast(`Folio ${result.record.folio} guardado en Seguimiento.`);
    }
    setTab('pendientes');
  };

  const handleFollowUpWhatsapp = (record: PetitionRecord) => {
    const msg = buildFollowUpWhatsappMessage(record, state.demoTag);
    const href = createWhatsappHref(record.delegateWhatsapp, msg);
    showToast(`Abriendo seguimiento con ${record.delegateName}...`, 'info');
    window.setTimeout(() => {
      window.location.href = href;
    }, 500);
  };

  const handleStatusChange = (id: string, status: PetitionStatus) => {
    setState((prev) => ({
      ...prev,
      petitions: updatePetitionStatusInList(prev.petitions, id, status),
    }));
    const label =
      status === 'aprobado'
        ? 'Marcado como aprobado'
        : status === 'rechazado'
          ? 'Marcado como no procedente'
          : 'Devuelto a pendientes';
    showToast(label, 'info');
  };

  // Filtrado de historial
  const filteredPetitions = useMemo(() => {
    const q = normalizeText(historyQuery);
    return state.petitions
      .filter((p) => (historyStatusFilter === 'pendiente' ? p.status === 'pendiente' : true))
      .filter((p) => (historyShiftFilter === 'todos' ? true : p.shift === historyShiftFilter))
      .filter((p) => {
        if (!q) return true;
        return (
          normalizeText(p.operatorName).includes(q) ||
          normalizeText(p.folio).includes(q) ||
          normalizeText(p.delegateName).includes(q) ||
          normalizeText(p.operatorCode).includes(q)
        );
      });
  }, [state.petitions, historyStatusFilter, historyShiftFilter, historyQuery]);

  // Importación de archivo Excel / CSV
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const parsed = await parseSpreadsheetFile(file, fallbackImportShift);
      if (parsed.operators.length === 0) {
        setImportError(
          'No se detectaron operadores. Asegúrate de que el Excel tenga columna de Nombre y Turno (Mañana / Tarde) o elige el turno por defecto abajo.',
        );
        setImportPreview(null);
      } else {
        setImportPreview(parsed);
      }
    } catch (err) {
      setImportError(
        err instanceof Error
          ? err.message
          : 'No se pudo leer el archivo. Intenta guardarlo como CSV o pega las celdas directamente.',
      );
      setImportPreview(null);
    } finally {
      e.target.value = '';
    }
  };

  const handleParsePasted = () => {
    setImportError('');
    if (!pasteText.trim()) {
      setImportError('Pega primero las filas copiadas desde Excel.');
      return;
    }
    const parsed = parseTextRoster(pasteText, fallbackImportShift);
    if (parsed.operators.length === 0) {
      setImportError('No se encontraron nombres válidos en el texto pegado.');
      setImportPreview(null);
      return;
    }
    setImportPreview(parsed);
  };

  const applyImport = (mode: 'replace' | 'merge') => {
    if (!importPreview || importPreview.operators.length === 0) return;
    setState((prev) => ({
      ...prev,
      operators: upsertOperatorsList(prev.operators, importPreview.operators, mode),
    }));
    showToast(
      `${importPreview.operators.length} operadores cargados (${importPreview.mananaCount} Mañana · ${importPreview.tardeCount} Tarde).`,
    );
    setImportPreview(null);
    setPasteText('');
  };

  const handleAddSingleOperator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOpName.trim()) return;
    const created: Operator = {
      id: `op-man-${Date.now()}`,
      employeeCode: newOpCode.trim() || `GB-${state.operators.length + 101}`,
      name: newOpName.trim(),
      shift: newOpShift,
      schedule: newOpSchedule.trim() || (newOpShift === 'manana' ? 'Matutino' : 'Vespertino'),
      area: newOpArea.trim() || undefined,
    };
    setState((prev) => ({
      ...prev,
      operators: [created, ...prev.operators],
    }));
    setNewOpName('');
    setNewOpCode('');
    setNewOpArea('');
    showToast(`${created.name} agregado al turno ${shiftShortLabel(created.shift)}.`);
  };

  const handleDelegateEdit = (delegate: Delegate, field: 'name' | 'whatsapp' | 'roleLabel', value: string) => {
    setState((prev) => ({
      ...prev,
      delegates: prev.delegates.map((d) => (d.id === delegate.id ? { ...d, [field]: value } : d)),
    }));
  };

  const handleDelegateBlur = (delegate: Delegate) => {
    setState((prev) => ({
      ...prev,
      delegates: updateDelegateInList(prev.delegates, delegate),
    }));
  };

  const mananaTotal = useMemo(
    () => state.operators.filter((o) => o.shift === 'manana').length,
    [state.operators],
  );
  const tardeTotal = useMemo(
    () => state.operators.filter((o) => o.shift === 'tarde').length,
    [state.operators],
  );

  return (
    <div className="gb-app min-h-screen pb-24">
      <style>{MODULE_STYLES}</style>

      {/* Aviso flotante no intrusivo */}
      {toast && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md pointer-events-none">
          <div
            className={cx(
              'px-4 py-3 rounded-2xl border shadow-lg flex items-center gap-2.5 text-sm font-semibold',
              toast.tone === 'success'
                ? 'bg-emerald-950 text-emerald-50 border-emerald-700'
                : 'bg-slate-900 text-white border-slate-700',
            )}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Encabezado compacto */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-xl mx-auto px-4 pt-3.5 pb-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate leading-tight">
                  Coordinación Gustavo Baz
                </h1>
                <p className="text-xs text-slate-600 gb-num truncate">
                  {mananaTotal} Mañana · {tardeTotal} Tarde · 4 Delegados
                </p>
              </div>
            </div>

            {state.demoTag ? (
              <button
                type="button"
                onClick={() => setTab('base')}
                className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold shrink-0 hover:bg-amber-200 transition"
              >
                Modo Demo
              </button>
            ) : (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold shrink-0">
                En vivo
              </span>
            )}
          </div>

          {/* Navegación principal */}
          <nav className="grid grid-cols-3 gap-1.5 mt-3 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setTab('nueva')}
              className={cx(
                'py-2 px-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition',
                tab === 'nueva'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span>Gestionar</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('pendientes')}
              className={cx(
                'py-2 px-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition',
                tab === 'pendientes'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>Seguimiento</span>
              {totalPending > 0 && (
                <span className="gb-num px-1.5 py-0.5 text-[11px] leading-none rounded-full bg-slate-900 text-white font-extrabold">
                  {totalPending}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTab('base')}
              className={cx(
                'py-2 px-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition',
                tab === 'base'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Base / Excel</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-4 space-y-5">
        {/* ═══════════════════════════════════════════════════════════════════════
            PESTAÑA 1: NUEVA GESTIÓN (ANTI-CRUCE DE TURNOS)
           ═══════════════════════════════════════════════════════════════════════ */}
        {tab === 'nueva' && (
          <>
            {/* PASO 1: BUSCAR O MOSTRAR OPERADOR */}
            {!selectedOperator ? (
              <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-slate-900">
                    ¿Qué compañero(a) envió mensaje?
                  </h2>
                  <span className="text-xs font-semibold text-slate-500 gb-num">
                    {state.operators.length} en padrón
                  </span>
                </div>

                {/* Buscador instantáneo */}
                <div className="relative">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Escribe nombre, apellido o número ID..."
                    className="w-full pl-11 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Filtro rápido de turno opcional */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShiftFilter('todos')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border transition',
                      shiftFilter === 'todos'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
                    )}
                  >
                    Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => setShiftFilter('manana')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition',
                      shiftFilter === 'manana'
                        ? 'bg-amber-500 text-amber-950 border-amber-500'
                        : 'bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100',
                    )}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Mañana ({mananaTotal})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShiftFilter('tarde')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition',
                      shiftFilter === 'tarde'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-indigo-50/70 text-indigo-900 border-indigo-200 hover:bg-indigo-100',
                    )}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Tarde ({tardeTotal})</span>
                  </button>
                </div>

                {/* Lista de operadores */}
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {filteredOperators.length === 0 ? (
                    <div className="p-5 text-center space-y-2">
                      <p className="text-sm font-semibold text-slate-700">
                        No aparece ningún operador con "{query}".
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setNewOpName(query);
                          setTab('base');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Agregarlo en Base / Excel</span>
                      </button>
                    </div>
                  ) : (
                    filteredOperators.map((op) => {
                      const isMorning = op.shift === 'manana';
                      return (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => setSelectedOperator(op)}
                          className="w-full px-3.5 py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 active:bg-slate-100 transition"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {op.name}
                            </p>
                            <p className="text-xs text-slate-600 gb-num mt-0.5 truncate">
                              {op.employeeCode} · {op.schedule}
                              {op.area ? ` · ${op.area}` : ''}
                            </p>
                          </div>

                          <span
                            className={cx(
                              'shrink-0 px-2.5 py-1 rounded-lg border text-xs font-extrabold flex items-center gap-1.5',
                              isMorning
                                ? 'bg-amber-100 border-amber-300 text-amber-950'
                                : 'bg-indigo-100 border-indigo-300 text-indigo-950',
                            )}
                          >
                            {isMorning ? (
                              <Sun className="w-3.5 h-3.5 text-amber-700" />
                            ) : (
                              <Moon className="w-3.5 h-3.5 text-indigo-700" />
                            )}
                            <span>{isMorning ? 'MAÑANA' : 'TARDE'}</span>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </section>
            ) : (
              /* TARJETA DE OPERADOR SELECCIONADO (COLOR INCONFUNDIBLE POR TURNO) */
              <section
                className={cx(
                  'rounded-2xl border-2 p-4 shadow-sm space-y-3',
                  selectedOperator.shift === 'manana'
                    ? 'bg-amber-50 border-amber-400 text-amber-950'
                    : 'bg-indigo-50 border-indigo-400 text-indigo-950',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cx(
                        'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
                        selectedOperator.shift === 'manana'
                          ? 'bg-amber-500 text-amber-950'
                          : 'bg-indigo-600 text-white',
                      )}
                    >
                      {selectedOperator.shift === 'manana' ? (
                        <Sun className="w-6 h-6" />
                      ) : (
                        <Moon className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <span
                        className={cx(
                          'inline-block px-2.5 py-0.5 rounded-md text-xs font-extrabold tracking-wide uppercase',
                          selectedOperator.shift === 'manana'
                            ? 'bg-amber-200/90 text-amber-950'
                            : 'bg-indigo-200/90 text-indigo-950',
                        )}
                      >
                        {selectedOperator.shift === 'manana'
                          ? 'TURNO MAÑANA · MATUTINO'
                          : 'TURNO TARDE · VESPERTINO'}
                      </span>
                      <h2 className="text-lg font-extrabold leading-snug mt-1">
                        {selectedOperator.name}
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOperator(null)}
                    className={cx(
                      'px-3 py-1.5 rounded-xl text-xs font-bold border shrink-0 transition',
                      selectedOperator.shift === 'manana'
                        ? 'bg-white/90 border-amber-300 text-amber-950 hover:bg-white'
                        : 'bg-white/90 border-indigo-300 text-indigo-950 hover:bg-white',
                    )}
                  >
                    Cambiar
                  </button>
                </div>

                <div
                  className={cx(
                    'flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold pt-2 border-t gb-num',
                    selectedOperator.shift === 'manana'
                      ? 'border-amber-300/70 text-amber-900'
                      : 'border-indigo-300/70 text-indigo-900',
                  )}
                >
                  <span>ID: {selectedOperator.employeeCode}</span>
                  <span>Horario: {selectedOperator.schedule}</span>
                  {selectedOperator.restDay && <span>Descanso: {selectedOperator.restDay}</span>}
                  {selectedOperator.area && <span>Área: {selectedOperator.area}</span>}
                </div>
              </section>
            )}

            {/* PASO 2 Y 3: FORMULARIO DE PETICIÓN Y DELEGADO BLINDADO */}
            {selectedOperator && (
              <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-5">
                {/* Selector de tipo de trámite (escalable) */}
                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-2">
                    Tipo de petición
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PETITION_CATALOG.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!item.enabled}
                        className={cx(
                          'px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition',
                          item.enabled
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed',
                        )}
                      >
                        {item.enabled ? (
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        ) : (
                          <Lock className="w-3 h-3" />
                        )}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Detalles del Cambio de Turno */}
                <div className="space-y-3.5">
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1.5">
                      Modalidad del cambio
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSwapMode('permuta')}
                        className={cx(
                          'py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold text-center transition',
                          swapMode === 'permuta'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
                        )}
                      >
                        Permuta con compañero
                      </button>
                      <button
                        type="button"
                        onClick={() => setSwapMode('horario')}
                        className={cx(
                          'py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold text-center transition',
                          swapMode === 'horario'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
                        )}
                      >
                        Ajuste de horario / día
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="gb-target-date"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      ¿Para qué fecha o días es el cambio?
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="gb-target-date"
                        type="text"
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                        placeholder="Ej. Lunes 21 dic, o Semana del 21 al 26 dic"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label
                      htmlFor="gb-partner"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      {swapMode === 'permuta'
                        ? '¿Con qué compañero(a) cambia?'
                        : '¿Qué horario o descanso solicita?'}
                    </label>
                    <input
                      id="gb-partner"
                      type="text"
                      value={partnerOrSchedule}
                      onFocus={() => setPartnerSearchOpen(true)}
                      onBlur={() => window.setTimeout(() => setPartnerSearchOpen(false), 180)}
                      onChange={(e) => {
                        setPartnerOrSchedule(e.target.value);
                        setPartnerSearchOpen(true);
                      }}
                      placeholder={
                        swapMode === 'permuta'
                          ? 'Escribe el nombre para buscar en la lista o texto libre...'
                          : 'Ej. Cubrir de 08:00 a 16:00 / cambiar descanso al sábado'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                    />

                    {/* Autocompletado de compañero del padrón */}
                    {partnerSuggestions.length > 0 && (
                      <div className="mt-1 rounded-xl border border-slate-300 bg-white shadow-lg overflow-hidden divide-y divide-slate-100 z-20 relative">
                        {partnerSuggestions.map((sug) => (
                          <button
                            key={sug.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setPartnerOrSchedule(
                                `${sug.name} (${sug.employeeCode} · ${shiftShortLabel(sug.shift)} ${sug.schedule})`,
                              );
                              setPartnerSearchOpen(false);
                            }}
                            className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-slate-50 flex items-center justify-between gap-2"
                          >
                            <span className="font-bold text-slate-900 truncate">{sug.name}</span>
                            <span className="text-slate-600 gb-num shrink-0">
                              {shiftShortLabel(sug.shift)} · {sug.schedule}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="gb-notes"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Mensaje del compañero / motivo (opcional)
                    </label>
                    <textarea
                      id="gb-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Puedes pegar aquí tal cual el mensaje que te mandó por WhatsApp..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 resize-none"
                    />
                  </div>
                </div>

                {/* SELECCIÓN BLINDADA DE DELEGADO (SOLO LOS 2 DE SU TURNO) */}
                <div className="pt-2 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Delegado(a) de {selectedOperator.shift === 'manana' ? 'Mañana' : 'Tarde'} que gestiona
                    </h3>
                    <span
                      className={cx(
                        'px-2 py-0.5 rounded-md text-[11px] font-bold',
                        selectedOperator.shift === 'manana'
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-indigo-100 text-indigo-950',
                      )}
                    >
                      Filtro activo
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {allowedDelegates.map((del) => {
                      const isSelected = activeDelegate?.id === del.id;
                      const isMorning = del.shift === 'manana';
                      const count = pendingByDelegate[del.id] || 0;
                      return (
                        <button
                          key={del.id}
                          type="button"
                          onClick={() => setSelectedDelegateId(del.id)}
                          className={cx(
                            'p-3.5 rounded-xl border-2 text-left transition flex items-start justify-between gap-2.5',
                            isSelected
                              ? isMorning
                                ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-sm'
                                : 'bg-indigo-50 border-indigo-600 text-indigo-950 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300',
                          )}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold truncate">{del.name}</p>
                            <p
                              className={cx(
                                'text-xs mt-0.5 gb-num',
                                isSelected
                                  ? isMorning
                                    ? 'text-amber-900'
                                    : 'text-indigo-900'
                                  : 'text-slate-500',
                              )}
                            >
                              {del.roleLabel} · {count} {count === 1 ? 'pendiente' : 'pendientes'}
                            </p>
                          </div>
                          <span
                            className={cx(
                              'w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5',
                              isSelected
                                ? isMorning
                                  ? 'bg-amber-500 border-amber-500 text-amber-950'
                                  : 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-slate-300 bg-white',
                            )}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      Los 2 delegados de{' '}
                      <strong>{selectedOperator.shift === 'manana' ? 'Tarde' : 'Mañana'}</strong>{' '}
                      están bloqueados en esta solicitud para evitar cruces.
                    </span>
                  </p>
                </div>

                {/* Error de validación */}
                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Vista previa compacta del mensaje WhatsApp */}
                {previewMessage && (
                  <details className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs">
                    <summary className="font-bold text-slate-700 cursor-pointer select-none">
                      Ver vista previa del mensaje de WhatsApp ({draftRecord?.folio})
                    </summary>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-slate-700 leading-relaxed border-t border-slate-200 pt-2">
                      {previewMessage}
                    </pre>
                  </details>
                )}

                {/* Botones de acción */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    disabled={isSendingWa}
                    onClick={handleSendToDelegateWhatsapp}
                    className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 text-white font-extrabold text-sm sm:text-base shadow-sm flex items-center justify-center gap-2 transition"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {isSendingWa
                        ? 'Abriendo WhatsApp...'
                        : `Enviar por WhatsApp a ${activeDelegate?.name || 'Delegado'}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyAndSave}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
                  >
                    <Copy className="w-4 h-4 shrink-0" />
                    <span>Solo copiar mensaje y guardar en Seguimiento</span>
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            PESTAÑA 2: SEGUIMIENTO / HISTORIAL (PARA QUE NO SE CRUCEN LAS RESPUESTAS)
           ═══════════════════════════════════════════════════════════════════════ */}
        {tab === 'pendientes' && (
          <section className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900">
                  Control de peticiones y respuestas
                </h2>
                <span className="text-xs font-bold text-slate-600 gb-num">
                  {totalPending} pendientes
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="Buscar por compañero, folio (GB-001) o delegado..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHistoryStatusFilter('pendiente')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border transition',
                      historyStatusFilter === 'pendiente'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200',
                    )}
                  >
                    Pendientes ({totalPending})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryStatusFilter('todos')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border transition',
                      historyStatusFilter === 'todos'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200',
                    )}
                  >
                    Todos ({state.petitions.length})
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setHistoryShiftFilter('todos')}
                    className={cx(
                      'px-2.5 py-1.5 rounded-lg text-xs font-bold border',
                      historyShiftFilter === 'todos'
                        ? 'bg-slate-200 text-slate-900 border-slate-300'
                        : 'bg-white text-slate-600 border-slate-200',
                    )}
                  >
                    Ambos
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryShiftFilter('manana')}
                    className={cx(
                      'px-2.5 py-1.5 rounded-lg text-xs font-bold border',
                      historyShiftFilter === 'manana'
                        ? 'bg-amber-400 text-amber-950 border-amber-500'
                        : 'bg-amber-50 text-amber-900 border-amber-200',
                    )}
                  >
                    Mañana
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryShiftFilter('tarde')}
                    className={cx(
                      'px-2.5 py-1.5 rounded-lg text-xs font-bold border',
                      historyShiftFilter === 'tarde'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-indigo-50 text-indigo-900 border-indigo-200',
                    )}
                  >
                    Tarde
                  </button>
                </div>
              </div>
            </div>

            {filteredPetitions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-extrabold text-slate-900">
                  No hay gestiones en esta vista
                </p>
                <p className="text-xs text-slate-600">
                  Cada cambio de turno que envíes quedará registrado aquí con su delegado y turno exacto.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPetitions.map((pet) => {
                  const isMorning = pet.shift === 'manana';
                  return (
                    <article
                      key={pet.id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="gb-num text-xs font-extrabold px-2 py-0.5 rounded-md bg-slate-900 text-white">
                              {pet.folio}
                            </span>
                            <span
                              className={cx(
                                'px-2.5 py-0.5 rounded-md border text-xs font-extrabold inline-flex items-center gap-1',
                                isMorning
                                  ? 'bg-amber-100 border-amber-300 text-amber-950'
                                  : 'bg-indigo-100 border-indigo-300 text-indigo-950',
                              )}
                            >
                              {isMorning ? (
                                <Sun className="w-3 h-3" />
                              ) : (
                                <Moon className="w-3 h-3" />
                              )}
                              <span>{isMorning ? 'MAÑANA' : 'TARDE'}</span>
                            </span>
                            <span
                              className={cx(
                                'px-2 py-0.5 rounded-md text-[11px] font-bold',
                                pet.status === 'pendiente'
                                  ? 'bg-amber-50 text-amber-900 border border-amber-200'
                                  : pet.status === 'aprobado'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-red-100 text-red-900',
                              )}
                            >
                              {pet.status === 'pendiente'
                                ? 'Pendiente'
                                : pet.status === 'aprobado'
                                  ? 'Aprobado'
                                  : 'No procedió'}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900">
                            {pet.operatorName}
                          </h3>
                          <p className="text-xs text-slate-600 gb-num">
                            {pet.operatorCode} · Horario {pet.operatorSchedule} ·{' '}
                            {formatRelativeTime(pet.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-3 text-xs space-y-1 text-slate-800">
                        <p>
                          <strong className="text-slate-900">Fecha cambio:</strong> {pet.targetDate}
                        </p>
                        <p>
                          <strong className="text-slate-900">Detalle:</strong>{' '}
                          {pet.requestedScheduleOrPartner}
                        </p>
                        {pet.notes && (
                          <p className="text-slate-600">
                            <strong className="text-slate-800">Nota:</strong> {pet.notes}
                          </p>
                        )}
                      </div>

                      {/* Caja que recuerda exactamente QUÉ DELEGADO lo trae */}
                      <div
                        className={cx(
                          'rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2',
                          isMorning
                            ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                            : 'bg-indigo-50/80 border-indigo-200 text-indigo-950',
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <UserCheck className="w-4 h-4 shrink-0" />
                          <span className="text-xs font-bold truncate">
                            Lo lleva: <strong>{pet.delegateName}</strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleFollowUpWhatsapp(pet)}
                          className="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Preguntar</span>
                        </button>
                      </div>

                      {/* Botones de resolución */}
                      <div className="flex items-center gap-2 pt-1">
                        {pet.status !== 'aprobado' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(pet.id, 'aprobado')}
                            className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Aprobado</span>
                          </button>
                        )}
                        {pet.status !== 'rechazado' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(pet.id, 'rechazado')}
                            className="flex-1 py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>No procedió</span>
                          </button>
                        )}
                        {pet.status !== 'pendiente' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(pet.id, 'pendiente')}
                            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Reabrir</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            PESTAÑA 3: BASE DE EXCEL Y LOS 4 DELEGADOS
           ═══════════════════════════════════════════════════════════════════════ */}
        {tab === 'base' && (
          <div className="space-y-5">
            {/* BLOQUE A: LOS 4 DELEGADOS (2 MAÑANA Y 2 TARDE) */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Los 4 Delegados Sindicales
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pon aquí el nombre real y WhatsApp (10 dígitos) de cada delegado.
                  </p>
                </div>
                <Users className="w-5 h-5 text-slate-400 shrink-0" />
              </div>

              {/* Etiqueta Demo vs Real */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-slate-900">
                    {state.demoTag ? 'Prefijo [DEMO] activado en mensajes' : 'Modo real (sin prefijo DEMO)'}
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {state.demoTag
                      ? `Hoy envía pruebas a ${DEMO_WHATSAPP}. Quítalo cuando pongas los teléfonos reales.`
                      : 'Los mensajes salen limpios directo al número de cada delegado.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      demoTag: prev.demoTag ? '' : DEFAULT_DEMO_TAG,
                    }))
                  }
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                >
                  {state.demoTag ? 'Pasar a Real' : 'Activar Demo'}
                </button>
              </div>

              {/* 2 de Mañana */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                  <Sun className="w-4 h-4 text-amber-600" />
                  <span>DELEGADOS DE LA MAÑANA (2)</span>
                </div>
                {state.delegates
                  .filter((d) => d.shift === 'manana')
                  .map((del) => (
                    <div
                      key={del.id}
                      className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      <div>
                        <label className="block text-[11px] font-bold text-amber-950 mb-0.5">
                          Nombre del delegado(a)
                        </label>
                        <input
                          type="text"
                          value={del.name}
                          onChange={(e) => handleDelegateEdit(del, 'name', e.target.value)}
                          onBlur={() => handleDelegateBlur(del)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-amber-300 text-xs font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-amber-950 mb-0.5">
                          WhatsApp (10 dígitos o con 521)
                        </label>
                        <input
                          type="tel"
                          value={del.whatsapp}
                          onChange={(e) => handleDelegateEdit(del, 'whatsapp', e.target.value)}
                          onBlur={() => handleDelegateBlur(del)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-slate-900 gb-num"
                        />
                      </div>
                    </div>
                  ))}
              </div>

              {/* 2 de Tarde */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-950">
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span>DELEGADOS DE LA TARDE (2)</span>
                </div>
                {state.delegates
                  .filter((d) => d.shift === 'tarde')
                  .map((del) => (
                    <div
                      key={del.id}
                      className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      <div>
                        <label className="block text-[11px] font-bold text-indigo-950 mb-0.5">
                          Nombre del delegado(a)
                        </label>
                        <input
                          type="text"
                          value={del.name}
                          onChange={(e) => handleDelegateEdit(del, 'name', e.target.value)}
                          onBlur={() => handleDelegateBlur(del)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-indigo-300 text-xs font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-indigo-950 mb-0.5">
                          WhatsApp (10 dígitos o con 521)
                        </label>
                        <input
                          type="tel"
                          value={del.whatsapp}
                          onChange={(e) => handleDelegateEdit(del, 'whatsapp', e.target.value)}
                          onBlur={() => handleDelegateBlur(del)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-indigo-300 text-xs font-semibold text-slate-900 gb-num"
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </section>

            {/* BLOQUE B: CARGAR EXCEL (.XLSX / .CSV) O PEGAR CELDAS */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Cargar lista de Excel de Operadores
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Acepta archivo <strong>.xlsx</strong> (incluso con pestañas separadas Mañana y Tarde),{' '}
                    <strong>.csv</strong>, o copiar y pegar directo desde Excel.
                  </p>
                </div>
                <FileSpreadsheet className="w-5 h-5 text-emerald-700 shrink-0" />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold text-slate-700">
                  Si una lista no trae columna de turno, asignar por defecto a:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFallbackImportShift('manana')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5',
                      fallbackImportShift === 'manana'
                        ? 'bg-amber-500 text-amber-950 border-amber-500'
                        : 'bg-white text-slate-700 border-slate-200',
                    )}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Mañana</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFallbackImportShift('tarde')}
                    className={cx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5',
                      fallbackImportShift === 'tarde'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200',
                    )}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Tarde</span>
                  </button>
                </div>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.csv,.tsv,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-slate-900 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>Seleccionar archivo Excel (.xlsx o .csv)</span>
                </button>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="gb-paste-excel"
                  className="block text-xs font-bold text-slate-700"
                >
                  O pega aquí filas copiadas desde Excel (Nombre, Turno, Horario, ID):
                </label>
                <textarea
                  id="gb-paste-excel"
                  rows={3}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={'Ejemplo:\nJuan Pérez\tMañana\t07:00 - 15:00\nAna Gómez\tTarde\t14:00 - 22:00'}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                />
                {pasteText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={handleParsePasted}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Previsualizar celdas pegadas
                  </button>
                )}
              </div>

              {importError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              {importPreview && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 space-y-3">
                  <p className="text-xs font-extrabold text-emerald-950 gb-num">
                    Detectados {importPreview.operators.length} operadores:{' '}
                    {importPreview.mananaCount} de Mañana y {importPreview.tardeCount} de Tarde.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => applyImport('replace')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold"
                    >
                      Reemplazar padrón actual
                    </button>
                    <button
                      type="button"
                      onClick={() => applyImport('merge')}
                      className="px-3.5 py-2 rounded-xl bg-white border border-emerald-400 text-emerald-950 text-xs font-bold"
                    >
                      Sumar al padrón actual
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportPreview(null)}
                      className="px-3 py-2 rounded-xl text-emerald-900 text-xs font-semibold"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* BLOQUE C: AGREGAR UN OPERADOR RÁPIDO MANUALMENTE */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900">
                Agregar un compañero individual
              </h2>
              <form onSubmit={handleAddSingleOperator} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={newOpName}
                    onChange={(e) => setNewOpName(e.target.value)}
                    placeholder="Nombre completo *"
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium"
                  />
                  <input
                    type="text"
                    value={newOpCode}
                    onChange={(e) => setNewOpCode(e.target.value)}
                    placeholder="ID / Nómina"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium gb-num"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <select
                    value={newOpShift}
                    onChange={(e) => {
                      const s = e.target.value as Shift;
                      setNewOpShift(s);
                      setNewOpSchedule(s === 'manana' ? '07:00 - 15:00' : '14:00 - 22:00');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold"
                  >
                    <option value="manana">Turno Mañana</option>
                    <option value="tarde">Turno Tarde</option>
                  </select>
                  <input
                    type="text"
                    value={newOpSchedule}
                    onChange={(e) => setNewOpSchedule(e.target.value)}
                    placeholder="Horario (ej. 07:00 - 15:00)"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium gb-num"
                  />
                  <input
                    type="text"
                    value={newOpArea}
                    onChange={(e) => setNewOpArea(e.target.value)}
                    placeholder="Campaña / Área"
                    className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Guardar compañero</span>
                </button>
              </form>
            </section>

            {/* Restaurar datos demo */}
            <div className="flex items-center justify-between px-2 text-xs text-slate-500">
              <span>Diseñado por IMAGINE &amp; STAMP</span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar demo inicial</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setState(resetCoordinacionToDemo());
                      setConfirmReset(false);
                      showToast('Datos de demostración restaurados.', 'info');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold"
                  >
                    Confirmar reinicio
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="font-semibold text-slate-600"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
