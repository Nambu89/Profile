/**
 * postbuild: rompe el build si alguna <img> de dist/ no lleva atributo alt.
 * Ver scripts/lib/img-alt.mjs para el criterio.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { imgsWithoutAlt } from './lib/img-alt.mjs';

const DIST = 'dist';

async function* htmlFiles(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* htmlFiles(path);
		else if (entry.name.endsWith('.html')) yield path;
	}
}

const problems = [];
let total = 0;
for await (const file of htmlFiles(DIST)) {
	const html = await readFile(file, 'utf8');
	total += (html.match(/<img\b/gi) ?? []).length;
	for (const tag of imgsWithoutAlt(html)) problems.push(`${relative(DIST, file)}: ${tag.slice(0, 120)}`);
}

if (problems.length) {
	console.error(`[check-img-alt] ${problems.length} imágenes sin atributo alt:\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log(`[check-img-alt] OK: ${total} imágenes, todas con alt.`);
