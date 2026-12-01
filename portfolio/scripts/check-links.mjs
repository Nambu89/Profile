/**
 * postbuild: rompe el build si algún enlace interno de dist/ apunta a una
 * página sin barra final (/casos en vez de /casos/) o a una página que no
 * existe. Ver scripts/lib/internal-links.mjs para el porqué.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { internalHrefs, lacksTrailingSlash } from './lib/internal-links.mjs';

const DIST = 'dist';

async function* htmlFiles(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* htmlFiles(path);
		else if (entry.name.endsWith('.html')) yield path;
	}
}

async function exists(path) {
	try {
		await stat(path);
		return true;
	} catch {
		return false;
	}
}

const problems = [];
const checked = new Map(); // ruta -> existe
for await (const file of htmlFiles(DIST)) {
	const html = await readFile(file, 'utf8');
	for (const href of new Set(internalHrefs(html))) {
		if (lacksTrailingSlash(href)) {
			problems.push(`${relative(DIST, file)}: ${href} (falta la barra final)`);
			continue;
		}
		if (!checked.has(href)) {
			// /api/... lo sirve la función de Vercel, no está en dist/.
			const target = href.endsWith('/') ? join(DIST, href, 'index.html') : join(DIST, href);
			checked.set(href, href.startsWith('/api/') || (await exists(target)));
		}
		if (!checked.get(href)) problems.push(`${relative(DIST, file)}: ${href} (no existe en dist/)`);
	}
}

if (problems.length) {
	console.error(`[check-links] ${problems.length} enlaces internos mal formados:\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log(`[check-links] OK: ${checked.size} rutas internas, todas con barra final y existentes.`);
