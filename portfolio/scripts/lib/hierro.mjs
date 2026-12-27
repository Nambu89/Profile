/**
 * Pure helper to resolve the latest published Hierro Hispano album and its
 * cover image so any new album added to src/data/hierroHispano.ts appears
 * automatically in the site footer.
 */

const UNPUBLISHED_RE = /próxim|borrador|en producción|coming soon|draft/i;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(album) {
  return typeof album?.releaseDate === 'string' && ISO_DATE_RE.test(album.releaseDate)
    ? album.releaseDate
    : null;
}

/**
 * Selects the newest published album from `albums`.
 * Uses a transitive ranking key:
 * 1. Explicit `releaseDate` (YYYY-MM-DD) descending.
 * 2. An undated album appended after the last dated entry in the array
 *    inherits the newest known `releaseDate` and wins via higher array index
 *    (`hierroHispano.ts` lists albums in release order).
 * 3. Earlier undated albums (such as older entries before dated releases)
 *    receive `'0000-00-00'` so newer dated releases outrank them regardless of position.
 *
 * @template {{ slug: string, number: string, title: string, cover?: unknown, releaseDate?: string, status?: { es?: string } }} T
 * @param {readonly T[]} albums
 * @returns {{ album: T, cover: NonNullable<T['cover']> | null } | null}
 */
export function getLatestPublishedAlbum(albums) {
  if (!Array.isArray(albums) || albums.length === 0) return null;

  const published = albums.filter((album) => {
    const status = album?.status?.es ?? '';
    return !UNPUBLISHED_RE.test(status);
  });
  const pool = published.length > 0 ? published : albums;

  let maxDatedIdx = -1;
  let maxDate = '0000-00-00';
  for (let i = 0; i < pool.length; i++) {
    const d = validDate(pool[i]);
    if (d) {
      maxDatedIdx = i;
      if (d > maxDate) maxDate = d;
    }
  }

  const ranked = pool.map((album, idx) => {
    const explicit = validDate(album);
    const sortDate = explicit ?? (idx > maxDatedIdx ? maxDate : '0000-00-00');
    return { album, idx, sortDate };
  });

  ranked.sort((a, b) => {
    if (a.sortDate !== b.sortDate) {
      return a.sortDate > b.sortDate ? -1 : 1;
    }
    return b.idx - a.idx;
  });

  const latest = ranked[0].album;
  const withCover = ranked.find((entry) => Boolean(entry.album.cover));
  const cover = latest.cover ?? withCover?.album.cover ?? null;

  return { album: latest, cover };
}
