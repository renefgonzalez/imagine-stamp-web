/**
 * Tipos para Tienda de Planillas DTF
 * Plan: docs/planes/dtf-planillas.md § Tienda digital
 */

export interface Planilla {
  id: number;
  codigo: string;           // ej. UV-001, TX-001
  tipo: 'uv' | 'textil';
  titulo: string;
  tema: string;             // navidad, flores, frases, mascotas...
  descripcion: string | null;
  precio: number;
  preview_url: string;      // WebP con marca de agua (baja resolución)
  medida: string;
  activa: boolean;
  orden: number;
  created_at: string;
}

export interface PlanillaPedido {
  id: string;
  folio: string;
  token: string;
  planilla_ids: number[];
  total: number;
  nombre: string;
  whatsapp: string;
  metodo_pago: 'transferencia' | 'mercadopago';
  estado: 'pendiente' | 'pagado' | 'cancelado';
  pago_ref: string | null;
  descargas: number;
  max_descargas: number;
  created_at: string;
  pagado_at: string | null;
}

export interface PlanillaCrearPedidoInput {
  planilla_ids: number[];
  nombre: string;
  whatsapp: string;
  metodo_pago?: 'transferencia' | 'mercadopago';
}

export interface PlanillaCrearPedidoOutput {
  folio: string;
  total: number;
  token: string;
}

export interface PlanillaDescargaResult {
  estado: 'pagado' | 'pendiente' | 'agotado' | 'no_encontrado';
  folio: string;
  codigo?: string;
  titulo?: string;
  drive_url?: string;
  descargas_restantes?: number;
}

export type PlanillaTipo = 'uv' | 'textil';
export type PlanillaTema = 'navidad' | 'flores' | 'frases' | 'mascotas' | 'gym' | 'varios';