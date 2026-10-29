/**
 * shorts-status.mjs — lógica pura para saber qué Shorts son ya públicos en YouTube.
 * La usa scripts/fetch-shorts-status.mjs (prebuild y workflow refresh-shorts.yml).
 *
 * Se pregunta al endpoint oEmbed de YouTube, que no necesita clave de API:
 *   - 200       -> el vídeo es público (o no listado): ya se puede enlazar
 *   - 401 / 403 -> privado o programado: todavía no
 *   - 404       -> no existe o se borró: tampoco
 *   - otro / error de red -> no sabemos; se conserva lo que había
 */

export const OEMBED = 'https://www.youtube.com/oembed';

/** Ids de YouTube declarados en src/data/shorts.ts, en orden de aparición y sin repetir. */
export function extractIds(source) {
  const ids = [];
  for (const m of source.matchAll(/youtubeId:\s*['"]([\w-]{11})['"]/g)) {
    if (!ids.includes(m[1])) ids.push(m[1]);
  }
  return ids;
}

export function oembedUrl(id) {
  const target = `https://www.youtube.com/watch?v=${id}`;
  return `${OEMBED}?url=${encodeURIComponent(target)}&format=json`;
}

/** Traduce el código HTTP de oEmbed a 'public' | 'private' | null (desconocido). */
export function classify(status) {
  if (status === 200) return 'public';
  if (status === 401 || status === 403 || status === 404) return 'private';
  return null;
}

/**
 * Mezcla lo comprobado ahora con el estado anterior. Un resultado desconocido
 * (null) no pisa lo que ya se sabía, y los ids que ya no están en shorts.ts
 * desaparecen. Devuelve un objeto con las claves ordenadas, para que el JSON
 * solo cambie cuando cambia un estado y no haya commits de ruido.
 */
export function mergeStatus(previous, checked, ids) {
  const out = {};
  for (const id of [...ids].sort()) {
    const now = checked[id] ?? null;
    const before = previous[id] ?? null;
    const value = now ?? before;
    if (value) out[id] = value;
  }
  return out;
}

/**
 * ¿Se pinta este Short? Manda lo que dice YouTube; si aún no se ha comprobado
 * (Short recién añadido, o el build no pudo llegar a YouTube), se usa la fecha
 * de publicación como hasta ahora.
 */
export function isLive(short, status, now = new Date()) {
  const s = status[short.youtubeId];
  if (s === 'public') return true;
  if (s === 'private') return false;
  return new Date(short.publishAt).getTime() <= now.getTime();
}
