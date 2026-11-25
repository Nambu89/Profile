/**
 * La CSP de vercel.json no lleva 'unsafe-inline' en script-src: cada <script>
 * inline del HTML generado (tema, revelado de diagramas, la hidratación de la
 * isla de FerBot que mete Astro...) tiene que estar permitido por su hash
 * SHA-256. Si un script cambia y su hash no está, el navegador lo bloquea en
 * producción sin avisar. Estas funciones sacan los hashes del HTML para que
 * check-csp.mjs rompa el build antes de que eso pase.
 */
import { createHash } from 'node:crypto';

/** Tipos que el navegador ejecuta. JSON-LD y demás bloques de datos no cuentan. */
const EXECUTABLE_TYPES = new Set(['', 'module', 'text/javascript', 'application/javascript']);

/** Hash CSP ('sha256-...') del texto exacto de un script, como lo calcula el navegador. */
export function cspHash(source) {
	return `sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}`;
}

/** Hashes de los scripts inline ejecutables de un HTML (sin repetir). */
export function inlineScriptHashes(html) {
	const hashes = new Set();
	for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
		// El nombre del atributo va precedido de espacio: con \b, data-src o
		// data-type contarían como src o type y el script se escaparía del hash.
		if (/(?:^|\s)src\s*=/i.test(attrs)) continue;
		const type = (attrs.match(/(?:^|\s)type\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? '').toLowerCase();
		if (!EXECUTABLE_TYPES.has(type)) continue;
		hashes.add(cspHash(body));
	}
	return hashes;
}

/**
 * Lo que un hash no puede permitir: atributos on*="" y enlaces javascript:.
 * Con la CSP sin 'unsafe-inline' no funcionarían, así que mejor saberlo en el build.
 */
export function inlineHandlerProblems(html) {
	// Valen con comillas o sin ellas: onclick=run() y href=javascript:x son HTML válido.
	const problems = [];
	for (const [match] of html.matchAll(/<[a-z][^>]*\son[a-z]+\s*=[^>]*>/gi)) problems.push(match.slice(0, 80));
	for (const [match] of html.matchAll(/\s(?:href|src|action|formaction)\s*=\s*["']?\s*javascript:[^"'\s>]*/gi)) problems.push(match.trim().slice(0, 80));
	return problems;
}

/** Fuentes de script-src (tokens) dentro de una cabecera Content-Security-Policy. */
export function scriptSrcSources(policy) {
	const directive = policy
		.split(';')
		.map((d) => d.trim())
		.find((d) => d.toLowerCase().startsWith('script-src '));
	return directive ? directive.split(/\s+/).slice(1) : [];
}

/** La cabecera Content-Security-Policy global de un vercel.json ya parseado. */
export function vercelCsp(config) {
	for (const rule of config.headers ?? []) {
		for (const header of rule.headers ?? []) {
			if (header.key?.toLowerCase() === 'content-security-policy') return header.value;
		}
	}
	return '';
}
