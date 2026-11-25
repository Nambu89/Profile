# Deploy a Vercel — Portfolio + FerBot

Todo el proyecto se despliega en Vercel: frontend (Vite) + backend de FerBot (función serverless Python).
Guía única de deploy — sustituye al antiguo `DEPLOYMENT.md`.

## Estructura del deploy

```
portfolio/
├── api/                    # Backend FerBot (Vercel Serverless Function, runtime Python)
│   ├── index.py            # FastAPI — el ACTIVO. Declara @app.post("/api/ferbot/chat")
│   ├── preprocess_cv.py    # Preprocesado del CV (offline, no se ejecuta en runtime)
│   └── data/
│       ├── cv_data.json    # CV procesado (lo consume el RAG)
│       └── CV_LinkedIn.pdf # CV original
├── scripts/                # Hooks de build (prebuild/postbuild)
│   ├── fetch-articles.mjs  # Snapshot RSS de mstechgeeks.com → src/data/articles.json
│   ├── stamp-seo.mjs       # Estampa JSON-LD (index.html), llms.txt y sitemap.xml
│   ├── prerender.mjs       # Prerender de dist/index.html con Playwright
│   └── lib/                # rss.mjs + stamp.mjs (+ sus tests con node --test)
├── src/                    # Frontend React
├── public/                 # Estáticos (llms.txt, sitemap.xml, robots.txt, og-image.jpg...)
├── dist/                   # Build output (lo que sirve Vercel)
├── requirements.txt        # Deps Python de la función FerBot — NO BORRAR (ver abajo)
└── vercel.json             # Rewrites + headers — NO modificar sin confirmar con el usuario
```

> **`requirements.txt` (aviso).** Vive en la raíz de `portfolio/`, no dentro de `api/`. El runtime
> Python de Vercel instala desde ahí las dependencias de la función FerBot (fastapi, openai, groq,
> tiktoken, numpy...). Parece un resto del proyecto viejo, pero **borrarlo rompe FerBot en producción**.

## Build pipeline

`npm run build` encadena tres fases mediante npm lifecycle hooks (sin tocar `vercel.json`):

1. `prebuild` → `node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs`
2. `build` → `tsc -b && vite build`
3. `postbuild` → `node scripts/prerender.mjs`

Los tres scripts **nunca rompen el build**: ante cualquier error → `console.warn` + `exit 0`.

- RSS caído → se conserva el snapshot commiteado de `src/data/articles.json`.
- Chromium no disponible → `dist/index.html` se queda como SPA shell sin prerender.

El build reescribe con la fecha del día `index.html`, `public/llms.txt`, `public/sitemap.xml` y
`src/data/articles.json`. Esos diffs en `git status` son artefactos esperados del build y seguros
de commitear (`chore:`).

### Aviso: el prerender puede saltarse silenciosamente en Vercel

`prerender.mjs` necesita el Chromium de Playwright. Si el build de Vercel no consigue lanzarlo
(el script intenta `npx playwright install --with-deps chromium` y, si falla, sin `--with-deps`),
el postbuild emite un warning, sale con 0 y **el deploy continúa sirviendo la SPA sin prerenderizar**.

