import { getCollection, type CollectionEntry } from 'astro:content';

export type ServiceEntry = CollectionEntry<'services'>;

/** El loader glob genera IDs sin extensión para src/content/services/*.mdx. */
export function serviceSlug(entry: ServiceEntry): string {
  return entry.id.replace(/\.mdx$/, '');
}

export function servicePath(slug: string): string {
  return `/servicios/${slug}/`;
}

export async function getServices(): Promise<ServiceEntry[]> {
  const all = await getCollection('services');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getPillarServices(): Promise<ServiceEntry[]> {
  const all = await getServices();
  return all.filter((entry) => entry.data.category === 'pillar');
}

export async function getChildServices(pillarSlug: string): Promise<ServiceEntry[]> {
  const all = await getServices();
  return all.filter((entry) => entry.data.pillarSlug === pillarSlug);
}
