/**
 * Borrador semanal del podcast: lee los feeds oficiales, se queda con las
 * noticias de IA de los últimos 7 días y pide a Foundry el guion del episodio,
 * a dos voces: Fernando y Andrea Berges (ver HOSTS en lib/podcast.mjs).
 * NO genera voz: eso va aparte y solo después de que Fernando apruebe el guion.
 *
 * Lo lanza .github/workflows/podcast-draft.yml (o a mano):
 *
 *   node scripts/podcast-draft.mjs [opciones]
 *
 * Opciones:
 *   --no-llm      Solo lee y filtra los feeds y guarda la lista. No llama a Foundry.
 *   --days=N      Ventana en días (por defecto 7).
 *   --event=NOMBRE  Fuerza el modo evento (prioridad a sus anuncios, hasta 10 titulares).
 *                 Sin él, se activa solo si la semana coincide con un evento de podcast-sources.json.
 *   --out=DIR     Carpeta de salida (por defecto src/content/podcast).
 *
 * Entorno (solo sin --no-llm): FOUNDRY_OPENAI_ENDPOINT, FOUNDRY_API_KEY y,
 * opcional, FOUNDRY_CHAT_DEPLOYMENT (por defecto gpt-6.1-sol). Las claves solo
 * se leen del entorno: nunca se escriben en disco ni se loguean.
 *
 * Salida:
 *   <out>/ep-NNN.md                 episodio en borrador (guion + fuentes)
 *   podcast-candidates.json         todas las noticias detectadas (para depurar)
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { dedupe, inWindow, isAboutAi, parseFeed } from './lib/feeds.mjs';
import {
	activeEvent,
	airDate,
	buildMessages,
	dialogueSections,
	episodeFileName,
	foundryBaseUrl,
	estimateMinutes,
	extractJson,
	nextEpisodeNumber,
	renderEpisode,
	validateDraft,
	withIds,
} from './lib/podcast.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = join(ROOT, 'src', 'data', 'podcast-sources.json');
const EPISODES_DIR = join(ROOT, 'src', 'content', 'podcast');

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
	const [k, v] = a.replace(/^--/, '').split('=');
	return [k, v ?? true];
}));
const noLlm = Boolean(args['no-llm']);
const forcedEvent = typeof args.event === 'string' ? args.event.replace(/[^\p{L}\p{N} .-]/gu, '').slice(0, 60).trim() : '';
const days = Number(args.days ?? 7);
const outDir = typeof args.out === 'string' ? resolve(args.out) : EPISODES_DIR;

if (!Number.isInteger(days) || days < 1 || days > 31) {
	console.error('--days debe ser un entero entre 1 y 31');
	process.exit(1);
}

const MAX_FEED_BYTES = 5 * 1024 * 1024;

async function fetchFeed(source) {
	const res = await fetch(source.url, {
		signal: AbortSignal.timeout(20000),
		headers: { 'user-agent': 'fernandopradagorge.dev podcast (feed reader)', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' },
		redirect: 'follow',
	});
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const text = await res.text();
	if (text.length > MAX_FEED_BYTES) throw new Error('feed demasiado grande');
	return text;
}

async function collect(sources, from, to) {
	const all = [];
	const report = [];
	// Una fuente caída no para el episodio: se apunta y se sigue.
	const results = await Promise.allSettled(sources.map((s) => fetchFeed(s)));
	results.forEach((result, i) => {
		const source = sources[i];
		if (result.status === 'rejected') {
			report.push(`✗ ${source.name}: ${String(result.reason?.message ?? result.reason).slice(0, 120)}`);
			return;
		}
		const parsed = parseFeed(result.value);
		const items = inWindow(parsed, from, to);
		const kept = source.aiFilter ? items.filter(isAboutAi) : items;
		// Un feed que responde pero no trae ninguna entrada legible se marca aparte: suele ser un formato roto.
		const mark = parsed.length === 0 ? '⚠' : '✓';
		report.push(`${mark} ${source.name}: ${kept.length} de IA de ${items.length} en la ventana (${parsed.length} en el feed)`);
		all.push(...kept.map((item) => ({ ...item, sourceId: source.id, sourceName: source.name, group: source.group })));
	});
	return { items: dedupe(all.sort((a, b) => b.date.localeCompare(a.date))), report };
}

async function callFoundry(messages) {
	const endpoint = process.env.FOUNDRY_OPENAI_ENDPOINT;
	const apiKey = process.env.FOUNDRY_API_KEY;
	const model = process.env.FOUNDRY_CHAT_DEPLOYMENT || 'gpt-6.1-sol';
	if (!endpoint || !apiKey) throw new Error('Faltan FOUNDRY_OPENAI_ENDPOINT o FOUNDRY_API_KEY en el entorno.');

	// API v1 de Foundry (no pide api-version). Vale que el secret traiga solo el host
	// del recurso o la ruta /openai/v1 entera: se queda el origen y se añade la ruta.
	const res = await fetch(`${foundryBaseUrl(endpoint)}/chat/completions`, {
		method: 'POST',
		signal: AbortSignal.timeout(600000),
		headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
		body: JSON.stringify({ model, messages, max_completion_tokens: 16000, reasoning_effort: 'medium' }),
	});
	if (!res.ok) {
		// El cuerpo de error no lleva la key, pero se recorta por si acaso.
		throw new Error(`Foundry respondió ${res.status}: ${(await res.text()).slice(0, 300)}`);
	}
	const data = await res.json();
	const usage = data.usage ? ` (tokens: ${data.usage.prompt_tokens} de entrada, ${data.usage.completion_tokens} de salida)` : '';
	console.log(`Foundry OK${usage}`);
	return data.choices?.[0]?.message?.content ?? '';
}

const { sources, events } = JSON.parse(readFileSync(SOURCES, 'utf8'));
const now = new Date();
const to = now.toISOString();
const from = new Date(now.getTime() - days * 86400000).toISOString();

const event = forcedEvent || activeEvent(events, from, to);
if (event) console.log(`Modo evento: ${event} (hasta 10 titulares).`);

const { items, report } = await collect(sources, from, to);
console.log(report.join('\n'));
console.log(`Noticias de IA entre ${from.slice(0, 10)} y ${to.slice(0, 10)}: ${items.length}`);

writeFileSync(join(ROOT, 'podcast-candidates.json'), `${JSON.stringify(items, null, '\t')}\n`);

if (items.length === 0) {
	console.error('No hay noticias en la ventana. No se crea episodio.');
	process.exit(1);
}
if (noLlm) process.exit(0);

mkdirSync(outDir, { recursive: true });
const number = nextEpisodeNumber(readdirSync(outDir));
const withIdItems = withIds(items);
if (withIdItems.length < items.length) console.log(`Se mandan al LLM las ${withIdItems.length} más recientes de ${items.length}.`);

const published = airDate(now);
const answer = await callFoundry(buildMessages(withIdItems, { episodeNumber: number, from, to, event, published }));
const draft = validateDraft(extractJson(answer), withIdItems, { event });
const markdown = renderEpisode({ number, date: published, from, to, draft, items: withIdItems, event });

const file = join(outDir, episodeFileName(number));
writeFileSync(file, markdown);
// Lo que se narra: el texto de todos los turnos, saludo y aviso incluidos.
const chars = dialogueSections(markdown).flatMap((s) => s.turns).reduce((n, turn) => n + turn.text.length, 0);
console.log(`Episodio ${number}: «${draft.title}». ${draft.highlights.length} destacados, ${draft.others.length} en la lista. ${chars} caracteres (~${estimateMinutes(chars)} min).`);
console.log(`Guardado en ${file}`);
