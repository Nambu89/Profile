/**
 * Puro, sin I/O: lo usa scripts/check-img-alt.mjs (postbuild) y se prueba con
 * `node --test scripts/lib/img-alt.test.mjs`.
 *
 * Toda <img> tiene que llevar el atributo alt. Vacío (alt="" o el `alt` a secas
 * que escribe <Image> de Astro) es válido y significa «decorativa»; sin atributo,
 * el lector de pantalla lee el nombre del archivo y Search Console lo marca.
 */

/** Las etiquetas <img> del HTML que no llevan atributo alt. */
export function imgsWithoutAlt(html) {
	const tags = String(html).match(/<img\b[^>]*>/gi) ?? [];
	return tags.filter((tag) => !/\salt(\s*=|[\s/>])/i.test(tag));
}
