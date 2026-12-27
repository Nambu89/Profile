/**
 * postbuild: comprueba que la CSP de public/_headers deja ejecutar todos los
 * scripts inline de dist/. Rompe el build si falta algún hash, con la lista
 * lista para pegar en script-src. Los hashes que sobran solo se avisan.
 *
 * Cuándo salta: al tocar un <script> inline (Base.astro, CaseLayout.astro,
 * 404.astro, ShortsGrid.astro...) o al actualizar Astro, que cambia el código
 * de hidratación de la isla de FerBot.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { inlineScriptHashes, inlineHandlerProblems, scriptSrcSources, headersCsp } from './lib/csp-hashes.mjs';

const DIST = 'dist';

async function* htmlFiles(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* htmlFiles(path);
		else if (entry.name.endsWith('.html')) yield path;
	}
}

const headers = await readFile('public/_headers', 'utf8');
const allowed = new Set(scriptSrcSources(headersCsp(headers)));

const seen = new Map(); // hash -> primer archivo donde aparece
const handlerProblems = [];
for await (const file of htmlFiles(DIST)) {
	const html = await readFile(file, 'utf8');
	for (const hash of inlineScriptHashes(html)) if (!seen.has(hash)) seen.set(hash, relative(DIST, file));
	for (const problem of inlineHandlerProblems(html)) handlerProblems.push(`${relative(DIST, file)}: ${problem}`);
}

const missing = [...seen].filter(([hash]) => !allowed.has(`'${hash}'`));
const stale = [...allowed].filter((s) => s.startsWith("'sha256-") && !seen.has(s.slice(1, -1)));

if (stale.length) console.warn(`[check-csp] Hashes en public/_headers que ya no usa ningún script (puedes quitarlos): ${stale.join(' ')}`);

if (handlerProblems.length) {
	console.error('[check-csp] Hay manejadores inline o enlaces javascript:, que la CSP bloquea:');
	for (const p of handlerProblems.slice(0, 10)) console.error(`  ${p}`);
	process.exit(1);
}

if (missing.length) {
	console.error('[check-csp] Hay scripts inline que la CSP de public/_headers bloquearía en producción:');
	for (const [hash, file] of missing) console.error(`  '${hash}'  (${file})`);
	console.error("[check-csp] Añade esos hashes al script-src de public/_headers (y quita los que sobren).");
	process.exit(1);
}

console.log(`[check-csp] OK: ${seen.size} scripts inline, todos permitidos por la CSP.`);
