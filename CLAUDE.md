# Profile — Portfolio Personal de Fernando Prada

## Arquitectura

```
Profile/
├── portfolio/           # Frontend React + TypeScript + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Navbar
│   │   │   ├── sections/    # Hero, About, Journey, Projects, Articles, Skills, Contact
│   │   │   ├── ui/          # FerBot, ChatDemo, MagneticButton, ErrorBoundary...
│   │   │   └── three/       # FloatingOrb (React Three Fiber)
│   │   ├── data/            # portfolio.ts + articles.json (snapshot RSS) + sections.ts (registry)
│   │   ├── hooks/           # useScrollAnimation, useLocalized, useDeferredMount
│   │   ├── i18n/            # Internationalization ES/EN
│   │   ├── lib/             # gsap.ts (único registerPlugin del proyecto)
│   │   ├── styles/          # Global CSS
│   │   └── types/           # TypeScript types
│   ├── api/                 # FerBot serverless (index.py) + CV data
│   ├── scripts/             # Build hooks: fetch-articles / stamp-seo / prerender
│   ├── public/              # Static assets (llms.txt, sitemap.xml, robots.txt...)
│   └── dist/                # Build output
├── FerBot/                  # AI chat backend (Vercel serverless)
│   └── backend/             # FastAPI + RAG + OpenAI
└── CV/                      # CV resources
```

## Stack

- **Frontend**: React 19, TypeScript 5.9, Vite 7, Three.js 0.182, R3F, Drei
- **Animaciones**: GSAP 3.14 (`src/lib/gsap.ts` centraliza `registerPlugin`), CSS transitions
- **Tipografía**: self-hosted vía @fontsource (Inter, Space Grotesk, JetBrains Mono)
- **i18n**: react-i18next (ES default, EN) + data layer localizado (`LocalizedString` + `useLocalized()`)
- **Deploy frontend**: Vercel (vercel.json con rewrites)
- **Build hooks**: npm lifecycle, NO vercel.json (ver sección siguiente)
- **FerBot backend**: FastAPI + RAG + OpenAI (`portfolio/api/index.py`, serverless — directo, sin N8N)
- **Booking**: Cal.com embed (`@calcom/embed-react`) en Contact y FerBot
- **Design tooling**: Google Stitch (MCP) para prototipos UI
- **Analytics**: Vercel Analytics

## Pipeline de build

`npm run build` (cwd `portfolio/`) encadena tres fases vía npm lifecycle hooks:

1. `prebuild` → `node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs`
   - `fetch-articles.mjs`: snapshot del RSS de mstechgeeks.com → `src/data/articles.json`
   - `stamp-seo.mjs`: estampa JSON-LD (ItemList + dateModified) en `index.html`, `## Articles` + `Last updated` en `public/llms.txt`, y `<lastmod>` en `public/sitemap.xml`
2. `build` → `tsc -b && vite build`
3. `postbuild` → `node scripts/prerender.mjs` (snapshot Playwright de `dist/index.html` para crawlers e IAs)

Los tres scripts **NUNCA rompen el build**: ante cualquier error → `console.warn` + `exit 0`.
Tests unitarios: `node --test scripts/lib/rss.test.mjs scripts/lib/stamp.test.mjs`.
QA del prerender: `node qa-prerender-test.mjs` (requiere `npm run build` previo).

## Convenciones

- TypeScript strict, no `any` explícito
- Componentes funcionales con hooks, no clases (excepción: `ErrorBoundary`, que la API de React obliga a ser clase)
- CSS modules o archivos `.css` por componente en `ui/`
- Imports: React → libs externas → componentes → utils → types → styles
- Commits semánticos: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`
- i18n: todas las strings visibles via `t('key')`, nunca hardcoded
- Secciones: se registran en `src/data/sections.ts` (registry único). Ese registry alimenta el render de `App.tsx`, los links del Navbar y el número de sección (`sectionNumber(id)`) — no duplicar el orden en ningún otro sitio. Hero queda fuera (es eager)
- Texto de datos bilingüe: tipo `LocalizedString` (`{ es, en }`) + hook `useLocalized()`
- GSAP: importar siempre desde `src/lib/gsap.ts`, nunca de `'gsap'` directamente

## Paleta de colores

- Background: `#0a0a0b` (near-black)
- Surfaces: `#111113` → `#1a1a1f` → `#252530` (elevación)
- Accent primary: `#D2FF00` (electric lime)
- Accent secondary: `#2d8a5e` (forest green)
- Text: `#e2e8f0` primary, `#94a3b8` secondary, `#64748b` muted
- Border: `rgba(255,255,255,0.1)`

## Reglas críticas

- **NO** modificar `vercel.json` sin confirmar con el usuario
- **NO** instalar dependencias sin justificación
- **NO** hacer push sin confirmación explícita
- **NO** escribir secrets en archivos (todo via env vars en Vercel)
- **NO** borrar `portfolio/requirements.txt`: el runtime Python de Vercel instala desde ahí las deps de la función FerBot (`api/index.py`). Borrarlo rompe FerBot en producción
- Entorno Windows: usar `venv/Scripts/python.exe` para Python
- Siempre ejecutar `npm run build` post-cambios para verificar TypeScript
- **Artefactos sellados por el build**: cada `npm run build` reescribe con la fecha del día `portfolio/index.html`, `portfolio/public/llms.txt`, `portfolio/public/sitemap.xml` y (si el RSS responde) `portfolio/src/data/articles.json`. Aparecen como modificados en `git status` sin que nadie los haya tocado: es el comportamiento esperado y son seguros de commitear (`chore:`). No revertirlos ni "arreglarlos"

## Agentes disponibles

| Comando | Agente | Rol |
|---------|--------|-----|
| `/frontend` | frontend-dev | React, TypeScript, CSS, UX/UI |
| `/3d` | 3d-specialist | Three.js, R3F, Drei, shaders |
| `/pm` | pm-coordinator | Gestión, delegación, research |
| `/qa` | qa-tester | E2E testing con Playwright |
| `/verify` | verifier | Verificación post-implementación |
| `/check-plan` | plan-checker | Revisión pre-ejecución |
| `/docs` | doc-auditor | Auditoría de documentación |

## Workflow obligatorio (RPI)

1. **Research** → investigar antes de actuar
2. **Plan** → escribir pasos concretos
3. `/check-plan` → PASS obligatorio antes de implementar
4. **Implement** → delegar a agentes especializados
5. `/verify` → VERIFIED obligatorio antes de declarar "hecho"
