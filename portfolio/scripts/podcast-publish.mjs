/**
 * Publica el episodio aprobado del podcast: narra el guion con la voz de Fernando
 * (ElevenLabs), le pone la música de intro y cierre (ffmpeg, podcast-assets/), sube
 * el MP3 a Vercel Blob y marca el episodio como publicado.
 *
 * Lo lanza .github/workflows/podcast-publish.yml al mergear el PR del borrador
 * (merge = aprobación). Narra como mucho UN episodio por ejecución.
 *
 *   node scripts/podcast-publish.mjs [--dry-run]
 *   node scripts/podcast-publish.mjs --out=DIR [--episode=ep-NNN] [--sample]
 *
 *   --dry-run         Solo dice qué episodio narraría y cuántos caracteres costaría.
 *   --out=DIR         Modo local: deja en DIR la voz sola y, si hay ffmpeg, la mezcla.
 *                     No sube nada ni toca el episodio, y no necesita BLOB_READ_WRITE_TOKEN.
 *   --episode=ep-NNN  Con --out: narra ese episodio aunque ya esté publicado (rehacer el audio).
 *   --sample          Con --out: solo la intro y las dos primeras noticias, para probar la voz
 *                     gastando pocos créditos.
 *
 * Entorno: ELEVENLABS_API_KEY y BLOB_READ_WRITE_TOKEN (solo se leen del entorno;
 * nunca se escriben ni se loguean). Opcionales: ELEVENLABS_VOICE_ID,
 * ELEVENLABS_TTS_MODEL, ELEVENLABS_SPEED (de 0.7 a 1.2, por defecto 0.92) y
 * PODCAST_VOICE_TEMPO (estira la voz antes de mezclar, de 0.8 a 1.2, por defecto 1: sin estirar).
 * BLOB_DEPS_DIR: carpeta donde el workflow instaló @vercel/blob (no es dependencia de la web).
 *
 * Necesita ffmpeg (con rubberband, para el tempo) y ffprobe en el PATH para la música.
 * Si no están o la mezcla falla, publica solo la voz y lo avisa: la narración ya está pagada.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
	AI_DISCLOSURE,
	AUDIO_KBPS,
	MAX_EPISODE_CHARS,
	chunkText,
	isPendingEpisode,
	markPublished,
	mixArgs,
	mp3Duration,
	voiceArgs,
	narrationText,
	voiceSpeed,
	voiceTempo,
} from './lib/podcast.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EPISODES_DIR = join(ROOT, 'src', 'content', 'podcast');
const ASSETS_DIR = join(ROOT, 'podcast-assets');

// Misma voz y modelo que las fichas narradas (scripts/generate-narrations.mjs).
// Fernando quiere siempre Eleven v4 para su voz.
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pdXclqxoPqDE6368v24z';
const MODEL_ID = process.env.ELEVENLABS_TTS_MODEL || 'eleven_v4';
const IS_V4 = MODEL_ID.startsWith('eleven_v4');
// Las pausas van con etiquetas de audio, que solo entienden Eleven v3 y v4.
const AUDIO_TAGS = /^eleven_v[34]/.test(MODEL_ID);
// Se valida antes de nada: un valor fuera de rango para el job sin gastar créditos.
const SPEED = voiceSpeed(process.env.ELEVENLABS_SPEED);
const TEMPO = voiceTempo(process.env.PODCAST_VOICE_TEMPO);
const OUTPUT_FORMAT = `mp3_44100_${AUDIO_KBPS}`;
// Eleven v4 admite 100.000 caracteres por petición (changelog del 23 nov 2026):
// un episodio entero va en una sola llamada. Los modelos anteriores, 10.000.
// Se deja margen en los dos.
const MAX_CHARS_PER_REQUEST = IS_V4 ? 90000 : 9000;

// Noticias que entran en la prueba (--sample), además del aviso y la intro.
const SAMPLE_NEWS = 2;

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const dryRun = args.includes('--dry-run');
const sample = args.includes('--sample');
const outDir = option('out');
const episode = option('episode');
if ((sample || episode) && !outDir) {
	console.error('--episode y --sample solo valen con --out: un episodio ya publicado o una prueba nunca se suben.');
	process.exit(1);
}

const files = readdirSync(EPISODES_DIR).filter((f) => /^ep-\d{3,}\.md$/.test(f)).sort();
let file;
if (episode) {
	// Solo un nombre de la lista: nada de rutas que salgan de la carpeta de episodios.
	file = files.find((f) => f === `${episode}.md`);
	if (!file) {
		console.error(`No existe el episodio ${episode} en src/content/podcast.`);
		process.exit(1);
	}
} else {
	const pending = files.filter((f) => isPendingEpisode(readFileSync(join(EPISODES_DIR, f), 'utf8')));
	if (pending.length === 0) {
		console.log('No hay episodios aprobados sin audio. Nada que publicar.');
		process.exit(0);
	}
	file = pending[0];
	console.log(`Pendientes en cola: ${pending.length}.`);
}

const path = join(EPISODES_DIR, file);
const markdown = readFileSync(path, 'utf8');
const text = narrationText(markdown, { pauses: AUDIO_TAGS, maxNews: sample ? SAMPLE_NEWS : Infinity });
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
console.log(`${file}${sample ? ' (prueba)' : ''}: ${text.length} caracteres en ${chunks.length} petición(es), velocidad ${SPEED}, tempo de la voz ${TEMPO}.`);
if (dryRun) process.exit(0);

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
	console.error('Falta ELEVENLABS_API_KEY en el entorno.');
	process.exit(1);
}
if (!outDir && !process.env.BLOB_READ_WRITE_TOKEN) {
	console.error('Falta BLOB_READ_WRITE_TOKEN en el entorno.');
	process.exit(1);
}

// ffmpeg y ffprobe solo reciben el PATH: ni las claves ni nada más del entorno.
const TOOL_ENV = { PATH: process.env.PATH };

// Estirar la voz usa el filtro rubberband de ffmpeg. Si hay tempo y no lo trae, se para
// antes de gastar voz. TEMPO ya viene normalizado: «1.0» o « 1 » cuentan como 1.
if (TEMPO !== 1) {
	let filters = '';
	try {
		filters = execFileSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8', env: TOOL_ENV });
	} catch {
		// Sin ffmpeg, tampoco hay rubberband.
	}
	if (!/\brubberband\b/.test(filters)) {
		console.error(`PODCAST_VOICE_TEMPO es ${TEMPO}, pero este ffmpeg no trae el filtro rubberband.`);
		process.exit(1);
	}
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
			// language_code no vale en Multilingual v2 (lo dice la referencia de la API);
			// en v4 fija el castellano también al normalizar el texto.
			...(IS_V4 ? { language_code: 'es' } : {}),
			// style y use_speaker_boost son de Multilingual v2: v4 usa estabilidad, similitud y velocidad.
			voice_settings: { stability: 0.5, similarity_boost: 0.8, speed: SPEED },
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
const voice = Buffer.concat(audioParts);

// La narración ya acabó: la key de ElevenLabs sale del entorno antes de lanzar
// ffmpeg y de cargar código de terceros (@vercel/blob), que no la necesitan.
delete process.env.ELEVENLABS_API_KEY;

/** Primera línea de un error, para que su texto no meta comandos de Actions en el log. */
const firstLine = (err) => String(err?.message ?? err).split('\n')[0].slice(0, 300);

