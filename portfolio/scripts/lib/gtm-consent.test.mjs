import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headersCsp, scriptSrcSources } from './csp-hashes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(ROOT, 'dist');
const HEADERS_PATH = join(ROOT, 'public', '_headers');
const GTM_ID = 'GTM-KDKSC3BX';

function directiveSources(policy, name) {
	const directive = policy
		.split(';')
		.map((d) => d.trim())
		.find((d) => d.toLowerCase().startsWith(`${name} `));
	return directive ? directive.split(/\s+/).slice(1) : [];
}

test('public/_headers CSP permite GTM y endpoints de GA4 en script-src y connect-src', () => {
	const headers = readFileSync(HEADERS_PATH, 'utf8');
	const csp = headersCsp(headers);
	const scriptSrc = scriptSrcSources(csp);
	const connectSrc = directiveSources(csp, 'connect-src');

	assert.ok(scriptSrc.includes('https://www.googletagmanager.com'), 'falta googletagmanager.com en script-src');
	assert.ok(connectSrc.includes('https://www.googletagmanager.com'), 'falta googletagmanager.com en connect-src');
	assert.ok(connectSrc.includes('https://*.google-analytics.com'), 'falta *.google-analytics.com en connect-src');
	assert.ok(connectSrc.includes('https://*.analytics.google.com'), 'falta *.analytics.google.com en connect-src');
});

test('dist/index.html inicializa Consent Mode v2 en denied antes de cargar GTM-KDKSC3BX', () => {
	const indexPath = join(DIST, 'index.html');
	assert.ok(existsSync(indexPath), 'dist/index.html no existe — ejecuta npm run build primero');
	const html = readFileSync(indexPath, 'utf8');

	const consentIdx = html.indexOf("gtag('consent', 'default'");
	const gtmScriptIdx = html.indexOf(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
	assert.ok(consentIdx > -1, 'falta inicialización de Consent Mode v2 por defecto');
	assert.ok(gtmScriptIdx > -1, `falta etiqueta de carga de ${GTM_ID}`);
	assert.ok(consentIdx < gtmScriptIdx, 'Consent Mode default debe ejecutarse antes de cargar gtm.js');

	const consentBlock = html.slice(consentIdx, gtmScriptIdx);
	for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage']) {
		assert.match(
			consentBlock,
			new RegExp(`${key}:\\s*'denied'`),
			`${key} debe inicializarse en 'denied'`
		);
	}
});

test('dist/index.html incluye banner de cookies accesible y botón de preferencias en el footer', () => {
	const html = readFileSync(join(DIST, 'index.html'), 'utf8');
	for (const id of ['cookie-banner', 'cookie-accept', 'cookie-reject', 'cookie-configure', 'cookie-save', 'cookie-analytics-toggle']) {
		assert.ok(html.includes(`id="${id}"`), `falta #${id} en el banner de cookies`);
	}
	assert.ok(html.includes('data-open-cookie-settings'), 'falta disparador de preferencias de cookies');
	assert.ok(html.includes('src="/scripts/cookie-consent.js"'), 'falta carga de /scripts/cookie-consent.js');
});

for (const slug of ['aviso-legal', 'politica-de-privacidad', 'politica-de-cookies']) {
	test(`página legal /${slug}/ no publica IDs de contenedor GTM ni de medición GA4`, () => {
		const pagePath = join(DIST, slug, 'index.html');
		assert.ok(existsSync(pagePath), `falta dist/${slug}/index.html`);
		const html = readFileSync(pagePath, 'utf8');
		const mainHtml = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? '';
		assert.ok(mainHtml.length > 0, `falta <main> en /${slug}/`);
		assert.doesNotMatch(mainHtml, /\bGTM-[A-Z0-9]+\b/, `/${slug}/ no debe publicar IDs GTM- en el contenido legal`);
		assert.doesNotMatch(mainHtml, /\bG-[A-Z0-9]{6,}\b/, `/${slug}/ no debe publicar IDs G- en el contenido legal`);
	});
}
