import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankByTerms, rankByText } from './related.mjs';

const cases = [
	{ id: 'a', terms: ['Microsoft Foundry', 'Python'] },
	{ id: 'b', terms: ['Copilot Studio', 'SharePoint'] },
	{ id: 'c', terms: ['Microsoft Foundry', 'Python', 'Azure AI Search'] },
	{ id: 'd', terms: ['Power BI'] },
];

test('rankByTerms ordena por tecnologías en común y se excluye a sí mismo', () => {
	const out = rankByTerms(['Microsoft Foundry', 'python', 'Azure AI Search'], cases, { exclude: 'c' });
	assert.deepEqual(out.map((c) => c.id), ['a']);
});

test('rankByTerms no devuelve candidatos sin nada en común', () => {
	assert.deepEqual(rankByTerms(['Rust'], cases), []);
});

test('rankByTerms respeta el orden de entrada en los empates y el máximo', () => {
	const out = rankByTerms(['Microsoft Foundry'], cases, { max: 1 });
	assert.deepEqual(out.map((c) => c.id), ['a']);
});

test('rankByText busca los términos dentro del texto', () => {
	const out = rankByText('Microsoft Foundry estrena Azure AI Search gestionado', cases);
	assert.deepEqual(out.map((c) => c.id), ['c', 'a']);
});
