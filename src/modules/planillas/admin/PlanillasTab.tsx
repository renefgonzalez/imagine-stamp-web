import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Edit, Trash2, Eye, Image, Save, X, AlertTriangle, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { getPlanillasSupabase } from '../lib/supabaseClient';
import type { Planilla, PlanillaTipo, PlanillaTema } from '../types';
import { convertToWebP } from '../lib/webpImage';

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

export function PlanillasTab() {
  const [planillas, setPlanillas] = useState<Planilla[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Planilla | null>(null);
  const [formData, setFormData] = useState<Partial<Planilla> & { previewFile?: File; driveUrl?: string }>({
    codigo: '',
    tipo: 'uv',
    titulo: '',
    tema: 'varios',
    descripcion: '',
    precio: 150,
    medida: '58 × 100 cm',
    activa: true,
    orden: 0,
    driveUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    const supabase = getPlanillasSupabase();
    if (!supabase) return;
    try {
      const { data, error: err } = await supabase
        .from('planillas')
        .select('*')
        .order('orden', { ascending: true });
      if (err) throw err;
      setPlanillas(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      codigo: '',
      tipo: 'uv',
      titulo: '',
      tema: 'varios',
      descripcion: '',
      precio: 150,
      medida: '58 × 100 cm',
      activa: true,
      orden: planillas.length + 1,
      driveUrl: '',
    });
    setPreviewUrl(null);
    setError(null);
    setSuccess(null);
  };

  const handleNew = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (p: Planilla) => {
    setEditing(p);
    setFormData({
      codigo: p.codigo,
      tipo: p.tipo,
      titulo: p.titulo,
      tema: p.tema,
      descripcion: p.descripcion || '',
      precio: p.precio,
      medida: p.medida,
      activa: p.activa,
      orden: p.orden,
      driveUrl: '',
    });
    setPreviewUrl(p.preview_url);
    setShowModal(true);
    // Cargar el enlace de Drive guardado (solo el admin lo puede leer)
    getPlanillasSupabase()
      ?.from('planillas_archivos')
      .select('drive_url')
      .eq('planilla_id', p.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.drive_url) setFormData((f) => ({ ...f, driveUrl: data.drive_url }));
      });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Solo imágenes permitidas');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Máximo 5 MB');
      return;
    }
    setFormData((prev) => ({ ...prev, previewFile: file }));
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
  };

  // Guardar/actualizar enlace de Drive en planillas_archivos
  const guardarDriveUrl = async (planillaId: number, driveUrl: string) => {
    const supabase = getPlanillasSupabase();
    if (!supabase) return;
    const { error } = await supabase
      .from('planillas_archivos')
      .upsert({ planilla_id: planillaId, drive_url: driveUrl });
    if (error) throw error;
  };

  const handleSave = async () => {
    const supabase = getPlanillasSupabase();
    if (!supabase) return;

    const { codigo, tipo, titulo, tema, descripcion, precio, medida, activa, orden, driveUrl } = formData;
    if (!codigo || !titulo) {
      setError('Código y título son obligatorios');
      return;
    }
    if (!driveUrl || !/^https:\/\/(drive|docs)\.google\.com\//.test(driveUrl.trim())) {
      setError('Pega el enlace de Drive del archivo (https://drive.google.com/...). Sin él, el cliente no puede descargar.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      let preview_url = editing?.preview_url || '';

      // Subir vista previa a Storage si hay archivo nuevo
      if (formData.previewFile) {
        const webpBlob = await convertToWebP(formData.previewFile, 900, 80);
        const fileName = `${codigo}-${Date.now()}.webp`;
        const { error: uploadErr } = await supabase.storage
          .from('planillas-preview')
          .upload(fileName, webpBlob, { contentType: 'image/webp', upsert: true });
        if (uploadErr) throw uploadErr;

        const { data: { publicUrl } } = supabase.storage
          .from('planillas-preview')
          .getPublicUrl(fileName);
        preview_url = publicUrl;
      }

      const payload = {
        codigo: codigo.toUpperCase(),
        tipo,
        titulo,
        tema,
        descripcion: descripcion || null,
        precio: Number(precio),
        medida: medida || '58 × 100 cm',
        activa,
        orden: Number(orden),
        preview_url,
      };

      let planillaId: number;

      if (editing) {
        const { error: err } = await supabase
          .from('planillas')
          .update(payload)
          .eq('id', editing.id);
        if (err) throw err;
        planillaId = editing.id;
        setSuccess('Planilla actualizada');
      } else {
        const { data, error: err } = await supabase
          .from('planillas')
          .insert(payload)
          .select('id')
          .single();
        if (err) throw err;
        planillaId = data.id;
        setSuccess('Planilla creada');
      }

      // Guardar enlace de Drive si se proporcionó
      if (driveUrl && driveUrl.trim()) {
        await guardarDriveUrl(planillaId, driveUrl.trim());
      }

      setTimeout(() => {
        setShowModal(false);
        cargar();
      }, 800);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta planilla? No se puede deshacer.')) return;
    const supabase = getPlanillasSupabase();
    if (!supabase) return;
    const { error: err } = await supabase.from('planillas').delete().eq('id', id);
    if (err) {
      setError(err.message);
      return;
    }
    cargar();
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
        <h2 className="font-headline text-2xl font-manrope font-bold text-primary">Planillas</h2>
        <button onClick={handleNew} className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-2.5 font-semibold text-white hover:bg-secondary/90 transition-colors">
          <Plus className="w-4 h-4 mr-2" /> Nueva planilla
        </button>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-3"
        >
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </motion.div>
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
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Vista</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Código</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Título</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Tipo</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Tema</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Precio</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Orden</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {planillas.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    {p.preview_url && (
                      <img src={p.preview_url} alt="" className="w-16 h-16 object-cover rounded-lg border border-neutral-200" />
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-primary">{p.codigo}</td>
                  <td className="px-4 py-3 text-primary max-w-xs truncate">{p.titulo}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                      p.tipo === 'uv'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {p.tipo === 'uv' ? 'UV' : 'Textil'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-neutral-600 capitalize">{p.tema}</td>
                  <td className="px-4 py-3 font-semibold text-primary">${Number(p.precio).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-neutral-500">{p.orden}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                      p.activa
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}>
                      {p.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="p-2 text-neutral-500 hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {planillas.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-neutral-500">
                    No hay planillas. Crea la primera.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modal */}
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-headline text-xl font-manrope font-bold text-primary">
                {editing ? 'Editar planilla' : 'Nueva planilla'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-neutral-500 hover:text-neutral-700 rounded-lg hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {formData.previewFile || previewUrl ? (
                <div className="relative aspect-[1/1.25] bg-neutral-100 rounded-xl overflow-hidden">
                  <img
                    src={previewUrl || ''}
                    alt="Vista previa"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="relative aspect-[1/1.25] bg-neutral-100 rounded-xl overflow-hidden flex items-center justify-center">
                  <span className="text-neutral-400">Sin vista previa</span>
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="preview-upload"
                ref={(el) => {
                  if (el && !formData.previewFile && !previewUrl) el.click();
                }}
              />
              <label
                htmlFor="preview-upload"
                className="block text-center text-sm text-secondary hover:underline cursor-pointer"
              >
                {formData.previewFile || previewUrl ? 'Cambiar vista previa (WebP, máx 900px, ≤150 KB)' : 'Subir vista previa (WebP, máx 900px, ≤150 KB)'}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Código *</label>
                  <input
                    type="text"
                    value={formData.codigo}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                    placeholder="UV-001"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                    maxLength={20}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Tipo *</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as PlanillaTipo })}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                  >
                    {TIPOS.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Título *</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  placeholder="Flores y mariposas"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Tema</label>
                <select
                  value={formData.tema}
                  onChange={(e) => setFormData({ ...formData, tema: e.target.value as PlanillaTema })}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                >
                  {TEMAS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Descripción</label>
                <textarea
                  value={formData.descripcion || ''}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                  placeholder="Descripción breve para el catálogo"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Precio (MXN) *</label>
                  <input
                    type="number"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: Number(e.target.value) })}
                    min="0"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Medida</label>
                  <input
                    type="text"
                    value={formData.medida}
                    onChange={(e) => setFormData({ ...formData, medida: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Orden</label>
                  <input
                    type="number"
                    value={formData.orden}
                    onChange={(e) => setFormData({ ...formData, orden: Number(e.target.value) })}
                    min="0"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                  />
                </div>
              </div>

              {/* Campo para enlace de Drive */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Enlace de Drive (archivo PNG 300 DPI) *</label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="url"
                    required
                    value={formData.driveUrl || ''}
                    onChange={(e) => setFormData({ ...formData, driveUrl: e.target.value })}
                    placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                    className="w-full pl-10 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent"
                  />
                </div>
                <p className="text-xs text-neutral-500 mt-1">Carpeta Planillas_DTF/UV o /Textil, compartido "cualquiera con el enlace: lector"</p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="activa"
                  checked={formData.activa}
                  onChange={(e) => setFormData({ ...formData, activa: e.target.checked })}
                  className="w-4 h-4 text-secondary border-neutral-300 rounded focus:ring-secondary"
                />
                <label htmlFor="activa" className="text-sm text-neutral-700">
                  Activa (visible en catálogo)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-neutral-700 hover:bg-neutral-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-2.5 font-semibold text-white hover:bg-secondary/90 transition-colors disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Guardar
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}