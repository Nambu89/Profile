import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://fernandopradagorge.dev',
  // Todas las URLs con barra final, igual que el canonical y el sitemap. El
  // guardián postbuild scripts/check-links.mjs comprueba los enlaces.
  trailingSlash: 'always',
  integrations: [react(), mdx(), sitemap()],
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    server: {
      proxy: {
        // Local dev only — en producción lo sirve la función serverless api/index.py
        '/api/ferbot': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api\/ferbot/, '/api'),
        },
      },
    },
  },
});
