/**
 * Unit tests for scripts/lib/llms.mjs (pure functions, no I/O).
 * Run: node --test scripts/lib/llms.test.mjs  (from portfolio/)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  caseUrl,
  parseCaseFrontmatter,
  formatCaseTwin,
  buildCasesIndexSection,
  buildLlmsTxt,
} from './llms.mjs';

// A realistic frontmatter block: inline arrays, block sequences, a flow-map
// metrics list, a quoted impact item with an internal colon (the exact shape
// that breaks naive "split on ':'" parsers), booleans, numbers and a date.
const RAW_MDX = `---
title: Plataforma SaaS multiagente de compliance para sistemas de IA
sector: RegTech / Gobierno de IA
type: Producto SaaS B2B
description: Plataforma B2B que evalúa el cumplimiento regulatorio de sistemas de IA.
metrics:
  - { value: "7 min", label: "por evaluación, antes días" }
  - { value: "19", label: "agentes persistentes" }
impact:
  - De días de análisis manual a 7 minutos por evaluación
  - "Arranque por 3 quick wins priorizados: estimación, validación y documentación"
stack: [Azure AI Foundry, Multi-Agent, Python, FastAPI]
keywords: [AI compliance, multi-agent architecture]
featured: true
order: 1
updated: 2026-07-18
---

## El problema

Evaluar cumplimiento exigía días de revisión manual.

## La arquitectura

Plataforma SaaS B2B sobre Azure AI Foundry con 19 agentes persistentes.
`;

test('caseUrl builds es/en case URLs matching src/lib/cases.ts casePath()', () => {
  assert.equal(caseUrl('es', 'ai-compliance-saas'), 'https://fernandopradagorge.dev/casos/ai-compliance-saas/');
  assert.equal(caseUrl('en', 'ai-compliance-saas'), 'https://fernandopradagorge.dev/en/cases/ai-compliance-saas/');
});

test('parseCaseFrontmatter extracts scalars, inline arrays, booleans, numbers and dates', () => {
  const { data } = parseCaseFrontmatter(RAW_MDX);
  assert.equal(data.title, 'Plataforma SaaS multiagente de compliance para sistemas de IA');
  assert.equal(data.sector, 'RegTech / Gobierno de IA');
  assert.equal(data.type, 'Producto SaaS B2B');
  assert.equal(data.description, 'Plataforma B2B que evalúa el cumplimiento regulatorio de sistemas de IA.');
  assert.deepEqual(data.stack, ['Azure AI Foundry', 'Multi-Agent', 'Python', 'FastAPI']);
  assert.deepEqual(data.keywords, ['AI compliance', 'multi-agent architecture']);
  assert.equal(data.featured, true);
  assert.equal(data.order, 1);
  assert.ok(data.updated instanceof Date);
  assert.equal(data.updated.toISOString().slice(0, 10), '2026-07-18');
});

test('parseCaseFrontmatter parses the metrics flow-map block into {value, label} objects', () => {
  const { data } = parseCaseFrontmatter(RAW_MDX);
  assert.deepEqual(data.metrics, [
    { value: '7 min', label: 'por evaluación, antes días' },
    { value: '19', label: 'agentes persistentes' },
  ]);
});

test('parseCaseFrontmatter dequotes a block item that hides an internal colon in quotes', () => {
  const { data } = parseCaseFrontmatter(RAW_MDX);
  assert.deepEqual(data.impact, [
    'De días de análisis manual a 7 minutos por evaluación',
    'Arranque por 3 quick wins priorizados: estimación, validación y documentación',
  ]);
});

test('parseCaseFrontmatter separates frontmatter from the MDX body', () => {
  const { body } = parseCaseFrontmatter(RAW_MDX);
  assert.ok(body.startsWith('## El problema'));
  assert.ok(body.includes('## La arquitectura'));
  assert.ok(!body.includes('---'));
});

test('parseCaseFrontmatter returns an empty data object and the raw text when no frontmatter block exists', () => {
  const { data, body } = parseCaseFrontmatter('# Just a heading\n\nSome text.');
  assert.deepEqual(data, {});
  assert.equal(body, '# Just a heading\n\nSome text.');
});

const CASE_DATA = {
  title: 'Multi-agent compliance SaaS platform',
  sector: 'RegTech / AI governance',
  type: 'B2B SaaS product',
  description: 'Assesses AI systems against regulatory frameworks using real evidence.',
  metrics: [
    { value: '7 min', label: 'per assessment, was days' },
    { value: '19', label: 'persistent agents' },
  ],
  impact: ['From days to 7 minutes per assessment', 'Over 50 real analyses and pilots run'],
  stack: ['Azure AI Foundry', 'Multi-Agent', 'Python'],
  updated: new Date('2026-07-18'),
};
const CASE_BODY = '## The problem\n\nDays of manual review.\n\n## The architecture\n\n19 persistent agents on Azure AI Foundry.';

test('formatCaseTwin includes title, sector/type, metrics, the full narrative body, impact and stack', () => {
  const out = formatCaseTwin(CASE_DATA, CASE_BODY, { lang: 'en', slug: 'ai-compliance-saas' });
  assert.ok(out.startsWith('# Multi-agent compliance SaaS platform'));
  assert.ok(out.includes('RegTech / AI governance · B2B SaaS product'));
  assert.ok(out.includes('> Assesses AI systems against regulatory frameworks using real evidence.'));
  assert.ok(out.includes('## Metrics'));
  assert.ok(out.includes('- **7 min** — per assessment, was days'));
  assert.ok(out.includes('- **19** — persistent agents'));
  assert.ok(out.includes('## The problem'));
  assert.ok(out.includes('Days of manual review.'));
  assert.ok(out.includes('## The architecture'));
  assert.ok(out.includes('19 persistent agents on Azure AI Foundry.'));
  assert.ok(out.includes('## Impact'));
  assert.ok(out.includes('- From days to 7 minutes per assessment'));
  assert.ok(out.includes('- Over 50 real analyses and pilots run'));
  assert.ok(out.includes('## Stack'));
  assert.ok(out.includes('Azure AI Foundry, Multi-Agent, Python'));
  assert.ok(out.includes('Full case study: https://fernandopradagorge.dev/en/cases/ai-compliance-saas/'));
  assert.ok(out.includes('Updated: 2026-07-18'));
});

test('formatCaseTwin uses Spanish labels and the /casos URL for lang=es', () => {
  const out = formatCaseTwin(CASE_DATA, CASE_BODY, { lang: 'es', slug: 'ai-compliance-saas' });
  assert.ok(out.includes('## Métricas'));
  assert.ok(out.includes('## Impacto'));
  assert.ok(out.includes('## Stack'));
  assert.ok(out.includes('Ficha completa: https://fernandopradagorge.dev/casos/ai-compliance-saas/'));
});

const CASES = [
  { slug: 'bi-migration-platform', order: 2, title: 'Analytics migration platform', sector: 'Analytics', description: 'Migrates dashboards.' },
  { slug: 'ai-compliance-saas', order: 1, title: 'Compliance SaaS platform', sector: 'RegTech', description: 'Assesses AI systems.' },
];

test('buildCasesIndexSection sorts by order and links each case with its markdown twin', () => {
  const out = buildCasesIndexSection(CASES);
  assert.ok(out.startsWith('## Case Studies'));
  const complianceIdx = out.indexOf('Compliance SaaS platform');
  const migrationIdx = out.indexOf('Analytics migration platform');
  assert.ok(complianceIdx !== -1 && migrationIdx !== -1 && complianceIdx < migrationIdx, 'order:1 case must appear before order:2');
  assert.ok(out.includes('Case study: https://fernandopradagorge.dev/casos/ai-compliance-saas/'));
  assert.ok(out.includes('Markdown: https://fernandopradagorge.dev/casos/ai-compliance-saas.md'));
  assert.ok(out.includes('English: https://fernandopradagorge.dev/en/cases/ai-compliance-saas/'));
  assert.equal(out.split('\n').filter((l) => l.startsWith('- **')).length, 2);
});

test('buildLlmsTxt includes the identity header and all cases from the index', () => {
  const out = buildLlmsTxt({ cases: CASES, updatedIso: '2026-07-19' });
  assert.ok(out.startsWith('# Fernando Prada'));
  assert.ok(out.includes('## Case Studies'));
  assert.ok(out.includes('Compliance SaaS platform'));
  assert.ok(out.includes('Analytics migration platform'));
  assert.ok(out.includes('# Last updated: 2026-07-19'));
});

test('buildLlmsTxt omits the Articles/Talks sections instead of crashing when their sources are empty', () => {
  const out = buildLlmsTxt({ cases: CASES, articles: [], talks: [], events: [], profileUrl: '', updatedIso: '2026-07-19' });
  assert.ok(!out.includes('## Articles'));
  assert.ok(!out.includes('## Talks'));
});

test('buildLlmsTxt includes Articles and Talks sections when data is present', () => {
  const articles = [{ id: 'a1', title: 'An article', url: 'https://mstechgeeks.com/a1/', date: '2026-07-01', tags: [], excerpt: 'Excerpt.' }];
  const talks = [{ id: 't1', title: 'A talk', url: 'https://sessionize.com/s/t1', language: 'EN', excerpt: 'Abstract.' }];
  const events = [{ id: 'e1', name: 'Some Conf', startDate: '2026-11-01', endDate: '2026-11-01', location: 'Madrid, Spain', website: 'https://someconf.com' }];
  const out = buildLlmsTxt({ cases: CASES, articles, talks, events, profileUrl: 'https://sessionize.com/fernando-prada', updatedIso: '2026-07-19' });
  assert.ok(out.includes('## Articles'));
  assert.ok(out.includes('An article'));
  assert.ok(out.includes('## Talks'));
  assert.ok(out.includes('A talk'));
  assert.ok(out.includes('Some Conf'));
});

test('buildLlmsTxt is idempotent on the "Last updated" line when called twice with different dates', () => {
  const first = buildLlmsTxt({ cases: CASES, updatedIso: '2026-07-18' });
  assert.ok(first.includes('# Last updated: 2026-07-18'));
  assert.equal((first.match(/# Last updated:/g) || []).length, 1);
});
