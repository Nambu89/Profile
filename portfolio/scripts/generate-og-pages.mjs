/**
 * generate-og-pages.mjs — imágenes Open Graph (1200x630) por página, desde una
 * sola plantilla: título de la página + sección + marca. Manual, como
 * generate-og-image.mjs (necesita Playwright): `node scripts/generate-og-pages.mjs`.
 *
 * Salida en public/og/ (commiteada):
 *   es/podcast.jpg, en/podcast.jpg, es/talks.jpg, en/talks.jpg,
 *   es/videos.jpg, en/videos.jpg, es/cases/<slug>.jpg, en/cases/<slug>.jpg,
 *   podcast/<ep-NNN>.jpg (el episodio es el mismo en las dos lenguas).
 * Las páginas usan su imagen si existe (src/lib/og.ts) y si no, og-image.jpg;
 * un episodio nuevo sin imagen cae en la de la portada del podcast.
 */
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'og');

const b64 = (rel) => readFileSync(path.join(ROOT, rel)).toString('base64');
const spaceGrotesk = b64('node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2');
const jetbrains = b64('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2');
const mvpBadge = b64('public/badges/microsoft-mvp-2026-2027.webp');
const podcastCover = b64('public/podcast/cover.jpg');

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Lo justo del frontmatter YAML: valores de una línea, con o sin comillas. */
function frontmatter(file) {
	// En Windows el checkout puede traer CRLF.
	const text = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
	const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
	const data = {};
	for (const line of block.split('\n')) {
		const m = /^(\w+):\s*(.+)$/.exec(line);
		if (m) data[m[1]] = m[2].trim().replace(/^"(.*)"$/, '$1');
	}
	return data;
}

function html({ kicker, title, cover = false }) {
	const size = title.length > 70 ? 50 : title.length > 45 ? 58 : 68;
	return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
@font-face { font-family: 'Space Grotesk'; font-weight: 300 700; src: url(data:font/woff2;base64,${spaceGrotesk}) format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 500; src: url(data:font/woff2;base64,${jetbrains}) format('woff2'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #0a0a0b; font-family: 'Space Grotesk', sans-serif; overflow: hidden; position: relative; color: #fff; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px); background-size: 60px 60px; }
.orb { position: absolute; top: 50%; right: -80px; transform: translateY(-50%); width: 480px; height: 480px; border-radius: 50%; background: radial-gradient(circle, rgba(210,255,0,0.16) 0%, rgba(210,255,0,0.05) 40%, transparent 70%); filter: blur(40px); }
.accent { position: absolute; top: 0; left: 0; width: 100%; height: 3px; background: linear-gradient(90deg, #D2FF00 0%, transparent 60%); }
.content { position: relative; z-index: 1; padding: 72px 90px 120px; height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 26px; max-width: ${cover ? 860 : 1100}px; }
.kicker { font-family: 'JetBrains Mono', monospace; font-size: 24px; color: #D2FF00; letter-spacing: 0.5px; text-transform: uppercase; }
.title { font-size: ${size}px; font-weight: 700; line-height: 1.08; letter-spacing: -1.5px; }
.brand { position: absolute; left: 90px; right: 90px; bottom: 44px; display: flex; align-items: center; justify-content: space-between; }
.who { display: flex; align-items: center; gap: 14px; font-size: 22px; font-weight: 600; }
.who img { width: 44px; height: 44px; border-radius: 50%; }
.who span { color: #94a3b8; font-weight: 400; font-size: 18px; font-family: 'JetBrains Mono', monospace; }
.url { font-family: 'JetBrains Mono', monospace; font-size: 18px; color: #64748b; }
.cover { position: absolute; right: 90px; top: 50%; transform: translateY(-58%); width: 210px; height: 210px; border-radius: 18px; box-shadow: 0 0 60px rgba(210,255,0,0.15); z-index: 1; }
</style></head><body>
<div class="accent"></div><div class="grid"></div><div class="orb"></div>
${cover ? `<img class="cover" src="data:image/jpeg;base64,${podcastCover}" alt="">` : ''}
<div class="content"><div class="kicker">${escape(kicker)}</div><div class="title">${escape(title)}</div></div>
<div class="brand"><div class="who"><img src="data:image/webp;base64,${mvpBadge}" alt="">Fernando Prada Gorgé <span>Microsoft MVP</span></div><div class="url">fernandopradagorge.dev</div></div>
</body></html>`;
}

const jobs = [
	{ out: 'es/podcast.jpg', kicker: 'Podcast semanal', title: 'La semana en IA', cover: true },
	{ out: 'en/podcast.jpg', kicker: 'Weekly podcast', title: 'La semana en IA', cover: true },
	{ out: 'es/talks.jpg', kicker: 'Charlas', title: 'Agentes de IA, multiagente y Microsoft Foundry en conferencias' },
	{ out: 'en/talks.jpg', kicker: 'Talks', title: 'AI agents, multi-agent systems and Microsoft Foundry at conferences' },
	{ out: 'es/videos.jpg', kicker: 'Vídeos', title: 'IA de Microsoft en menos de un minuto' },
	{ out: 'en/videos.jpg', kicker: 'Videos', title: 'Microsoft AI in under a minute' },
];

for (const lang of ['es', 'en']) {
	const dir = path.join(ROOT, 'src/content/cases', lang);
	for (const file of readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
		const fm = frontmatter(path.join(dir, file));
		jobs.push({
			out: `${lang}/cases/${file.replace(/\.mdx$/, '')}.jpg`,
			kicker: `${lang === 'en' ? 'Case study' : 'Caso real'} · ${fm.sector ?? ''}`,
			title: fm.title,
		});
	}
}

const podcastDir = path.join(ROOT, 'src/content/podcast');
for (const file of readdirSync(podcastDir).filter((f) => /^ep-\d+\.md$/.test(f))) {
	const fm = frontmatter(path.join(podcastDir, file));
	if (fm.status !== 'published') continue;
	jobs.push({ out: `podcast/${file.replace(/\.md$/, '')}.jpg`, kicker: `La semana en IA · #${fm.number}`, title: fm.title, cover: true });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const job of jobs) {
	await page.setContent(html(job), { waitUntil: 'load' });
	await page.evaluate(() => document.fonts.ready);
	const target = path.join(OUT, job.out);
	mkdirSync(path.dirname(target), { recursive: true });
	await page.screenshot({ path: target, type: 'jpeg', quality: 85 });
	console.log(`[og] ${job.out}`);
}
await browser.close();
