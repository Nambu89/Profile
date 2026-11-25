/**
 * Tests de scripts/lib/narration.mjs (funciones puras).
 * Run: node --test scripts/lib/narration.test.mjs  (desde portfolio/)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
	buildNarrationScript,
	isSafeSlug,
	narrationHash,
	planNarrations,
	stripItalics,
} from './narration.mjs';

const song = {
	slug: 'las-terceras-aun-flota-el-san-mateo',
	title: 'Las Terceras: aún flota el *San Mateo*',
	history: 'Primer párrafo con el *San Mateo*.\n\nSegundo   párrafo\ncon salto.',
	notesHeading: 'Hechos y matices',
	notes: 'Una nota.',
};
const opts = { voiceId: 'voz', modelId: 'modelo' };

test('stripItalics quita los asteriscos de cursiva', () => {
	assert.equal(stripItalics('el *San Mateo* flota'), 'el San Mateo flota');
});

test('buildNarrationScript arma título, historia y notas sin markdown', () => {
	const script = buildNarrationScript(song);
	assert.equal(
		script,
		'Las Terceras: aún flota el San Mateo.\n\nPrimer párrafo con el San Mateo.\n\nSegundo párrafo con salto.\n\nHechos y matices.\n\nUna nota.',
	);
	assert.ok(!script.includes('*'));
});

test('buildNarrationScript omite las notas si no hay', () => {
	const script = buildNarrationScript({ ...song, notes: '' });
	assert.ok(!script.includes('Hechos y matices'));
});

test('isSafeSlug solo acepta slugs kebab-case', () => {
	assert.ok(isSafeSlug('hacia-occidente'));
	assert.ok(!isSafeSlug('../etc/passwd'));
	assert.ok(!isSafeSlug('Hacia Occidente'));
	assert.ok(!isSafeSlug(''));
});

test('narrationHash cambia con el texto, la voz o el modelo', () => {
	const base = narrationHash('hola', opts);
	assert.equal(base, narrationHash('hola', opts));
	assert.notEqual(base, narrationHash('adiós', opts));
	assert.notEqual(base, narrationHash('hola', { ...opts, voiceId: 'otra' }));
	assert.notEqual(base, narrationHash('hola', { ...opts, modelId: 'otro' }));
});

test('planNarrations salta lo que ya está generado y al día', () => {
	const script = buildNarrationScript(song);
	const manifest = { [song.slug]: { hash: narrationHash(script, opts) } };
	const plan = planNarrations([song], manifest, opts);
	assert.equal(plan.todo.length, 0);
});

test('planNarrations regenera si el MP3 ya no está en disco', () => {
	const script = buildNarrationScript(song);
	const manifest = { [song.slug]: { hash: narrationHash(script, opts) } };
	const plan = planNarrations([song], manifest, { ...opts, fileExists: () => false });
	assert.equal(plan.todo.length, 1);
});

test('planNarrations respeta el presupuesto de caracteres', () => {
	const other = { ...song, slug: 'otra-cancion' };
	const len = buildNarrationScript(song).length;
	const plan = planNarrations([song, other], {}, { ...opts, budget: len + 1 });
	assert.equal(plan.todo.length, 1);
	assert.equal(plan.skipped.length, 1);
	assert.equal(plan.chars, len);
});

test('planNarrations rechaza slugs peligrosos', () => {
	assert.throws(() => planNarrations([{ ...song, slug: '../x' }], {}, opts));
});
