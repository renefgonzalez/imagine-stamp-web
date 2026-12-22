import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Loader2, Phone, Plus, Search, Trash2 } from 'lucide-react';
import type { AdminOrder, OrderStatus } from '../lib/adminSettingsApi';
import { createOrder, deleteOrder, fetchOrders, newFolio, updateOrderStatus } from '../lib/reviewsOrdersApi';
import { btnDanger, btnGhost, btnPrimary, errorText, inputCls, labelCls, money, type Notify } from './ui';

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  pendiente: { label: 'Pendiente', cls: 'bg-[#FFB000]/15 text-[#FFB000]' },
  contactado: { label: 'Contactado', cls: 'bg-sky-500/15 text-sky-300' },
  pagado: { label: 'Pagado', cls: 'bg-emerald-500/15 text-emerald-300' },
  entregado: { label: 'Entregado', cls: 'bg-emerald-500/25 text-emerald-200' },
  cancelado: { label: 'Cancelado', cls: 'bg-rose-500/15 text-rose-300' },
};

export default function OrdersTab({ notify }: { notify: Notify }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [unitType, setUnitType] = useState('Patrulla');
  const [itemsSummary, setItemsSummary] = useState('');
  const [total, setTotal] = useState('');
  const [notes, setNotes] = useState('');

  const load = React.useCallback(async () => {
    try {
      setOrders(await fetchOrders());
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (fn: () => Promise<void>, msg: string) => {
    setSaving(true);
    try {
      await fn();
      notify('ok', msg);
      await load();
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2 || !itemsSummary.trim()) return;
    const folio = newFolio();
    await run(
      () =>
        createOrder(
          {
            folio,
            customerName,
            customerPhone,
            unitType,
            itemsSummary: itemsSummary.trim(),
            total: Number(total) || null,
            notes,
          },
          'panel',
        ),
      `Pedido ${folio} registrado.`,
    );
    setCustomerName('');
    setCustomerPhone('');
    setItemsSummary('');
    setTotal('');
    setNotes('');
    setShowNew(false);
  };

  const updateOrder = (id: string, patch: Partial<AdminOrder>, msg: string) => {
    if (patch.status) void run(() => updateOrderStatus(id, patch.status as OrderStatus), msg);
  };

  const remove = (o: AdminOrder) => {
    if (!window.confirm(`¿Borrar el pedido ${o.folio}? No se puede deshacer.`)) return;
    void run(() => deleteOrder(o.id), `Pedido ${o.folio} borrado.`);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.folio.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#FFB000]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-extrabold uppercase tracking-wide">
            Pedidos y cotizaciones
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Cada pedido que un cliente manda por WhatsApp desde el carrito queda aquí con su folio. Cambia el estado conforme avanza.
          </p>
        </div>
        <button type="button" onClick={() => setShowNew((v) => !v)} className={btnPrimary}>
          <Plus className="h-4 w-4" />
          Registrar pedido
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-[#FFB000]/30 bg-[#0E1218] p-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Cliente / Empresa *</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Ej. Municipio de Toluca" className={inputCls} required />
          </div>
          <div>
            <label className={labelCls}>Teléfono / WhatsApp</label>
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="55 1234 5678" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Unidad</label>
            <select value={unitType} onChange={(e) => setUnitType(e.target.value)} className={inputCls}>
              <option>Patrulla</option>
              <option>Grúa</option>
              <option>Ambulancia</option>
              <option>Moto</option>
              <option>Escolta / Otro</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Equipos solicitados *</label>
            <input value={itemsSummary} onChange={(e) => setItemsSummary(e.target.value)} placeholder="Ej. 2x Torreta CA64RB, 1x Sirena 100W" className={inputCls} required />
          </div>
          <div>
            <label className={labelCls}>Total estimado ($ MXN)</label>
            <input type="number" min="0" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="0 = Por cotizar" className={inputCls} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>Notas internas</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Envío, cita previa, comprobante..." className={inputCls} />
          </div>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <button type="submit" disabled={saving} className={btnPrimary}>
              Guardar pedido
            </button>
            <button type="button" onClick={() => setShowNew(false)} className={btnGhost}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar folio, cliente o teléfono..." className={`${inputCls} pl-10`} />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value as 'all' | OrderStatus)} className={`${inputCls} sm:w-48`}>
          <option value="all">Todos los estados</option>
          <option value="pendiente">Pendientes</option>
          <option value="contactado">Contactados</option>
          <option value="pagado">Pagados</option>
          <option value="entregado">Entregados</option>
          <option value="cancelado">Cancelados</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0E1218] p-10 text-center text-sm text-[#94A3B8]">
          <ClipboardList className="mx-auto mb-2 h-8 w-8 text-[#FFB000]" />
          No hay pedidos con este filtro. Los pedidos del carrito aparecen solos; también puedes registrar uno a mano.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => {
            const meta = STATUS_META[o.status];
            const cleanDigits = o.customerPhone.replace(/\D/g, '');
            return (
              <div key={o.id} className="rounded-2xl border border-white/10 bg-[#0E1218] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#FFB000]">{o.folio}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.cls}`}>{meta.label}</span>
                      <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-[#94A3B8]">{o.unitType}</span>
                    </div>
                    <p className="mt-1 text-base font-bold text-[#F2F4F7]">{o.customerName}</p>
                    <p className="whitespace-pre-line text-sm text-[#94A3B8]">{o.itemsSummary}</p>
                    {o.notes && <p className="mt-1 text-xs text-[#64748B]">Nota: {o.notes}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-[#FFB000]">{o.total > 0 ? money(o.total) : 'Por cotizar'}</p>
                    <p className="text-xs text-[#64748B]">{new Date(o.createdAt).toLocaleDateString('es-MX')}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/5 pt-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrder(o.id, { status: e.target.value as OrderStatus }, `Estado de ${o.folio} actualizado.`)}
                    className={`${inputCls} w-auto min-w-[150px] py-1.5 text-xs`}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="contactado">Contactado</option>
                    <option value="pagado">Pagado</option>
                    <option value="entregado">Entregado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                  {cleanDigits && (
                    <a
                      href={`https://wa.me/${cleanDigits.length === 10 ? `52${cleanDigits}` : cleanDigits}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`${btnGhost} min-h-9 px-3 text-xs`}
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      WhatsApp
                    </a>
                  )}
                  <button type="button" onClick={() => remove(o)} className={`${btnDanger} ml-auto min-h-9 px-3`} aria-label="Eliminar pedido">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
