/**
 * Prueba de la fase 1: sube un MP3 a Vercel Blob (store público) y comprueba
 * que se sirve con el tipo correcto y que acepta peticiones de rango (206).
 * Lo lanza el job blob-probe de .github/workflows/podcast-draft.yml.
 *
 *   BLOB_READ_WRITE_TOKEN=... node podcast-blob-probe.mjs probe.mp3
 *
 * El token solo se lee del entorno y nunca se imprime.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

// @vercel/blob se instala solo en el runner (npm install --no-save en el cwd), no es dependencia de la web.
const require = createRequire(join(process.cwd(), 'package.json'));
const { put } = require('@vercel/blob');

const file = process.argv[2];
if (!file) {
	console.error('Uso: node podcast-blob-probe.mjs <archivo.mp3>');
	process.exit(1);
}

// Diagnóstico del token SIN imprimirlo: formato y store al que apunta. El id del
// store no es secreto (va en el host de cada URL pública del store).
const token = process.env.BLOB_READ_WRITE_TOKEN ?? '';
const parts = token.split('_');
console.log(
	`Token: ${token.length} caracteres, prefijo vercel_blob_rw_: ${token.startsWith('vercel_blob_rw_') ? 'sí' : 'NO'}, ` +
	`espacios o saltos: ${/\s/.test(token) ? 'SÍ' : 'no'}, comillas: ${/["']/.test(token) ? 'SÍ' : 'no'}, ` +
	`store: ${parts.length >= 5 ? parts[3] : '(no se puede leer)'}`,
);

const blob = await put('podcast/probe/probe.mp3', readFileSync(file), {
	access: 'public',
	contentType: 'audio/mpeg',
	allowOverwrite: true,
	cacheControlMaxAge: 60,
});
console.log(`Subido: ${blob.url}`);
console.log(`Host del store (para media-src de la CSP): ${new URL(blob.url).origin}`);

const full = await fetch(blob.url, { method: 'HEAD' });
console.log(`HEAD → ${full.status}, content-type=${full.headers.get('content-type')}, content-length=${full.headers.get('content-length')}, accept-ranges=${full.headers.get('accept-ranges')}`);

const range = await fetch(blob.url, { headers: { Range: 'bytes=0-1023' } });
const body = await range.arrayBuffer();
console.log(`GET Range 0-1023 → ${range.status}, content-range=${range.headers.get('content-range')}, bytes=${body.byteLength}`);

const ok = full.ok && full.headers.get('content-type')?.startsWith('audio/mpeg') && range.status === 206 && body.byteLength === 1024;
console.log(ok ? 'RESULTADO: OK, Blob sirve el audio y acepta rangos.' : 'RESULTADO: FALLA, revisar antes de usar Blob para el podcast.');
process.exit(ok ? 0 : 1);
