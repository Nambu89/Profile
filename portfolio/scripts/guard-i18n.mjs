import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checkParity, findSpanishLeaks } from './lib/i18n-parity.mjs';

const BASE = 'src/content/cases';

/** Extrae las claves de primer nivel del frontmatter, sin parsear YAML entero. */
async function readEntries(lang) {
  const dir = join(BASE, lang);
  const files = (await readdir(dir)).filter((f) => f.endsWith('.mdx'));
  return Promise.all(
    files.map(async (file) => {
      const raw = await readFile(join(dir, file), 'utf8');
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const body = match ? match[1] : '';
      const keys = body
        .split(/\r?\n/)
        .filter((line) => /^[A-Za-z_][\w-]*\s*:/.test(line))
        .map((line) => line.split(':')[0].trim());
      return { slug: file.replace(/\.mdx$/, ''), keys };
    })
  );
}

const [es, en] = await Promise.all([readEntries('es'), readEntries('en')]);
const { ok, errors } = checkParity(es, en);

if (!ok) {
  console.error('\n[guard-i18n] Paridad ES/EN rota:\n');
  for (const e of errors) console.error(`  · ${e}`);
  console.error('\nUn idioma a medias es peor que un build rojo.\n');
  process.exit(1);
}

// Segunda comprobación: que el inglés esté en inglés. La paridad de claves no
// lo ve, y así se colaron "2 meses" y "4 días" en las cifras de /en/.
const enDir = join(BASE, 'en');
const enFiles = await Promise.all(
  (await readdir(enDir))
    .filter((f) => f.endsWith('.mdx'))
    .map(async (f) => ({ file: `en/${f}`, lines: (await readFile(join(enDir, f), 'utf8')).split(/\r?\n/) }))
);
const leaks = findSpanishLeaks(enFiles);
if (!leaks.ok) {
  console.error('\n[guard-i18n] Castellano en los casos en inglés:\n');
  for (const e of leaks.errors) console.error(`  · ${e}`);
  console.error('\nTradúcelo o, si es un nombre propio, sácalo de la cifra.\n');
  process.exit(1);
}

console.log(`[guard-i18n] OK — ${es.length} casos con paridad ES/EN completa y sin castellano en /en/`);
