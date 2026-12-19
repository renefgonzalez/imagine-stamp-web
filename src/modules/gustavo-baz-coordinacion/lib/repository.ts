import { DEMO_WHATSAPP, INITIAL_DEMO_STATE } from '../data/demoData';
import { CoordinacionState, Delegate, Operator, PetitionRecord, PetitionStatus, Shift } from '../types';

const STORAGE_KEY = 'gb_coordinacion_sindicato_v1';

/**
 * Capa de repositorio desacoplada.
 * Hoy persiste en localStorage para el demo; lista para conectarse a Supabase
 * (tablas sugeridas: gb_operadores, gb_delegados, gb_peticiones) sin reescribir la UI.
 */
export function loadCoordinacionState(): CoordinacionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_STATE;
    const parsed = JSON.parse(raw) as Partial<CoordinacionState>;
    return {
      operators: Array.isArray(parsed.operators) && parsed.operators.length > 0
        ? parsed.operators
        : INITIAL_DEMO_STATE.operators,
      delegates: Array.isArray(parsed.delegates) && parsed.delegates.length === 4
        ? parsed.delegates
        : INITIAL_DEMO_STATE.delegates,
      petitions: Array.isArray(parsed.petitions) ? parsed.petitions : INITIAL_DEMO_STATE.petitions,
      demoTag: typeof parsed.demoTag === 'string' ? parsed.demoTag : INITIAL_DEMO_STATE.demoTag,
      nextFolioNumber: typeof parsed.nextFolioNumber === 'number' && parsed.nextFolioNumber >= 1
        ? parsed.nextFolioNumber
        : INITIAL_DEMO_STATE.nextFolioNumber,
    };
  } catch {
    return INITIAL_DEMO_STATE;
  }
}

export function saveCoordinacionState(state: CoordinacionState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Si el almacenamiento está lleno o restringido en navegación privada, continúa en memoria.
  }
}

export function resetCoordinacionToDemo(): CoordinacionState {
  saveCoordinacionState(INITIAL_DEMO_STATE);
  return INITIAL_DEMO_STATE;
}

export function formatFolio(num: number): string {
  return `GB-${String(num).padStart(3, '0')}`;
}

export function normalizeText(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function normalizeWhatsappNumber(input: string): string {
  const digits = (input || '').replace(/\D/g, '');
  if (!digits) return DEMO_WHATSAPP;
  if (digits.length === 10) return `521${digits}`;
  if (digits.length === 12 && digits.startsWith('52')) return `521${digits.slice(2)}`;
  return digits;
}

export function shiftLabel(shift: Shift): string {
  return shift === 'manana' ? 'TURNO MAÑANA (MATUTINO)' : 'TURNO TARDE (VESPERTINO)';
}

export function shiftShortLabel(shift: Shift): string {
  return shift === 'manana' ? 'Mañana' : 'Tarde';
}

export function buildPetitionWhatsappMessage(
  record: PetitionRecord,
  demoTag: string,
): string {
  const prefix = demoTag ? `${demoTag.trim()} ` : '';
  const shiftHeader = record.shift === 'manana' ? 'TURNO MAÑANA (MATUTINO)' : 'TURNO TARDE (VESPERTINO)';
  const modeLabel = record.swapMode === 'permuta' ? 'Permuta con compañero(a)' : 'Ajuste / cambio de horario';

  const lines = [
    `${prefix}*SOLICITUD SINDICAL · ${record.folio}*`,
    `*Trámite:* Cambio de turno`,
    `*Turno verificado:* ${shiftHeader}`,
    `*Delegado(a) asignado(a):* ${record.delegateName}`,
    `────────────────────`,
    `*Compañero(a):* ${record.operatorName}`,
    record.operatorCode ? `*ID / Nómina:* ${record.operatorCode}` : '',
    record.operatorSchedule ? `*Horario actual:* ${record.operatorSchedule}` : '',
    `────────────────────`,
    `*Modalidad:* ${modeLabel}`,
    `*Fecha(s) del cambio:* ${record.targetDate}`,
    `*Detalle del cambio:* ${record.requestedScheduleOrPartner}`,
    record.notes ? `*Motivo / mensaje:* ${record.notes}` : '',
    `────────────────────`,
    `Por favor confírmame con el folio *${record.folio}* cuando quede gestionado.`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildFollowUpWhatsappMessage(
  record: PetitionRecord,
  demoTag: string,
): string {
  const prefix = demoTag ? `${demoTag.trim()} ` : '';
  const shiftHeader = record.shift === 'manana' ? 'MAÑANA' : 'TARDE';
  return [
    `${prefix}Hola *${record.delegateName}*, te consulto el seguimiento del folio *${record.folio}*:`,
    `• *Compañero(a):* ${record.operatorName} (${shiftHeader})`,
    `• *Trámite:* Cambio de turno para ${record.targetDate}`,
    `• *Detalle:* ${record.requestedScheduleOrPartner}`,
    `¿Ya tenemos respuesta para avisarle al compañero(a)?`,
  ].join('\n');
}

export function createWhatsappHref(phone: string, message: string): string {
  const cleanPhone = normalizeWhatsappNumber(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function updateDelegateInList(
  delegates: Delegate[],
  updated: Delegate,
): Delegate[] {
  return delegates.map((d) =>
    d.id === updated.id
      ? { ...updated, whatsapp: normalizeWhatsappNumber(updated.whatsapp) }
      : d,
  );
}

export function updatePetitionStatusInList(
  petitions: PetitionRecord[],
  id: string,
  status: PetitionStatus,
  resolutionNote?: string,
): PetitionRecord[] {
  const now = new Date().toISOString();
  return petitions.map((p) =>
    p.id === id
      ? {
          ...p,
          status,
          resolutionNote: resolutionNote !== undefined ? resolutionNote : p.resolutionNote,
          updatedAt: now,
        }
      : p,
  );
}

export function upsertOperatorsList(
  existing: Operator[],
  incoming: Operator[],
  mode: 'replace' | 'merge',
): Operator[] {
  if (mode === 'replace') return incoming;
  const byKey = new Map<string, Operator>();
  for (const op of existing) {
    const key = op.employeeCode ? normalizeText(op.employeeCode) : normalizeText(op.name);
    byKey.set(key, op);
  }
  for (const op of incoming) {
    const key = op.employeeCode ? normalizeText(op.employeeCode) : normalizeText(op.name);
    byKey.set(key, op);
  }
  return Array.from(byKey.values());
}
