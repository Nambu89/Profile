import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://fernandopradagorge.dev',
  // Todas las URLs con barra final, igual que el canonical y el sitemap. El
  // guardián postbuild scripts/check-links.mjs comprueba los enlaces.
  trailingSlash: 'always',
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/hierro-hispano/') &&
        !page.includes('/aviso-legal/') &&
        !page.includes('/politica-de-privacidad/') &&
        !page.includes('/politica-de-cookies/'),
    }),
  ],
  vite: {
    server: {
      proxy: {
        // Solo en local: FerBot corre aparte con `npx wrangler dev` (ver DEPLOY.md).
        '/api/ferbot': {
          target: 'http://localhost:8787',
          changeOrigin: true,
          headers: { origin: 'http://localhost:8787' },
        },
      },
    },
  },
});
