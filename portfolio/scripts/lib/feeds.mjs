/**
 * Lector de feeds RSS 2.0 y Atom para el podcast semanal. Sin dependencias ni red:
 * recibe el XML como texto y devuelve entradas normalizadas.
 * Tests: node --test scripts/lib/feeds.test.mjs  (desde portfolio/)
 *
 * Todo lo que sale de aquí es contenido de terceros: se limpia de HTML, se recorta
 * y las URLs pasan por safeHttpUrl. El LLM lo recibe como datos, nunca como órdenes.
 */
import { stripHtml } from './rss.mjs';
import { safeHttpUrl } from './safe-url.mjs';

/** Tope de texto por entrada: suficiente para entender la noticia sin mandar el artículo entero. */
export const MAX_SUMMARY_CHARS = 1200;

/** Palabras que delatan que una entrada de un feed generalista habla de IA. */
const AI_PATTERN = /\b(AI|IA|A\.I\.|Copilot|Foundry|OpenAI|GPT[-\w.]*|LLMs?|SLMs?|agent(?:s|ic)?|agentes?|machine learning|deep learning|inteligencia artificial|artificial intelligence|generative|GenAI|Azure AI|Azure OpenAI|AI Search|Speech|MCP|RAG|embeddings?|inference|inferencia|fine-tun\w*|Phi-\w+|MAI-\w+|Gemini|Claude|Llama|Mistral|neural|NPU)\b/i;

function decodeEntities(text) {
	return text
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
		.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
		.replace(/&amp;/g, '&');
}

function unwrapCdata(text) {
	const match = text.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
	return match ? match[1] : text;
}

/** Contenido del primer <tag> del bloque ('' si no está). El nombre admite prefijo (content:encoded). */
function tag(block, name) {
	const escaped = name.replace(/[.:]/g, (c) => `\\${c}`);
	const match = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`));
	return match ? unwrapCdata(match[1].trim()).trim() : '';
}

/** href del <link> de Atom: el rel="alternate" o, si no hay, el primero sin rel. */
function atomLink(block) {
	const links = [...block.matchAll(/<link\b([^>]*)\/?>/g)].map((m) => m[1]);
	const pick = links.find((attrs) => /rel=["']alternate["']/.test(attrs)) ?? links.find((attrs) => !/rel=/.test(attrs));
	const href = pick?.match(/href=["']([^"']+)["']/);
	return href ? decodeEntities(href[1]) : '';
}

function toIsoDate(value) {
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString();
}

/** Limpia HTML y entidades y recorta a `max` caracteres sin partir palabras. */
export function cleanText(html, max = MAX_SUMMARY_CHARS) {
	// Las entidades se decodifican antes de quitar etiquetas por si el feed escapa el HTML (&lt;p&gt;).
	const text = stripHtml(decodeEntities(String(html ?? '')));
	if (text.length <= max) return text;
	const cut = text.slice(0, max);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trim()}…`;
}

/**
 * Convierte un feed (RSS 2.0 o Atom) en entradas { title, url, date, summary, categories }.
 * El resumen sale del texto completo si el feed lo trae, y si no, del extracto.
 */
export function parseFeed(xml) {
	const text = String(xml ?? '');
	const isAtom = /<feed\b[^>]*xmlns=["']http:\/\/www\.w3\.org\/2005\/Atom["']/.test(text) && !/<item\b/.test(text);
	const blocks = isAtom
		? [...text.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/g)].map((m) => m[1])
		: [...text.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map((m) => m[1]);

	return blocks.map((block) => {
		const url = isAtom ? atomLink(block) : decodeEntities(tag(block, 'link') || tag(block, 'guid'));
		const date = isAtom ? tag(block, 'published') || tag(block, 'updated') : tag(block, 'pubDate') || tag(block, 'dc:date');
		const body = isAtom
			? tag(block, 'content') || tag(block, 'summary')
			: tag(block, 'content:encoded') || tag(block, 'description');
		// Atom usa <category term="…"/>; RSS, <category>texto</category>. El autocerrado va primero.
		const categories = [...block.matchAll(/<category\b([^>]*?)\/>|<category\b([^>]*)>([\s\S]*?)<\/category>/g)]
			.map((m) => {
				const term = (m[1] ?? m[2] ?? '').match(/term=["']([^"']+)["']/);
				return cleanText(term ? term[1] : unwrapCdata((m[3] ?? '').trim()), 80);
			})
			.filter(Boolean);
		return {
			title: cleanText(tag(block, 'title'), 200),
			url: safeHttpUrl(url.trim()),
			date: toIsoDate(date),
			summary: cleanText(body),
			categories,
		};
	// Solo https: las fuentes acaban enlazadas en la web y en el feed del podcast.
	}).filter((item) => item.title && item.url.startsWith('https://') && item.date);
}

/** ¿Habla de IA? Se mira título, categorías y resumen. */
export function isAboutAi(item) {
	return AI_PATTERN.test(`${item.title} ${item.categories.join(' ')} ${item.summary}`);
}

/** Entradas publicadas en [from, to). Las fechas son ISO. */
export function inWindow(items, from, to) {
	return items.filter((item) => item.date >= from && item.date < to);
}

/** URL canónica para comparar: sin parámetros de seguimiento, sin barra final ni fragmento. */
export function canonicalUrl(url) {
	try {
		const u = new URL(url);
		u.hash = '';
		for (const key of [...u.searchParams.keys()]) {
			if (/^(utm_|ocid$|wt\.mc_id$|cid$)/i.test(key)) u.searchParams.delete(key);
		}
		u.hostname = u.hostname.toLowerCase();
		return u.toString().replace(/\/+$/, '');
	} catch {
		return url;
	}
}

function titleKey(title) {
	return title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Quita duplicados: misma URL canónica o mismo título normalizado.
 * Se queda con la primera aparición, así que el orden de las fuentes manda.
 */
export function dedupe(items) {
	const seenUrls = new Set();
	const seenTitles = new Set();
	const out = [];
	for (const item of items) {
		const urlKey = canonicalUrl(item.url);
		const tKey = titleKey(item.title);
		if (seenUrls.has(urlKey) || (tKey && seenTitles.has(tKey))) continue;
		seenUrls.add(urlKey);
		if (tKey) seenTitles.add(tKey);
		out.push(item);
	}
	return out;
}
