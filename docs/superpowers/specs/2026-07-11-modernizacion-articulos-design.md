# Diseño: Modernización del portfolio + sección Artículos (SEO/AI discoverability)

**Fecha**: 2026-07-11
**Estado**: Aprobado por el usuario
**Alcance aprobado**: Artículos + SEO/AI completo + fixes visuales + performance + arquitectura/limpieza
**Enfoque aprobado**: A — SPA single-page + prerender post-build (multi-route SSG descartado como evolución futura)

## Contexto

Audit de 4 dimensiones (diseño/UI, SEO/AI, arquitectura, deps/perf) + enumeración del blog.
Hallazgos críticos:

1. La SPA sirve `<div id="root">` vacío — GPTBot/ClaudeBot/PerplexityBot no ejecutan JS: hoy solo ven metadata y llms.txt, no el contenido.
2. Cero referencias a mstechgeeks.com en el repo — sin asociación de entidad entre Fernando Prada y sus artículos.
3. Display type pide font-weight 900 pero Space Grotesk solo llega a 700 (faux bold sintetizado).
4. Chunk three.js de ~1 MB descarga en carga inicial; fonts via `@import` render-blocking.
5. Contenido de datos solo en ES; añadir una sección toca 5+ archivos; sin error boundaries.

### Artículos del blog (autor: `nambu89`, archive: https://mstechgeeks.com/author/nambu89/)

| Título | URL | Fecha |
|---|---|---|
| Project Glasswing: Anthropic acaba de soltar una IA que encuentra bugs mejor que los humanos | https://mstechgeeks.com/project-glasswing-claude-mythos-ciberseguridad-ia/ | 2026-04-08 |
| De los sistemas multiagente al protocolo Agent2Agent (A2A) | https://mstechgeeks.com/sistemas-multiagente-protocolo-agent2agent/ | 2025-12-01 |
| TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs | https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/ | 2025-11-19 |
| Arquitectura de agentes con Microsoft Agent Framework | https://mstechgeeks.com/arquitectura-de-agentes-con-microsoft-agent-framework/ | 2025-11-11 |

Todos en español. RSS WordPress disponible en `https://mstechgeeks.com/feed/`.

## 1. Sección "Artículos" + pipeline RSS

**Decisiones del usuario**: sección visible en home + SEO markup; datos auto vía RSS; fetch en build-time con snapshot de fallback.

- **`portfolio/scripts/fetch-articles.mjs`** (paso `prebuild` en package.json):
  - Fetch `https://mstechgeeks.com/feed/` (y `?paged=2...` si hay paginación), filtra ítems del autor (dc:creator o URL de autor).
  - Extrae: título, URL, fecha ISO, categorías, excerpt (limpio de HTML).
  - Escribe `portfolio/src/data/articles.json` (snapshot commiteado).
  - **Error handling**: si el fetch falla o devuelve 0 ítems → conserva el JSON existente, log de warning, `exit 0`. El build nunca rompe por el blog.
  - Sin dependencias nuevas: `fetch` nativo de Node + regex/parser ligero propio para RSS (XML simple).
- **`portfolio/src/components/sections/Articles.tsx` + `Articles.css`**:
  - Posición: entre Projects y Skills. Lazy como el resto de secciones below-fold.
  - Patrón existente: `SectionTitle` + grid de cards. Card: título, fecha (formateada por locale con `Intl.DateTimeFormat`), tags (categorías), excerpt, enlace `target="_blank" rel="noopener noreferrer"`.
  - Card/CTA final "Ver todos en MSTechGeeks" → `https://mstechgeeks.com/author/nambu89/` con `rel="me noopener noreferrer"`.
  - Títulos/excerpts de artículos se muestran en ES tal cual (son artículos en español); labels de UI (`articles.title`, `articles.viewAll`, etc.) via i18n ES/EN.
