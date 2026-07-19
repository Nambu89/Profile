/**
 * Compara los casos de dos idiomas y devuelve los desajustes.
 * Lógica pura: no toca disco, para poder testearla sin fixtures.
 *
 * @param {{slug: string, keys: string[]}[]} esEntries
 * @param {{slug: string, keys: string[]}[]} enEntries
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function checkParity(esEntries, enEntries) {
  const errors = [];
  const es = new Map(esEntries.map((e) => [e.slug, new Set(e.keys)]));
  const en = new Map(enEntries.map((e) => [e.slug, new Set(e.keys)]));

  for (const slug of es.keys()) {
    if (!en.has(slug)) errors.push(`Falta la traducción en 'en': ${slug}.mdx`);
  }
  for (const slug of en.keys()) {
    if (!es.has(slug)) errors.push(`Sobra en 'en' (no existe en 'es'): ${slug}.mdx`);
  }

  for (const [slug, esKeys] of es) {
    const enKeys = en.get(slug);
    if (!enKeys) continue;
    for (const k of esKeys) {
      if (!enKeys.has(k)) errors.push(`${slug}: la clave '${k}' está en 'es' pero no en 'en'`);
    }
    for (const k of enKeys) {
      if (!esKeys.has(k)) errors.push(`${slug}: la clave '${k}' está en 'en' pero no en 'es'`);
    }
  }

  return { ok: errors.length === 0, errors };
}
