# Migración a Astro + fichas de caso con diagrama

**Fecha:** 2026-07-18
**Estado:** diseño aprobado, pendiente de plan de implementación

## Objetivo

Convertir el portfolio de SPA de una sola ruta en un sitio multi-página sobre Astro, con una ficha
indexable por cada caso enterprise, y una pieza visual de firma: el diagrama de arquitectura que se
construye conforme el visitante scrollea la narrativa del caso.

## Contexto y decisiones previas

**El trabajo que hace la web:** generar conversaciones nuevas. Tráfico frío que llega, entiende y
reserva. Métrica: bookings de Cal.com.

**Canales de entrada, los cuatro simultáneos:**

| Canal | Qué necesita |
|---|---|
| Búsqueda + IAs (ChatGPT, Perplexity) | Superficies indexables: una URL por caso |
| LinkedIn / redes | Impacto inmediato, cierre en 30 segundos |
| Charlas y comunidad | Profundidad técnica y prueba |
| Boca a boca / referencias | Credibilidad rápida y camino corto al calendario |

**Audiencia:** comprador enterprise (CTOs, directores de IA, partners), autónomos, y peers técnicos
de la comunidad.

### Estado de partida (medido, 2026-07-18)

- 1 sola ruta. Home de scroll infinito con 9 secciones.
- ~436 KB de JS: `react` 192K + `index` 132K + `gsap` 112K.
- SEO sostenido por `prerender.mjs` (snapshot Playwright en `postbuild`).
- `sitemap.xml` con 1 URL.
- ~2.400 líneas de secciones TSX + 968 líneas de `portfolio.ts`.

### El diagnóstico

El cuello de botella no es el diseño ni el rendimiento: es que hay **una sola URL para cuatro
canales**. Nadie puede aterrizar en el caso de migración BI porque ese caso no tiene dónde aterrizar.

### Por qué Astro, y por qué no por los motivos habituales

El argumento de "migro por SEO y rendimiento" es débil aquí: el prerender ya indexa y el sitio ya
carga. El argumento fuerte es que **Astro es multi-página nativo**, y la estructura que el negocio
necesita es multi-página. La mejora de rendimiento y la muerte del hack de prerender son
consecuencias, no la razón.

### Sobre GraphRAG (fuera de alcance, decidido)

Se investigó a petición explícita. La KB de FerBot son ~4.000 tokens útiles (28 secciones,
16.016 chars). El estado del arte 2026 dice que por debajo de ~200k tokens conviene plantearse
inyectar el corpus entero en vez de recuperar. GraphRAG resuelve consultas de relación sobre corpus
grandes; aquí sería artillería para un mosquito.

**FerBot es un proyecto aparte y va después.** No se toca en esta migración.

## Arquitectura

### Stack

Astro 5 + islas React vía `@astrojs/react`. React sobrevive **solo** en FerBot, ChatDemo,
ThemeToggle y LanguageSelector. Todo lo demás pasa a `.astro` y se sirve como HTML sin JS.
GSAP se carga únicamente en home y fichas de caso.

### Mapa de rutas

ES sin prefijo, EN bajo `/en/`. **Mismos slugs en ambos idiomas** para no arrastrar tabla de
traducción de rutas.

| Ruta | Contenido | Canal principal |
|---|---|---|
| `/` | Hero + casos destacados + productos propios + prueba + CTA calendario | LinkedIn, referencia |
| `/casos` | Índice de los 7 casos, filtrable por sector y stack | Búsqueda, IA |
| `/casos/<slug>` | Ficha completa: narrativa + diagrama | Búsqueda, IA, peers |
| `/perfil` | About + Journey + Leadership + Skills + certificaciones | Referencia, recruiters |
| `/charlas` | Talks desde Sessionize | Comunidad |

**La home adelgaza** de 9 secciones a cerrar en pantalla y media. La profundidad no desaparece: se
muda a `/perfil` y `/casos/*`, donde la busca quien ya está interesado. El tráfico frío de LinkedIn
no scrollea nueve secciones.

**Las 7 fichas se publican desde el principio**, con o sin diagrama.

**Inventario real (verificado 2026-07-18):** `enterpriseCases` tiene 7 entradas, de las cuales 4
llevan `featured: true` (`ai-compliance-saas`, `bi-migration-platform`, `multicloud-doc-platform`,
`bi-governance-agents`). La home muestra los `featured`. Si 4 resultan demasiados para cerrar en
pantalla y media, se baja el flag de uno — es una decisión de dato, no de código.

