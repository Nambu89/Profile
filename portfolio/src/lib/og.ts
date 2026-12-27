// Imagen Open Graph propia de una página, si existe en public/ (las genera
// scripts/generate-og-pages.mjs); si no, la de reserva. El build corre desde
// portfolio/ (también en Cloudflare), así que public/ cuelga de process.cwd().
import { existsSync } from 'node:fs';
import path from 'node:path';

export function ogImage(publicPath: string, fallback = '/og-image.jpg'): string {
  return existsSync(path.join(process.cwd(), 'public', publicPath)) ? publicPath : fallback;
}
