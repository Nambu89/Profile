/**
 * postbuild: escribe dist/_headers y dist/_redirects a partir de vercel.json.
 * Cloudflare no lee vercel.json: sin estos archivos la web saldría sin CSP.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { toHeadersFile, toRedirectsFile } from './lib/cloudflare.mjs';

const config = JSON.parse(await readFile('vercel.json', 'utf8'));
await writeFile('dist/_headers', toHeadersFile(config));
await writeFile('dist/_redirects', toRedirectsFile(config));
console.log('[build-cloudflare] OK: dist/_headers y dist/_redirects generados desde vercel.json.');
