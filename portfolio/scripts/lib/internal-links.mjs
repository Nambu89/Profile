/**
 * Enlaces internos de una página HTML construida, para el guardián
 * scripts/check-links.mjs.
 *
 * Por qué importa: el canonical de cada página lleva barra final (/casos/).
 * Un enlace a /casos sin barra es otra URL para Google: la rastrea, ve que su
 * canonical apunta a /casos/ y la archiva como «Página alternativa con
 * canónica adecuada». Con decenas de enlaces así, gasta rastreo en duplicados.
 */

// Solo href de <a> y <link rel="alternate">: el resto (fuentes, CSS, imágenes)
// son archivos con extensión y no les aplica la barra.
const HREF_RE = /<(?:a|link)\b[^>]*?\shref="([^"]*)"/gi;

/** Rutas internas (empiezan por una sola /) sin query ni ancla. */
export function internalHrefs(html) {
	const out = [];
	for (const [, raw] of html.matchAll(HREF_RE)) {
		if (!raw.startsWith('/') || raw.startsWith('//')) continue;
		const path = raw.split(/[?#]/)[0];
		if (path) out.push(path);
	}
	return out;
}

/** true si la ruta es una página (sin extensión) y le falta la barra final. */
export function lacksTrailingSlash(path) {
	if (path.endsWith('/')) return false;
	const last = path.slice(path.lastIndexOf('/') + 1);
	return !last.includes('.');
}