`projects` tiene 5 entradas (productos propios: `impuestify`, `opoguardia`, `amazonia`,
`asistente-sat`, `agent-framework`). **No reciben ruta propia en esta migración**: siguen como
sección de la home, alimentada desde TS. El brief solo pide mantenerlos visibles, y darles fichas
duplicaría el trabajo de contenido sin servir a ningún canal que no cubran ya los casos enterprise.
Queda como ampliación natural si más adelante compensa.

### Qué desaparece

- `prerender.mjs`, Playwright y `@sparticuz/chromium`.
- El estampado manual de `sitemap.xml` (lo genera `@astrojs/sitemap` desde las rutas reales).
- El estampado de JSON-LD en `index.html` (cada página emite el suyo desde su frontmatter).
- `qa-prerender-test.mjs` y sus 36 checks.
- `i18next`, `react-i18next` y el detector de idioma en el bundle de navegador.

### Qué no se toca

`api/index.py` (FerBot), `fetch-articles.mjs`, `fetch-talks.mjs`, `articles.json`, `talks.json`.

## El diagrama que se construye

Es la pieza de firma. Sirve a las dos audiencias a la vez: un comprador enterprise ve rigor
arquitectónico, un peer ve artesanía, y en LinkedIn se comparte solo.

### El principio: dibujo autoral, animación compartida

Un motor que genera diagramas a partir de datos produciría siete diagramas iguales. La separación:

- **El dibujo es autoral.** Un SVG escrito a mano por caso en `src/diagrams/<slug>.astro`. Nodos,
  formas, agrupaciones y flujos según lo que ese sistema realmente es.
- **La animación es infraestructura compartida.** Los elementos llevan `data-step="1"`,
  `data-step="2"`… y un script común de GSAP ScrollTrigger los revela conforme avanza la narrativa.

El diagrama número 7 se escribe sin tocar la maquinaria, y ninguno se parece a otro.

### Layout

Narrativa scrollea a la izquierda, diagrama fijo a la derecha revelándose paso a paso. En móvil el
diagrama va arriba y avanza con el scroll **sin pin** (anclar en móvil no compensa).

### La regla de seguridad

El estado por defecto del SVG es **todo visible**. El JS oculta y luego revela. Sin JS, con JS roto,
o siendo un crawler de Perplexity, se ve el diagrama entero y se lee el texto completo. La animación
es mejora, nunca requisito. Idéntico con `prefers-reduced-motion`: todo visible, cero movimiento.

Esta regla es la lección directa de `prerender.mjs`, que dejó el sitio invisible durante meses
precisamente por depender de que algo funcionase.

### Accesibilidad

La narrativa carga la información de verdad; el diagrama ilustra pero no informa en exclusiva. Cada
SVG con `<title>` y `<desc>`. Quien use lector de pantalla o no cargue el SVG no pierde nada.

### Color

Respetando la paleta real (ver `variables.css`, no la descripción de CLAUDE.md):

- Nodos sobre `--color-bg-card`, borde `--veil-10`.
- Flujos trazados con `--color-accent` (verde bosque).
- **El lima `--color-accent-electric` solo como relleno** del nodo activo, con
  `--color-on-accent-electric` para su texto.
- Un único punto de lima en pantalla en cada momento.

Esto evita repetir el bug de lima invisible en bordes, ya corregido dos veces.

### Acoplamiento cero con las fichas

La ficha comprueba si existe `src/diagrams/<slug>.astro` y lo monta si está. No hay campo que
declarar ni registro que mantener: creas el diagrama y aparece.

## Modelo de datos y contenido

### Qué se migra a Content Collections

Solo `enterpriseCases`: necesita ruta propia y va a crecer en prosa. Astro le da esquema validado
con Zod y generación de rutas desde el slug. Un caso sin métricas rompe el build en vez de
renderizar un hueco.

### Qué se queda en TS

`personalInfo`, `socialLinks`, `skillGroups`, `certifications`, `experiences` y `projects`. No
tienen ruta propia ni crecen en prosa. Siguen con `LocalizedString`, importados directamente desde
`.astro`. Migrarlos sería migración por migración.

### Qué se queda igual