- **Tipo `Article`** en `portfolio/src/types/index.ts`: `{ id, title, url, date, tags, excerpt }`.
- Navbar: entrada "Artículos"/"Articles" derivada del registry de secciones (§5).

## 2. SEO / AI discoverability

- **`portfolio/scripts/prerender.mjs`** (paso `postbuild`):
  - Levanta `vite preview` sobre `dist/`, abre con Playwright (ya devDependency) emulando `prefers-reduced-motion: reduce` (con §3 los timelines GSAP quedan en estado final → nada en `opacity:0`), espera a que las 7 secciones (Hero eager + 6 lazy) estén en DOM (scroll programático + espera de selectores), serializa `document.documentElement.outerHTML` → reescribe `dist/index.html`.
  - Wiring: `prebuild`/`postbuild` del lifecycle de npm en `portfolio/package.json` — Vercel ejecuta `npm run build` y los hooks corren solos; **no requiere tocar vercel.json**.
  - React monta con `createRoot` sobre el HTML prerendered (re-render aceptado; mismo contenido → flash imperceptible).
  - **Error handling**: si Chromium no puede lanzarse (p.ej. imagen de build de Vercel) → warning en log + `dist/index.html` SPA original intacto + `exit 0`. El deploy nunca se bloquea. Verificación post-deploy manual/QA.
  - Vercel: intentar `npx playwright install chromium` en `buildCommand` o script; si resulta inviable en CI, el prerender corre igualmente en builds locales antes de deploy manual (documentar en README del script).
- **`portfolio/index.html`**:
  - `Person.@id` → absoluto: `https://fernandoprada.com/#fernando-prada` (+ actualizar las 4 referencias internas).
  - `Person.sameAs` += `https://mstechgeeks.com/author/nambu89/`.
  - `hasCredential`: las 5 certificaciones (Azure AI Engineer Associate, 2 Applied Skills, AI Fundamentals, Devoteam AI Engineer L3).
  - Nuevo nodo `ItemList` de `Article` (los 4 artículos) con `author: {"@id": "https://fernandoprada.com/#fernando-prada"}` — inyectado/actualizado en build desde `articles.json` por `scripts/stamp-seo.mjs` (marcadores HTML comment).
  - `og:image:width/height/alt`; `<link rel="manifest" href="/manifest.json">`; `<link rel="me">` para LinkedIn, GitHub y blog author page; eliminar `meta keywords`.
  - **hreflang**: eliminar el trío `hreflang` actual (el `?lang=en` no está implementado y sirve contenido idéntico → señal falsa). Añadir detector `querystring` (`lookupQuerystring: 'lang'`) primero en el orden de detección de `src/i18n/config.ts` para que `?lang=en` funcione de verdad como link compartible. hreflang volverá si algún día hay prerender EN.
  - Normalizar canonical a `https://fernandoprada.com/` (con trailing slash) en index.html, sitemap y JSON-LD.
- **`portfolio/scripts/stamp-seo.mjs`** (parte de build, antes de prerender): estampa `lastmod` del sitemap, `dateModified` del ProfilePage, "Last updated" y sección `## Articles` de llms.txt, y el ItemList JSON-LD — todo desde `articles.json` + fecha actual.
- **`public/sitemap.xml`**: solo la URL canónica (fuera los hash-fragments), `lastmod` estampado.
- **`public/llms.txt`**: sección `## Articles` (author page + 4 artículos con una línea de descripción), línea "Last updated". (`llms-full.txt` queda fuera de alcance — ver final.)
- **`public/robots.txt`**: añadir Allow explícito para `Claude-SearchBot`, `Claude-User`, `Perplexity-User`, `Meta-ExternalFetcher`.
- `rel="me"` en links de LinkedIn/GitHub del Hero/Contact (prop opcional en Button/MagneticButton).
- **Acción manual del usuario (fuera de este repo)**: en mstechgeeks.com, el perfil de autor y/o byline de cada artículo debe enlazar a `https://fernandoprada.com` — idealmente con JSON-LD `BlogPosting.author = {name, url: "https://fernandoprada.com", @id: "https://fernandoprada.com/#fernando-prada"}`. Cierra el loop de entidad bidireccional.

