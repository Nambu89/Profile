/**
 * Traduce los headers y redirects de vercel.json a los archivos _headers y
 * _redirects de Cloudflare. Así la CSP se escribe una sola vez.
 *
 * Solo entiende lo que vercel.json usa hoy: rutas literales y rutas que acaban
 * en (.*). Ante cualquier otra cosa lanza un error: es mejor romper el build que
 * desplegar sin una cabecera de seguridad.
 */

/** Límites de Cloudflare por línea. */
const MAX_HEADER_LINE = 2000;
const MAX_REDIRECT_LINE = 1000;

/** '/_astro/(.*)' -> '/_astro/*'. Lanza un error si el patrón no tiene traducción. */
export function cloudflarePath(source) {
	const path = source.endsWith('(.*)') ? `${source.slice(0, -4)}*` : source;
	if (!/^\/[\w./-]*\*?$/.test(path)) throw new Error(`Ruta de vercel.json sin traducción a Cloudflare: ${source}`);
	return path;
}

function rejectUnknownKeys(rule, known) {
	const extra = Object.keys(rule).filter((key) => !known.includes(key));
	if (extra.length) throw new Error(`Opciones de vercel.json sin traducción a Cloudflare en ${rule.source}: ${extra.join(', ')}`);
}

/** Contenido de _headers. */
export function toHeadersFile(config) {
	const blocks = (config.headers ?? []).map((rule) => {
		rejectUnknownKeys(rule, ['source', 'headers']);
		const lines = rule.headers.map(({ key, value }) => `  ${key}: ${value}`);
		const tooLong = lines.find((line) => line.length > MAX_HEADER_LINE);
		if (tooLong) throw new Error(`Cabecera de más de ${MAX_HEADER_LINE} caracteres: ${tooLong.trim().slice(0, 60)}...`);
		return [cloudflarePath(rule.source), ...lines].join('\n');
	});
	return `${blocks.join('\n\n')}\n`;
}

/** Contenido de _redirects. */
export function toRedirectsFile(config) {
	const lines = (config.redirects ?? []).map((rule) => {
		rejectUnknownKeys(rule, ['source', 'destination', 'permanent']);
		// Los comodines necesitarían :splat en el destino. Hoy no hay ninguno.
		if (cloudflarePath(rule.source).endsWith('*')) throw new Error(`Redirect con comodín sin traducción: ${rule.source}`);
		// Los mismos códigos que usa Vercel para permanent true y false.
		const line = `${rule.source} ${rule.destination} ${rule.permanent ? 308 : 307}`;
		if (line.length > MAX_REDIRECT_LINE) throw new Error(`Redirect de más de ${MAX_REDIRECT_LINE} caracteres: ${rule.source}`);
		return line;
	});
	return `${lines.join('\n')}\n`;
}
