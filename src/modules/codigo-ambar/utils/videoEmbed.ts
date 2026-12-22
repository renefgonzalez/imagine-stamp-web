export interface VideoEmbedInfo {
  embedUrl: string;
  platform: 'youtube' | 'tiktok';
}

/**
 * Convierte URLs de YouTube (watch, youtu.be, shorts, embed) o TikTok
 * en URLs embebibles sin reproducción automática.
 */
export function getEmbedUrl(url?: string): VideoEmbedInfo | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.includes('youtube.com') || trimmed.includes('youtu.be')) {
    let videoId: string | undefined;
    if (trimmed.includes('/shorts/')) {
      videoId = trimmed.split('/shorts/')[1]?.split(/[?&/]/)[0];
    } else if (trimmed.includes('/embed/')) {
      videoId = trimmed.split('/embed/')[1]?.split(/[?&/]/)[0];
    } else if (trimmed.includes('youtu.be/')) {
      videoId = trimmed.split('youtu.be/')[1]?.split(/[?&/]/)[0];
    } else {
      videoId = trimmed.split('v=')[1]?.split('&')[0];
    }
    if (!videoId) return null;
    return {
      embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0`,
      platform: 'youtube',
    };
  }

  if (trimmed.includes('tiktok.com')) {
    const videoId = trimmed.split('/video/')[1]?.split(/[?&/]/)[0];
    if (!videoId) return null;
    return {
      embedUrl: `https://www.tiktok.com/embed/v2/${videoId}`,
      platform: 'tiktok',
    };
  }

  return null;
}
