/**
 * Publica el episodio aprobado del podcast: narra el guion (ElevenLabs), le pone la
 * música de intro y cierre (ffmpeg, podcast-assets/), sube el MP3 a Cloudflare R2 y marca
 * el episodio como publicado.
 *
 * Los episodios a dos voces (dialogue: true, desde el ep. 2) van con Text to Dialogue:
 * una petición por sección (intro, cada noticia, despedida), con las voces de Fernando
 * y Andrea en una sola pasada, y una ráfaga de música entre sección y sección. Los de
 * una voz (el ep. 1) siguen con Text to Speech y la voz de Fernando.
 *
 * Lo lanza .github/workflows/podcast-publish.yml al mergear el PR del borrador
 * (merge = aprobación). Narra como mucho UN episodio por ejecución.
 *
 *   node scripts/podcast-publish.mjs [--dry-run]
 *   node scripts/podcast-publish.mjs --out=DIR [--episode=ep-NNN] [--sample]
 *
 *   --dry-run         Solo dice qué episodio narraría y cuántos caracteres costaría.
 *   --out=DIR         Modo local: deja en DIR la voz sola y, si hay ffmpeg, la mezcla.
 *                     No sube nada ni toca el episodio, y no necesita CLOUDFLARE_API_TOKEN.
 *   --episode=ep-NNN  Con --out: narra ese episodio aunque ya esté publicado (rehacer el audio).
 *   --sample          Con --out: solo la intro y las dos primeras noticias, para probar la voz
 *                     gastando pocos créditos.
 *
 * Entorno: ELEVENLABS_API_KEY, CLOUDFLARE_API_TOKEN (permiso de edición de R2) y CLOUDFLARE_ACCOUNT_ID (solo se leen del entorno;
 * nunca se escriben ni se loguean). Opcionales: ELEVENLABS_VOICE_ID (Fernando),
 * ELEVENLABS_COHOST_VOICE_ID (Andrea), ELEVENLABS_TTS_MODEL,
 * ELEVENLABS_SPEED (de 0.7 a 1.2, por defecto 0.92; Text to Dialogue no la usa) y
 * PODCAST_VOICE_TEMPO (estira la voz antes de mezclar, de 0.8 a 1.2, por defecto 1: sin estirar).
 *
 * Necesita ffmpeg (con rubberband, para el tempo) y ffprobe en el PATH para la música.
 * Si no están o la mezcla falla, publica solo la voz y lo avisa: la narración ya está pagada.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
	AI_DISCLOSURE,
	AUDIO_KBPS,
	DIALOGUE_DISCLOSURE,
	HOSTS,
	MAX_EPISODE_CHARS,
	chunkText,
	dialogueRequests,
	dialogueSections,
	isDialogue,
	isPendingEpisode,
	joinArgs,
	markPublished,
	mixArgs,
	mp3Duration,
	narrationText,
	stingOffsets,
	voiceArgs,
	voiceSpeed,
	voiceTempo,
} from './lib/podcast.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EPISODES_DIR = join(ROOT, 'src', 'content', 'podcast');
const ASSETS_DIR = join(ROOT, 'podcast-assets');

// Bucket de R2 y su dominio público. El dominio está también en media-src (public/_headers).
const R2_BUCKET = 'audio';
const AUDIO_ORIGIN = 'https://audio.fernandopradagorge.dev';

// Misma voz y modelo que las fichas narradas (scripts/generate-narrations.mjs).
// Fernando quiere siempre Eleven v4 para su voz.
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pdXclqxoPqDE6368v24z';
// Andrea Berges, la copresentadora desde el ep. 2: clon instantáneo del 28 nov 2026.
const COHOST_VOICE_ID = process.env.ELEVENLABS_COHOST_VOICE_ID || 'cCDpDJ73G2vovx68nN1o';
// Voz de cada nombre del guion a dos voces, en el orden de HOSTS.
const VOICES = Object.fromEntries(HOSTS.map((host, i) => [host, [VOICE_ID, COHOST_VOICE_ID][i]]));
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
const slug = file.replace(/\.md$/, '');
const dialogue = isDialogue(markdown);
const maxNews = sample ? SAMPLE_NEWS : Infinity;

/** Lo que se pide a ElevenLabs. A dos voces, una petición por sección (o más si no cabe). */
let requests;
let text;
try {
	if (dialogue) {
		// Text to Dialogue solo existe con Eleven v3 y v4.
		if (!AUDIO_TAGS) throw new Error(`los episodios a dos voces necesitan Eleven v3 o v4, y ELEVENLABS_TTS_MODEL es ${MODEL_ID}.`);
		requests = dialogueRequests(dialogueSections(markdown, { maxNews }));
		text = requests.flatMap((r) => r.turns.map((t) => t.text)).join('\n');
	} else {
		text = narrationText(markdown, { pauses: AUDIO_TAGS, maxNews });
		requests = chunkText(text, MAX_CHARS_PER_REQUEST).map((chunk) => ({ section: 0, text: chunk }));
	}
} catch (err) {
	console.error(`${file}: ${err.message} No se narra.`);
	process.exit(1);
}

