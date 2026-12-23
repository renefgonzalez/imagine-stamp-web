import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Download, CheckCircle, AlertCircle, XCircle, Loader2, ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { getPlanillasSupabase } from '../lib/supabaseClient';
import type { PlanillaDescargaResult } from '../types';

export function PlanillaDescarga() {
  const { token } = useParams<{ token: string }>();
  const [resultados, setResultados] = useState<PlanillaDescargaResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Token no proporcionado');
      setLoading(false);
      return;
    }

    async function verificar() {
      const supabase = getPlanillasSupabase();
      if (!supabase) {
        setError('Supabase no configurado');
        setLoading(false);
        return;
      }
      try {
        const { data, error: err } = await supabase.rpc('planilla_descarga', { p_token: token });
        if (err) throw err;
        setResultados(data || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error al verificar');
      } finally {
        setLoading(false);
      }
    }
    verificar();
  }, [token]);

  const descargar = (url: string) => {
    window.location.href = url;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error || resultados.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm"
        >
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="font-headline text-2xl font-manrope font-bold text-primary mb-2">
            No se encontró la descarga
          </h1>
          <p className="text-neutral-600 mb-6">
            {error || 'El enlace no es válido o ha expirado.'}
          </p>
          <Link to="/planillas" className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-2.5 font-semibold text-white hover:bg-secondary/90 transition-colors inline-block">
            <ArrowLeft className="w-4 h-4 mr-2 inline" />
            Volver al catálogo
          </Link>
        </motion.div>
      </div>
    );
  }

  const primerResultado = resultados[0];
  const { estado, folio } = primerResultado;

  if (estado === 'pendiente') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <AlertCircle className="w-8 h-8 text-secondary" />
          </motion.div>
          <h1 className="font-headline text-2xl font-manrope font-bold text-primary mb-2">
            Confirmando tu pago
          </h1>
          <p className="text-neutral-600 mb-4">
            Estamos verificando tu transferencia. Esto suele tardar unos minutos.
          </p>
          <p className="text-sm text-neutral-500 mb-6">
            Folio: <span className="font-mono font-semibold">{folio}</span>
          </p>
          <p className="text-sm text-neutral-500">
            Si ya pagaste, René te enviará el enlace por WhatsApp en breve.
          </p>
        </motion.div>
      </div>
    );
  }

  if (estado === 'agotado') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm"
        >
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="font-headline text-2xl font-manrope font-bold text-primary mb-2">
            Descargas agotadas
          </h1>
          <p className="text-neutral-600 mb-4">
            Has alcanzado el límite de descargas para este pedido.
          </p>
          <p className="text-sm text-neutral-500 mb-6">
            Folio: <span className="font-mono font-semibold">{folio}</span>
          </p>
          <Link to="/planillas" className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-2.5 font-semibold text-white hover:bg-secondary/90 transition-colors inline-block">
            <ArrowLeft className="w-4 h-4 mr-2 inline" />
            Comprar más planillas
          </Link>
        </motion.div>
      </div>
    );
  }

  // estado === 'pagado' - mostrar TODAS las planillas
  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
          <div className="bg-emerald-500 px-6 py-4">
            <div className="flex items-center gap-3 text-white">
              <CheckCircle className="w-8 h-8" />
              <div>
                <h1 className="font-headline text-xl font-manrope font-bold">¡Pago confirmado!</h1>
                <p className="text-emerald-100 text-sm">Tu pedido está listo para descargar</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-neutral-50 rounded-xl p-4">
              <p className="text-sm text-neutral-500 mb-1">Folio</p>
              <p className="font-mono font-semibold text-lg text-primary">{folio}</p>
            </div>

            <div className="space-y-4">
              {resultados.map((r, index) => (
                r.codigo && r.titulo && r.drive_url && (
                  <div key={index} className="border border-neutral-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <FileText className="w-6 h-6 text-secondary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-primary truncate">{r.codigo}</p>
                        <p className="text-sm text-neutral-600 truncate">{r.titulo}</p>
                      </div>
                    </div>
                    <p className="text-sm text-neutral-500 pl-9">
                      Descargas restantes: <span className="font-semibold">{r.descargas_restantes ?? 0}</span> de 5
                    </p>
                    <button
                      onClick={() => descargar(r.drive_url!)}
                      className="w-full bg-secondary hover:bg-secondary/90 text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Download className="w-5 h-5" />
                      Descargar {r.codigo} (PNG 300 DPI)
                    </button>
                  </div>
                )
              ))}
            </div>

            <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm text-neutral-600">
              <p>• Archivo: PNG fondo transparente, 58 × 100 cm, 300 DPI</p>
              <p>• Listo para mandar a imprimir en DTF UV o textil</p>
              <p>• Guárdalo bien: cada enlace expira tras 5 descargas</p>
            </div>

            <Link
              to="/planillas"
              className="block text-center text-secondary hover:underline font-medium mt-4"
            >
              <ArrowLeft className="w-4 h-4 mr-1 inline" />
              Seguir comprando planillas
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}