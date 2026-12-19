import { CoordinacionState, Delegate, Operator, PetitionKind } from '../types';

// Regla Imagine & Stamp: en demos usar siempre el WhatsApp de René con demoTag, nunca números inventados.
export const DEMO_WHATSAPP = '5215650469993';
export const DEFAULT_DEMO_TAG = '[DEMO Coordinación GB] ';

export const PETITION_CATALOG: {
  id: PetitionKind;
  label: string;
  description: string;
  enabled: boolean;
}[] = [
  {
    id: 'cambio_turno',
    label: 'Cambio de turno',
    description: 'Permuta con compañero o ajuste temporal de horario',
    enabled: true,
  },
  {
    id: 'permiso',
    label: 'Permiso / Día',
    description: 'Próximamente',
    enabled: false,
  },
  {
    id: 'vacaciones',
    label: 'Vacaciones',
    description: 'Próximamente',
    enabled: false,
  },
  {
    id: 'incidencia',
    label: 'Incidencia / Retardo',
    description: 'Próximamente',
    enabled: false,
  },
];

export const DEMO_DELEGATES: Delegate[] = [
  {
    id: 'del-m1',
    name: 'Delegado Matutino 1 (editable)',
    shift: 'manana',
    whatsapp: DEMO_WHATSAPP,
    roleLabel: 'Guardia Mañana A',
  },
  {
    id: 'del-m2',
    name: 'Delegada Matutino 2 (editable)',
    shift: 'manana',
    whatsapp: DEMO_WHATSAPP,
    roleLabel: 'Guardia Mañana B',
  },
  {
    id: 'del-t1',
    name: 'Delegado Vespertino 1 (editable)',
    shift: 'tarde',
    whatsapp: DEMO_WHATSAPP,
    roleLabel: 'Guardia Tarde A',
  },
  {
    id: 'del-t2',
    name: 'Delegada Vespertino 2 (editable)',
    shift: 'tarde',
    whatsapp: DEMO_WHATSAPP,
    roleLabel: 'Guardia Tarde B',
  },
];

export const DEMO_OPERATORS: Operator[] = [
  // Turno Mañana (Matutino)
  { id: 'op-101', employeeCode: 'GB-1042', name: 'María Fernanda López García', shift: 'manana', schedule: '07:00 - 15:00', restDay: 'Domingo', area: 'Atención Clientes' },
  { id: 'op-102', employeeCode: 'GB-1087', name: 'Juan Carlos Hernández Pérez', shift: 'manana', schedule: '07:00 - 15:00', restDay: 'Sábado', area: 'Soporte Técnico' },
  { id: 'op-103', employeeCode: 'GB-1120', name: 'Dulce Karina Ramírez Soto', shift: 'manana', schedule: '08:00 - 16:00', restDay: 'Domingo', area: 'Retención' },
  { id: 'op-104', employeeCode: 'GB-1154', name: 'Luis Alberto Sánchez Mora', shift: 'manana', schedule: '08:00 - 16:00', restDay: 'Viernes', area: 'Atención Clientes' },
  { id: 'op-105', employeeCode: 'GB-1198', name: 'Verónica Guadalupe Torres Cruz', shift: 'manana', schedule: '09:00 - 17:00', restDay: 'Domingo', area: 'Cobranza' },
  { id: 'op-106', employeeCode: 'GB-1231', name: 'Miguel Ángel Flores Vázquez', shift: 'manana', schedule: '07:00 - 15:00', restDay: 'Sábado', area: 'Atención Clientes' },
  { id: 'op-107', employeeCode: 'GB-1279', name: 'Claudia Patricia Mendoza Ruiz', shift: 'manana', schedule: '08:00 - 16:00', restDay: 'Domingo', area: 'Validación' },
  { id: 'op-108', employeeCode: 'GB-1305', name: 'Jorge Eduardo Castillo Jiménez', shift: 'manana', schedule: '09:00 - 17:00', restDay: 'Sábado', area: 'Soporte Técnico' },
  { id: 'op-109', employeeCode: 'GB-1340', name: 'Adriana Elizabeth Morales Díaz', shift: 'manana', schedule: '07:00 - 15:00', restDay: 'Domingo', area: 'Retención' },

  // Turno Tarde (Vespertino)
  { id: 'op-201', employeeCode: 'GB-2015', name: 'Roberto Alejandro Gómez Reyes', shift: 'tarde', schedule: '14:00 - 22:00', restDay: 'Domingo', area: 'Atención Clientes' },
  { id: 'op-202', employeeCode: 'GB-2048', name: 'Jessica Paola Martínez Luna', shift: 'tarde', schedule: '14:00 - 22:00', restDay: 'Sábado', area: 'Retención' },
  { id: 'op-203', employeeCode: 'GB-2093', name: 'Daniel Alejandro Rojas Vargas', shift: 'tarde', schedule: '15:00 - 23:00', restDay: 'Domingo', area: 'Soporte Técnico' },
  { id: 'op-204', employeeCode: 'GB-2119', name: 'Laura Gabriela Ortiz Aguilar', shift: 'tarde', schedule: '14:00 - 22:00', restDay: 'Viernes', area: 'Cobranza' },
  { id: 'op-205', employeeCode: 'GB-2166', name: 'Fernando José Gutiérrez Navarro', shift: 'tarde', schedule: '15:00 - 23:00', restDay: 'Sábado', area: 'Atención Clientes' },
  { id: 'op-206', employeeCode: 'GB-2204', name: 'Alejandra Sofía Reyes Domínguez', shift: 'tarde', schedule: '14:00 - 22:00', restDay: 'Domingo', area: 'Validación' },
  { id: 'op-207', employeeCode: 'GB-2251', name: 'Óscar Iván Chávez Medina', shift: 'tarde', schedule: '15:00 - 23:00', restDay: 'Domingo', area: 'Soporte Técnico' },
  { id: 'op-208', employeeCode: 'GB-2290', name: 'Mónica Beatriz Herrera Castro', shift: 'tarde', schedule: '14:00 - 22:00', restDay: 'Sábado', area: 'Atención Clientes' },
  { id: 'op-209', employeeCode: 'GB-2334', name: 'Ricardo Antonio Vargas Peña', shift: 'tarde', schedule: '15:00 - 23:00', restDay: 'Domingo', area: 'Retención' },
];

export const INITIAL_DEMO_STATE: CoordinacionState = {
  operators: DEMO_OPERATORS,
  delegates: DEMO_DELEGATES,
  petitions: [
    {
      id: 'pet-demo-1',
      folio: 'GB-001',
      createdAt: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
      kind: 'cambio_turno',
      status: 'pendiente',
      operatorId: 'op-202',
      operatorName: 'Jessica Paola Martínez Luna',
      operatorCode: 'GB-2048',
      shift: 'tarde',
      operatorSchedule: '14:00 - 22:00',
      delegateId: 'del-t1',
      delegateName: 'Delegado Vespertino 1 (editable)',
      delegateWhatsapp: DEMO_WHATSAPP,
      swapMode: 'permuta',
      targetDate: 'Lunes 21 de diciembre',
      requestedScheduleOrPartner: 'Permuta con Laura Gabriela Ortiz Aguilar (GB-2119)',
      notes: 'Cita médica familiar por la tarde; ya acordado entre ambas compañeras.',
    },
  ],
  demoTag: DEFAULT_DEMO_TAG,
  nextFolioNumber: 2,
};
