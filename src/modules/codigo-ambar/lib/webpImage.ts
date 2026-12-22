/**
 * Convierte cualquier foto (JPG, PNG, HEIC que el navegador abra, WebP) a WebP
 * reducida antes de subirla a Supabase, para cuidar el plan gratuito
 * (1 GB de almacenamiento y 5 GB de transferencia al mes).
 *
 * Una foto de celular de 3–6 MB queda en ~60–180 KB.
 * Si el navegador no sabe codificar WebP (Safari viejo), cae a JPEG.
 */

export interface EncodedImage {
  blob: Blob;
  ext: 'webp' | 'jpg';
  contentType: 'image/webp' | 'image/jpeg';
}

const loadBitmap = async (file: Blob): Promise<ImageBitmap | HTMLImageElement> => {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      /* cae al método con <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
};

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

export async function encodeWebp(file: Blob, maxSide = 1200, quality = 0.8): Promise<EncodedImage> {
  const source = await loadBitmap(file);
  const w0 = 'naturalWidth' in source ? source.naturalWidth : source.width;
  const h0 = 'naturalHeight' in source ? source.naturalHeight : source.height;
  if (!w0 || !h0) throw new Error('No se pudo leer la imagen.');

  const scale = Math.min(1, maxSide / Math.max(w0, h0));
  const w = Math.round(w0 * scale);
  const h = Math.round(h0 * scale);

  // Ya es WebP, del tamaño correcto y ligera: se sube tal cual.
  if (file.type === 'image/webp' && scale === 1 && file.size <= 250 * 1024) {
    if ('close' in source) source.close();
    return { blob: file, ext: 'webp', contentType: 'image/webp' };
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Este navegador no puede procesar imágenes.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  if ('close' in source) source.close();

  const webp = await toBlob(canvas, 'image/webp', quality);
  if (webp && webp.type === 'image/webp') return { blob: webp, ext: 'webp', contentType: 'image/webp' };

  // Respaldo: navegadores que no generan WebP. Fondo blanco por si era PNG con transparencia.
  const flat = document.createElement('canvas');
  flat.width = w;
  flat.height = h;
  const fctx = flat.getContext('2d')!;
  fctx.fillStyle = '#FFFFFF';
  fctx.fillRect(0, 0, w, h);
  fctx.drawImage(canvas, 0, 0);
  const jpg = await toBlob(flat, 'image/jpeg', quality);
  if (!jpg) throw new Error('No se pudo convertir la imagen.');
  return { blob: jpg, ext: 'jpg', contentType: 'image/jpeg' };
}

export const formatBytes = (n: number) =>
  n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
