import { test } from 'node:test';
import assert from 'node:assert/strict';
import { imgsWithoutAlt } from './img-alt.mjs';

test('detecta una <img> sin alt', () => {
	assert.equal(imgsWithoutAlt('<p><img src="/a.webp" width="10"></p>').length, 1);
});

test('alt con texto, alt vacío y alt a secas cuentan como alt', () => {
	const html = '<img src="/a.webp" alt="Insignia Microsoft MVP"><img src="/b.webp" alt=""><img src="/c.webp" alt loading="lazy"><img alt src="/d.webp">';
	assert.deepEqual(imgsWithoutAlt(html), []);
});

test('data-alt o un alt dentro de otro atributo no valen', () => {
	assert.equal(imgsWithoutAlt('<img src="/a.webp" data-alt="x">').length, 1);
	assert.equal(imgsWithoutAlt('<img src="/salt.webp">').length, 1);
});
