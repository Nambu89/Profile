# Deploy — Portfolio + FerBot en Cloudflare

La web estática y FerBot son un solo Worker de Cloudflare, `profile`, que se despliega desde `portfolio/`:

| Qué | Dónde |
|-----|-------|
| Web de Astro (`dist/`) | Assets estáticos del Worker |
| FerBot (`worker/`, Python sin dependencias) | El mismo Worker, en `/api/ferbot/chat` y `/api/ferbot/voice-session` |
| Límite de peticiones | Durable Object `RateLimiter`, uno por ruta e IP |
| MP3 del podcast | Todavía en Vercel Blob |

**Estado de la mudanza.** El dominio entra por dos rutas de Cloudflare (Workers Routes de la zona):

- `fernandopradagorge.dev/*` → Worker `profile`
- `fernandopradagorge.dev/api/*` → sin Worker: sigue en Vercel. Se borra cuando FerBot tenga sus secretos en el Worker.

Para volver a Vercel basta con borrar las dos rutas: los registros DNS siguen apuntando allí. `api/index.py`, `requirements.txt` y `vercel.json` se quedan en el repo hasta apagar Vercel: el mismo código funciona en los dos sitios. `vercel.json` es además la fuente de las cabeceras y los redirects.

## Estructura del deploy

```
portfolio/
├── worker/
│   ├── entry.py            # Lo único que depende de Cloudflare: peticiones, fetch y RateLimiter
│   ├── ferbot.py           # Lógica: RAG, moderación, voz. Python puro, se prueba en local
│   ├── safety.py           # Filtros contra inyección de prompts y datos personales
│   ├── prompts.py          # Prompts del sistema y política de moderación
│   └── cv_data.py          # Generado en prebuild desde api/data/cv_data.json
├── tests/test_ferbot.py    # npm run test:ferbot
├── wrangler.jsonc          # Configuración del Worker
├── vercel.json             # Cabeceras (CSP...) y redirects. NO tocar sin confirmar
├── api/, requirements.txt  # Backend anterior, en Vercel. No borrar hasta mover el dominio
├── scripts/                # Hooks de prebuild y postbuild
├── src/                    # Astro
└── public/                 # Estáticos
```

## Build

`npm run build` hace:

1. `prebuild`: `fetch-articles.mjs` (RSS de MSTechGeeks), `fetch-talks.mjs` (Sessionize), `fetch-shorts-status.mjs` (YouTube), `guard-i18n.mjs` y `build-llms.mjs` (genera `public/llms.txt`).
2. `build`: `astro check && astro build`.
3. `postbuild`: `build-cloudflare.mjs` genera `dist/_headers` y `dist/_redirects` desde `vercel.json`, que sigue siendo la única fuente (Cloudflare no lo lee; si hay una regla que no sabe traducir, rompe el build). Después, `check-csp.mjs` comprueba que cada `<script>` inline de `dist/` tiene su hash en el `script-src` de `vercel.json`. Si falta alguno, rompe el build y lista los hashes que hay que añadir.

Las fuentes externas nunca rompen el build: si fallan, se usa el snapshot commiteado. `guard-i18n.mjs` sí lo rompe a propósito si un caso no tiene su par ES/EN o si se cuela castellano en `content/cases/en/`.

El sitemap lo genera `@astrojs/sitemap` en `dist/sitemap-index.xml`.

## Secretos y variables del Worker

Worker `profile` → Settings → Variables and Secrets. Las claves, como tipo **Secret**.

| Nombre | Obligatorio | Para qué |
|--------|-------------|----------|
| `FOUNDRY_OPENAI_ENDPOINT` / `FOUNDRY_API_KEY` | Sí | LLM y embeddings en Microsoft Foundry, endpoint `/openai/v1` (p. ej. `https://<recurso>.services.ai.azure.com/openai/v1`) |
| `FOUNDRY_CHAT_DEPLOYMENT` / `FOUNDRY_EMBEDDING_DEPLOYMENT` | Con Foundry | Nombres de los deployments. El de embeddings tiene que aceptar `dimensions` (familia `text-embedding-3`) |
| `GROQ_API_KEY` | Sí | Prompt Guard y moderación |
| `ELEVENLABS_API_KEY` | Para la voz | Signed URL del agente de voz |
| `ELEVENLABS_AGENT_ID` | No | Otro agente de voz |
| `OPENAI_API_KEY` | No | Respaldo si no hay Foundry. Ojo: el tope de gasto de Foundry no cubre este camino |
| `ENABLE_CONTENT_MODERATION` / `ENABLE_PROMPT_GUARD` | No | `true` por defecto |

Ponlas como **Secret** también cuando no sean claves: `wrangler deploy` borra las variables de texto que no estén en `wrangler.jsonc`, pero conserva los secretos.

## Límite de peticiones

Por IP (en IPv6, por red /64): 15 preguntas cada 5 minutos y 3 sesiones de voz por hora. Lo aplica `RateLimiter` antes de leer el cuerpo o llamar a ningún modelo; si falla, la petición no pasa. FerBot solo acepta peticiones cuyo `Origin` es el propio dominio. El tope de gasto está en la cuota de Microsoft Foundry.

## Configuración del build en Cloudflare

Worker `profile` → Settings → Build:

- Root directory: `portfolio`
- Build command: `npm ci && npm run build`
- Deploy command: `npx wrangler@4.177.0 deploy` (versión fija: sin ella, cada build ejecutaría la última publicada con las credenciales de Cloudflare)

Commits a `main` → producción. El dominio llega por las rutas de arriba.

## Desarrollo local

```bash
npm run dev            # la web, en http://localhost:4321
npm run test:ferbot    # FerBot, sin red
```

Para hablar con FerBot en local: pon las claves en `.dev.vars` (ignorado en git), lanza `npm run build` y `npx wrangler dev`. El proxy de `astro.config.mjs` envía ahí `/api/ferbot/*`.

## Verificación tras desplegar

```bash
curl -sI https://fernandopradagorge.dev/ | grep -i content-security-policy
curl -s https://fernandopradagorge.dev/ | grep -c 'og:image'
curl -sI https://fernandopradagorge.dev/guia | grep -i location
curl -s https://fernandopradagorge.dev/ads.txt
```

Y abre la home en el navegador para comprobar que FerBot responde.

## Problemas típicos

- **FerBot no responde**: mira los logs del Worker (`profile` → Observability) y que estén todos los secretos. Mientras `/api/*` siga en Vercel, los logs y las variables son los de Vercel.
- **FerBot bloquea a un usuario legítimo**: el mensaje es genérico a propósito; el motivo exacto está en los logs.
- **Cold starts**: la primera llamada tras un rato inactiva puede tardar 5-10 s porque genera los embeddings del CV.
