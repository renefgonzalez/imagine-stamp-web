import React, { useEffect, useRef, useState } from 'react';
import { Film, ImageIcon, Loader2, Monitor, Smartphone, Trash2, Upload } from 'lucide-react';
import {
  deleteMediaFile,
  fetchSiteMedia,
  saveSiteMedia,
  uploadMediaFile,
  type MediaFileKind,
  type MediaSlot,
  type MediaVariant,
  type SiteMedia,
} from '../lib/siteMedia';
import { btnGhost, errorText, type Notify } from './ui';

const SLOTS: { id: MediaSlot; title: string; help: string }[] = [
  { id: 'intro', title: 'Video de bienvenida (intro)', help: 'Lo primero que ve el cliente al abrir el catálogo.' },
  { id: 'hero', title: 'Video principal (portada)', help: 'Detrás del título, arriba del selector de unidad.' },
];

const FILES: { kind: MediaFileKind; label: string; hint: string; accept: string; icon: React.ElementType }[] = [
  { kind: 'desktop', label: 'Horizontal (computadora)', hint: '16:9 · MP4 · ideal ≤ 4 MB', accept: 'video/mp4,video/webm', icon: Monitor },
  { kind: 'mobile', label: 'Vertical (celular)', hint: '9:16 · MP4 · ideal ≤ 2 MB', accept: 'video/mp4,video/webm', icon: Smartphone },
  { kind: 'poster', label: 'Portada (imagen fija)', hint: 'JPG/WebP · se ve mientras carga', accept: 'image/jpeg,image/png,image/webp', icon: ImageIcon },
];

const MAX_BYTES = 20 * 1024 * 1024;
const WARN_VIDEO_BYTES = 6 * 1024 * 1024;

export default function MediaTab({ notify }: { notify: Notify }) {
  const [media, setMedia] = useState<SiteMedia>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteMedia()
      .then((m) => setMedia(m ?? {}))
      .catch((e) => notify('error', errorText(e)))
      .finally(() => setLoading(false));
  }, [notify]);

  const persist = async (next: SiteMedia, okText: string) => {
    await saveSiteMedia(next);
    setMedia(next);
    notify('ok', okText);
  };

  const upload = async (slot: MediaSlot, kind: MediaFileKind, file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      notify('error', `El archivo pesa ${(file.size / 1048576).toFixed(1)} MB; el máximo es 20 MB. Compríme el video antes de subirlo.`);
      return;
    }
    if (kind !== 'poster' && file.size > WARN_VIDEO_BYTES) {
      notify('error', `Aviso: ${(file.size / 1048576).toFixed(1)} MB es pesado para celular. Se subirá, pero conviene uno de menos de 4 MB.`);
    }
    setBusy(`${slot}-${kind}`);
    try {
      const url = await uploadMediaFile(file, slot, kind);
      const prev = media[slot]?.[kind];
      const next: SiteMedia = { ...media, [slot]: { ...media[slot], enabled: true, [kind]: url } };
      await persist(next, 'Listo. Recarga el catálogo para verlo.');
      await deleteMediaFile(prev).catch(() => undefined);
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const remove = async (slot: MediaSlot, kind: MediaFileKind) => {
    const prev = media[slot]?.[kind];
    setBusy(`${slot}-${kind}`);
    try {
      await persist({ ...media, [slot]: { ...media[slot], [kind]: null } }, 'Quitado: se usará el video original del catálogo.');
      await deleteMediaFile(prev).catch(() => undefined);
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const toggle = async (slot: MediaSlot, enabled: boolean) => {
    setBusy(`${slot}-toggle`);
    try {
      await persist({ ...media, [slot]: { ...media[slot], enabled } }, enabled ? 'Video activado.' : 'Video apagado: se verá solo la imagen.');
    } catch (e) {
      notify('error', errorText(e));
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-[#FFB000]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-['Barlow_Condensed','Oswald',sans-serif] text-3xl font-bold uppercase tracking-wide">Videos</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#94A3B8]">
          Cambia los videos de tu catálogo cuando quieras. Si dejas un espacio vacío se usa el video original. Los videos se reproducen sin
          sonido y en bucle; los textos de la página van encima, así que no hace falta que el video tenga letras.
        </p>
      </header>

      {SLOTS.map((slot) => {
        const v: MediaVariant = media[slot.id] ?? {};
        const enabled = v.enabled !== false;
        return (
          <section key={slot.id} className="rounded-3xl border border-white/10 bg-[#0E1218] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-semibold">
                  <Film className="h-5 w-5 text-[#FFB000]" /> {slot.title}
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">{slot.help}</p>
              </div>
              <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
                <span className="relative inline-flex">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={enabled}
                    disabled={busy !== null}
                    onChange={(e) => toggle(slot.id, e.target.checked)}
                  />
                  <span className="h-6 w-11 rounded-full bg-white/10 transition peer-checked:bg-[#FFB000]" />
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5" />
                </span>
                {enabled ? 'Video activo' : 'Video apagado'}
              </label>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {FILES.map((f) => (
                <MediaSlotCard
                  key={f.kind}
                  label={f.label}
                  hint={f.hint}
                  accept={f.accept}
                  icon={f.icon}
                  url={v[f.kind] ?? null}
                  isVideo={f.kind !== 'poster'}
                  vertical={f.kind === 'mobile'}
                  busy={busy === `${slot.id}-${f.kind}`}
                  disabled={busy !== null}
                  onPick={(file) => upload(slot.id, f.kind, file)}
                  onRemove={() => remove(slot.id, f.kind)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function MediaSlotCard({
  label,
  hint,
  accept,
  icon: Icon,
  url,
  isVideo,
  vertical,
  busy,
  disabled,
  onPick,
  onRemove,
}: {
  label: string;
  hint: string;
  accept: string;
  icon: React.ElementType;
  url: string | null;
  isVideo: boolean;
  vertical: boolean;
  busy: boolean;
  disabled: boolean;
  onPick: (file: File | undefined) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-[#07090D] p-3">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4 text-[#94A3B8]" /> {label}
      </p>
      <p className="text-xs text-[#64748B]">{hint}</p>

      <div className={`relative mt-3 overflow-hidden rounded-xl bg-black ring-1 ring-white/10 ${vertical ? 'mx-auto aspect-[9/16] w-32' : 'aspect-video w-full'}`}>
        {busy ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#FFB000]" />
          </div>
        ) : url ? (
          isVideo ? (
            <video src={url} className="h-full w-full object-cover" muted loop playsInline controls preload="metadata" />
          ) : (
            <img src={url} alt="" className="h-full w-full object-cover" />
          )
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center text-xs text-[#475569]">Usando el original del catálogo</div>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <button className={`${btnGhost} min-h-10 flex-1 px-3`} onClick={() => inputRef.current?.click()} disabled={disabled}>
          <Upload className="h-4 w-4" /> {url ? 'Cambiar' : 'Subir'}
        </button>
        {url && (
          <button
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-[#94A3B8] hover:border-[#E5202E]/50 hover:text-[#E5202E]"
            onClick={onRemove}
            disabled={disabled}
            aria-label={`Quitar ${label}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