`articles.json` y `talks.json`, generados en `prebuild` y leídos como colección de datos.

### Formato de las fichas

MDX, un archivo por caso y por idioma:

```
src/content/cases/
  es/ai-compliance-saas.mdx
  en/ai-compliance-saas.mdx
```

Frontmatter estructurado: `sector`, `type`, `metrics`, `stack`, `keywords`, `featured`,
`description`, `updated`, `ogImage`. Cuerpo en prosa larga con la narrativa
`problema → arquitectura → impacto`.

Hoy `problem` y `architecture` son párrafos densos en una sola cadena de TS. En MDX pueden respirar,
llevar subtítulos y crecer sin volverse ilegibles en el editor.

### Campos nuevos

- `description` — meta description y tarjeta social.
- `updated` — fecha real para el `dateModified` del JSON-LD.
- `ogImage` — imagen propia por caso. Un post de LinkedIn sin imagen rinde la mitad.

### El riesgo que introduce, y su mitigación

Partir ES y EN en archivos separados rompe la adyacencia que daba `LocalizedString`. Es fácil
actualizar el español y olvidar el inglés sin enterarse en meses.

**Guardia en `prebuild`:** si un slug existe en `es/` y no en `en/`, o si sus frontmatter no tienen
las mismas claves, **el build falla**. No `warn + exit 0`. Un idioma a medias es peor que un build
rojo.

### Seam para FerBot (fuera de alcance)

Cuando estas fichas existan, se convierten en la fuente natural de la KB de FerBot. Hoy
`cv_data.json` se mantiene a mano y por eso se desincroniza. Generarla desde el contenido es el
primer punto del proyecto de FerBot. No se hace aquí, pero el contenido queda con la forma adecuada.

## Build, SEO y GEO

### Pipeline

```
prebuild   → fetch-articles.mjs && fetch-talks.mjs && guard-i18n.mjs
build      → astro check && astro build
postbuild  → guard-invariants.mjs
```

**Asimetría deliberada en el manejo de errores:**

- `fetch-articles` y `fetch-talks` siguen siendo `warn + exit 0`. Que Sessionize esté caído no debe
  tumbar un despliegue.
- `guard-i18n` y `guard-invariants` **rompen el build**. Fallar en silencio es exactamente lo que
  tuvo el sitio meses invisible en Google.

### El canal IA

Dos entregables:

1. **`/llms.txt` como índice** que enlaza los 7 casos con su resumen.
2. **Un gemelo markdown por página**: `/casos/ai-compliance-saas.md` junto a su HTML.

El gemelo `.md` es el patrón que está cuajando para que los modelos consuman contenido sin pelearse
con el DOM. Sale prácticamente gratis porque el contenido ya es MDX. Un arquitecto de IA cuya web
habla el idioma de las IAs es coherencia de posicionamiento, y hoy no lo tiene ningún competidor
directo.

### JSON-LD por tipo de página

| Página | Schema |
|---|---|
| `/` | `Person` + `WebSite` |
| `/casos/<slug>` | `Article` + `BreadcrumbList` |
| `/perfil` | `ProfilePage` |
| `/charlas` | `ItemList` de `Event` |

Más `hreflang` ES/EN en todas las rutas, que hoy no existe porque con una sola URL no había nada que
emparejar.

### Guardias

**Se replantea `qa-prerender-test.mjs`.** Su fallo era hardcodear el copy renderizado como needles:
cambiabas una frase y se ponía rojo sin que nada estuviera mal.

La sustituta (`guard-invariants.mjs`) comprueba **invariantes estructurales** sobre el `dist/` real:

- Cada slug emitió su HTML.
- Cada HTML tiene `<h1>`.
- JSON-LD presente y parseable.
- Pareja `hreflang` completa.
- El sitemap los incluye todos.

Sobrevive a que se reescriba todo el texto, y falla de verdad cuando algo se rompe.

**Se quedan tal cual:** `domain.test.mjs`, `theme.test.mjs`, `rss.test.mjs`, `sessionize.test.mjs`.

### Cambio requerido en vercel.json

`vercel.json` contiene el rewrite de SPA:

```
"/((?!api/).*)"  →  /index.html
```

**Hay que quitarlo.** Con Astro multi-página, ese rewrite haría que `/casos/<slug>` sirviera la home
y toda la arquitectura nueva no existiría.

