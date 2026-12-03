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

test('un alt dentro del valor de otro atributo no vale', () => {
	assert.equal(imgsWithoutAlt('<img src="/d.webp" title="Example alt text">').length, 1);
	assert.equal(imgsWithoutAlt('<img title="a > b" src="/d.webp">').length, 1);
	assert.deepEqual(imgsWithoutAlt('<img title="a > b" alt="x">'), []);
});

test('data-alt o un alt dentro de otro atributo no valen', () => {
	assert.equal(imgsWithoutAlt('<img src="/a.webp" data-alt="x">').length, 1);
	assert.equal(imgsWithoutAlt('<img src="/salt.webp">').length, 1);
});
