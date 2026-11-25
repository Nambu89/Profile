# Deploy a Vercel — Portfolio + FerBot

Todo se despliega en Vercel desde `portfolio/`: la web estática de Astro y la función serverless de FerBot (Python).

## Estructura del deploy

```
portfolio/
├── api/
│   ├── index.py            # FerBot: FastAPI. Rutas /api/ferbot/chat y /api/index
│   └── data/cv_data.json   # CV procesado que consume el RAG
├── scripts/                # Hooks de prebuild (ver abajo) y preprocess_cv.py (CV → JSON, offline)
├── src/                    # Astro
├── public/                 # Estáticos: og-image.jpg, badges/, guias/, robots.txt, llms.txt, .well-known/
├── dist/                   # Salida del build (lo que sirve Vercel)
├── requirements.txt        # Deps Python de FerBot. NO BORRAR: Vercel las instala desde aquí
└── vercel.json             # Headers (CSP...), rewrite de FerBot y redirects. NO tocar sin confirmar
```

## Build

`npm run build` hace:

1. `prebuild`: `fetch-articles.mjs` (RSS de MSTechGeeks), `fetch-talks.mjs` (Sessionize), `fetch-shorts-status.mjs` (YouTube), `guard-i18n.mjs` y `build-llms.mjs` (genera `public/llms.txt`).
2. `build`: `astro check && astro build`.
3. `postbuild`: `check-csp.mjs` comprueba que cada `<script>` inline de `dist/` tiene su hash en el `script-src` de `vercel.json`. Si falta alguno, rompe el build y lista los hashes que hay que añadir.

Las fuentes externas nunca rompen el build: si fallan, se usa el snapshot commiteado. `guard-i18n.mjs` sí lo rompe a propósito si un caso no tiene su par ES/EN o si se cuela castellano en `content/cases/en/`.

El sitemap lo genera `@astrojs/sitemap` en `dist/sitemap-index.xml`.

## Variables de entorno en Vercel

| Variable | Obligatoria | Para qué |
|----------|-------------|----------|
| `FOUNDRY_OPENAI_ENDPOINT` / `FOUNDRY_API_KEY` | Sí (o OpenAI) | LLM y embeddings de FerBot en Microsoft Foundry, endpoint `/openai/v1` (p. ej. `https://<recurso>.services.ai.azure.com/openai/v1`) |
| `FOUNDRY_CHAT_DEPLOYMENT` / `FOUNDRY_EMBEDDING_DEPLOYMENT` | Con Foundry | Nombres de los deployments de chat y de embeddings |
| `OPENAI_API_KEY` | Si no hay Foundry | Respaldo: si faltan `FOUNDRY_OPENAI_ENDPOINT` o `FOUNDRY_API_KEY`, FerBot usa OpenAI directo (`gpt-5.4-mini` + `text-embedding-3-small`). Hoy no está en Production, y así debe seguir salvo que pongas un límite de gasto en OpenAI: el tope de la cuota de Foundry no cubre este camino |
| `GROQ_API_KEY` | Sí | Prompt Guard y moderación |
| `FERBOT_PREVIEW_ORIGIN_REGEX` | No | Permite llamar a FerBot desde los previews de Vercel. Acótalo a este proyecto, p. ej. `^https://<proyecto>-[a-z0-9-]+-<equipo>\.vercel\.app$` |
| `ENABLE_CONTENT_MODERATION` / `ENABLE_PROMPT_GUARD` | No | `true` por defecto |

## Rate limit de FerBot (Vercel Firewall)

El límite lo pone una regla del Firewall de Vercel, no el código: Firewall → Configure → Rate Limit sobre `Request Path` que **empieza por** `/api/`, clave IP, ventana fija de 5 minutos y 15 peticiones, acción 429. Tiene que ser «empieza por» y no «igual a `/api/ferbot/chat`»: el mismo handler responde también en `/api/index`, y una regla limitada a una sola ruta se salta llamando a la otra. El plan Hobby incluye una regla de este tipo. FerBot guarda además un contador en memoria por instancia, que solo frena ráfagas. El tope de gasto está en la cuota del deployment de Microsoft Foundry.

## Configuración en Vercel

- Framework Preset: `Astro`
- Root Directory: `portfolio`
- Build Command: `npm run build`
- Output Directory: `dist`
- Dominio: `fernandopradagorge.dev`

Commits a `main` → producción. Otras ramas → preview.

## Desarrollo local

```bash
cd portfolio
npm run dev     # http://localhost:4321
```

Para probar FerBot en local, levanta `api/index.py` con uvicorn en el puerto 8000: el proxy de `astro.config.mjs` redirige `/api/ferbot/*` ahí.

## Verificación tras desplegar

```bash
curl -sI https://fernandopradagorge.dev/ | grep -i content-security-policy
curl -s https://fernandopradagorge.dev/ | grep -c 'og:image'
```

Y abre la home en el navegador para comprobar que FerBot responde.

## Problemas típicos

- **FerBot no responde**: revisa `OPENAI_API_KEY` y `GROQ_API_KEY`, y los Function Logs del deploy. Si es un error de import, comprueba que `requirements.txt` sigue en `portfolio/`.
- **FerBot bloquea a un usuario legítimo**: el mensaje es genérico a propósito; el motivo exacto está en los Function Logs.
- **Cold starts**: la primera llamada tras un rato inactiva puede tardar 5-10 s porque genera los embeddings del CV.
