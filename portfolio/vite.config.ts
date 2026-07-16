import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Preloads the webfonts that render above the fold.
 *
 * They are reached through @font-face in the bundled CSS, so the browser only
 * discovers them once that CSS has downloaded and parsed — late enough that
 * they often land AFTER first paint. With `font-display: swap` the text is
 * painted in the fallback face and then repainted in the real one, and since
 * the metrics differ, the layout jumps: Lighthouse measured CLS 0.159 on one
 * run out of three, blaming "Web font loaded" on exactly these two files. It
 * is a race, and losing it costs ~7 points of performance score.
 *
 * The filenames are content-hashed, so they cannot be hardcoded in index.html;
 * this reads them back off the bundle instead. Only the two culprits are
 * preloaded — pulling in every face would just move the bandwidth fight.
 */
function preloadCriticalFonts(): Plugin {
  const CRITICAL = [
    /space-grotesk-latin-wght-normal-[^/]+\.woff2$/,  // hero heading
    /jetbrains-mono-latin-400-normal-[^/]+\.woff2$/,  // hero role + proof line
  ]

  return {
    name: 'preload-critical-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const tags = Object.keys(ctx.bundle)
          .filter((file) => CRITICAL.some((re) => re.test(file)))
          .map((file) => ({
            tag: 'link',
            // crossorigin is required even same-origin: fonts are fetched in
            // CORS mode, and without it the preload is discarded and refetched.
            attrs: { rel: 'preload', href: `/${file}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head-prepend' as const,
          }))
        return { html, tags }
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadCriticalFonts()],
  server: {
    proxy: {
      '/api/demo': {
        target: 'https://taxia-production.up.railway.app',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
            console.log('Target URL:', proxyReq.path);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      },
      '/api/v1/demo': {
        target: 'https://proyectopicolo-production.up.railway.app',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
            console.log('Target URL:', proxyReq.path);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      },
      '/api/ferbot': {
        target: 'http://localhost:8000',  // Local dev only — prod served by Vercel serverless (index.py)
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/ferbot/, '/api'),
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to FerBot:', req.method, req.url);
            console.log('Target URL:', proxyReq.path);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from FerBot:', proxyRes.statusCode, req.url);
          });
        },
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        // Function form, matching real module ids. The old object form
        //   { vendor: ['react','react-dom'], three: [...], gsap: [...] }
        // was broken in two ways:
        //
        // 1. `vendor` emitted a 0-byte chunk: the app imports `react-dom/client`
        //    and `react/jsx-runtime`, never the bare `react-dom`/`react` entries
        //    it listed, so it claimed nothing.
        // 2. Those unclaimed, entry-shared React modules were then folded by
        //    Rollup into the `three` chunk (they are reachable from R3F too).
        //    Because the entry needs React, the entry had to statically
        //    `import "./three-*.js"` — so Vite emitted a build-time
        //    <link rel=modulepreload> and EVERY visitor downloaded ~1 MB of
        //    three.js on first paint, however lazy the orb component was.
        //
        // Pinning the React runtime to its own chunk first is what breaks that
        // edge: `three` can no longer absorb it, so nothing eager depends on
        // `three` and it is fetched only when the orb actually mounts.
        manualChunks(id) {
          // Vite's __vitePreload helper is a VIRTUAL module (no node_modules in its
          // id), used by every dynamic import the entry makes. Left unassigned,
          // Rollup folds it into `three` — which on its own is enough to force the
          // eager edge described above. Pin it beside React.
          if (id.includes('vite/preload-helper')) return 'react';
          if (!id.includes('node_modules')) return;
          // `use-sync-external-store` belongs here too: react-i18next imports its
          // with-selector shim (so the entry needs it) and zustand/R3F import it as
          // well, which is exactly the sharing that lets `three` capture it.
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|use-sync-external-store)[\\/]/.test(id)) return 'react';
          if (/[\\/]node_modules[\\/](three|@react-three)[\\/]/.test(id)) return 'three';
          if (/[\\/]node_modules[\\/](gsap|@gsap)[\\/]/.test(id)) return 'gsap';
        }
      }
    }
  }
})
