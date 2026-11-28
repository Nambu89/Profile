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

export const collections = { cases, podcast };
