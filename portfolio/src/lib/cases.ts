import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui.ts';

export type CaseEntry = CollectionEntry<'cases'>;

/** El loader glob genera IDs como 'es/ai-compliance-saas'. */
export function slugOf(entry: CaseEntry): string {
  return entry.id.split('/').slice(1).join('/');
}

export function casePath(lang: Lang, slug: string): string {
  return lang === 'en' ? `/en/cases/${slug}/` : `/casos/${slug}/`;
}

export async function getCases(lang: Lang): Promise<CaseEntry[]> {
  const all = await getCollection('cases', (e) => e.id.startsWith(`${lang}/`));
  return all.sort((a, b) => a.data.order - b.data.order);
}