/** Duración en segundos según ffprobe. */
function seconds(file) {
	const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8', env: TOOL_ENV });
	const value = Number(out.trim());
	if (!(value > 0)) throw new Error(`ffprobe no da la duración de ${file}`);
	return value;
}

/**
 * Voz preparada (pausas largas recortadas y tempo) + intro y cierre. Si algo falla,
 * devuelve solo la voz tal cual y avisa en el log del run.
 */
function withMusic(voiceMp3) {
	const dir = mkdtempSync(join(tmpdir(), 'podcast-'));
	try {
		const intro = join(ASSETS_DIR, 'intro.mp3');
		const outro = join(ASSETS_DIR, 'outro.mp3');
		const voicePath = join(dir, 'voz.mp3');
		const ready = join(dir, 'voz-lista.wav');
		const output = join(dir, 'episodio.mp3');
		writeFileSync(voicePath, voiceMp3);
		execFileSync('ffmpeg', voiceArgs({ input: voicePath, output: ready, tempo: TEMPO }), { stdio: 'inherit', env: TOOL_ENV });
		execFileSync('ffmpeg', mixArgs({ intro, voice: ready, outro, output, voiceSeconds: seconds(ready), introSeconds: seconds(intro) }), { stdio: 'inherit', env: TOOL_ENV });
		return { audio: readFileSync(output), duration: Math.round(seconds(output)), music: true };
	} catch (err) {
		console.warn(`::warning::No se pudo poner la música (${firstLine(err)}). Se publica solo la voz.`);
		return { audio: voiceMp3, duration: mp3Duration(voiceMp3.length), music: false };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const { audio, duration, music } = withMusic(voice);

if (outDir) {
	mkdirSync(outDir, { recursive: true });
	const name = sample ? `${slug}-prueba` : slug;
	writeFileSync(join(outDir, `${name}-voz.mp3`), voice);
	if (music) writeFileSync(join(outDir, `${name}.mp3`), audio);
	console.log(`Guardado en ${outDir}: ${name}-voz.mp3${music ? ` y ${name}.mp3 (${audio.length} bytes, ${duration} s)` : ''}. No se ha subido nada.`);
	process.exit(0);
}

// @vercel/blob lo instala el workflow aparte (npm install --no-save --ignore-scripts).
const require = createRequire(join(process.env.BLOB_DEPS_DIR || process.cwd(), 'package.json'));
const { put } = require('@vercel/blob');

// El hash en el nombre hace la URL inmutable: si se regenera el audio, la URL cambia
// y ninguna caché ni app de podcast sirve la versión vieja.
const upload = (name, data) => put(`podcast/${name}-${createHash('sha256').update(data).digest('hex').slice(0, 10)}.mp3`, data, {
	access: 'public',
	contentType: 'audio/mpeg',
	addRandomSuffix: false,
	cacheControlMaxAge: 31536000,
});
const blob = await upload(slug, audio);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(path, markPublished(markdown, { url: blob.url, bytes: audio.length, duration, music }, today));
console.log(`Publicado ${slug}${music ? ' con música' : ' sin música'}: ${blob.url} (${Math.round(audio.length / 1024)} KB, ~${Math.round(duration / 60)} min).`);

// La voz sola también se guarda: si un día cambia la música, se remezcla sin volver a narrar.
if (music) {
	try {
		const raw = await upload(`voz/${slug}`, voice);
		console.log(`Voz sin música: ${raw.url}`);
	} catch (err) {
		console.warn(`::warning::No se pudo guardar la voz sin música (${firstLine(err)}). El episodio ya está publicado.`);
	}
}
