/**
 * Copia a public/ferbot-voice/ los worklets de audio que usa FerBot por voz.
 *
 * @elevenlabs/client los carga por defecto desde blob:/data: o desde un CDN,
 * y la CSP de la web no permite nada de eso en script-src. Servirlos desde el
 * propio dominio mantiene la CSP cerrada. Se copian en cada build desde
 * node_modules para que siempre casen con la versión instalada del SDK.
 */
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'ferbot-voice');
const NM = join(ROOT, 'node_modules');

const files = [
	['@elevenlabs/client/worklets/rawAudioProcessor.js', 'rawAudioProcessor.js'],
	['@elevenlabs/client/worklets/audioConcatProcessor.js', 'audioConcatProcessor.js'],
	['@alexanderolsen/libsamplerate-js/dist/libsamplerate.worklet.js', 'libsamplerate.worklet.js'],
	['@alexanderolsen/libsamplerate-js/LICENSE.md', 'LICENSE-libsamplerate.md'],
];

mkdirSync(OUT, { recursive: true });
for (const [from, to] of files) {
	copyFileSync(join(NM, from), join(OUT, to));
}
console.log(`[copy-voice-worklets] ${files.length} archivos en public/ferbot-voice/`);
