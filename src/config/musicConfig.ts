import { MusicConfiguration } from '../types/birthday';

/**
 * Configuración del reproductor de música de Deysi.
 *
 * IMPORTANTE:
 * Actualmente está en modo 'unconfigured' porque la canción aún no se ha elegido.
 *
 * Para agregar tu canción definitiva antes de subir a GitHub Pages:
 * 1) Opción MP3:
 *    - Guarda tu archivo en `public/audio/cancion.mp3`
 *    - Cambia `sourceType` a 'mp3'
 *    - Ajusta `title`, `subtitle` y deja `mp3Url: './audio/cancion.mp3'`
 *
 * 2) Opción YouTube:
 *    - Cambia `sourceType` a 'youtube'
 *    - Pega el enlace en `youtubeUrl` (ej. 'https://www.youtube.com/watch?v=...')
 */
export const DEFAULT_MUSIC_CONFIG: MusicConfiguration = {
  sourceType: 'youtube',
  title: 'Canción especial para Deysi',
  subtitle: 'Sonará al abrir tu sorpresa o al pulsar Reproducir',
  mp3Url: './audio/cancion.mp3',
  youtubeUrl: 'https://youtu.be/ItmOibe2tB8?si=zx7LOmqJIvz6RAM-',
};

export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
      ) {
        const candidate = segments[1];
        return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }
  } catch {
    // Allow direct 11-char video ID as convenience
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }
  }

  return null;
}
