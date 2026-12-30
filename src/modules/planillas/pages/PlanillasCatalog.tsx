import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Filter, ChevronDown, ShoppingCart, X, ArrowLeft, User, Phone, CreditCard, Loader2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PlanillaCard } from '../components/PlanillaCard';
import { usePlanillaCart, selectCartCount, selectCartTotal } from '../hooks/usePlanillaCart';
import { getPlanillasSupabase } from '../lib/supabaseClient';
import type { Planilla, PlanillaTipo, PlanillaTema, PlanillaCrearPedidoOutput } from '../types';
import { WHATSAPP_NUMBER } from '../config';

const TEMAS: { value: PlanillaTema; label: string }[] = [
  { value: 'navidad', label: 'Navidad' },
  { value: 'flores', label: 'Flores' },
  { value: 'frases', label: 'Frases' },
  { value: 'mascotas', label: 'Mascotas' },
  { value: 'gym', label: 'Gym / Fitness' },
  { value: 'varios', label: 'Varios' },
];

const TIPOS: { value: PlanillaTipo; label: string }[] = [
  { value: 'uv', label: 'DTF UV' },
  { value: 'textil', label: 'DTF Textil' },
];

export function PlanillasCatalog() {
  const navigate = useNavigate();
  const { items, clear } = usePlanillaCart();
  const count = usePlanillaCart(selectCartCount);
  const total = usePlanillaCart(selectCartTotal);
  const [planillas, setPlanillas] = useState<Planilla[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<PlanillaTipo | 'todos'>('todos');
  const [filtroTema, setFiltroTema] = useState<PlanillaTema | 'todos'>('todos');
  const [showFilters, setShowFilters] = useState(false);
  // Paso 2: formulario
  const [showCheckout, setShowCheckout] = useState(false);
  const [nombre, setNombre] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [metodoPago, setMetodoPago] = useState<'transferencia' | 'mercadopago'>('transferencia');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    async function cargar() {
      const supabase = getPlanillasSupabase();
      if (!supabase) {
        setError('Supabase no configurado');
        setLoading(false);
        return;
      }
      try {
        const { data, error: err } = await supabase
          .from('planillas')
          .select('*')
          .eq('activa', true)
          .order('orden', { ascending: true });
        if (err) throw err;
        setPlanillas(data || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error al cargar planillas');
      } finally {
        setLoading(false);
      }
    }
    cargar();
  }, []);

  const filtradas = useMemo(() => {
    return planillas.filter((p) => {
      const matchTipo = filtroTipo === 'todos' || p.tipo === filtroTipo;
      const matchTema = filtroTema === 'todos' || p.tema === filtroTema;
      return matchTipo && matchTema;
    });
  }, [planillas, filtroTipo, filtroTema]);

  const abrirPaso2 = () => {
    if (items.length === 0) return;
    setShowCheckout(true);
  };

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nombreTrim = nombre.trim();
    const whatsappClean = whatsapp.replace(/\D/g, '');

    if (nombreTrim.length < 2) {
      setSubmitError('El nombre debe tener al menos 2 caracteres');
      return;
    }
    if (whatsappClean.length !== 10) {
      setSubmitError('WhatsApp debe ser 10 dígitos (sin +52 ni espacios)');
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getPlanillasSupabase();
      if (!supabase) throw new Error('Supabase no configurado');

      const planillaIds = items.map((i) => i.id);

      const { data, error: rpcError } = await supabase.rpc('planilla_crear_pedido', {
        p_ids: planillaIds,
        p_nombre: nombreTrim,
        p_whatsapp: whatsappClean,
        p_metodo: metodoPago,
      });

      if (rpcError) throw rpcError;

      const resultado = data?.[0] as PlanillaCrearPedidoOutput | undefined;
      if (!resultado) throw new Error('No se recibió respuesta del servidor');

      const { folio, total: totalPedido, token } = resultado;

      // Vaciar carrito
      clear();

      // Armar mensaje para WhatsApp
      const lineas = items.map(
        (i) => `• ${i.codigo} – ${i.titulo} – $${i.precio.toLocaleString()}`
      );
      const mensaje =
        `Hola, nuevo pedido de planillas DTF:\n\n` +
        `Folio: ${folio}\n` +
        `Total: $${totalPedido.toLocaleString()}\n\n` +
        `Planillas:\n` +
        lineas.join('\n') +
        `\n\nCliente: ${nombreTrim}\n` +
        `WhatsApp: ${whatsappClean}\n` +
        `Método: ${metodoPago === 'transferencia' ? 'Transferencia' : 'Mercado Pago'}`;

      // Navegar a WhatsApp
      window.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;

      // Cerrar modal
      setShowCheckout(false);
      setNombre('');
      setWhatsapp('');
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Error al crear el pedido');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-3 border-secondary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 px-4">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-2.5 font-semibold text-white hover:bg-secondary/90 transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-background pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <h1 className="font-headline text-3xl sm:text-4xl font-manrope font-bold text-primary">
              Planillas DTF listas para imprimir
            </h1>
            <p className="mt-1 text-neutral-600 max-w-2xl">
              Diseños profesionales 58 × 100 cm a 300 DPI. Descarga inmediata tras el pago.
              Solo archivo digital $150 c/u.
            </p>
          </div>

          {/* Carrito lateral / botón */}
          {count > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-primary text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3"
            >
              <ShoppingCart className="w-6 h-6" />
              <div className="hidden sm:block">
                <p className="font-semibold">{count} planilla{count > 1 ? 's' : ''} – $${total.toLocaleString()}</p>
                <p className="text-xs opacity-90">Paso 2: datos y WhatsApp</p>
              </div>
              <button
                onClick={abrirPaso2}
                disabled={submitting}
                className="bg-secondary hover:bg-secondary/90 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  'Pagar por WhatsApp'
                )}
              </button>
              <button
                onClick={clear}
                className="ml-2 p-1 hover:bg-white/20 rounded"
                aria-label="Vaciar carrito"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </motion.div>

        {/* Filtros */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <Filter className="w-5 h-5 text-neutral-500" />
                <select
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value as PlanillaTipo | 'todos')}
                  className="bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-secondary focus:border-transparent"
                >
                  <option value="todos">Todos los tipos</option>
                  {TIPOS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <select
                  value={filtroTema}
                  onChange={(e) => setFiltroTema(e.target.value as PlanillaTema | 'todos')}
                  className="bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-secondary focus:border-transparent"
                >
                  <option value="todos">Todos los temas</option>
                  {TEMAS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {(filtroTipo !== 'todos' || filtroTema !== 'todos') && (
              <button
                onClick={() => {
                  setFiltroTipo('todos');
                  setFiltroTema('todos');
                }}
                className="text-sm text-secondary hover:underline flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Limpiar filtros
              </button>
            )}
          </div>
        </motion.div>

        {/* Grid de planillas */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filtradas.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <p className="text-neutral-500">
                No hay planillas con esos filtros.
              </p>
            </div>
          ) : (
            filtradas.map((planilla) => (
              <PlanillaCard key={planilla.id} planilla={planilla} />
            ))
          )}
        </motion.div>

        {/* Info extra */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm"
        >
          <h2 className="font-headline text-lg font-manrope font-semibold text-primary mb-4">
            ¿Cómo funciona?
          </h2>
          <ol className="space-y-3 text-neutral-600">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
              <span>Elige tus planillas y agrégalas al carrito</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
              <span>Completa tu nombre y WhatsApp; te llevamos a WhatsApp con el folio</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm font-bold">3</span>
              <span>Transfieres y te enviamos el enlace de descarga (Drive, PNG 300 DPI)</span>
            </li>
          </ol>
          <p className="mt-4 text-sm text-neutral-500">
            ¿Necesitas que te la imprimamos? Pregunta por WhatsApp: Textil $180 y UV $445 el pliego de 58 × 100 cm, envío aparte.
          </p>
        </motion.div>

        {/* Modal Paso 2 */}
        {showCheckout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowCheckout(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
                <h3 className="font-headline text-xl font-manrope font-bold text-primary">Paso 2: Datos para tu pedido</h3>
                <button
                  onClick={() => setShowCheckout(false)}
                  className="p-1 text-neutral-500 hover:text-neutral-700 rounded-lg hover:bg-neutral-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={manejarSubmit} className="p-6 space-y-5">
                <div>
                  <label htmlFor="nombre" className="block text-sm font-medium text-neutral-700 mb-1">
                    Nombre completo *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input
                      id="nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full pl-10 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                      maxLength={80}
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="whatsapp" className="block text-sm font-medium text-neutral-700 mb-1">
                    WhatsApp (10 dígitos) *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input
                      id="whatsapp"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="5512345678"
                      className="w-full pl-10 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                      maxLength={10}
                      inputMode="numeric"
                    />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">Sin +52, sin espacios, solo 10 dígitos</p>
                </div>

                {/* Mercado Pago se agrega en la fase 2 (ver docs/planes/dtf-planillas.md) */}
                <p className="text-sm text-neutral-600">
                  Pago por transferencia. Te mandamos los datos por WhatsApp y, al confirmar, tu liga de descarga.
                </p>

                {submitError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="bg-neutral-50 rounded-lg p-3 space-y-1">
                  <p className="text-sm font-medium text-neutral-700">Resumen del pedido</p>
                  {items.map((i) => (
                    <div key={i.id} className="flex justify-between text-sm">
                      <span className="text-neutral-600">{i.codigo} – {i.titulo}</span>
                      <span className="font-semibold text-neutral-900">${i.precio.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-neutral-200 pt-2 font-bold text-primary">
                    <span>Total</span>
                    <span>${total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="px-4 py-2 text-neutral-700 hover:bg-neutral-100 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-2.5 font-semibold text-white hover:bg-secondary/90 transition-colors disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creando pedido...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Confirmar y abrir WhatsApp
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}