if (!text.includes(dialogue ? DIALOGUE_DISCLOSURE : AI_DISCLOSURE)) {
	console.error(`${file}: falta el aviso de voz con IA en el guion. No se narra.`);
	process.exit(1);
}
if (text.length > MAX_EPISODE_CHARS) {
	console.error(`${file}: ${text.length} caracteres, más que el tope de ${MAX_EPISODE_CHARS}. Recorta el guion.`);
	process.exit(1);
}

const sectionCount = requests.at(-1).section + 1;
console.log(
	dialogue
		? `${file}${sample ? ' (prueba)' : ''}: a dos voces, ${text.length} caracteres en ${requests.length} petición(es) de Text to Dialogue para ${sectionCount} secciones, tempo de la voz ${TEMPO}.`
		: `${file}${sample ? ' (prueba)' : ''}: ${text.length} caracteres en ${requests.length} petición(es), velocidad ${SPEED}, tempo de la voz ${TEMPO}.`,
);
if (dryRun) process.exit(0);

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
	console.error('Falta ELEVENLABS_API_KEY en el entorno.');
	process.exit(1);
}
if (!outDir && !(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID)) {
	console.error('Faltan CLOUDFLARE_API_TOKEN o CLOUDFLARE_ACCOUNT_ID en el entorno.');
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

/** Petición a ElevenLabs. Si falla, para el job: lo ya narrado se pierde, pero no se publica a medias. */
async function speak(url, body, label) {
	const res = await fetch(url, {
		method: 'POST',
		signal: AbortSignal.timeout(300000),
		headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
		body: JSON.stringify(body),
	});
	if (!res.ok) {
		// Sin cuota, sin permisos o demasiadas peticiones. El cuerpo de error no lleva la key, pero se recorta.
		console.error(`ElevenLabs respondió ${res.status} en ${label}: ${(await res.text()).slice(0, 300)}`);
		process.exit(1);
	}
	return Buffer.from(await res.arrayBuffer());
}

// Audio de cada sección (a una voz, todo va en la sección 0).
const sectionAudio = Array.from({ length: sectionCount }, () => []);
for (const [i, request] of requests.entries()) {
	const label = `la petición ${i + 1} de ${requests.length}`;
	const audio = dialogue
		? await speak(`https://api.elevenlabs.io/v1/text-to-dialogue?output_format=${OUTPUT_FORMAT}`, {
			inputs: request.turns.map((turn) => ({ text: turn.text, voice_id: VOICES[turn.speaker] })),
			// Hay que pedir v4: el modelo por defecto de Text to Dialogue es v3.
			model_id: MODEL_ID,
			...(IS_V4 ? { language_code: 'es' } : {}),
		}, label)
		: await speak(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE_ID)}?output_format=${OUTPUT_FORMAT}`, {
			text: request.text,
			model_id: MODEL_ID,
			// language_code no vale en Multilingual v2 (lo dice la referencia de la API);
			// en v4 fija el castellano también al normalizar el texto.
			...(IS_V4 ? { language_code: 'es' } : {}),
			// style y use_speaker_boost son de Multilingual v2: v4 usa estabilidad, similitud y velocidad.
			voice_settings: { stability: 0.5, similarity_boost: 0.8, speed: SPEED },
			// Contexto de los trozos vecinos para que la entonación no se corte entre peticiones.
			previous_text: requests[i - 1]?.text.slice(-500),
			next_text: requests[i + 1]?.text.slice(0, 500),
		}, label);
	sectionAudio[request.section].push(audio);
	console.log(`✓ Petición ${i + 1} de ${requests.length}`);
}
const sections = sectionAudio.map((parts) => Buffer.concat(parts));
const voice = Buffer.concat(sections);

// La narración ya acabó: la key de ElevenLabs sale del entorno antes de lanzar
// ffmpeg y de subir nada, que no la necesitan.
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
 * Voz preparada (pausas largas recortadas y tempo) + intro y cierre. A dos voces, cada
 * sección se prepara por separado y se unen con un hueco para la ráfaga. Si algo falla,
 * devuelve solo la voz tal cual y avisa en el log del run.
 */
function withMusic(voiceMp3, sectionMp3s) {
	const dir = mkdtempSync(join(tmpdir(), 'podcast-'));
	try {
		const intro = join(ASSETS_DIR, 'intro.mp3');
		const outro = join(ASSETS_DIR, 'outro.mp3');
		const output = join(dir, 'episodio.mp3');
		/** MP3 de ElevenLabs → WAV con las pausas largas recortadas y el tempo. */
		const prepare = (mp3, name) => {
			const input = join(dir, `${name}.mp3`);
			const ready = join(dir, `${name}.wav`);
			writeFileSync(input, mp3);
			execFileSync('ffmpeg', voiceArgs({ input, output: ready, tempo: TEMPO }), { stdio: 'inherit', env: TOOL_ENV });
			return ready;
		};
		let ready;
		let stings = [];
		if (sectionMp3s.length > 1) {
			const parts = sectionMp3s.map((mp3, i) => prepare(mp3, `seccion-${i}`));
			stings = stingOffsets(parts.map((part) => seconds(part)));
			ready = join(dir, 'voz-lista.wav');
			execFileSync('ffmpeg', joinArgs({ inputs: parts, output: ready }), { stdio: 'inherit', env: TOOL_ENV });
		} else {
			ready = prepare(voiceMp3, 'voz');
		}
		execFileSync('ffmpeg', mixArgs({ intro, voice: ready, outro, output, voiceSeconds: seconds(ready), introSeconds: seconds(intro), stings }), { stdio: 'inherit', env: TOOL_ENV });
		return { audio: readFileSync(output), duration: Math.round(seconds(output)), music: true };
	} catch (err) {
		console.warn(`::warning::No se pudo poner la música (${firstLine(err)}). Se publica solo la voz.`);
		return { audio: voiceMp3, duration: mp3Duration(voiceMp3.length), music: false };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const { audio, duration, music } = withMusic(voice, sections);

if (outDir) {
	mkdirSync(outDir, { recursive: true });
	const name = sample ? `${slug}-prueba` : slug;
	writeFileSync(join(outDir, `${name}-voz.mp3`), voice);
	if (music) writeFileSync(join(outDir, `${name}.mp3`), audio);
	console.log(`Guardado en ${outDir}: ${name}-voz.mp3${music ? ` y ${name}.mp3 (${audio.length} bytes, ${duration} s)` : ''}. No se ha subido nada.`);
	process.exit(0);
}

/** Sube un MP3 al bucket de R2 con la API de Cloudflare y devuelve su URL pública. */
async function upload(name, data) {
	// El hash en el nombre hace la URL inmutable: si se regenera el audio, la URL cambia
	// y ninguna caché ni app de podcast sirve la versión vieja.
	const key = `podcast/${name}-${createHash('sha256').update(data).digest('hex').slice(0, 10)}.mp3`;
	const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/r2/buckets/${R2_BUCKET}/objects/${key}`, {
		method: 'PUT',
		signal: AbortSignal.timeout(300000),
		headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'audio/mpeg' },
		body: data,
	});
	if (!res.ok) throw new Error(`R2 respondió ${res.status}: ${(await res.text()).slice(0, 300)}`);
	return `${AUDIO_ORIGIN}/${key}`;
}
const url = await upload(slug, audio);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(path, markPublished(markdown, { url, bytes: audio.length, duration, music }, today));
console.log(`Publicado ${slug}${music ? ' con música' : ' sin música'}: ${url} (${Math.round(audio.length / 1024)} KB, ~${Math.round(duration / 60)} min).`);

// La voz sola también se guarda: si un día cambia la música, se remezcla sin volver a narrar.
if (music) {
	try {
		console.log(`Voz sin música: ${await upload(`voz/${slug}`, voice)}`);
	} catch (err) {
		console.warn(`::warning::No se pudo guardar la voz sin música (${firstLine(err)}). El episodio ya está publicado.`);
	}
}
