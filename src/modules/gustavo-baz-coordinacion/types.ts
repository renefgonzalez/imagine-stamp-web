export type Shift = 'manana' | 'tarde';

export type PetitionKind = 'cambio_turno' | 'permiso' | 'vacaciones' | 'incidencia';

export type SwapMode = 'permuta' | 'horario';

export type PetitionStatus = 'pendiente' | 'aprobado' | 'rechazado';

export interface Operator {
  id: string;
  employeeCode: string;
  name: string;
  shift: Shift;
  schedule: string;
  restDay?: string;
  area?: string;
  phone?: string;
}

export interface Delegate {
  id: string;
  name: string;
  shift: Shift;
  whatsapp: string;
  roleLabel: string;
}

export interface PetitionRecord {
  id: string;
  folio: string;
  createdAt: string;
  updatedAt: string;
  kind: PetitionKind;
  status: PetitionStatus;
  operatorId: string;
  operatorName: string;
  operatorCode: string;
  shift: Shift;
  operatorSchedule: string;
  delegateId: string;
  delegateName: string;
  delegateWhatsapp: string;
  // Campos específicos de Cambio de Turno
  swapMode: SwapMode;
  targetDate: string;
  requestedScheduleOrPartner: string;
  notes: string;
  resolutionNote?: string;
}

export interface CoordinacionState {
  operators: Operator[];
  delegates: Delegate[];
  petitions: PetitionRecord[];
  demoTag: string;
  nextFolioNumber: number;
}
