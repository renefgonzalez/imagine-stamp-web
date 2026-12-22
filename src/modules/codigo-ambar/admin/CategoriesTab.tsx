import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Eye, EyeOff, Folder, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  fetchAdminSetting,
  saveAdminSetting,
  type AdminCategory,
} from '../lib/adminSettingsApi';
import { btnDanger, btnGhost, btnPrimary, errorText, inputCls, labelCls, type Notify } from './ui';

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function CategoriesTab({ notify }: { notify: Notify }) {
  const [items, setItems] = useState<AdminCategory[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newLabel, setNewLabel] = useState('');
  const [newEmoji, setNewEmoji] = useState('🚨');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editEmoji, setEditEmoji] = useState('');

  useEffect(() => {
    fetchAdminSetting<AdminCategory[]>('categories', DEFAULT_CATEGORIES)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setItems([...list].sort((a, b) => a.sortOrder - b.sortOrder));
        }
      })
      .catch((e) => notify('error', errorText(e)))
      .finally(() => setLoading(false));
  }, [notify]);

  const persist = async (next: AdminCategory[], msg: string) => {
    const normalized = next.map((c, idx) => ({ ...c, sortOrder: idx }));
    setSaving(true);
    try {
      await saveAdminSetting('categories', normalized);
      setItems(normalized);
      notify('ok', msg);
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) return;
    const baseId = slugify(label) || `cat-${Date.now()}`;
    const id = items.some((c) => c.id === baseId) ? `${baseId}-${Date.now().toString().slice(-3)}` : baseId;
    await persist(
      [...items, { id, label, emoji: newEmoji.trim() || '🚨', active: true, sortOrder: items.length }],
      `Categoría "${label}" agregada.`,
    );
    setNewLabel('');
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    void persist(copy, 'Orden de categorías actualizado.');
  };

  const toggleActive = (id: string) => {
    const copy = items.map((c) => (c.id === id ? { ...c, active: !c.active } : c));
    void persist(copy, 'Estado de categoría actualizado.');
  };

  const saveEdit = async (id: string) => {
    if (!editLabel.trim()) return;
    const copy = items.map((c) =>
      c.id === id ? { ...c, label: editLabel.trim(), emoji: editEmoji.trim() || c.emoji } : c,
    );
    setEditingId(null);
    await persist(copy, 'Categoría actualizada.');
  };

  const remove = (cat: AdminCategory) => {
    if (!window.confirm(`¿Eliminar la categoría "${cat.label}"? Los productos conservarán su identificador actual.`)) return;
    void persist(
      items.filter((c) => c.id !== cat.id),
      `Categoría "${cat.label}" eliminada.`,
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#FFB000]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-extrabold uppercase tracking-wide">
          Categorías del catálogo
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Ordena, edita, oculta o crea nuevas categorías visibles en los filtros del catálogo público.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-white/10 bg-[#0E1218] p-4 sm:grid-cols-[90px_1fr_auto] sm:items-end">
        <div>
          <label className={labelCls}>Ícono</label>
          <input value={newEmoji} onChange={(e) => setNewEmoji(e.target.value)} className={`${inputCls} text-center text-lg`} maxLength={4} />
        </div>
        <div>
          <label className={labelCls}>Nombre de la categoría</label>
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Ej. Torretas para grúa"
            className={inputCls}
            required
          />
        </div>
        <button type="submit" disabled={saving} className={btnPrimary}>
          <Plus className="h-4 w-4" />
          Agregar categoría
        </button>
      </form>

      <div className="space-y-2.5">
        {items.map((cat, idx) => {
          const isEditing = editingId === cat.id;
          return (
            <div
              key={cat.id}
              className={`flex flex-wrap items-center gap-3 rounded-2xl border p-3.5 transition ${
                cat.active ? 'border-white/10 bg-[#0E1218]' : 'border-white/5 bg-[#0E1218]/50 opacity-60'
              }`}
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0 || saving}
                  className={`${btnGhost} min-h-9 px-2.5`}
                  aria-label="Subir"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1 || saving}
                  className={`${btnGhost} min-h-9 px-2.5`}
                  aria-label="Bajar"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>

              {isEditing ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input value={editEmoji} onChange={(e) => setEditEmoji(e.target.value)} className={`${inputCls} w-16 text-center`} maxLength={4} />
                  <input value={editLabel} onChange={(e) => setEditLabel(e.target.value)} className={`${inputCls} min-w-[200px] flex-1`} />
                  <button type="button" onClick={() => void saveEdit(cat.id)} className={`${btnPrimary} min-h-9 px-3`}>
                    <Save className="h-4 w-4" /> Guardar
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} className={`${btnGhost} min-h-9 px-3`}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xl">
                      {cat.emoji || <Folder className="h-5 w-5 text-[#FFB000]" />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#F2F4F7]">{cat.label}</p>
                      <p className="truncate font-mono text-xs text-[#64748B]">id: {cat.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => toggleActive(cat.id)} className={`${btnGhost} min-h-9 px-3 text-xs`}>
                      {cat.active ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4 text-[#94A3B8]" />}
                      {cat.active ? 'Visible' : 'Oculta'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(cat.id);
                        setEditLabel(cat.label);
                        setEditEmoji(cat.emoji);
                      }}
                      className={`${btnGhost} min-h-9 px-3`}
                      aria-label="Editar"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => remove(cat)} className={`${btnDanger} min-h-9 px-3`} aria-label="Eliminar">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
