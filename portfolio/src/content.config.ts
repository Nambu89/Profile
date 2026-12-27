import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const cases = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/cases' }),
  schema: z.object({
    title: z.string(),
    sector: z.string(),
    type: z.string(),
    // Meta description y tarjeta social. Acotada para que no la trunque Google.
    description: z.string().min(50).max(200),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).min(1),
    impact: z.array(z.string()).min(1),
    stack: z.array(z.string()).min(1),
    keywords: z.array(z.string()).min(1),
    featured: z.boolean().default(false),
    order: z.number(),
    updated: z.coerce.date(),
    ogImage: z.string().optional(),
  }),
});

// Episodios del podcast semanal. Los escribe scripts/podcast-draft.mjs (borrador) y
// los completa scripts/podcast-publish.mjs (audio y estado). Solo se publican en la
// web los que tienen status "published" y audio.
const podcast = defineCollection({
  loader: glob({ pattern: 'ep-*.md', base: './src/content/podcast' }),
  schema: z.object({
    number: z.number().int().positive(),
    title: z.string().min(1).max(140),
    date: z.string(),
    weekFrom: z.string(),
    weekTo: z.string(),
    event: z.string().optional(),
    status: z.enum(['draft', 'published']),
    aiVoice: z.literal(true),
    // true en los episodios a dos voces (Fernando y Andrea, desde el ep. 2).
    dialogue: z.boolean().optional(),
    publishedAt: z.string().optional(),
    audio: z.object({
      url: z.url({ protocol: /^https$/ }),
      bytes: z.number().int().positive(),
      duration: z.number().int().positive(),
      // true si lleva la música de intro y cierre (podcast-assets/). Activa el crédito.
      music: z.boolean().optional(),
    }).optional(),
    sources: z.array(z.object({
      title: z.string(),
      url: z.url({ protocol: /^https$/ }),
      source: z.string(),
      group: z.enum(['microsoft', 'sector']),
      date: z.string(),
      highlight: z.boolean(),
      headline: z.string().optional(),
      line: z.string().optional(),
    })),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/services' }),
  schema: z.object({
    title: z.string().min(20).max(60),
    h1: z.string(),
    description: z.string().min(110).max(160),
    primaryKeyword: z.string(),
    eyebrow: z.string(),
    category: z.enum(['pillar', 'specialty']),
    pillarSlug: z.string().optional(),
    order: z.number(),
    summary: z.string(),
    directAnswer: z.string(),
    primaryEntity: z.object({
      name: z.string(),
      wikidata: z.url({ protocol: /^https$/ }),
    }),
    mentions: z
      .array(
        z.object({
          name: z.string(),
          wikidata: z.url({ protocol: /^https$/ }),
        })
      )
      .default([]),
    deliverables: z.array(z.string()).min(3),
    idealFor: z.array(z.string()).min(2),
    notFor: z.array(z.string()).min(2),
    relatedCases: z.array(z.string()).default([]),
    relatedGuides: z.array(z.string()).default([]),
    relatedServices: z.array(z.string()).min(2),
    indicativeRange: z.string(),
    updated: z.coerce.date(),
  }),
});

export const collections = { cases, podcast, services };
