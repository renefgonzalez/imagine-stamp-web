import { useEffect, useState } from 'react';
import { getCaSupabase } from './supabaseClient';
import { encodeWebp } from './webpImage';

/**
 * Videos de marca que el cliente puede cambiar desde el panel (pestaña «Videos»).
 * Se guardan en la tabla `ca_settings` (clave 'media') y los archivos en el bucket `ca-media`.
 * Si no hay nada configurado, la página usa los videos locales que trae el demo.
 */

export const CA_MEDIA_BUCKET = 'ca-media';
export const CA_SETTINGS_TABLE = 'ca_settings';

export type MediaSlot = 'intro' | 'hero';
export type MediaFileKind = 'desktop' | 'mobile' | 'poster';

export interface MediaVariant {
  /** Video horizontal 16:9 (computadora). */
  desktop?: string | null;
  /** Video vertical 9:16 (celular). Si falta, se usa el horizontal. */
  mobile?: string | null;
  /** Imagen fija: se ve mientras carga, con «reducir movimiento» o con ahorro de datos. */
  poster?: string | null;
  /** false = no mostrar video en este lugar (solo la imagen/diseño). */
  enabled?: boolean;
}

export interface SiteMedia {
  intro?: MediaVariant;
  hero?: MediaVariant;
}

export async function fetchSiteMedia(): Promise<SiteMedia | null> {
  const sb = getCaSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from(CA_SETTINGS_TABLE).select('value').eq('key', 'media').maybeSingle();
  if (error || !data) return null;
  return (data.value ?? null) as SiteMedia | null;
}

let sharedRequest: Promise<SiteMedia | null> | null = null;

/** Hook para la página pública (una sola consulta aunque haya varios videos). `media` es null si no hay nada configurado. */
export function useSiteMedia() {
  const [media, setMedia] = useState<SiteMedia | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    sharedRequest ??= fetchSiteMedia().catch(() => null);
    sharedRequest
      .then((m) => !cancelled && setMedia(m))
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);
  return { media, loading };
}

/** Une lo que subió el cliente con el respaldo local, campo por campo. */
export function mergeVariant(remote: MediaVariant | undefined, fallback: MediaVariant): MediaVariant {
  if (remote?.enabled === false) return { ...fallback, enabled: false };
  return {
    desktop: remote?.desktop || fallback.desktop || null,
    mobile: remote?.mobile || remote?.desktop || fallback.mobile || fallback.desktop || null,
    poster: remote?.poster || fallback.poster || null,
    enabled: true,
  };
}

// ─── Panel ────────────────────────────────────────────────────────────────────

export async function saveSiteMedia(media: SiteMedia): Promise<void> {
  const sb = getCaSupabase();
  if (!sb) throw new Error('Supabase no está configurado.');
  const { error } = await sb.from(CA_SETTINGS_TABLE).upsert({ key: 'media', value: media }, { onConflict: 'key' });
  if (error) throw error;
}

const EXT_BY_TYPE: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

export async function uploadMediaFile(file: File, slot: MediaSlot, kind: MediaFileKind): Promise<string> {
  const sb = getCaSupabase();
  if (!sb) throw new Error('Supabase no está configurado.');
  let body: Blob = file;
  let contentType = file.type;
  let ext = EXT_BY_TYPE[file.type];
  if (!ext) throw new Error('Formato no permitido. Usa MP4 o WebM para video y JPG, PNG o WebP para la portada.');
  if (file.type.startsWith('image/')) {
    // Portada: siempre WebP ligero (máx. 1600 px) para cuidar el plan gratuito.
    const enc = await encodeWebp(file, 1600, 0.78);
    body = enc.blob;
    contentType = enc.contentType;
    ext = enc.ext;
  }
  const path = `${slot}/${kind}-${Date.now()}.${ext}`;
  const { error } = await sb.storage
    .from(CA_MEDIA_BUCKET)
    .upload(path, body, { contentType, cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return sb.storage.from(CA_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Borra un archivo del bucket si la URL es nuestra (para no llenar el espacio gratuito). */
export async function deleteMediaFile(url: string | null | undefined): Promise<void> {
  const sb = getCaSupabase();
  if (!sb || !url) return;
  const marker = `/storage/v1/object/public/${CA_MEDIA_BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return;
  await sb.storage.from(CA_MEDIA_BUCKET).remove([decodeURIComponent(url.slice(i + marker.length))]);
}
