import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeHttpUrl } from './safe-url.mjs';

test('safeHttpUrl deja pasar http y https', () => {
	assert.equal(safeHttpUrl('https://sessionize.com/x'), 'https://sessionize.com/x');
	assert.equal(safeHttpUrl(' http://example.com '), 'http://example.com');
});

test('safeHttpUrl descarta otros esquemas, relativas y basura', () => {
	for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,x', 'vbscript:x', '/relativa', 'no es url', '', null, undefined]) {
		assert.equal(safeHttpUrl(bad), '', String(bad));
	}
});