Consecuencia: los usuarios siguen viendo el sitio (React renderiza en cliente), pero los crawlers y
los motores de IA sin JS (GPTBot, ClaudeBot, PerplexityBot) ven un shell vacío. Por eso la
[verificación post-deploy](#verificación-post-deploy-obligatoria) es obligatoria.

## Variables de entorno en Vercel

Settings → Environment Variables:

```
# FerBot: LLM y embeddings en Microsoft Foundry (endpoint /openai/v1)
FOUNDRY_OPENAI_ENDPOINT=https://<recurso>.services.ai.azure.com/openai/v1
FOUNDRY_API_KEY=key_del_recurso_de_foundry
FOUNDRY_CHAT_DEPLOYMENT=gpt-6.1-sol
FOUNDRY_EMBEDDING_DEPLOYMENT=text-embedding-3-large

# Moderación y prompt guard
GROQ_API_KEY=tu_api_key_de_groq

# Opcional: habilita FerBot en las previews de Vercel (CORS)
FERBOT_PREVIEW_ORIGIN_REGEX=^https://profile-[a-z0-9-]+-nambu89s-projects\.vercel\.app$
```

Si faltan `FOUNDRY_OPENAI_ENDPOINT` o `FOUNDRY_API_KEY`, FerBot vuelve a OpenAI directo con
`OPENAI_API_KEY` (`gpt-5.4-mini` + `text-embedding-3-small`).

## Opción 1: Deploy mediante GitHub (recomendado)

1. [vercel.com](https://vercel.com) → "Add New Project" → importa `Nambu89/Profile`.
2. Build Settings:
   - Framework Preset: `Vite`
   - Root Directory: `portfolio`
   - Build Command: `npm run build` (arrastra `prebuild` y `postbuild` automáticamente)
   - Output Directory: `dist`
3. Deploy (~2-3 min; el primer build tarda más si descarga Chromium).
4. Dominio: Settings → Domains → `fernandopradagorge.dev`.

Deploy automático una vez conectado:

- **Production**: commits a `main` → producción
- **Preview**: commits a otras ramas → deploy de preview

## Opción 2: Deploy mediante CLI

```bash
npm install -g vercel
vercel login
cd portfolio
vercel --prod
```

`vercel --prod` construye en la infraestructura de Vercel, así que el prerender depende de que
Chromium arranque allí. Para forzar un deploy con el prerender hecho **en local** (donde Playwright
ya está instalado), construye local y sube el resultado:

```bash
cd portfolio
vercel build --prod              # ejecuta npm run build AQUÍ (prerender incluido)
vercel deploy --prebuilt --prod  # sube dist/ ya prerenderizado, sin rebuild remoto
```

## Rutas de la API

- `/api/ferbot/chat` (POST) → chat de FerBot, servido por `api/index.py`. La ruta completa está
  declarada dentro del propio FastAPI; no hay rewrite de `/api/ferbot/*` en `vercel.json`.
- `/api/demo/*` → Impuestify, reescrito a `https://taxia-production.up.railway.app`.
- `/api/v1/demo/*` → OpoGuardia, reescrito a `https://proyectopicolo-production.up.railway.app`.

No existe endpoint de health.

## Verificación post-deploy (OBLIGATORIA)

Tras cada deploy a producción, comprobar que el prerender llegó a Vercel:

```bash
curl -s https://fernandopradagorge.dev/ | grep -c 'id="articles"'
```

- **≥ 1** → el HTML crudo trae el contenido: prerender OK.
- **0** → Vercel sirvió la SPA shell (Chromium no arrancó en el build). Revisa el log del deploy
  buscando `[prerender] skipped` y redespliega con el flujo `vercel build --prod` +
  `vercel deploy --prebuilt --prod` de arriba.

Comprobaciones locales antes de desplegar (desde `portfolio/`):

```bash
npm run build                                                # exit 0, con logs de prebuild/postbuild
node --test scripts/lib/rss.test.mjs scripts/lib/stamp.test.mjs
node qa-prerender-test.mjs                                   # QA del dist: contenido, SEO, JSON-LD, responsive
```

## Desarrollo local

```bash
# Frontend
cd portfolio
npm run dev

# Backend FerBot (opcional, para testing local)
cd FerBot/backend
uvicorn app.main:app --reload
```

El proxy de Vite redirige `/api/ferbot/*` a `http://localhost:8000/api/*` en desarrollo
(ver `vite.config.ts`).

## Configuración incluida (vercel.json)

- Rewrites: SPA + proxies de las demos (Railway).
- Headers de seguridad: HSTS, CSP, X-Frame-Options DENY, X-Content-Type-Options, Referrer-Policy,
  Permissions-Policy.
- Headers CORS para `/api/*`.
- Cache inmutable (1 año) para `/assets/*`.

**No modificar `vercel.json` sin confirmar con el usuario** (regla del proyecto).

## URLs del proyecto

- **Production**: https://fernandopradagorge.dev (alias: https://fernandoprada.vercel.app)
- **Preview**: se genera automáticamente para cada PR/rama

## Troubleshooting

### El build falla

```bash
npm run build                                              # reproducir en local
rm -rf node_modules dist && npm install && npm run build   # limpiar caché
```

Si el error viene de `prebuild`/`postbuild`, no debería romper el build (salen con 0): busca el
`console.warn` del script en el log.

### El contenido no aparece en el HTML crudo (prerender saltado)

Ver [Verificación post-deploy](#verificación-post-deploy-obligatoria).

### La API no responde

- Verifica `OPENAI_API_KEY` / `GROQ_API_KEY` en Vercel.
- Logs: Vercel Dashboard → Deployments → [deploy] → Function Logs.
- Si el error es de import de Python, revisa que `requirements.txt` siga en `portfolio/`.

### Cold starts lentos

- Primera llamada tras inactividad: 5-10 s (Vercel mantiene la función warm ~5 min).
- Los embeddings se cachean en memoria global y el CV se parsea una vez por función warm.

### Las demos de chat no funcionan

- Verifica los endpoints de Railway de los rewrites de `vercel.json`.
- Verifica CORS en esos backends.

### El favicon no aparece

- `/favicon.svg` debe estar en `public/`; limpia la caché del navegador (Ctrl+Shift+R).

## Monitoreo

- **Analytics**: Vercel Analytics (habilitar en dashboard: Settings → Analytics).
- **Function Logs**: Vercel Dashboard.
- Los errores del chat se muestran al usuario en el propio chat.
