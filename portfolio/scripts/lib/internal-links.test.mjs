import { test } from 'node:test';
import assert from 'node:assert/strict';
import { internalHrefs, lacksTrailingSlash } from './internal-links.mjs';

test('internalHrefs se queda con las rutas internas y quita query y ancla', () => {
	const html = '<a href="/casos/">x</a><a href="https://x.com/a">y</a><a href="//cdn/x">z</a>'
		+ '<a class="k" href="/perfil/#premios">p</a><a href="#main">s</a><link rel="alternate" href="/en/?a=1">';
	assert.deepEqual(internalHrefs(html), ['/casos/', '/perfil/', '/en/']);
});

test('lacksTrailingSlash detecta páginas sin barra y deja pasar archivos', () => {
	assert.equal(lacksTrailingSlash('/casos'), true);
	assert.equal(lacksTrailingSlash('/en/cases/itsm-agents-mvp'), true);
	assert.equal(lacksTrailingSlash('/casos/'), false);
	assert.equal(lacksTrailingSlash('/'), false);
	assert.equal(lacksTrailingSlash('/guias/un-agente-o-varios.pdf'), false);
	assert.equal(lacksTrailingSlash('/casos/ai-compliance-saas.md'), false);
});
