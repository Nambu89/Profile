/**
 * Genera la narración de cada ficha de Hierro Hispano con la voz de Fernando
 * (ElevenLabs, texto a voz) y la guarda como MP3 estático.
 *
 * Se lanza A MANO, nunca en el build: cada carácter gasta créditos del plan.
 *
 *   ELEVENLABS_API_KEY=... node scripts/generate-narrations.mjs [opciones]
 *
 * Opciones:
 *   --dry-run         Solo dice qué generaría y cuántos caracteres costaría.
 *   --budget=N        Tope de caracteres en esta tirada (por defecto 20000).
 *                     Lo que no quepa queda pendiente para la siguiente.
 *   --only=slug,slug  Limita la tirada a esas canciones.
 *
 * Salida:
 *   public/audio/hierro-hispano/<slug>.mp3
 *   src/data/narrations.json  ({ slug: { hash, file, chars } }), que la web
 *   lee para pintar el reproductor solo donde hay audio.
 *
 * Si el texto de una canción no cambia, su hash tampoco y no se regenera.
 * La API key solo se lee del entorno: nunca se escribe en disco ni se loguea.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { planNarrations } from './lib/narration.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AUDIO_DIR = join(ROOT, 'public', 'audio', 'hierro-hispano');
const MANIFEST = join(ROOT, 'src', 'data', 'narrations.json');

// Voz clonada de Fernando y modelo. Cambiar cualquiera de los dos cambia el
// hash, así que la siguiente tirada lo regenera todo.
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pdXclqxoPqDE6368v24z';
// Fernando quiere siempre Eleven v4 para su voz.
const MODEL_ID = process.env.ELEVENLABS_TTS_MODEL || 'eleven_v4';
const IS_V4 = MODEL_ID.startsWith('eleven_v4');
const OUTPUT_FORMAT = 'mp3_44100_64';

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
	const [k, v] = a.replace(/^--/, '').split('=');
	return [k, v ?? true];
}));
const dryRun = Boolean(args['dry-run']);
const budget = Number(args.budget ?? 20000);
const only = typeof args.only === 'string' ? new Set(args.only.split(',')) : null;

if (!Number.isFinite(budget) || budget <= 0) {
	console.error('--budget debe ser un número positivo');
	process.exit(1);
}

// Los módulos de datos importan las portadas .webp (para astro:assets). Fuera
// de Astro no hacen falta: se sustituyen por un módulo vacío.
registerHooks({
	load(url, context, nextLoad) {
		if (url.endsWith('.webp')) {
			return { format: 'module', source: 'export default null;', shortCircuit: true };
		}
		return nextLoad(url, context);
	},
});

const { hierroHispano } = await import('../src/data/hierroHispano.ts');
let songs = hierroHispano.albums.flatMap((album) => album.songs);
if (only) songs = songs.filter((s) => only.has(s.slug));

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const fileExists = (slug) => existsSync(join(AUDIO_DIR, `${slug}.mp3`));
const plan = planNarrations(songs, manifest, { voiceId: VOICE_ID, modelId: MODEL_ID, budget, fileExists });

console.log(`Canciones: ${songs.length}. Por generar: ${plan.todo.length} (${plan.chars} caracteres). Pendientes por presupuesto: ${plan.skipped.length}.`);
if (dryRun || plan.todo.length === 0) process.exit(0);

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
	console.error('Falta ELEVENLABS_API_KEY en el entorno.');
	process.exit(1);
}

mkdirSync(AUDIO_DIR, { recursive: true });

const saveManifest = () => {
	const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
	writeFileSync(MANIFEST, `${JSON.stringify(sorted, null, '\t')}\n`);
};

let done = 0;
for (const item of plan.todo) {
	const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE_ID)}?output_format=${OUTPUT_FORMAT}`;
	const res = await fetch(url, {
		method: 'POST',
		headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
		body: JSON.stringify({
			text: item.script,
			model_id: MODEL_ID,
			// language_code no vale en Multilingual v2 (lo dice la referencia de la API);
			// en v4 fija el castellano también al normalizar el texto.
			...(IS_V4 ? { language_code: 'es' } : {}),
			// style y use_speaker_boost son de Multilingual v2: v4 solo usa estabilidad y similitud.
			voice_settings: { stability: 0.5, similarity_boost: 0.8 },
		}),
	});
	if (!res.ok) {
		// Sin cuota, sin permisos o demasiadas peticiones: se para aquí y lo
		// generado hasta ahora queda guardado. El cuerpo de error de ElevenLabs
		// no incluye la key, pero se recorta por si acaso.
		const detail = (await res.text()).slice(0, 300);
		console.error(`Error ${res.status} en «${item.title}». Paro aquí. Detalle: ${detail}`);
		break;
	}
	const audio = Buffer.from(await res.arrayBuffer());
	writeFileSync(join(AUDIO_DIR, `${item.slug}.mp3`), audio);
	manifest[item.slug] = { hash: item.hash, file: `/audio/hierro-hispano/${item.slug}.mp3`, chars: item.script.length };
	saveManifest();
	done += 1;
	console.log(`✓ ${item.title} (${item.script.length} caracteres, ${Math.round(audio.length / 1024)} KB)`);
}

console.log(`Generadas ${done} de ${plan.todo.length}.`);