CLAUDE.md prohíbe modificar `vercel.json` sin confirmación explícita. Queda registrado aquí como
**requisito técnico, no opción**: el diseño no funciona sin ello. La confirmación explícita se pide
al usuario en la fase 5, justo antes de tocar el archivo — aprobar este diseño no cuenta como
aprobar la edición.

Efecto secundario positivo: se recuperan los 404 reales, que hoy no existen y disfrazan errores de
ruta.

## Fases

El sitio está vivo y es el canal de captación. Nada toca producción hasta estar verde entero.
Trabajo en rama, verificación en preview de Vercel por fase.

| Fase | Entrega | Verificación |
|---|---|---|
| 1. Andamiaje | Astro + routing i18n + layout + tokens CSS + tema claro/oscuro + home mínima | `/` y `/en/` renderizan; `theme.test.mjs` verde |
| 2. Contenido | Content Collections, 7 fichas MDX ES+EN, `/casos`, `/casos/<slug>` sin diagrama, `/perfil`, `/charlas` | 7 URLs con contenido real; guardia i18n verde |
| 3. Home | Hero nuevo, 3 destacados, CTA. Islas React: FerBot, ChatDemo, toggles | FerBot responde en preview |
| 4. SEO/GEO | sitemap, JSON-LD, hreflang, llms.txt + gemelos `.md`, guardia de invariantes | Guardia verde sobre `dist/` |
| 5. Corte | Quitar rewrite SPA, borrar `prerender.mjs` + Playwright + chromium, merge | Producción: rutas reales, FerBot vivo, 404 de verdad |
| 6. Diagramas | Uno por caso, uno a uno | Cada uno su propio PR |

**Las fases 1-5 se mergean juntas o no se mergea.** Media migración en producción es el peor sitio
donde estar. Los diagramas van después, sueltos, para que su ritmo no bloquee el resto.

## Riesgos

**Que se quede a medias.** Es el riesgo grande y no es técnico. Mitigación: la rama no se mergea
incompleta, y los diagramas quedan fuera del corte para que su ritmo no bloquee nada.

**i18n.** La pieza con más fricción. Los 177 strings de `es.ts`/`en.ts` viven en `react-i18next`,
que en Astro solo tendría sentido dentro de las islas. Salida: diccionario TS plano con un helper
`t(lang, key)` resuelto en build dentro de los `.astro`; las islas React reciben sus textos ya
traducidos como props.

**Pérdida de SEO en el corte: prácticamente nula.** El sitemap tiene 1 URL. No hay nada que
redirigir porque no hay nada que romper — solo se añade. Único detalle: enlaces con ancla tipo
`/#projects` que puedan existir sueltos. Se mantienen los `id` de las secciones que sigan en la
home; el resto se asume.

**Tema claro.** Es donde ya hubo dos quemaduras. Los tokens se portan tal cual, `theme.test.mjs`
queda de guardia, y las tres trampas conocidas se revisan explícitamente en la fase 1 en vez de
descubrirlas en la 5.

**FerBot.** No se toca, pero se verifica en preview antes del merge. `api/` ya está excluido del
rewrite y Astro no lo mira.

## Fuera de alcance

- Rediseño o mejora del RAG de FerBot (proyecto aparte, va después).
- Generación de `cv_data.json` desde el contenido (primer punto de ese proyecto).
- Página propia para artículos: el contenido vive en mstechgeeks.com. Sigue como sección enlazada,
  sin ruta propia, para no crear una página de contenido pobre.

## Investigación de referencia

- Bento grids en 67% del top-100 SaaS de ProductHunt, pero el bento estático ya cansa: la tendencia
  es *active grid* (hover que expande y revela capa de datos). — SaaSFrame, WriterDock
- WebGL inmersivo, brutalismo y cursores custom **erosionan** credibilidad enterprise. — Veza Digital
- Scrollytelling es el patrón que funciona para case studies. — InfluenceFlow
- Webs AI-ready se recomiendan mucho más por ChatGPT/Perplexity a compradores cualificados.
  — KG Web Designer
- Migración React Vite → Astro: LCP 2,8s → 0,9s; indexación inmediata en Search Console.
  — Hormessia, ASOasis
- RAG por debajo de ~200k tokens: plantearse inyectar el corpus entero. — Digital Applied, Starmorph
