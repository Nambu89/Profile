import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://fernandopradagorge.dev',
  integrations: [react(), mdx(), sitemap()],
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    server: {
      proxy: {
        '/api/demo': {
          target: 'https://taxia-production.up.railway.app',
          changeOrigin: true,
          secure: true,
        },
        '/api/v1/demo': {
          target: 'https://proyectopicolo-production.up.railway.app',
          changeOrigin: true,
          secure: true,
        },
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
