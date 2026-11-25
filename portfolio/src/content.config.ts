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

export const collections = { cases };
