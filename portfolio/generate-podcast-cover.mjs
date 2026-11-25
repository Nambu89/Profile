// Portada provisional del podcast «La semana en IA»: public/podcast/cover.jpg.
// Cuadrada de 3000 px, lo que piden Apple Podcasts y Spotify (1400-3000 px, JPG o PNG).
// Mismo estilo que generate-og-image.mjs y todo local: fuentes de node_modules, sin red.
//   node generate-podcast-cover.mjs   (necesita Playwright)
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const b64 = (rel) => readFileSync(path.join(__dirname, rel)).toString('base64');
const spaceGrotesk = b64('node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2');
const jetbrains = b64('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2');

// Onda de audio fija (no aleatoria): la portada sale idéntica en cada ejecución.
const bars = [18, 34, 52, 30, 70, 96, 64, 40, 82, 120, 90, 56, 104, 140, 100, 66, 118, 84, 50, 92, 128, 88, 60, 36, 74, 46, 28, 54, 32, 20];

const html = `<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<style>
		@font-face { font-family: 'Space Grotesk'; font-weight: 300 700; src: url(data:font/woff2;base64,${spaceGrotesk}) format('woff2'); }
		@font-face { font-family: 'JetBrains Mono'; font-weight: 500; src: url(data:font/woff2;base64,${jetbrains}) format('woff2'); }
		* { margin: 0; padding: 0; box-sizing: border-box; }
		body {
			width: 1000px;
			height: 1000px;
			background: #0a0a0b;
			font-family: 'Space Grotesk', sans-serif;
			overflow: hidden;
			position: relative;
			color: #e2e8f0;
		}
		.grid {
			position: absolute;
			inset: 0;
			background-image:
				linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
				linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
			background-size: 50px 50px;
		}
		.orb {
			position: absolute;
			left: 50%;
			top: 46%;
			width: 760px;
			height: 760px;
			transform: translate(-50%, -50%);
			border-radius: 50%;
			background: radial-gradient(circle, rgba(210,255,0,0.16) 0%, rgba(210,255,0,0.05) 45%, transparent 70%);
			filter: blur(30px);
		}
		.content {
			position: absolute;
			inset: 90px;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
		}
		.kicker {
			font-family: 'JetBrains Mono', monospace;
			font-size: 30px;
			letter-spacing: 0.14em;
			text-transform: uppercase;
			color: #D2FF00;
		}
		.wave {
			display: flex;
			align-items: center;
			gap: 12px;
			height: 160px;
		}
		.wave span {
			flex: 1;
			border-radius: 6px;
			background: #D2FF00;
		}
		h1 {
			font-size: 168px;
			font-weight: 700;
			line-height: 0.95;
			letter-spacing: -0.03em;
		}
		h1 em { font-style: normal; color: #D2FF00; }
		.by {
			font-family: 'JetBrains Mono', monospace;
			font-size: 34px;
			color: #94a3b8;
		}
	</style>
</head>
<body>
	<div class="grid"></div>
	<div class="orb"></div>
	<div class="content">
		<p class="kicker">Podcast semanal</p>
		<div class="wave">${bars.map((h) => `<span style="height:${h}px;opacity:${(0.45 + h / 280).toFixed(2)}"></span>`).join('')}</div>
		<h1>La semana<br>en <em>IA</em></h1>
		<p class="by">con Fernando Prada</p>
	</div>
</body>
</html>`;

const out = path.join(__dirname, 'public', 'podcast', 'cover.jpg');
mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 3 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
await browser.close();
console.log(`Portada: ${out}`);
