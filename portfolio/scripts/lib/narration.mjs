/**
 * Funciones puras de scripts/generate-narrations.mjs (sin I/O ni red).
 * Tests: node --test scripts/lib/narration.test.mjs  (desde portfolio/)
 *
 * El guion de cada ficha se arma con el mismo texto que se ve en la web:
 * título, historia y «Hechos y matices». El hash de ese guion decide si hay
 * que regenerar el audio: si el texto no cambia, no se gasta un crédito.
 */
import { createHash } from 'node:crypto';

/** Versión del formato del guion. Subirla obliga a regenerar todos los audios. */
export const SCRIPT_VERSION = 1;

/** Slug seguro para usarlo como nombre de archivo (sin rutas ni sorpresas). */
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeSlug(slug) {
	return typeof slug === 'string' && slug.length <= 120 && SAFE_SLUG.test(slug);
}

/** Quita las marcas de cursiva del documento editorial (*San Mateo* → San Mateo). */
export function stripItalics(text) {
	return String(text ?? '').replace(/\*([^*]+)\*/g, '$1');
}

/** Normaliza espacios para que el TTS no lea saltos de línea raros. */
function tidy(text) {
	return stripItalics(text)
		.split(/\n{2,}/)
		.map((p) => p.replace(/\s+/g, ' ').trim())
		.filter(Boolean)
		.join('\n\n');
}

/**
 * Guion que se narra para una canción: título, historia y notas.
 * Las fuentes no se leen: son enlaces y en audio no aportan.
 */
export function buildNarrationScript(song) {
	const parts = [
		`${stripItalics(song.title).trim()}.`,
		tidy(song.history),
	];
	if (song.notes && String(song.notes).trim()) {
		parts.push(`${stripItalics(song.notesHeading || 'Hechos y matices').trim()}.`);
		parts.push(tidy(song.notes));
	}
	return parts.join('\n\n');
}

/** Hash estable del guion más los parámetros que cambian el audio. */
export function narrationHash(script, { voiceId, modelId }) {
	return createHash('sha256')
		.update(JSON.stringify({ v: SCRIPT_VERSION, voiceId, modelId, script }))
		.digest('hex')
		.slice(0, 16);
}

/**
 * Decide qué canciones hay que (re)generar y cuántos caracteres costará.
 * `manifest` es el JSON guardado: { [slug]: { hash, file, chars } }.
 * `fileExists(slug)` dice si el MP3 sigue en disco.
 * `budget` corta la lista cuando la suma de caracteres lo supera, para no
 * vaciar la cuota del plan en una sola tirada (el resto queda para la próxima).
 */
export function planNarrations(songs, manifest, { voiceId, modelId, budget = Infinity, fileExists = () => true }) {
	const todo = [];
	const skipped = [];
	let chars = 0;
	for (const song of songs) {
		if (!isSafeSlug(song.slug)) throw new Error(`Slug no válido: ${song.slug}`);
		const script = buildNarrationScript(song);
		const hash = narrationHash(script, { voiceId, modelId });
		const current = manifest[song.slug];
		if (current && current.hash === hash && fileExists(song.slug)) continue;
		if (chars + script.length > budget) {
			skipped.push({ slug: song.slug, chars: script.length });
			continue;
		}
		chars += script.length;
		todo.push({ slug: song.slug, title: song.title, script, hash });
	}
	return { todo, skipped, chars };
}
