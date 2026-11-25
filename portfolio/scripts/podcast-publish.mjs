/**
 * Publica el episodio aprobado del podcast: narra el guion con la voz de Fernando
 * (ElevenLabs), sube el MP3 a Vercel Blob y marca el episodio como publicado.
 *
 * Lo lanza .github/workflows/podcast-publish.yml al mergear el PR del borrador
 * (merge = aprobación). Narra como mucho UN episodio por ejecución.
 *
 *   node scripts/podcast-publish.mjs [--dry-run]
 *
 *   --dry-run   Solo dice qué episodio narraría y cuántos caracteres costaría.
 *
 * Entorno: ELEVENLABS_API_KEY y BLOB_READ_WRITE_TOKEN (solo se leen del entorno;
 * nunca se escriben ni se loguean). Opcionales: ELEVENLABS_VOICE_ID,
 * ELEVENLABS_TTS_MODEL. BLOB_DEPS_DIR: carpeta donde el workflow instaló
 * @vercel/blob (no es dependencia de la web).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
	AI_DISCLOSURE,
	AUDIO_KBPS,
	MAX_EPISODE_CHARS,
	chunkText,
	isPendingEpisode,
	markPublished,
	mp3Duration,
	narrationText,
} from './lib/podcast.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EPISODES_DIR = join(ROOT, 'src', 'content', 'podcast');

// Misma voz y modelo que las fichas narradas (scripts/generate-narrations.mjs).
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pdXclqxoPqDE6368v24z';
const MODEL_ID = process.env.ELEVENLABS_TTS_MODEL || 'eleven_multilingual_v2';
const OUTPUT_FORMAT = `mp3_44100_${AUDIO_KBPS}`;
// Multilingual v2 admite 10.000 caracteres por petición; se deja margen.
const MAX_CHARS_PER_REQUEST = 9000;

const dryRun = process.argv.includes('--dry-run');

const files = readdirSync(EPISODES_DIR).filter((f) => /^ep-\d{3,}\.md$/.test(f)).sort();
const pending = files.filter((f) => isPendingEpisode(readFileSync(join(EPISODES_DIR, f), 'utf8')));
if (pending.length === 0) {
	console.log('No hay episodios aprobados sin audio. Nada que publicar.');
	process.exit(0);
}

const file = pending[0];
const path = join(EPISODES_DIR, file);
const markdown = readFileSync(path, 'utf8');
const text = narrationText(markdown);
const slug = file.replace(/\.md$/, '');

if (!text.includes(AI_DISCLOSURE)) {
	console.error(`${file}: falta el aviso de voz con IA en el guion. No se narra.`);
	process.exit(1);
}
if (text.length > MAX_EPISODE_CHARS) {
	console.error(`${file}: ${text.length} caracteres, más que el tope de ${MAX_EPISODE_CHARS}. Recorta el guion.`);
	process.exit(1);
}

const chunks = chunkText(text, MAX_CHARS_PER_REQUEST);
console.log(`${file}: ${text.length} caracteres en ${chunks.length} petición(es). Pendientes en cola: ${pending.length}.`);
if (dryRun) process.exit(0);

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
	console.error('Falta ELEVENLABS_API_KEY en el entorno.');
	process.exit(1);
}
if (!process.env.BLOB_READ_WRITE_TOKEN) {
	console.error('Falta BLOB_READ_WRITE_TOKEN en el entorno.');
	process.exit(1);
}

const audioParts = [];
for (const [i, chunk] of chunks.entries()) {
	const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE_ID)}?output_format=${OUTPUT_FORMAT}`, {
		method: 'POST',
		signal: AbortSignal.timeout(300000),
		headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
		body: JSON.stringify({
			text: chunk,
			model_id: MODEL_ID,
			// Sin language_code: la documentación solo lo da por bueno en los modelos v3 y v4.
			// Multilingual v2 detecta el castellano por el propio texto.
			voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0, use_speaker_boost: true },
			// Contexto de los trozos vecinos para que la entonación no se corte entre peticiones.
			previous_text: chunks[i - 1]?.slice(-500),
			next_text: chunks[i + 1]?.slice(0, 500),
		}),
	});
	if (!res.ok) {
		// Sin cuota, sin permisos o demasiadas peticiones. El cuerpo de error no lleva la key, pero se recorta.
		console.error(`ElevenLabs respondió ${res.status} en el trozo ${i + 1}: ${(await res.text()).slice(0, 300)}`);
		process.exit(1);
	}
	audioParts.push(Buffer.from(await res.arrayBuffer()));
	console.log(`✓ Trozo ${i + 1} de ${chunks.length}`);
}
const audio = Buffer.concat(audioParts);

// La narración ya acabó: la key de ElevenLabs sale del entorno antes de cargar
// código de terceros (@vercel/blob y sus dependencias), que solo necesita el token de Blob.
delete process.env.ELEVENLABS_API_KEY;

// @vercel/blob lo instala el workflow aparte (npm install --no-save --ignore-scripts).
const require = createRequire(join(process.env.BLOB_DEPS_DIR || process.cwd(), 'package.json'));
const { put } = require('@vercel/blob');

// El hash en el nombre hace la URL inmutable: si se regenera el audio, la URL cambia
// y ninguna caché ni app de podcast sirve la versión vieja.
const hash = createHash('sha256').update(audio).digest('hex').slice(0, 10);
const blob = await put(`podcast/${slug}-${hash}.mp3`, audio, {
	access: 'public',
	contentType: 'audio/mpeg',
	addRandomSuffix: false,
	cacheControlMaxAge: 31536000,
});

const duration = mp3Duration(audio.length);
const today = new Date().toISOString().slice(0, 10);
writeFileSync(path, markPublished(markdown, { url: blob.url, bytes: audio.length, duration }, today));
console.log(`Publicado ${slug}: ${blob.url} (${Math.round(audio.length / 1024)} KB, ~${Math.round(duration / 60)} min).`);