## 3. Visual

- **Tipografía**: todo display type a `font-weight: 700` real (Space Grotesk máximo) con `letter-spacing` más tenso para compensar; números de proyecto en JetBrains Mono a 500/700 reales. Afecta: Hero.css, About.css, Contact.css, Journey.css, Projects.css.
- **Jerarquía de acento** (sin cambiar valores de paleta):
  - `#D2FF00` (lima): interactivo/primario — `.btn--primary`, links, underline de SectionTitle, ScrollProgress, números de menú Navbar, focus rings.
  - `#2d8a5e` (verde): solo ambiental — partículas, glows, bordes sutiles.
- **Radius**: token `--radius-brand: 2px` en variables.css, aplicado a CTAs Hero/Contact, Button.css, tags. FerBot launcher sigue circular; panel adopta la familia sharp.
- **Elevación dark**: tokens con inset top highlight `rgba(255,255,255,0.06)` + glow de acento en hover (sustituye sombras negras invisibles).
- **FerBot on-brand**: header/launcher sobre `--color-bg-elevated` con ring/icono lima, status dot lima (fuera el `#4ade80`), label en mono, borde `rgba(255,255,255,0.1)`.
- **Reduced-motion**: `gsap.matchMedia('(prefers-reduced-motion: reduce)')` en todos los timelines (Hero chars, Skills, Contact, HoverCard); Journey cae a lista vertical sin pin; ParticleBackground y FloatingOrb no arrancan. Sinergia: es lo que hace limpio el snapshot del prerender.
- **MagneticButton** montado en CTAs de Hero y Contact. **MouseGlow global eliminado** (queda el spotlight lima del Hero, que ya usa el patrón ref correcto). `useMousePosition` se elimina con su único consumidor.
- **Hero a11y**: `aria-label={nombre}` en el h1 + `aria-hidden` en los spans de caracteres.

## 4. Performance

- **Fonts self-hosted**: `@fontsource-variable/inter`, `@fontsource-variable/space-grotesk`, `@fontsource/jetbrains-mono` (400/500/700) importados en `main.tsx`; fuera el `@import` de base.css. (Justificación de dependencia nueva: elimina cadena render-blocking de Google Fonts y da los weights reales de §3. Son paquetes de assets, sin JS runtime.) Preload de las 2 faces above-the-fold. Revisar CSP de vercel.json para retirar fonts.googleapis/gstatic **solo con confirmación del usuario** (regla del proyecto).
- **FloatingOrb diferido**: montar tras `window.load` + `requestIdleCallback`; no montar si `prefers-reduced-motion` o viewport pequeño/coarse pointer. Placeholder estático `.hero__orb` primero. ~290 KB gz fuera del critical path.
- **FerBot lazy**: launcher eager (botón pequeño), panel `React.lazy` al primer click/evento `openFerBot` + prefetch en `requestIdleCallback`.
- **vite.config.ts**: eliminar entrada `vendor` muerta de manualChunks (chunk de 1 byte); mantener splits three/gsap.
- **ParticleBackground**: early-return si reduced-motion; IntersectionObserver que cancela el rAF cuando Hero sale de viewport (ídem `frameloop` del orb).
- **Navbar**: scroll listener con guard de threshold (setState solo al cruzar 50px), passive.
- **About images**: `width`/`height` explícitos (CLS).
- **Prefetch en idle** de los chunks lazy de secciones (dynamic import warm-up) para que Suspense no muestre hueco al scrollear.
- NO añadir plugin de compresión (Vercel ya sirve brotli). NO upgrades de deps mayores (stack ya moderno).

## 5. Arquitectura + limpieza

