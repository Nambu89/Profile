import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cspHash, inlineScriptHashes, inlineHandlerProblems, scriptSrcSources, headersCsp } from './csp-hashes.mjs';

test('cspHash da el formato de la CSP (vector conocido de SHA-256)', () => {
	// sha256("") en base64
	assert.equal(cspHash(''), 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=');
});

test('inlineScriptHashes cuenta los scripts inline ejecutables y nada más', () => {
	const html = [
		'<script>a()</script>',
		'<script type="module">b()</script>',
		'<script is:inline type="text/javascript">c()</script>',
		'<script src="/x.js"></script>',
		'<script type="module" src="/_astro/y.js"></script>',
		'<script type="application/ld+json">{"@type":"Person"}</script>',
		'<script>a()</script>',
	].join('\n');
	assert.deepEqual(inlineScriptHashes(html), new Set([cspHash('a()'), cspHash('b()'), cspHash('c()')]));
});

test('inlineScriptHashes no confunde data-src ni data-type con src o type', () => {
	const html = '<script data-src="metadata">run()</script><script data-type="application/ld+json">go()</script>';
	assert.deepEqual(inlineScriptHashes(html), new Set([cspHash('run()'), cspHash('go()')]));
});

test('inlineScriptHashes respeta el texto exacto, espacios incluidos', () => {
	const [hash] = inlineScriptHashes('<script>\n  go();\n</script>');
	assert.equal(hash, cspHash('\n  go();\n'));
});

test('inlineHandlerProblems detecta on*= y javascript:, no falsos positivos', () => {
	assert.equal(inlineHandlerProblems('<button onclick="x()">x</button>').length, 1);
	assert.equal(inlineHandlerProblems('<a href="javascript:void(0)">x</a>').length, 1);
	assert.equal(inlineHandlerProblems('<a href="/online">online</a><p data-one="1">once</p>').length, 0);
});

test('inlineHandlerProblems detecta también atributos sin comillas', () => {
	assert.equal(inlineHandlerProblems('<button onclick=run()>Run</button>').length, 1);
	assert.equal(inlineHandlerProblems('<a href=javascript:run()>Run</a>').length, 1);
	assert.equal(inlineHandlerProblems('<a href=/javascript-guide>guía</a><a data-href="javascript:x">x</a>').length, 0);
});

test('scriptSrcSources y headersCsp leen la política de public/_headers', async () => {
	const headers = await readFile(new URL('../../public/_headers', import.meta.url), 'utf8');
	const sources = scriptSrcSources(headersCsp(headers));
	assert.ok(sources.includes("'self'"));
	assert.ok(!sources.includes("'unsafe-inline'"), "script-src no debe volver a llevar 'unsafe-inline'");
	assert.ok(sources.some((s) => s.startsWith("'sha256-")));
});
