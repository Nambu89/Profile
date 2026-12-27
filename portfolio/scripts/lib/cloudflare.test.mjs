import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cloudflarePath, toHeadersFile, toRedirectsFile } from './cloudflare.mjs';
import { vercelCsp } from './csp-hashes.mjs';

const config = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8'));

test('cloudflarePath traduce el comodín final y rechaza lo que no entiende', () => {
	assert.equal(cloudflarePath('/(.*)'), '/*');
	assert.equal(cloudflarePath('/_astro/(.*)'), '/_astro/*');
	assert.equal(cloudflarePath('/guia'), '/guia');
	assert.throws(() => cloudflarePath('/:slug'));
	assert.throws(() => cloudflarePath('/(a|b)/c'));
});

test('toHeadersFile conserva todas las cabeceras de vercel.json, CSP incluida', () => {
	const lines = toHeadersFile(config).split('\n');
	for (const { source, headers } of config.headers) {
		assert.ok(lines.includes(cloudflarePath(source)));
		for (const { key, value } of headers) assert.ok(lines.includes(`  ${key}: ${value}`), key);
	}
});

test('toHeadersFile falla si no puede traducir una regla', () => {
	const headers = [{ key: 'X-Test', value: '1' }];
	assert.throws(() => toHeadersFile({ headers: [{ source: '/a', has: [], headers }] }));
	assert.throws(() => toHeadersFile({ headers: [{ source: '/a', headers: [{ key: 'X-Test', value: 'x'.repeat(2000) }] }] }));
});

test('toRedirectsFile usa los códigos de Vercel y rechaza comodines', () => {
	assert.equal(toRedirectsFile(config), '/guia /guias/ 308\n');
	assert.equal(toRedirectsFile({ redirects: [{ source: '/a', destination: '/b', permanent: false }] }), '/a /b 307\n');
	assert.throws(() => toRedirectsFile({ redirects: [{ source: '/a/(.*)', destination: '/b', permanent: true }] }));
});

test('la CSP permite el host de FerBot que usa el componente', async () => {
	const source = await readFile(new URL('../../src/components/ui/FerBot.tsx', import.meta.url), 'utf8');
	const host = source.match(/'(https:\/\/api\.[^']+)'/)?.[1];
	assert.ok(host, 'FerBot.tsx no declara el host del API');
	const connectSrc = vercelCsp(config).split(';').map((d) => d.trim().split(/\s+/)).find(([name]) => name === 'connect-src');
	assert.ok(connectSrc.includes(host));
});