- **`portfolio/src/data/sections.ts`** — registry único: `[{ id, i18nKey, component: lazy(...) }]`. Deriva: render en App.tsx, links de Navbar (split desktop por `Math.ceil(length/2)`), números de sección (`String(i+1).padStart(2,'0')` — fuera de los locales). Borrar `navItems` muerto de portfolio.ts.
- **`portfolio/src/components/ui/ErrorBoundary.tsx`** (class component, fallback con retry): envuelve el bloque Suspense de App.tsx y el Suspense del FloatingOrb. Suspense `fallback` pasa de `null` a skeleton con `min-height` por sección (arregla layout shift + la mis-medición de ScrollTrigger que causó el `setTimeout(100)` de Journey).
- **Data layer localizado**: campos traducibles de `portfolio.ts` pasan a `{ es: string; en: string }` + hook `useLocalizedData()` que resuelve por `i18n.language`. Traducción EN del contenido (experiencias, proyectos, case studies) incluida. Borrar `personalInfo.bio` duplicado (queda la copia i18n).
- **i18n hardcoded → `t()`**: skip-link de App.tsx, aria-labels de Navbar/Hero, heading "Stack" y `project.status` de Projects.tsx, `chatConfigs` (welcome/preguntas de demos) movidos a config tipada por proyecto (`Project.demo`).
- **GSAP**: migrar a `useGSAP` de `@gsap/react` (ya instalado); `gsap.registerPlugin` centralizado en un módulo; fix del bug de deps `[options]` en `useScrollAnimation.ts`; sustituir `setTimeout(100)` de Journey por `ScrollTrigger.refresh()` tras `document.fonts.ready`/mount del skeleton.
- **Tipos**: `SocialLink.icon` como union `'linkedin' | 'github' | 'mail'`; `Project.demo?: {...}` tipado; fechas de Journey renderizadas con `Intl.DateTimeFormat` por locale desde `startDate/endDate` (o borrar los campos Date muertos).
- **Borrar**: `react-router-dom` (sin usar; el enfoque A no lo necesita), componentes muertos (AppDemo, AnimatedGrid, BlurText, SkillBadge, AgentConversation.css) y su CSS del barrel, `portfolio/index.py` + `pyproject.toml` + `requirements.txt` + `runtime.txt` obsoletos de la raíz de portfolio (el backend activo es `api/index.py`).
- **Docs**: CLAUDE.md → React 19, quitar NeuralBrain, añadir sección Articles a la arquitectura; fusionar DEPLOY.md/DEPLOYMENT.md.

## 6. Manejo de errores y testing

| Fallo | Comportamiento |
|---|---|
| RSS no responde / 0 ítems | Snapshot commiteado, warning, build sigue |
| Chromium no lanza en prerender | HTML SPA original, warning, deploy sigue |
| Chunk lazy falla en runtime | ErrorBoundary con fallback + retry |
| WebGL no disponible | ErrorBoundary del orb → placeholder estático |

**Verificación** (workflow RPI del proyecto):
1. `npm run build` limpio (TypeScript strict) tras cada track.
2. Script QA Playwright existente ampliado: HTML prerendered contiene texto real de las 7 secciones + títulos de artículos; sitemap/llms.txt con fecha estampada; validar JSON-LD parseable.
3. `/check-plan` PASS antes de implementar; `/verify` VERIFIED al final.
4. Comprobación visual responsive (hero, articles cards, FerBot restyle).

**Reglas del proyecto respetadas**: sin push sin confirmación; vercel.json solo se toca (CSP fonts, buildCommand) con confirmación explícita; deps nuevas justificadas (@fontsource = assets, sin runtime); `npm run build` tras cambios.

## Fuera de alcance (futuro)

- Multi-route SSG (enfoque B) — el registry de secciones lo deja preparado.
- Prerender EN + hreflang real.
- Blog propio / llms-full.txt exhaustivo.
- AVIF/WebP para imágenes About (micro-win).
- Añadir artículos al system prompt de FerBot.
