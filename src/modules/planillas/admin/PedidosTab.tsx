import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Copy, Send, AlertTriangle, CheckCircle as CheckCircle2, Download, FileText, Check } from 'lucide-react';
import { getPlanillasSupabase } from '../lib/supabaseClient';
import type { PlanillaPedido } from '../types';

const ESTADO_LABEL: Record<PlanillaPedido['estado'], string> = {
  pendiente: 'Pendiente',
  pagado: 'Pagado',
  cancelado: 'Cancelado',
};

const ESTADO_COLOR: Record<PlanillaPedido['estado'], string> = {
  pendiente: 'bg-amber-100 text-amber-700',
  pagado: 'bg-emerald-100 text-emerald-700',
  cancelado: 'bg-neutral-100 text-neutral-700',
};

const METODO_LABEL: Record<PlanillaPedido['metodo_pago'], string> = {
  transferencia: 'Transferencia',
  mercadopago: 'Mercado Pago',
};

export function PedidosTab() {
  const [pedidos, setPedidos] = useState<PlanillaPedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    const supabase = getPlanillasSupabase();
    if (!supabase) return;
    try {
      const { data, error: err } = await supabase
        .from('planilla_pedidos')
        .select('*')
        .order('created_at', { ascending: false });
      if (err) throw err;
      setPedidos(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstado = async (id: string, nuevoEstado: PlanillaPedido['estado']) => {
    const supabase = getPlanillasSupabase();
    if (!supabase) return;

    const prev = pedidos.find((p) => p.id === id);
    if (!prev) return;

    // Optimistic update
    setPedidos((p) => p.map((x) => (x.id === id ? { ...x, estado: nuevoEstado } : x)));

    try {
      const { error: err } = await supabase
        .from('planilla_pedidos')
        .update({ estado: nuevoEstado, pagado_at: nuevoEstado === 'pagado' ? new Date().toISOString() : null })
        .eq('id', id);
      if (err) throw err;
      setSuccess(`Pedido marcado como ${ESTADO_LABEL[nuevoEstado]}`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (e) {
      // Revertir
      setPedidos((p) => p.map((x) => (x.id === id ? prev : x)));
      setError(e instanceof Error ? e.message : 'Error al actualizar');
      setTimeout(() => setError(null), 3000);
    }
  };

  const copiarEnlace = (token: string) => {
    const url = `${window.location.origin}/#/descarga/${token}`;
    navigator.clipboard.writeText(url);
    setCopiado(token);
    setTimeout(() => setCopiado(null), 2000);
  };

  const enviarWhatsApp = (pedido: PlanillaPedido) => {
    const url = `${window.location.origin}/#/descarga/${pedido.token}`;
    const mensaje =
      `Hola ${pedido.nombre}, tu pedido ${pedido.folio} está confirmado y pagado.\n\n` +
      `Descarga tus planillas aquí: ${url}\n\n` +
      `Tienes 5 descargas disponibles por planilla. El enlace expira tras usarlas.\n\n` +
      `Gracias por comprar en Imagine & Stamp`;
    window.location.href = `https://wa.me/${pedido.whatsapp}?text=${encodeURIComponent(mensaje)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-3 border-secondary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h2 className="font-headline text-2xl font-manrope font-bold text-primary">Pedidos</h2>
        <span className="text-sm text-neutral-500">
          {pedidos.length} pedido{pedidos.length !== 1 ? 's' : ''}
        </span>
      </motion.div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Folio</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Cliente</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Planillas</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Total</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Método</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Descargas</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Fecha</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {pedidos.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-mono text-sm text-primary">{p.folio}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-primary">{p.nombre}</p>
                    <p className="text-xs text-neutral-500 font-mono">{p.whatsapp}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.planilla_ids.map((pid) => (
                        <span key={pid} className="px-2 py-0.5 text-xs bg-neutral-100 text-neutral-600 rounded">
                          #{pid}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-primary">${p.total.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-neutral-600">{METODO_LABEL[p.metodo_pago]}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${ESTADO_COLOR[p.estado]}`}>
                      {ESTADO_LABEL[p.estado]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-neutral-600">
                    {p.descargas} / {p.max_descargas}
                  </td>
                  <td className="px-4 py-3 text-sm text-neutral-500">
                    {new Date(p.created_at).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {p.estado === 'pendiente' && p.metodo_pago === 'transferencia' && (
                        <>
                          <button
                            onClick={() => actualizarEstado(p.id, 'pagado')}
                            className="px-3 py-1.5 text-xs font-medium bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors flex items-center gap-1"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Pagar
                          </button>
                          <button
                            onClick={() => actualizarEstado(p.id, 'cancelado')}
                            className="px-3 py-1.5 text-xs font-medium bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 transition-colors flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Cancelar
                          </button>
                        </>
                      )}
                      {p.estado === 'pagado' && (
                        <>
                          <button
                            onClick={() => copiarEnlace(p.token)}
                            className="px-3 py-1.5 text-xs font-medium bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors flex items-center gap-1"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiado === p.token ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> ¡Copiado!
                              </>
                            ) : (
                              'Copiar enlace'
                            )}
                          </button>
                          <button
                            onClick={() => enviarWhatsApp(p)}
                            className="px-3 py-1.5 text-xs font-medium bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" /> WhatsApp
                          </button>
                        </>
                      )}
                      {p.estado === 'cancelado' && (
                        <span className="text-xs text-neutral-500">Cancelado</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {pedidos.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-neutral-500">
                    No hay pedidos aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}