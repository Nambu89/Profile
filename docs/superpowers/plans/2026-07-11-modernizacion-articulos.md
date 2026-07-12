# Modernización Portfolio + Sección Artículos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modernizar el portfolio (visual, performance, arquitectura) y añadir una sección "Artículos" alimentada por RSS de mstechgeeks.com con prerender post-build, para que Google y los motores de IA (GPTBot, ClaudeBot, PerplexityBot) vean el contenido completo y asocien la entidad Fernando Prada con sus artículos.

**Architecture:** SPA React 19 single-page (enfoque A del spec): pipeline de build npm `prebuild` (fetch RSS → `articles.json` + estampado SEO) → `vite build` → `postbuild` (prerender de `dist/index.html` con Playwright emulando reduced-motion). Registry único de secciones, data layer localizado ES/EN, error boundaries, GSAP centralizado con reduced-motion, fonts self-hosted, orb 3D/FerBot diferidos.

**Tech Stack:** React 19, TypeScript 5.9 strict, Vite 7, GSAP 3.14 (@gsap/react useGSAP), Three.js 0.182 + R3F 9.5 + Drei 10.7, react-i18next, Playwright (ya devDependency), @fontsource (nuevo, solo assets), Node 20 native fetch + `node --test`.

**Spec:** `docs/superpowers/specs/2026-07-11-modernizacion-articulos-design.md` (aprobado 2026-07-11).

## Global Constraints

- Paleta FIJA: bg `#0a0a0b`, accent `#D2FF00` (lima), secondary `#2d8a5e` (verde) — solo cambia DÓNDE se aplica cada color, nunca los valores. NO indigo/purple.
- NO push sin confirmación explícita del usuario. Commits semánticos (`feat:`/`fix:`/`refactor:`/`chore:`/`docs:`).
- NO modificar `vercel.json` sin confirmar con el usuario (solo Task G5, marcado ASK-USER-FIRST).
- Dependencias nuevas permitidas ÚNICAMENTE: `@fontsource-variable/inter`, `@fontsource-variable/space-grotesk`, `@fontsource/jetbrains-mono` (Track F). Nada más.
- `npm run build` (cwd `portfolio/`) tras cada task que toque código; debe salir limpio (TypeScript strict, no `any`).
- Todas las strings visibles via `t('key')` — nunca hardcoded.
- Scripts de build (`scripts/*.mjs`) NUNCA rompen el build: ante error → `console.warn` + `process.exit(0)`.
- Canonical: `https://fernandoprada.com/` (trailing slash). Person `@id`: `https://fernandoprada.com/#fernando-prada`.
- Entorno Windows; comandos npm/node cross-platform; working dir de npm: `portfolio/`.

## Contratos compartidos (locked — todos los tracks los consumen tal cual)

- `portfolio/src/types/index.ts`:
  - `export interface Article { id: string; title: string; url: string; date: string /* ISO */; tags: string[]; excerpt: string }`
  - `export type LocalizedString = { es: string; en: string }`
- `portfolio/src/data/articles.json` — `Article[]` snapshot commiteado.
- `portfolio/src/data/sections.ts` — `interface SectionDef { id: string; i18nKey: string; Component: LazyExoticComponent<ComponentType> }`; `export const sections: SectionDef[]` orden: about, journey, projects, articles, skills, contact (Hero eager, fuera). Número de sección derivado: `String(index + 1).padStart(2, '0')`; split de Navbar: `Math.ceil(sections.length / 2)`.
- `portfolio/src/hooks/useLocalized.ts` — `export function useLocalized(): (value: LocalizedString) => string`.
- `portfolio/src/components/ui/ErrorBoundary.tsx` — class component, props `{ fallback?: ReactNode; children: ReactNode }`.
- `portfolio/src/lib/gsap.ts` — único `gsap.registerPlugin(ScrollTrigger)`; re-exporta `{ gsap, ScrollTrigger }`.
- `portfolio/scripts/`: `fetch-articles.mjs`, `stamp-seo.mjs`, `prerender.mjs`. `package.json`: `"prebuild": "node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs"`, `"postbuild": "node scripts/prerender.mjs"`.
- Marcadores stamp-seo: `<!-- ARTICLES-JSONLD:START -->`/`<!-- ARTICLES-JSONLD:END -->` (index.html), `# Last updated:` + `## Articles` (llms.txt), `<lastmod>` (sitemap.xml).
- i18n keys nuevas: `nav.articles`, `articles.title`, `articles.subtitle`, `articles.viewAll`, `articles.readArticle`.

## Orden de ejecución

Tracks en orden: **B (arquitectura/limpieza) → C (artículos) → D (SEO) → E (visual/motion) → F (performance) → G (docs/QA/verificación)**.

Dependencias duras: C5–C6 requieren B4 (registry); D10–D11 requieren C (fetch-articles + articles.json); F8 requiere B4 + C; G4 requiere todo lo anterior; G5 requiere D + F + confirmación del usuario.

> **Nota de drift:** los hunks citan el estado del código al momento de planificar. Si un track anterior movió líneas, anclar por las strings exactas citadas, no por número de línea; si un hunk no aplica limpio, adaptar mínimamente preservando la intención y verificar con `npm run build`.
>
> **Regla de merge por intención (crítica — del plan-check):** los tracks E y F fueron redactados contra el estado ORIGINAL del repo; algunas notas de coordinación tienen el orden invertido. El orden mandatado B→C→D→E→F→G SIEMPRE gana sobre esas notas. Al aplicar bloques NEW de E5/E10/F2/F3/F5 en archivos compartidos (`App.tsx`, `Hero.tsx`, `hooks/index.ts`), NUNCA reproducir el bloque NEW literal — reconciliar imports/exports contra el estado actual del archivo. En concreto:
> - `App.tsx` (F3): mantener imports de `ErrorBoundary` (B5) y `sections` registry (B4) y `useTranslation` (B8); NO reintroducir `MouseGlow` (borrado en E10). Import de layout queda `{ Navbar }`.
> - `hooks/index.ts`: estado final tras E10 = familia `useScrollAnimation` + `useLocalized` (B6); tras F2 se añade `useDeferredMount`. NUNCA re-añadir `useMousePosition` (E10 lo borra).
> - `Hero.tsx` orb (F2 sobre B5): JSX final combinado:
>   ```tsx
>   <div className="hero__visual" ref={visualRef}>
>       <div className="hero__orb" />
>       {orbReady && (
>           <ErrorBoundary fallback={null}>
>               <Suspense fallback={null}>
>                   <FloatingOrb />
>               </Suspense>
>           </ErrorBoundary>
>       )}
>   </div>
>   ```
>   (se preserva el ErrorBoundary de B5 con fallback null — el placeholder ya es hermano permanente).
> - `Hero.tsx` `<section>` (F5 sobre E2): E2 ya puso `ref={heroRef}` en el `<section>`. F5 NO añade `sectionRef` — reutiliza `heroRef` para el IntersectionObserver.
> - `package.json` (D10 sobre C4): C4 ya añadió `"prebuild": "node scripts/fetch-articles.mjs"`. D10 Step 2 = asegurar estado final igual al bloque NEW (prebuild con `&&  stamp-seo` + postbuild), no reemplazar el bloque OLD citado.
> - `qa-visual-test.mjs` (G3 Step 2 sobre C7): edit idéntico — si C7 ya añadió `'articles'` a SECTIONS, saltar el step.
> - `types/index.ts` (C1 sobre B7): anclar el append a "final del archivo, tras la interface Certification" (B7 habrá cambiado campos internos). Mensaje de commit de C1: `feat: Add Article type`.
> - `Articles.tsx` (C6): importar y usar `sectionNumber(id)` de `../../data/sections` en vez de re-derivar con findIndex/padStart.
> - `FerBotLauncher.tsx` (F3): importar gsap desde `../../lib/gsap` (convención E1), no de `'gsap'`.
>
> **Ajustes adicionales del plan-check (aplicar como parte de los tasks citados):**
> - **B9 (ampliación de alcance):** además del fix de deps, envolver los efectos de `useScrollAnimation` y `useStaggerAnimation` en `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` con estados finales directos en el contexto reduce — sin esto, el snapshot del prerender captura About/Projects/Articles a mitad de tween con opacity parcial inline (contradice spec §2).
> - **D9 (robustez):** primer intento de instalación = `npx playwright install --with-deps chromium` (fallback sin `--with-deps` si apt no disponible); settle wait antes de serializar (`page.waitForTimeout(1500)` tras el scroll de vuelta arriba); tras serializar, strip de estilos inline `opacity` < 1 residuales como cinturón extra.
> - **D9 (third-party scripts — del check de riesgos):** el snapshot serializa tags inyectados en runtime por Cal.com (`getCalApi` en Contact.tsx) y Vercel Analytics — baked en dist/index.html causan carga eager + doble inyección tras hydration (posible doble pageview). Fix obligatorio en prerender.mjs: bloquear esos hosts durante el prerender con `context.route(/app\.cal\.com|_vercel\/insights|va\.vercel-scripts\.com/, r => r.abort())` Y, antes de serializar, `page.evaluate` que elimine `script[src*="cal.com"], script[src*="vercel-insights"], script[src*="vercel-scripts"], script[src*="_vercel"]` residuales.
> - **D9 (si Vercel no puede lanzar Chromium):** aceptado como riesgo conocido — el deploy sirve SPA shell y el check post-deploy de G4 lo detecta. Plan B futuro (fuera de alcance): `playwright-core` + `@sparticuz/chromium` o prerender en GitHub Action.
> - **C4 (observabilidad):** loggear `items crudos del feed` vs `items conservados tras filtro de autor` en la salida de fetch-articles.mjs — hace visible un filtro que silenciosamente descarte artículos nuevos.
> - **G3 (check extra):** añadir al QA de prerender un check de que ningún elemento del snapshot lleva `style` inline con `opacity` < 1 (regex sobre el HTML: `/style="[^"]*opacity:\s*0(\.\d+)?[^"]*"/` → 0 matches).
> - **Sellos y working tree:** `stamp-seo.mjs`/`fetch-articles.mjs` ensucian el working tree en cada build (diffs de fecha). Comportamiento aceptado — G4 Step 5 los commitea; G1 añade nota en CLAUDE.md de que esos diffs son artefactos esperados del build y seguros de commitear.
> - **F2 (belt-and-suspenders):** `useDeferredMount` devuelve `false` permanente también si `!document.createElement('canvas').getContext('webgl2') && !...getContext('webgl')` (WebGL ausente — el ErrorBoundary no captura fallos de contexto fuera de render).
> - **G4 (post-deploy check):** añadir step final tras el deploy a producción: `curl` (o fetch) de https://fernandoprada.com/ y grep de `id="articles"` en el HTML crudo — detecta prerender silenciosamente saltado en Vercel. Marcar como manual si el deploy no ocurre en la sesión.
> - **Desviación de spec asumida y aceptada (F1):** NO se añade `<link rel=preload>` de las 2 font faces above-the-fold (nombres hasheados por Vite lo hacen impracticable sin plugin extra; los `@import` de @fontsource en `main.tsx` ya entran en el CSS crítico bundleado). Se registra aquí como desviación deliberada de spec §4 — mismo tratamiento que la desviación requirements.txt de B3.

---

# Track B — Arquitectura + limpieza

**Prerequisite note for the implementer:** all `npm`/`git` commands below run inside `portfolio/` (`C:/Users/Fernando Prada/OneDrive - SVAN TRADING SL/Escritorio/Personal/Proyectos/Profile/portfolio`). Line numbers refer to the file state at the start of this track; after B1–B3 anchor edits by the exact quoted strings, not line numbers. Tasks must run in order B1 → B9.

---

### Task B1: Delete dead UI components and prune the barrel

**Files:**
- Modify: `portfolio/src/components/ui/index.ts`
- Delete: `portfolio/src/components/ui/AppDemo.tsx`, `AppDemo.css`, `AnimatedGrid.tsx`, `AnimatedGrid.css`, `BlurText.tsx`, `BlurText.css`, `SkillBadge.tsx`, `SkillBadge.css`, `AgentConversation.css`

**Interfaces:**
- Consumes: nothing.
- Produces: a clean `ui/` barrel. **Do NOT delete `MagneticButton.tsx`/`.css`** — Track E mounts it. **Do NOT touch `MouseGlow.tsx` or `useMousePosition.ts`** — Track E owns their removal.

- [ ] **Step 1: Verify the five components are unreferenced outside themselves and the barrel.**
  ```
  git grep -nE "AppDemo|AnimatedGrid|BlurText|SkillBadge|AgentConversation" -- src
  ```
  Expected output: matches ONLY in `src/components/ui/index.ts` (barrel re-exports) and inside the dead files themselves (their own headers/CSS imports). If any file under `src/components/sections/`, `src/components/layout/`, `src/hooks/`, or `src/App.tsx` appears, STOP — that component is live.

- [ ] **Step 2: Prune the barrel.** Replace the entire content of `portfolio/src/components/ui/index.ts` (currently 13 lines) with:
  ```ts
  export { Button } from './Button';
  export { SectionTitle } from './SectionTitle';
  export { ChatDemo } from './ChatDemo';
  export { ParticleBackground } from './ParticleBackground';
  export { HoverCard } from './HoverCard';
  export { MagneticButton } from './MagneticButton';
  export { ScrollProgress } from './ScrollProgress';
  export { LanguageSelector } from './LanguageSelector';
  export { FerBot } from './FerBot';
  ```

- [ ] **Step 3: Delete the dead files.**
  ```
  git rm src/components/ui/AppDemo.tsx src/components/ui/AppDemo.css src/components/ui/AnimatedGrid.tsx src/components/ui/AnimatedGrid.css src/components/ui/BlurText.tsx src/components/ui/BlurText.css src/components/ui/SkillBadge.tsx src/components/ui/SkillBadge.css src/components/ui/AgentConversation.css
  ```
  Expected: `rm 'portfolio/src/components/ui/...'` × 9.

- [ ] **Step 4: Confirm zero references remain.**
  ```
  git grep -nE "AppDemo|AnimatedGrid|BlurText|SkillBadge|AgentConversation" -- src
  ```
  Expected output: empty (exit code 1).

- [ ] **Step 5: Build.** Run `npm run build`. Expected: `tsc -b` passes, `vite build` finishes with `✓ built in …`.

- [ ] **Step 6: Commit.**
  ```
  git add src/components/ui && git commit -m "chore: remove dead UI components (AppDemo, AnimatedGrid, BlurText, SkillBadge, AgentConversation.css)"
  ```

---

### Task B2: Uninstall react-router-dom

**Files:**
- Modify: `portfolio/package.json` (line 24), `portfolio/package-lock.json`

**Interfaces:**
- Consumes: nothing.
- Produces: dependency tree without `react-router-dom`.

- [ ] **Step 1: Verify zero imports.**
  ```
  git grep -n "react-router" -- src
  ```
  Expected output: empty (exit code 1). (Confirmed at plan time: no source file imports it; it exists only in `package.json` line 24: `"react-router-dom": "^7.12.0",`.)

- [ ] **Step 2: Uninstall.**
  ```
  npm uninstall react-router-dom
  ```
  Expected: `removed N packages` and `"react-router-dom"` gone from `package.json` dependencies.

- [ ] **Step 3: Build.** Run `npm run build`. Expected: clean build.

- [ ] **Step 4: Commit.**
  ```
  git add package.json package-lock.json && git commit -m "chore: uninstall unused react-router-dom"
  ```

---

### Task B3: Delete stale Python files at portfolio root (keep requirements.txt)

**Files:**
- Delete: `portfolio/index.py`, `portfolio/pyproject.toml`, `portfolio/runtime.txt`
- Keep: `portfolio/requirements.txt` — **deliberate deviation from spec §5, see Step 2**

**Interfaces:**
- Consumes: nothing.
- Produces: nothing other tracks rely on. Does NOT touch `portfolio/api/index.py` (active FerBot backend) or `vercel.json`.

- [ ] **Step 1: Verify the active backend and that vercel.json references none of the files.**
  ```
  git grep -nE "index\.py|pyproject|runtime\.txt|requirements\.txt" -- vercel.json
  ```
  Expected output: empty (exit code 1 — confirmed at plan time: `vercel.json` contains only rewrites/headers). Also confirm the active backend exists:
  ```
  git ls-files api/index.py
  ```
  Expected output: `api/index.py`.

- [ ] **Step 2: Keep `requirements.txt` — do NOT delete it.** Rationale (deviation from spec §5, flag in the PR/summary for user confirmation): Vercel's Python runtime installs dependencies for serverless functions under `api/` from the **project-root** `requirements.txt`. `portfolio/api/` contains no requirements file of its own (verified: only `index.py`, `preprocess_cv.py`, `data/`). Deleting `portfolio/requirements.txt` would deploy `api/index.py` without `fastapi`/`openai`/`groq` and break FerBot. `pyproject.toml` (duplicate dependency list), `runtime.txt` (Heroku/Railway convention, ignored by Vercel), and root `index.py` (stale copy of `api/index.py`) are safe to remove.

- [ ] **Step 3: Delete the three stale files.**
  ```
  git rm index.py pyproject.toml runtime.txt
  ```
  Expected: `rm 'portfolio/index.py'`, `rm 'portfolio/pyproject.toml'`, `rm 'portfolio/runtime.txt'`.

- [ ] **Step 4: Commit.**
  ```
  git commit -m "chore: delete stale root Python files, active backend is api/index.py (keep requirements.txt for Vercel Python runtime)"
  ```

---

### Task B4: Sections registry + App/Navbar derive from it + delete dead navItems and number keys

**Files:**
- Create: `portfolio/src/data/sections.ts`
- Modify: `portfolio/src/App.tsx` (lines 6, 12–17, 42–48), `portfolio/src/components/layout/Navbar.tsx` (lines 7, 17–23, 61, 74), `portfolio/src/data/portfolio.ts` (lines 6, 315–325), `portfolio/src/types/index.ts` (lines 91–99), `portfolio/src/components/sections/About.tsx` (lines 11, 78), `Journey.tsx` (lines 11, 66), `Projects.tsx` (lines 9, 65), `Skills.tsx` (lines 10, 52), `portfolio/src/i18n/locales/es.ts` (lines 25, 38, 49, 76, 92), `portfolio/src/i18n/locales/en.ts` (same keys)

**Interfaces:**
- Consumes: existing section components (`About`, `Journey`, `Projects`, `Skills`, `Contact` — named exports).
- Produces (locked contract):
  - `sections: SectionDef[]` and `interface SectionDef { id: string; i18nKey: string; Component: LazyExoticComponent<ComponentType> }` in `src/data/sections.ts`. **Track C inserts the `articles` entry at the marked comment line** (one-line addition). Navbar split derives via `Math.ceil(sections.length / 2)`.
  - `sectionNumber(id: string): string` — implements `String(index + 1).padStart(2, '0')`.
- Note: `es.ts`/`en.ts` are also edited by Tracks C (articles keys) — hunks here are deletions of `number` keys only.

- [ ] **Step 1: Create `portfolio/src/data/sections.ts`** with this exact content:
  ```ts
  /**
   * Sections registry - single source of truth for below-the-fold sections.
   * Drives App.tsx rendering, Navbar links, and section numbers.
   * Hero stays eager and lives outside this registry.
   */

  import { lazy } from 'react';
  import type { ComponentType, LazyExoticComponent } from 'react';

  export interface SectionDef {
      id: string;
      i18nKey: string;
      Component: LazyExoticComponent<ComponentType>;
  }

  export const sections: SectionDef[] = [
      {
          id: 'about',
          i18nKey: 'nav.about',
          Component: lazy(() => import('../components/sections/About').then(m => ({ default: m.About })))
      },
      {
          id: 'journey',
          i18nKey: 'nav.journey',
          Component: lazy(() => import('../components/sections/Journey').then(m => ({ default: m.Journey })))
      },
      {
          id: 'projects',
          i18nKey: 'nav.projects',
          Component: lazy(() => import('../components/sections/Projects').then(m => ({ default: m.Projects })))
      },
      // Track C inserts the 'articles' entry here (id: 'articles', i18nKey: 'nav.articles', sections/Articles).
      {
          id: 'skills',
          i18nKey: 'nav.skills',
          Component: lazy(() => import('../components/sections/Skills').then(m => ({ default: m.Skills })))
      },
      {
          id: 'contact',
          i18nKey: 'nav.contact',
          Component: lazy(() => import('../components/sections/Contact').then(m => ({ default: m.Contact })))
      }
  ];

  /** Section number derived from registry order: '01', '02', ... */
  export function sectionNumber(id: string): string {
      return String(sections.findIndex((s) => s.id === id) + 1).padStart(2, '0');
  }
  ```

- [ ] **Step 2: Render from the registry in `App.tsx`.** Replace lines 6–17:
  ```tsx
  import React, { Suspense, lazy, useEffect } from 'react';
  import { Analytics } from '@vercel/analytics/react';
  import { Navbar, MouseGlow } from './components/layout';
  import { Hero } from './components/sections/Hero';
  import { ScrollProgress, FerBot } from './components/ui';

  // Lazy load below-the-fold sections for better LCP
  const About = lazy(() => import('./components/sections/About').then(m => ({ default: m.About })));
  const Journey = lazy(() => import('./components/sections/Journey').then(m => ({ default: m.Journey })));
  const Projects = lazy(() => import('./components/sections/Projects').then(m => ({ default: m.Projects })));
  const Skills = lazy(() => import('./components/sections/Skills').then(m => ({ default: m.Skills })));
  const Contact = lazy(() => import('./components/sections/Contact').then(m => ({ default: m.Contact })));
  ```
  with:
  ```tsx
  import React, { Suspense, useEffect } from 'react';
  import { Analytics } from '@vercel/analytics/react';
  import { Navbar, MouseGlow } from './components/layout';
  import { Hero } from './components/sections/Hero';
  import { ScrollProgress, FerBot } from './components/ui';
  import { sections } from './data/sections';
  ```
  Then replace lines 42–48:
  ```tsx
        <Suspense fallback={null}>
          <About />
          <Journey />
          <Projects />
          <Skills />
          <Contact />
        </Suspense>
  ```
  with:
  ```tsx
        {sections.map(({ id, Component }) => (
          <Suspense key={id} fallback={null}>
            <Component />
          </Suspense>
        ))}
  ```
  (Keep `<MouseGlow />` untouched — Track E removes it.)

- [ ] **Step 3: Derive Navbar links and split from the registry.** In `Navbar.tsx`, replace line 7:
  ```tsx
  import { socialLinks } from '../../data/portfolio';
  ```
  with:
  ```tsx
  import { socialLinks } from '../../data/portfolio';
  import { sections } from '../../data/sections';
  ```
  Replace lines 16–23:
  ```tsx
      // Dynamic nav items from translations
      const navItems = [
          { id: 'about', href: '#about', label: t('nav.about') },
          { id: 'journey', href: '#journey', label: t('nav.journey') },
          { id: 'projects', href: '#projects', label: t('nav.projects') },
          { id: 'skills', href: '#skills', label: t('nav.skills') },
          { id: 'contact', href: '#contact', label: t('nav.contact') }
      ];
  ```
  with:
  ```tsx
      // Nav items derived from the sections registry (single source of truth)
      const navItems = sections.map((s) => ({
          id: s.id,
          href: `#${s.id}`,
          label: t(s.i18nKey)
      }));
      const splitIndex = Math.ceil(navItems.length / 2);
  ```
  Replace line 61 `{navItems.slice(0, 3).map((item) => (` with `{navItems.slice(0, splitIndex).map((item) => (` and line 74 `{navItems.slice(3).map((item) => (` with `{navItems.slice(splitIndex).map((item) => (`.

- [ ] **Step 4: Delete dead `navItems` and the `NavItem` type.** In `portfolio/src/data/portfolio.ts`, replace line 6:
  ```ts
  import type { PersonalInfo, SocialLink, Experience, Project, SkillGroup, NavItem } from '../types';
  ```
  with:
  ```ts
  import type { PersonalInfo, SocialLink, Experience, Project, SkillGroup } from '../types';
  ```
  Delete lines 315–325 entirely:
  ```ts
  // =========================================
  // Navigation
  // =========================================

  export const navItems: NavItem[] = [
      { id: 'about', label: 'Sobre mí', href: '#about' },
      { id: 'journey', label: 'Trayectoria', href: '#journey' },
      { id: 'projects', label: 'Proyectos', href: '#projects' },
      { id: 'skills', label: 'Skills', href: '#skills' },
      { id: 'contact', label: 'Contacto', href: '#contact' }
  ];
  ```
  In `portfolio/src/types/index.ts`, delete lines 91–99:
  ```ts
  // =========================================
  // Navigation Types
  // =========================================

  export interface NavItem {
    id: string;
    label: string;
    href: string;
  }
  ```

- [ ] **Step 5: Derive section numbers from the registry in the four SectionTitle consumers.** In each file add the import and swap the `number` prop:
  - `About.tsx` line 11 — after `import { personalInfo, certifications } from '../../data/portfolio';` add:
    ```tsx
    import { sectionNumber } from '../../data/sections';
    ```
    and replace `number={t('about.number')}` (line 78) with `number={sectionNumber('about')}`.
  - `Journey.tsx` — after `import { experiences } from '../../data/portfolio';` (line 11) add the same import; replace `number={t('journey.number')}` (line 66) with `number={sectionNumber('journey')}`.
  - `Projects.tsx` — after `import { projects } from '../../data/portfolio';` (line 9) add the same import; replace `number={t('projects.number')}` (line 65) with `number={sectionNumber('projects')}`.
  - `Skills.tsx` — after `import { skillGroups } from '../../data/portfolio';` (line 10) add the same import; replace `number={t('skills.number')}` (line 52) with `number={sectionNumber('skills')}`.
  (Contact.tsx renders no `SectionTitle` — nothing to change there.)

- [ ] **Step 6: Delete the per-locale number keys.** In `es.ts` delete these five lines (each is the first line of its block): `number: '01',` (about, line 25), `number: '02',` (journey, line 38), `number: '03',` (projects, line 49), `number: '04',` (skills, line 76), `number: '05',` (contact, line 92 — dead: Contact never rendered it). Delete the identical five lines in `en.ts`.

- [ ] **Step 7: Build.** Run `npm run build`. Expected: clean. Then `npm run dev` and verify manually: navbar shows 3 links left / 2 right, section titles show 01–04, mobile menu numbers 01–05.

- [ ] **Step 8: Commit.**
  ```
  git add src/data/sections.ts src/App.tsx src/components/layout/Navbar.tsx src/data/portfolio.ts src/types/index.ts src/components/sections src/i18n/locales && git commit -m "refactor: single sections registry driving App render, Navbar and section numbers"
  ```

---

### Task B5: ErrorBoundary + per-section Suspense skeletons

**Files:**
- Create: `portfolio/src/components/ui/ErrorBoundary.tsx`
- Modify: `portfolio/src/components/ui/index.ts`, `portfolio/src/App.tsx`, `portfolio/src/components/sections/Hero.tsx` (lines 213–217)

**Interfaces:**
- Consumes: `sections` from B4.
- Produces (locked contract): `ErrorBoundary` class component with props `{ fallback?: ReactNode; children: ReactNode }`, catches render errors, renders `fallback ?? null`. Tracks C/E may reuse it.
- Note: Track E edits Hero's GSAP timeline and the perf track defers the orb — keep the Hero hunk exactly as shown (minimal).

- [ ] **Step 1: Create `portfolio/src/components/ui/ErrorBoundary.tsx`:**
  ```tsx
  /**
   * ErrorBoundary - catches render errors in its subtree.
   * Renders `fallback ?? null` so a crashed lazy chunk never blanks the page.
   */

  import { Component } from 'react';
  import type { ErrorInfo, ReactNode } from 'react';

  interface ErrorBoundaryProps {
      fallback?: ReactNode;
      children: ReactNode;
  }

  interface ErrorBoundaryState {
      hasError: boolean;
  }

  export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
      state: ErrorBoundaryState = { hasError: false };

      static getDerivedStateFromError(): ErrorBoundaryState {
          return { hasError: true };
      }

      componentDidCatch(error: Error, info: ErrorInfo): void {
          console.error('[ErrorBoundary]', error, info.componentStack);
      }

      render(): ReactNode {
          if (this.state.hasError) {
              return this.props.fallback ?? null;
          }
          return this.props.children;
      }
  }
  ```

- [ ] **Step 2: Export it from the barrel.** In `src/components/ui/index.ts` (state after B1), add after `export { Button } from './Button';`:
  ```ts
  export { ErrorBoundary } from './ErrorBoundary';
  ```

- [ ] **Step 3: Wrap App's sections and replace the null fallback with a skeleton.** In `App.tsx` (state after B4), change the ui import line:
  ```tsx
  import { ScrollProgress, FerBot } from './components/ui';
  ```
  to:
  ```tsx
  import { ScrollProgress, FerBot, ErrorBoundary } from './components/ui';
  ```
  Add this component right above `const App: React.FC = () => {`:
  ```tsx
  /** Reserves viewport-sized space while a lazy section chunk loads
   *  (prevents layout shift and ScrollTrigger mis-measurement). */
  const SectionSkeleton: React.FC = () => (
    <div className="section-skeleton" style={{ minHeight: '100vh' }} aria-hidden="true" />
  );
  ```
  Replace the B4 render block:
  ```tsx
        {sections.map(({ id, Component }) => (
          <Suspense key={id} fallback={null}>
            <Component />
          </Suspense>
        ))}
  ```
  with:
  ```tsx
        <ErrorBoundary>
          {sections.map(({ id, Component }) => (
            <Suspense key={id} fallback={<SectionSkeleton />}>
              <Component />
            </Suspense>
          ))}
        </ErrorBoundary>
  ```

- [ ] **Step 4: Wrap the FloatingOrb Suspense in Hero.** In `Hero.tsx`, add to the ui import (line 9) — change:
  ```tsx
  import { ParticleBackground } from '../ui';
  ```
  to:
  ```tsx
  import { ParticleBackground, ErrorBoundary } from '../ui';
  ```
  and replace lines 213–217:
  ```tsx
                  <div className="hero__visual" ref={visualRef}>
                      <Suspense fallback={<div className="hero__orb" />}>
                          <FloatingOrb />
                      </Suspense>
                  </div>
  ```
  with:
  ```tsx
                  <div className="hero__visual" ref={visualRef}>
                      <ErrorBoundary fallback={<div className="hero__orb" />}>
                          <Suspense fallback={<div className="hero__orb" />}>
                              <FloatingOrb />
                          </Suspense>
                      </ErrorBoundary>
                  </div>
  ```

- [ ] **Step 5: Build + verify.** `npm run build` — clean. `npm run dev`: fast-scroll to the bottom; while chunks load, full-height skeletons hold the layout (no jump); all six sections render.

- [ ] **Step 6: Commit.**
  ```
  git add src/components/ui/ErrorBoundary.tsx src/components/ui/index.ts src/App.tsx src/components/sections/Hero.tsx && git commit -m "feat: add ErrorBoundary and per-section Suspense skeletons"
  ```

---

### Task B6: LocalizedString type + useLocalized hook

**Files:**
- Modify: `portfolio/src/types/index.ts` (top of file)
- Create: `portfolio/src/hooks/useLocalized.ts`
- Modify: `portfolio/src/hooks/index.ts`

**Interfaces:**
- Produces (locked contracts): `export type LocalizedString = { es: string; en: string }` in `src/types/index.ts`; `export function useLocalized(): (value: LocalizedString) => string` in `src/hooks/useLocalized.ts` resolving via `i18n.language` ('es' default). Tracks C and B7 consume both.

- [ ] **Step 1: Add the type.** In `types/index.ts`, insert after the header comment (line 4):
  ```ts
  // =========================================
  // Localization Types
  // =========================================

  /** A string with Spanish and English variants, resolved at render via useLocalized(). */
  export type LocalizedString = { es: string; en: string };
  ```

- [ ] **Step 2: Create `portfolio/src/hooks/useLocalized.ts`:**
  ```ts
  /**
   * useLocalized - returns a resolver that picks the es/en variant of a
   * LocalizedString based on the active i18n language ('es' is the default).
   */

  import { useCallback } from 'react';
  import { useTranslation } from 'react-i18next';
  import type { LocalizedString } from '../types';

  export function useLocalized(): (value: LocalizedString) => string {
      const { i18n } = useTranslation();
      const language = i18n.language || 'es';
      return useCallback(
          (value: LocalizedString) => (language.startsWith('en') ? value.en : value.es),
          [language]
      );
  }
  ```

- [ ] **Step 3: Export from the hooks barrel.** In `src/hooks/index.ts`, change:
  ```ts
  export { useScrollAnimation, useStaggerAnimation, useCinematicScroll } from './useScrollAnimation';
  export { useMousePosition, useRelativeMousePosition } from './useMousePosition';
  ```
  to:
  ```ts
  export { useScrollAnimation, useStaggerAnimation, useCinematicScroll } from './useScrollAnimation';
  export { useMousePosition, useRelativeMousePosition } from './useMousePosition';
  export { useLocalized } from './useLocalized';
  ```
  (Leave the `useMousePosition` line — Track E deletes it with MouseGlow.)

- [ ] **Step 4: Build.** `npm run build` — clean (additions only).

- [ ] **Step 5: Commit.**
  ```
  git add src/types/index.ts src/hooks/useLocalized.ts src/hooks/index.ts && git commit -m "feat: add LocalizedString type and useLocalized hook"
  ```

---

### Task B7: Localized data layer (types + data + consumers) with EN translations

**Files:**
- Modify: `portfolio/src/types/index.ts` (PersonalInfo, SocialLink, Experience, Project, Certification), `portfolio/src/data/portfolio.ts` (full rewrite), `portfolio/src/components/sections/Journey.tsx`, `Projects.tsx`, `About.tsx`, `portfolio/src/i18n/locales/es.ts` + `en.ts` (journey.present key)

**Interfaces:**
- Consumes: `LocalizedString` + `useLocalized` (B6).
- Produces (locked contract): `Project.demo?: { apiUrl: string; icon: string; welcome: LocalizedString; exampleQuestions: LocalizedString[] }`; `SocialLink.icon: 'linkedin' | 'github' | 'mail'`.
- Decision on Journey dates (scope item 6): `Journey.tsx` currently renders `exp.period` (line 80) and derives `year` from `exp.period.split(' ').pop()` (line 75 — which yields the literal `'Actualidad'` for the current job). The `period` string duplicates `startDate`/`endDate` and is Spanish-only, so: **delete `period`, keep `startDate`/`endDate`, render via `Intl.DateTimeFormat(i18n.language)`** — locale-correct month names for free instead of hand-translating four period strings.
- Fields NOT localized (not rendered anywhere): `Project.features`, `Project.constraints` — stay `string[]`. `personalInfo.title/subtitle/location` stay (only `bio` is dead per spec).
- Note: Track E edits Journey/Contact GSAP effects — the Journey hunks here touch only imports and the render map.

- [ ] **Step 1: Tighten types.** In `types/index.ts`, replace the `PersonalInfo` interface:
  ```ts
  export interface PersonalInfo {
    name: string;
    title: string;
    subtitle: string;
    location: string;
    email: string;
    bio: string[];
  }
  ```
  with:
  ```ts
  export interface PersonalInfo {
    name: string;
    title: string;
    subtitle: string;
    location: string;
    email: string;
  }
  ```
  Replace in `SocialLink`: `  icon: string;` with `  icon: 'linkedin' | 'github' | 'mail';`
  Replace the `Experience` interface:
  ```ts
  export interface Experience {
    id: string;
    company: string;
    role: string;
    period: string;
    startDate: Date;
    endDate: Date | null;
    description: string;
    highlights: string[];
    technologies?: string[];
    type: 'military' | 'corporate' | 'tech';
    logo?: string;
  }
  ```
  with:
  ```ts
  export interface Experience {
    id: string;
    company: string;
    role: LocalizedString;
    startDate: Date;
    endDate: Date | null;
    description: LocalizedString;
    highlights: LocalizedString[];
    technologies?: string[];
    type: 'military' | 'corporate' | 'tech';
    logo?: string;
  }
  ```
  Replace the `Project` interface with:
  ```ts
  export interface ProjectDemo {
    apiUrl: string;
    icon: string;
    welcome: LocalizedString;
    exampleQuestions: LocalizedString[];
  }

  export interface Project {
    id: string;
    name: string;
    tagline: LocalizedString;
    description: LocalizedString;
    longDescription?: LocalizedString;
    technologies: string[];
    features: string[];
    liveUrl?: string;
    githubUrl?: string;
    image?: string;
    status: 'production' | 'development' | 'archived';
    highlighted: boolean;
    category: 'ai' | 'web' | 'automation' | 'other';
    demo?: ProjectDemo;

    // Case Study Fields (for highlighted projects)
    problem?: LocalizedString;
    approach?: LocalizedString;
    impact?: LocalizedString[];
    role?: LocalizedString;
    constraints?: string[];
  }
  ```
  Replace in `Certification`: `  date: string;` with `  date: LocalizedString;`

- [ ] **Step 2: Rewrite `portfolio/src/data/portfolio.ts`** — replace the entire file (state after B4, i.e. no `navItems`) with:
  ```ts
  /**
   * Portfolio Data - Single Source of Truth
   * Translatable fields use LocalizedString ({ es, en }), resolved via useLocalized().
   */

  import type {
      PersonalInfo,
      SocialLink,
      Experience,
      Project,
      SkillGroup,
      Certification
  } from '../types';

  // =========================================
  // Personal Information
  // =========================================

  export const personalInfo: PersonalInfo = {
      name: 'Fernando Prada',
      title: 'AI Architect & Tech Lead',
      subtitle: 'Building intelligent solutions that matter',
      location: 'Zaragoza, España',
      email: 'fernandopradagorge@gmail.com'
  };

  // =========================================
  // Social Links
  // =========================================

  export const socialLinks: SocialLink[] = [
      {
          id: 'linkedin',
          name: 'LinkedIn',
          url: 'https://www.linkedin.com/in/fernandopradagorge/',
          icon: 'linkedin'
      },
      {
          id: 'github',
          name: 'GitHub',
          url: 'https://github.com/Nambu89',
          icon: 'github'
      },
      {
          id: 'email',
          name: 'Email',
          url: 'mailto:fernandopradagorge@gmail.com',
          icon: 'mail'
      }
  ];

  // =========================================
  // Experience Timeline
  // =========================================

  export const experiences: Experience[] = [
      {
          id: 'devoteam',
          company: 'Devoteam Drago SAU',
          role: {
              es: 'Tech Lead & AI Architect',
              en: 'Tech Lead & AI Architect'
          },
          startDate: new Date('2025-05-01'),
          endDate: null,
          description: {
              es: 'Liderando proyectos de inteligencia artificial y arquitectura de soluciones enterprise.',
              en: 'Leading artificial intelligence projects and enterprise solution architecture.'
          },
          highlights: [
              {
                  es: 'Diseño de arquitecturas de sistemas multi-agente',
                  en: 'Design of multi-agent system architectures'
              },
              {
                  es: 'Implementación de soluciones RAG con OpenAI y Azure',
                  en: 'Implementation of RAG solutions with OpenAI and Azure'
              },
              {
                  es: 'Liderazgo técnico de equipos de desarrollo',
                  en: 'Technical leadership of development teams'
              },
              {
                  es: 'Consultoría en adopción de IA para empresas',
                  en: 'Consulting on enterprise AI adoption'
              }
          ],
          technologies: ['OpenAI', 'Azure', 'FastAPI', 'React', 'LangChain', 'Multi-Agent Systems'],
          type: 'tech'
      },
      {
          id: 'svan',
          company: 'Grupo SVAN',
          role: {
              es: 'Responsable Departamento Informática',
              en: 'Head of IT Department'
          },
          startDate: new Date('2024-07-01'),
          endDate: new Date('2025-05-01'),
          description: {
              es: 'Lideré la transformación digital del departamento IT, desarrollando soluciones de IA personalizadas.',
              en: 'I led the digital transformation of the IT department, developing custom AI solutions.'
          },
          highlights: [
              {
                  es: 'Desarrollo de AmazonIA: Bot de sincronización con Shopping Feed',
                  en: 'Development of AmazonIA: a synchronization bot for Shopping Feed'
              },
              {
                  es: 'Creación del Asistente IA para el SAT (Servicio de Asistencia Técnica)',
                  en: 'Creation of the AI Assistant for the Technical Support Service (SAT)'
              },
              {
                  es: 'Automatización de procesos internos',
                  en: 'Automation of internal processes'
              },
              {
                  es: 'Gestión del equipo de IT',
                  en: 'Management of the IT team'
              }
          ],
          technologies: ['Python', 'OpenAI', 'APIs', 'Automatización', 'SQL'],
          type: 'tech'
      },
      {
          id: 'gna',
          company: 'Grupo Nieto Adame (GNA)',
          role: {
              es: 'Administrativo',
              en: 'Administrative Officer'
          },
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-07-01'),
          description: {
              es: 'Transición del sector militar al mundo corporativo, adquiriendo experiencia en gestión administrativa.',
              en: 'Transition from the military to the corporate world, gaining experience in administrative management.'
          },
          highlights: [
              {
                  es: 'Gestión administrativa y documental',
                  en: 'Administrative and document management'
              },
              {
                  es: 'Primeros pasos en el sector privado',
                  en: 'First steps in the private sector'
              },
              {
                  es: 'Desarrollo de habilidades organizativas',
                  en: 'Development of organizational skills'
              }
          ],
          type: 'corporate'
      },
      {
          id: 'ejercito',
          company: 'Ejército Español',
          role: {
              es: 'Militar Profesional',
              en: 'Professional Soldier'
          },
          startDate: new Date('2016-10-01'),
          endDate: new Date('2024-02-01'),
          description: {
              es: 'Más de 7 años de servicio en las Fuerzas Armadas Españolas, desarrollando disciplina, liderazgo y capacidad de trabajo bajo presión.',
              en: 'Over 7 years of service in the Spanish Armed Forces, developing discipline, leadership, and the ability to work under pressure.'
          },
          highlights: [
              {
                  es: 'Liderazgo de equipos en situaciones de alta presión',
                  en: 'Leading teams in high-pressure situations'
              },
              {
                  es: 'Planificación estratégica y táctica',
                  en: 'Strategic and tactical planning'
              },
              {
                  es: 'Gestión de recursos y logística',
                  en: 'Resource and logistics management'
              },
              {
                  es: 'Trabajo en equipo y camaradería',
                  en: 'Teamwork and camaraderie'
              },
              {
                  es: 'Disciplina y compromiso con la excelencia',
                  en: 'Discipline and commitment to excellence'
              }
          ],
          type: 'military'
      }
  ];

  // =========================================
  // Projects
  // =========================================

  export const projects: Project[] = [
      {
          id: 'impuestify',
          name: 'Impuestify',
          tagline: {
              es: 'Asistente Fiscal Inteligente',
              en: 'Intelligent Tax Assistant'
          },
          description: {
              es: 'Plataforma de asistencia fiscal con IA que utiliza RAG y sistemas multi-agente para responder consultas sobre normativa española. Cumple con AI Act y RGPD.',
              en: 'AI-powered tax assistance platform that uses RAG and multi-agent systems to answer questions about Spanish tax regulations. Compliant with the AI Act and GDPR.'
          },
          longDescription: {
              es: 'Impuestify es un asistente fiscal completo que combina el poder de GPT-5-mini con sistemas de recuperación de información (RAG) y una arquitectura multi-agente. Diseñado con seguridad enterprise desde el inicio: defensa en profundidad contra ataques LLM, cumplimiento normativo europeo y protección de datos sensibles.',
              en: 'Impuestify is a complete tax assistant that combines the power of GPT-5-mini with retrieval-augmented generation (RAG) and a multi-agent architecture. Designed with enterprise security from the start: defense in depth against LLM attacks, European regulatory compliance, and protection of sensitive data.'
          },
          technologies: ['FastAPI', 'React', 'OpenAI GPT-5-mini', 'Turso', 'Redis', 'Llama Guard', 'Multi-Agent Framework'],
          features: [
              'Cumplimiento AI Act y RGPD',
              'Protección contra Prompt Injection directo e indirecto',
              'Defensa contra SQL Injection y Jailbreak',
              'Moderación de contenido con Llama Guard 4',
              'Detección y protección de PII (datos personales)',
              'Sistema multi-agente con CoordinatorAgent, TaxAgent, PayslipAgent',
              'RAG con embeddings semánticos sobre normativa fiscal',
              'Cache semántico para optimización de costes'
          ],
          liveUrl: 'https://impuestify.com',
          status: 'production',
          highlighted: true,
          category: 'ai',
          demo: {
              // Use relative path to leverage Vite proxy (avoids CORS)
              apiUrl: '/api/demo/chat',
              icon: '🧾',
              welcome: {
                  es: '👋 ¡Hola! Soy el asistente fiscal de **Impuestify**.\n\nPregúntame sobre IVA, IRPF, impuestos de sociedades, plazos fiscales, o cualquier duda tributaria.\n\n💡 Esta es una versión demo limitada.',
                  en: '👋 Hi! I am the **Impuestify** tax assistant.\n\nAsk me about VAT, income tax, corporate tax, tax deadlines, or any other tax question.\n\n💡 This is a limited demo version.'
              },
              exampleQuestions: [
                  {
                      es: '¿Cuándo se presenta el IVA trimestral?',
                      en: 'When is the quarterly VAT return due?'
                  },
                  {
                      es: '¿Qué es el modelo 303?',
                      en: 'What is Form 303?'
                  },
                  {
                      es: '¿Cómo funciona la deducción del IVA?',
                      en: 'How does VAT deduction work?'
                  }
              ]
          },

          // Case Study Fields
          problem: {
              es: 'Las consultas fiscales requieren conocimiento técnico especializado, actualizaciones normativas constantes y alta precisión. Los sistemas tradicionales no escalan, y las soluciones de IA genérica carecen de seguridad enterprise y cumplimiento normativo europeo.',
              en: 'Tax queries require specialized technical knowledge, constant regulatory updates, and high accuracy. Traditional systems do not scale, and generic AI solutions lack enterprise security and European regulatory compliance.'
          },
          approach: {
              es: 'Diseñé una arquitectura multi-agente con RAG semántico sobre normativa fiscal española. Implementé defensa en profundidad (Llama Guard, prompt injection protection, PII detection) y cumplimiento completo de AI Act y RGPD desde el diseño inicial.',
              en: 'I designed a multi-agent architecture with semantic RAG over Spanish tax regulations. I implemented defense in depth (Llama Guard, prompt injection protection, PII detection) and full AI Act and GDPR compliance from the initial design.'
          },
          impact: [
              {
                  es: '95%+ accuracy en consultas fiscales verificadas',
                  en: '95%+ accuracy on verified tax queries'
              },
              {
                  es: '100% cumplimiento AI Act y RGPD',
                  en: '100% AI Act and GDPR compliance'
              },
              {
                  es: 'Reducción 70% tiempo de respuesta vs consultoría tradicional',
                  en: '70% faster response time vs. traditional consultancy'
              },
              {
                  es: 'Protección multicapa contra ataques LLM en producción',
                  en: 'Multi-layer protection against LLM attacks in production'
              }
          ],
          role: {
              es: 'AI Architect & Tech Lead - Diseño completo de arquitectura, implementación backend/frontend, seguridad y despliegue',
              en: 'AI Architect & Tech Lead - Full architecture design, backend/frontend implementation, security, and deployment'
          },
          constraints: ['Cumplimiento normativo estricto (AI Act, RGPD)', 'Protección de datos sensibles (PII)', 'Alta precisión requerida (fiscal compliance)']
      },
      {
          id: 'opoguardia',
          name: 'OpoGuardia',
          tagline: {
              es: 'Plataforma de Preparación con IA',
              en: 'AI-Powered Exam Preparation Platform'
          },
          description: {
              es: 'Sistema de preparación para oposiciones de Guardia Civil potenciado por IA. Diseñado con seguridad enterprise y cumplimiento RGPD.',
              en: 'AI-powered preparation system for the Guardia Civil competitive exams. Designed with enterprise security and GDPR compliance.'
          },
          longDescription: {
              es: 'OpoGuardia revoluciona la preparación de oposiciones con IA. Arquitectura segura con protección multicapa contra ataques LLM, cumplimiento normativo europeo (AI Act, RGPD), y sistema robusto de gestión de datos de estudiantes.',
              en: 'OpoGuardia revolutionizes competitive exam preparation with AI. Secure architecture with multi-layer protection against LLM attacks, European regulatory compliance (AI Act, GDPR), and a robust student data management system.'
          },
          technologies: ['FastAPI', 'React', 'OpenAI', 'Turso', 'Stripe', 'Google OAuth', 'Resend'],
          features: [
              'Cumplimiento AI Act y RGPD',
              'Defensa en profundidad contra ataques LLM',
              'Protección contra Prompt/SQL Injection',
              'Content Moderation y filtrado de Jailbreak',
              'Tutor IA con RAG sobre temario oficial',
              'Exámenes adaptativos por tema y dificultad',
              'Sistema multi-tenant para academias',
              'Dashboard de analytics para profesores'
          ],
          liveUrl: 'https://opoguardia.com',
          status: 'production',
          highlighted: true,
          category: 'ai',
          demo: {
              // Use relative path to leverage Vite proxy (avoids CORS)
              apiUrl: '/api/v1/demo/chat',
              icon: '🦅',
              welcome: {
                  es: '👋 ¡Hola! Soy el tutor IA de **OpoGuardia**.\n\nPregúntame sobre el temario de Guardia Civil, funciones, organización, legislación, o cualquier duda sobre las oposiciones.\n\n💡 Esta es una versión demo limitada.',
                  en: '👋 Hi! I am the **OpoGuardia** AI tutor.\n\nAsk me about the Guardia Civil syllabus, duties, organization, legislation, or anything about the competitive exams.\n\n💡 This is a limited demo version.'
              },
              exampleQuestions: [
                  {
                      es: '¿Cuáles son las funciones de la Guardia Civil?',
                      en: 'What are the duties of the Guardia Civil?'
                  },
                  {
                      es: '¿Qué es el temario socio-cultural?',
                      en: 'What is the socio-cultural syllabus?'
                  },
                  {
                      es: '¿Cómo se estructura la organización territorial?',
                      en: 'How is the territorial organization structured?'
                  }
              ]
          },

          // Case Study Fields
          problem: {
              es: 'La preparación de oposiciones tiene altos costes económicos, puede llegar a ser ineficiente y poco personalizada. Estudiantes necesitan feedback inmediato, exámenes adaptativos y tutorización 24/7. Las academias requieren escalabilidad multi-tenant con protección de datos personales.',
              en: 'Preparing for competitive exams involves high costs and can be inefficient and impersonal. Students need immediate feedback, adaptive exams, and 24/7 tutoring. Academies require multi-tenant scalability with personal data protection.'
          },
          approach: {
              es: 'Construí un tutor IA con RAG sobre temario oficial de Guardia Civil, exámenes adaptativos por dificultad, y arquitectura multi-tenant segura. Integración con Stripe para pagos, Google OAuth para autenticación, y sistema completo de analytics para profesores.',
              en: 'I built an AI tutor with RAG over the official Guardia Civil syllabus, difficulty-adaptive exams, and a secure multi-tenant architecture. Stripe integration for payments, Google OAuth for authentication, and a full analytics system for teachers.'
          },
          impact: [
              {
                  es: 'Reducción 60% tiempo de preparación reportado',
                  en: '60% reduction in reported preparation time'
              },
              {
                  es: 'Multi-tenant en producción (academias + estudiantes)',
                  en: 'Multi-tenant in production (academies + students)'
              },
              {
                  es: 'Cumplimiento RGPD con datos personales',
                  en: 'GDPR compliance with personal data'
              },
              {
                  es: '100% uptime desde lanzamiento',
                  en: '100% uptime since launch'
              }
          ],
          role: {
              es: 'Full-Stack AI Developer - Arquitectura completa, backend (FastAPI), frontend (React), integración pagos y analytics',
              en: 'Full-Stack AI Developer - Complete architecture, backend (FastAPI), frontend (React), payments integration, and analytics'
          },
          constraints: ['Protección de datos personales (RGPD)', 'Sistema multi-tenant seguro', 'Exámenes adaptativos con bajo coste LLM']
      },
      {
          id: 'amazonia',
          name: 'AmazonIA',
          tagline: {
              es: 'Bot de Sincronización E-commerce',
              en: 'E-commerce Synchronization Bot'
          },
          description: {
              es: 'Bot impulsado por IA para cargar productos en Shopping Feed mediante API y sincronización nocturna con CSV.',
              en: 'AI-powered bot that uploads products to Shopping Feed via API, with nightly CSV synchronization.'
          },
          technologies: ['Python', 'OpenAI', 'APIs', 'Automatización'],
          features: [
              'Sincronización automática de catálogos',
              'Procesamiento de productos con IA',
              'Integración API y CSV',
              'Programación de tareas nocturnas'
          ],
          githubUrl: 'https://github.com/Nambu89/AmazonIA',
          status: 'production',
          highlighted: false,
          category: 'automation'
      },
      {
          id: 'asistente-sat',
          name: 'Asistente IA SAT',
          tagline: {
              es: 'Asistente para Servicio Técnico',
              en: 'Technical Support Assistant'
          },
          description: {
              es: 'Asistente de IA para ayudar a los técnicos de servicio postventa en la resolución de incidencias de electrodomésticos.',
              en: 'AI assistant that helps after-sales service technicians resolve home appliance issues.'
          },
          technologies: ['Python', 'OpenAI', 'FastAPI'],
          features: [
              'Diagnóstico asistido por IA',
              'Base de conocimiento técnico',
              'Historial de incidencias',
              'Respuestas contextualizadas'
          ],
          githubUrl: 'https://github.com/Nambu89/Asistente-IA-SAT',
          status: 'production',
          highlighted: false,
          category: 'ai'
      },
      {
          id: 'agent-framework',
          name: 'Agent Framework Multi-system',
          tagline: {
              es: 'Framework para Sistemas Multi-Agente',
              en: 'Multi-Agent Systems Framework'
          },
          description: {
              es: 'Framework propio para orquestación de sistemas multi-agente con soporte para múltiples proveedores de LLM.',
              en: 'In-house framework for orchestrating multi-agent systems, with support for multiple LLM providers.'
          },
          technologies: ['Python', 'LangChain', 'OpenAI', 'Arquitectura de Agentes'],
          features: [
              'Orquestación de múltiples agentes',
              'Soporte para múltiples LLMs',
              'Gestión de contexto compartido',
              'Herramientas personalizables'
          ],
          githubUrl: 'https://github.com/Nambu89/Agent_Framwrok_Agent_Multisystem',
          status: 'development',
          highlighted: false,
          category: 'ai'
      }
  ];

  // =========================================
  // Skills
  // =========================================

  export const skillGroups: SkillGroup[] = [
      {
          category: 'ai',
          title: 'AI & Generative AI',
          skills: [
              { id: 'openai', name: 'OpenAI / Anthropic / Gemini / Meta / Open Source LLMs', category: 'ai', level: 'expert' },
              { id: 'azure-openai', name: 'Azure OpenAI Service', category: 'ai', level: 'expert' },
              { id: 'rag', name: 'RAG Systems', category: 'ai', level: 'expert' },
              { id: 'multiagent', name: 'Multi-Agent Systems', category: 'ai', level: 'expert' },
              { id: 'langchain', name: 'LangChain', category: 'ai', level: 'advanced' },
              { id: 'embeddings', name: 'Embeddings & Vector DB', category: 'ai', level: 'expert' },
              { id: 'prompt', name: 'Prompt Engineering', category: 'ai', level: 'expert' },
              { id: 'llama', name: 'Llama Guard / Content Mod', category: 'ai', level: 'advanced' }
          ]
      },
      {
          category: 'backend',
          title: 'Backend & APIs',
          skills: [
              { id: 'python', name: 'Python', category: 'backend', level: 'expert' },
              { id: 'fastapi', name: 'FastAPI', category: 'backend', level: 'expert' },
              { id: 'flask', name: 'Flask', category: 'backend', level: 'advanced' },
              { id: 'turso', name: 'Turso / SQLite', category: 'backend', level: 'advanced' },
              { id: 'postgresql', name: 'PostgreSQL', category: 'backend', level: 'advanced' },
              { id: 'redis', name: 'Redis / Upstash', category: 'backend', level: 'advanced' },
              { id: 'stripe', name: 'Stripe API', category: 'backend', level: 'advanced' }
          ]
      },
      {
          category: 'frontend',
          title: 'Frontend',
          skills: [
              { id: 'react', name: 'React', category: 'frontend', level: 'advanced' },
              { id: 'typescript', name: 'TypeScript', category: 'frontend', level: 'advanced' },
              { id: 'vite', name: 'Vite', category: 'frontend', level: 'advanced' },
              { id: 'css', name: 'CSS / Tailwind', category: 'frontend', level: 'advanced' },
              { id: 'threejs', name: 'Three.js / R3F', category: 'frontend', level: 'intermediate' }
          ]
      },
      {
          category: 'cloud',
          title: 'Cloud & Azure',
          skills: [
              { id: 'azure', name: 'Microsoft Azure', category: 'cloud', level: 'advanced' },
              { id: 'azure-ai', name: 'Azure AI Foundry', category: 'cloud', level: 'advanced' },
              { id: 'railway', name: 'Railway', category: 'cloud', level: 'advanced' },
              { id: 'cloudflare', name: 'Cloudflare', category: 'cloud', level: 'advanced' },
              { id: 'docker', name: 'Docker', category: 'cloud', level: 'intermediate' }
          ]
      },
      {
          category: 'tools',
          title: 'Tools & Leadership',
          skills: [
              { id: 'git', name: 'Git / GitHub', category: 'tools', level: 'expert' },
              { id: 'testing', name: 'Testing (Pytest)', category: 'tools', level: 'advanced' },
              { id: 'leadership', name: 'Tech Leadership', category: 'tools', level: 'expert' },
              { id: 'architecture', name: 'Solution Architecture', category: 'tools', level: 'expert' }
          ]
      }
  ];

  // =========================================
  // Certifications
  // =========================================

  export const certifications: Certification[] = [
      {
          id: 'ai-102',
          name: 'Azure AI Engineer Associate',
          issuer: 'Microsoft',
          date: { es: 'Diciembre 2025', en: 'December 2025' },
          credentialUrl: 'https://learn.microsoft.com/api/credentials/share/es-es/FernandoPrada-9858/B2807D412F82FE43?sharingId',
          featured: true
      },
      {
          id: 'genai-semantic',
          name: 'Generative AI with Azure OpenAI & Semantic Kernel',
          issuer: 'Microsoft Applied Skills',
          date: { es: 'Enero 2026', en: 'January 2026' },
          credentialUrl: 'https://learn.microsoft.com/api/credentials/share/es-es/FernandoPrada-9858/17C0975530FC28BB?sharingId',
          featured: true
      },
      {
          id: 'nlp-azure',
          name: 'NLP with Azure AI Language',
          issuer: 'Microsoft Applied Skills',
          date: { es: 'Enero 2026', en: 'January 2026' },
          credentialUrl: 'https://learn.microsoft.com/api/credentials/share/es-es/FernandoPrada-9858/86A8D579E658AA8F?sharingId',
          featured: false
      },
      {
          id: 'ai-900',
          name: 'Azure AI Fundamentals',
          issuer: 'Microsoft',
          date: { es: 'Julio 2025', en: 'July 2025' },
          featured: false
      },
      {
          id: 'devoteam-ai3',
          name: 'AI Engineer Level 3',
          issuer: 'Devoteam',
          date: { es: 'Diciembre 2025', en: 'December 2025' },
          featured: false
      }
  ];
  ```

- [ ] **Step 3: Add the `journey.present` i18n key.** In `es.ts` journey block, change:
  ```ts
      period: 'Periodo'
  ```
  to:
  ```ts
      period: 'Periodo',
      present: 'Actualidad'
  ```
  In `en.ts`, change `    period: 'Period'` to:
  ```ts
      period: 'Period',
      present: 'Present'
  ```

- [ ] **Step 4: Update `Journey.tsx`.** Replace lines 10–11:
  ```tsx
  import { SectionTitle } from '../ui';
  import { experiences } from '../../data/portfolio';
  ```
  with:
  ```tsx
  import { SectionTitle } from '../ui';
  import { useLocalized } from '../../hooks';
  import { experiences } from '../../data/portfolio';
  ```
  Replace line 17 `    const { t } = useTranslation();` with:
  ```tsx
      const { t, i18n } = useTranslation();
      const localized = useLocalized();

      const formatMonthYear = (date: Date): string => {
          const formatted = new Intl.DateTimeFormat(i18n.language, {
              month: 'long',
              year: 'numeric'
          }).format(date);
          return formatted.charAt(0).toUpperCase() + formatted.slice(1);
      };
  ```
  Replace the card map (lines 74–85, up to and including the description paragraph):
  ```tsx
                      {experiences.map((exp) => {
                          const year = exp.period.split(' ').pop() ?? '';
                          return (
                              <div key={exp.id} className="journey__card">
                                  <span className="journey__year">{year}</span>

                                  <span className="journey__period">{exp.period}</span>
                                  <h3 className="journey__role">{exp.role}</h3>
                                  <h4 className="journey__company">{exp.company}</h4>

                                  <p className="journey__description">{exp.description}</p>
  ```
  with:
  ```tsx
                      {experiences.map((exp) => {
                          const year = exp.endDate
                              ? String(exp.endDate.getFullYear())
                              : t('journey.present');
                          const period = `${formatMonthYear(exp.startDate)} - ${
                              exp.endDate ? formatMonthYear(exp.endDate) : t('journey.present')
                          }`;
                          return (
                              <div key={exp.id} className="journey__card">
                                  <span className="journey__year">{year}</span>

                                  <span className="journey__period">{period}</span>
                                  <h3 className="journey__role">{localized(exp.role)}</h3>
                                  <h4 className="journey__company">{exp.company}</h4>

                                  <p className="journey__description">{localized(exp.description)}</p>
  ```
  (Do not touch the `useEffect` GSAP block — Track E owns it.)

- [ ] **Step 5: Update `Projects.tsx`.** Replace lines 7–9 imports:
  ```tsx
  import { SectionTitle, Button, ChatDemo, HoverCard } from '../ui';
  import { useScrollAnimation } from '../../hooks';
  import { projects } from '../../data/portfolio';
  ```
  with:
  ```tsx
  import { SectionTitle, Button, ChatDemo, HoverCard } from '../ui';
  import { useScrollAnimation, useLocalized } from '../../hooks';
  import { projects } from '../../data/portfolio';
  ```
  Delete the whole `chatConfigs` block (lines 12–41, from `// Chat configurations for each project` through the closing `};`).
  After `const projectsRef = useScrollAnimation<HTMLDivElement>();` add:
  ```tsx
      const localized = useLocalized();
  ```
  Replace:
  ```tsx
                          const chatConfig = chatConfigs[project.id];
                          const hasDemo = Boolean(chatConfig);
  ```
  with:
  ```tsx
                          const demo = project.demo;
                          const hasDemo = Boolean(demo);
  ```
  Replace `<p className="project-card__tagline">{project.tagline}</p>` with `<p className="project-card__tagline">{localized(project.tagline)}</p>` (featured card, line 97).
  Replace `<p className="case-study__text">{project.problem}</p>` with `<p className="case-study__text">{localized(project.problem)}</p>`.
  Replace `<p className="case-study__text">{project.approach}</p>` with `<p className="case-study__text">{project.approach ? localized(project.approach) : null}</p>`.
  Replace `<span>{item}</span>` (impact list, line 124) with `<span>{localized(item)}</span>`.
  Replace `<p className="case-study__text case-study__text--small">{project.role}</p>` with `<p className="case-study__text case-study__text--small">{localized(project.role)}</p>`.
  Replace:
  ```tsx
                                      <p className="project-card__description">
                                          {project.longDescription || project.description}
                                      </p>
  ```
  with:
  ```tsx
                                      <p className="project-card__description">
                                          {localized(project.longDescription ?? project.description)}
                                      </p>
  ```
  Replace the demo block:
  ```tsx
                              {hasDemo && chatConfig && (
                                  <div className="project-card__demo">
                                      <ChatDemo
                                          appId={project.id}
                                          appName={project.name}
                                          appIcon={chatConfig.icon}
                                          appTagline={project.tagline}
                                          appUrl={project.liveUrl || '#'}
                                          apiUrl={chatConfig.apiUrl}
                                          exampleQuestions={chatConfig.exampleQuestions}
                                          welcomeMessage={chatConfig.welcomeMessage}
                                      />
                                  </div>
                              )}
  ```
  with:
  ```tsx
                              {demo && (
                                  <div className="project-card__demo">
                                      <ChatDemo
                                          appId={project.id}
                                          appName={project.name}
                                          appIcon={demo.icon}
                                          appTagline={localized(project.tagline)}
                                          appUrl={project.liveUrl || '#'}
                                          apiUrl={demo.apiUrl}
                                          exampleQuestions={demo.exampleQuestions.map(localized)}
                                          welcomeMessage={localized(demo.welcome)}
                                      />
                                  </div>
                              )}
  ```
  In the "Other Projects" cards, replace `<p className="project-card__tagline">{project.tagline}</p>` with `<p className="project-card__tagline">{localized(project.tagline)}</p>` and `<p className="project-card__description">{project.description}</p>` with `<p className="project-card__description">{localized(project.description)}</p>`.

- [ ] **Step 6: Update `About.tsx`.** Replace line 10:
  ```tsx
  import { useScrollAnimation } from '../../hooks';
  ```
  with:
  ```tsx
  import { useScrollAnimation, useLocalized } from '../../hooks';
  ```
  After `const { t } = useTranslation();` (line 29) add:
  ```tsx
      const localized = useLocalized();
  ```
  Replace (line 123):
  ```tsx
                                      <span className="about__certification-issuer">{featuredCert.issuer} &bull; {featuredCert.date}</span>
  ```
  with:
  ```tsx
                                      <span className="about__certification-issuer">{featuredCert.issuer} &bull; {localized(featuredCert.date)}</span>
  ```

- [ ] **Step 7: Build + verify.** `npm run build` — clean. `npm run dev`, switch language to EN via the LanguageSelector and verify: Journey shows "Head of IT Department", period "May 2025 - Present"; Projects case studies in English; Impuestify demo welcome in English; About cert date "December 2025". Switch back to ES: all original Spanish text intact.

- [ ] **Step 8: Commit.**
  ```
  git add src/types/index.ts src/data/portfolio.ts src/components/sections/Journey.tsx src/components/sections/Projects.tsx src/components/sections/About.tsx src/i18n/locales && git commit -m "feat: localized ES/EN data layer for experiences, projects and certifications"
  ```

---

### Task B8: Hardcoded UI strings → i18n

**Files:**
- Modify: `portfolio/src/App.tsx`, `portfolio/src/components/layout/Navbar.tsx` (lines 91, 107), `portfolio/src/components/sections/Hero.tsx` (line 221), `portfolio/src/components/sections/Projects.tsx` (lines 88–90, 147), `portfolio/src/i18n/locales/es.ts`, `en.ts`

**Interfaces:**
- Consumes: existing `projects.production` / `projects.development` keys.
- Produces: new keys `a11y.skipToContent`, `a11y.openMenu`, `a11y.closeMenu`, `a11y.menuOverlay`, `a11y.scrollDown`, `projects.stack`, `projects.archived`. Note: Track C adds `nav.articles` + `articles.*` to the same locale files — keep hunks minimal.

- [ ] **Step 1: Add locale keys.** In `es.ts`, insert after the closing `},` of the `nav` block:
  ```ts
    // Accesibilidad
    a11y: {
      skipToContent: 'Saltar al contenido',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
      menuOverlay: 'Menú de navegación',
      scrollDown: 'Bajar a la siguiente sección'
    },
  ```
  In the `projects` block, change:
  ```ts
      production: 'Producción',
      development: 'Desarrollo',
  ```
  to:
  ```ts
      production: 'Producción',
      development: 'Desarrollo',
      archived: 'Archivado',
      stack: 'Stack',
  ```
  In `en.ts`, insert after the `nav` block:
  ```ts
    // Accessibility
    a11y: {
      skipToContent: 'Skip to content',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      menuOverlay: 'Navigation menu',
      scrollDown: 'Scroll to next section'
    },
  ```
  and change:
  ```ts
      production: 'Production',
      development: 'Development',
  ```
  to:
  ```ts
      production: 'Production',
      development: 'Development',
      archived: 'Archived',
      stack: 'Stack',
  ```

- [ ] **Step 2: App skip-link.** In `App.tsx`, change the react-i18next-free import block — add after `import React, { Suspense, useEffect } from 'react';`:
  ```tsx
  import { useTranslation } from 'react-i18next';
  ```
  Inside the component, add as the first line of the body (before the scroll `useEffect`):
  ```tsx
    const { t } = useTranslation();
  ```
  Replace:
  ```tsx
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
  ```
  with:
  ```tsx
        <a href="#main-content" className="skip-to-content">
          {t('a11y.skipToContent')}
        </a>
  ```

- [ ] **Step 3: Navbar aria-labels.** Replace line 91:
  ```tsx
                          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
  ```
  with:
  ```tsx
                          aria-label={isMenuOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
  ```
  Replace line 107:
  ```tsx
                  aria-label="Navigation menu overlay"
  ```
  with:
  ```tsx
                  aria-label={t('a11y.menuOverlay')}
  ```

- [ ] **Step 4: Hero scroll button.** Replace line 221:
  ```tsx
              <button className="hero__scroll" onClick={handleScrollDown} aria-label="Scroll down">
  ```
  with:
  ```tsx
              <button className="hero__scroll" onClick={handleScrollDown} aria-label={t('a11y.scrollDown')}>
  ```

- [ ] **Step 5: Projects status + Stack heading.** Replace (featured card header, lines 88–90):
  ```tsx
                                          <span className="project-card__status project-card__status--production">
                                              {project.status}
                                          </span>
  ```
  with:
  ```tsx
                                          <span className="project-card__status project-card__status--production">
                                              {t(`projects.${project.status}`)}
                                          </span>
  ```
  Replace line 147:
  ```tsx
                                  <h4 className="project-card__tech-title">Stack</h4>
  ```
  with:
  ```tsx
                                  <h4 className="project-card__tech-title">{t('projects.stack')}</h4>
  ```

- [ ] **Step 6: Build + verify.** `npm run build` — clean. `npm run dev`: in ES the status badge reads "Producción" and hamburger `aria-label` is "Abrir menú" (inspect DOM); in EN they read "Production" / "Open menu".

- [ ] **Step 7: Commit.**
  ```
  git add src/App.tsx src/components/layout/Navbar.tsx src/components/sections/Hero.tsx src/components/sections/Projects.tsx src/i18n/locales && git commit -m "refactor: move hardcoded UI strings to i18n"
  ```

---

### Task B9: Fix useScrollAnimation deps-array bug

**Files:**
- Modify: `portfolio/src/hooks/useScrollAnimation.ts` (lines 26–56 and 67–111)

**Interfaces:**
- Consumes: nothing new.
- Produces: stable-effect `useScrollAnimation` / `useStaggerAnimation`. Bug: both effects list the `options` **object literal** in deps (`[options]`, `[childSelector, options]`); callers pass fresh literals each render, so the effect tears down and rebuilds ScrollTriggers on every re-render. Fix: destructure primitives outside the effect and depend on them. **Leave the `gsap.registerPlugin(ScrollTrigger)` line (line 10) and animation bodies untouched — Track E migrates them to `src/lib/gsap.ts` + `useGSAP`.**

- [ ] **Step 1: Fix `useScrollAnimation`.** Replace lines 26–56:
  ```ts
      useEffect(() => {
          const element = ref.current;
          if (!element) return;

          const {
              start = 'top 80%',
              end = 'bottom 20%',
              scrub = false,
              markers = false,
              once = true
          } = options;

          const ctx = gsap.context(() => {
  ```
  …through…
  ```ts
          return () => ctx.revert();
      }, [options]);
  ```
  with:
  ```ts
      const {
          start = 'top 80%',
          end = 'bottom 20%',
          scrub = false,
          markers = false,
          once = true
      } = options;

      useEffect(() => {
          const element = ref.current;
          if (!element) return;

          const ctx = gsap.context(() => {
              gsap.from(element, {
                  opacity: 0,
                  y: 50,
                  duration: 1,
                  ease: 'power3.out',
                  scrollTrigger: {
                      trigger: element,
                      start,
                      end,
                      scrub,
                      markers,
                      toggleActions: once ? 'play none none none' : 'play reverse play reverse'
                  }
              });
          }, element);

          return () => ctx.revert();
      }, [start, end, scrub, markers, once]);
  ```

- [ ] **Step 2: Fix `useStaggerAnimation` (same bug).** Replace:
  ```ts
      useEffect(() => {
          const element = ref.current;
          if (!element) return;

          const { start = 'top 80%', markers = false } = options;
  ```
  with:
  ```ts
      const { start = 'top 80%', markers = false } = options;

      useEffect(() => {
          const element = ref.current;
          if (!element) return;
  ```
  and replace its closing deps line:
  ```ts
      }, [childSelector, options]);
  ```
  with:
  ```ts
      }, [childSelector, start, markers]);
  ```
  (`useCinematicScroll` already depends on the primitive `[variant]` — no change.)

- [ ] **Step 3: Build + verify.** `npm run build` — clean. `npm run dev`: About section image/text still fade in on scroll; toggle the language selector while About is visible — the elements must NOT re-hide/re-animate (previously each re-render rebuilt the trigger).

- [ ] **Step 4: Commit.**
  ```
  git add src/hooks/useScrollAnimation.ts && git commit -m "fix: stabilize scroll animation hooks deps by destructuring option primitives"
  ```

---

**Track B summary for the orchestrator:**
- Produces locked contracts: `sections`/`SectionDef`/`sectionNumber` (`src/data/sections.ts`, with marked insertion point for Track C's `articles` entry), `ErrorBoundary` (`src/components/ui/ErrorBoundary.tsx`), `LocalizedString` (`src/types/index.ts`), `useLocalized` (`src/hooks/useLocalized.ts`), `Project.demo` typed per contract.
- Deliberate deviation from spec §5: `portfolio/requirements.txt` is KEPT (Vercel's Python runtime installs `api/index.py` deps from the project-root requirements.txt; deleting it breaks FerBot). Flag for user confirmation.
- Files shared with other tracks (minimal hunks kept): `Hero.tsx` (Tracks E + perf), `Journey.tsx`/`Contact.tsx` GSAP effects untouched (Track E), `es.ts`/`en.ts` (Track C adds articles keys), `index.html` untouched (Track D), `gsap.registerPlugin` calls left in place for Track E's `src/lib/gsap.ts` migration.

---

# Track C — Sección Artículos + pipeline RSS

**Dependency order**: C1 → C2 → C3 → C4 can run before Track B lands. C5 → C6 require Track B's `src/data/sections.ts` to exist (C6 adds one entry to it). C7 last.

---

### Task C1: Tipos `Article` y `LocalizedString`

**Files:**
- Modify: `portfolio/src/types/index.ts` (append after line 123, end of file)

**Interfaces:**
- Consumes: nothing.
- Produces: `Article` (consumed by C4 snapshot shape, C6 component, y stamp-seo/prerender de otros tracks) y `LocalizedString` (consumida por Track B `useLocalized`). **Coordinación**: Track B también edita este archivo — este hunk es append-only al final para minimizar conflictos. Si los tipos ya existen (Track B llegó antes), saltar los Steps 1-2 y no duplicar.

- [ ] **Step 1: Añadir los dos tipos al final de `src/types/index.ts`.** El archivo termina hoy así (líneas 115-123):

```ts
export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  badgeUrl?: string;
  featured: boolean;
}
```

Añadir inmediatamente después (final del archivo):

```ts

// =========================================
// Articles Types
// =========================================

export interface Article {
  id: string;
  title: string;
  url: string;
  date: string; // ISO yyyy-mm-dd
  tags: string[];
  excerpt: string;
}

```

(`LocalizedString` NO se añade aquí: con el orden de ejecución B → C, ya existe — la definió B6. Este task solo añade `Article`.)

- [ ] **Step 2: Verificar TypeScript.** En `portfolio/`:

```
npm run build
```

Salida esperada: `tsc -b` sin errores, `vite build` termina con `✓ built in ...` y exit code 0.

- [ ] **Step 3: Commit.**

```
git add src/types/index.ts && git commit -m "feat: Add Article and LocalizedString types"
```

---

### Task C2: Snapshot inicial `articles.json`

**Files:**
- Create: `portfolio/src/data/articles.json`

**Interfaces:**
- Consumes: shape `Article` de C1.
- Produces: `src/data/articles.json` — `Article[]` ordenado por fecha desc. Lo consumen C4 (fallback/merge), C6 (render) y los scripts `stamp-seo.mjs`/`llms.txt` de otros tracks.

- [ ] **Step 1: Crear `portfolio/src/data/articles.json`** con exactamente este contenido (ids = slug de la URL, fechas ISO, excerpts reales en ES):

```json
[
  {
    "id": "project-glasswing-claude-mythos-ciberseguridad-ia",
    "title": "Project Glasswing: Anthropic acaba de soltar una IA que encuentra bugs mejor que los humanos (y no piensa hacerla pública)",
    "url": "https://mstechgeeks.com/project-glasswing-claude-mythos-ciberseguridad-ia/",
    "date": "2026-04-08",
    "tags": ["AI", "Cybersecurity", "Anthropic"],
    "excerpt": "Anthropic presenta Project Glasswing, una IA capaz de encontrar vulnerabilidades mejor que los investigadores humanos. Analizamos qué significa para la ciberseguridad y por qué han decidido no hacerla pública."
  },
  {
    "id": "sistemas-multiagente-protocolo-agent2agent",
    "title": "De los sistemas multiagente al protocolo Agent2Agent (A2A)",
    "url": "https://mstechgeeks.com/sistemas-multiagente-protocolo-agent2agent/",
    "date": "2025-12-01",
    "tags": ["AI", "Architecture", "A2A"],
    "excerpt": "Un recorrido por la evolución de los sistemas multiagente hasta el protocolo Agent2Agent (A2A): cómo agentes de distintos proveedores pueden descubrirse, comunicarse y colaborar entre sí."
  },
  {
    "id": "toon-vs-json-ahorrar-tokens-llms",
    "title": "TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs",
    "url": "https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/",
    "date": "2025-11-19",
    "tags": ["AI", "LLMs", "Optimización"],
    "excerpt": "Comparativa práctica entre TOON y JSON como formato de entrada para LLMs: cuántos tokens ahorra, cuándo compensa usarlo y cómo reducir costes en tus integraciones."
  },
  {
    "id": "arquitectura-de-agentes-con-microsoft-agent-framework",
    "title": "Arquitectura de agentes con Microsoft Agent Framework",
    "url": "https://mstechgeeks.com/arquitectura-de-agentes-con-microsoft-agent-framework/",
    "date": "2025-11-11",
    "tags": ["AI", "Azure", "Agentes"],
    "excerpt": "Guía de arquitectura de agentes con Microsoft Agent Framework: orquestación, herramientas y patrones para construir agentes de IA listos para producción en el ecosistema Azure."
  }
]
```

- [ ] **Step 2: Validar que es JSON parseable.** En `portfolio/`:

```
node -e "const a=require('./src/data/articles.json'); console.log(a.length, a[0].id)"
```

Salida esperada: `4 project-glasswing-claude-mythos-ciberseguridad-ia`

- [ ] **Step 3: Commit.**

```
git add src/data/articles.json && git commit -m "feat: Add committed articles.json snapshot from MSTechGeeks"
```

---

### Task C3: Parser RSS sin dependencias (TDD)

**Files:**
- Create: `portfolio/scripts/lib/rss.test.mjs`
- Create: `portfolio/scripts/lib/rss.mjs`
- Test: `node --test scripts/lib/rss.test.mjs`

**Interfaces:**
- Consumes: nada (Node 20+ built-ins).
- Produces: `parseRss(xml: string): RawItem[]` donde `RawItem = { title, link, creator, pubDate, categories: string[], description }`; `toArticle(item: RawItem): Article`; `stripHtml(html: string): string`. Consumidos por C4.

- [ ] **Step 1: Crear `portfolio/scripts/lib/rss.test.mjs`** (el test PRIMERO — el fixture replica un feed WordPress real: CDATA, acentos, entidades numéricas, multi-categoría):

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRss, toArticle, stripHtml } from './rss.mjs';

const FIXTURE = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>MSTechGeeks</title>
  <link>https://mstechgeeks.com</link>
  <item>
    <title><![CDATA[TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs]]></title>
    <link>https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/</link>
    <dc:creator><![CDATA[nambu89]]></dc:creator>
    <pubDate>Wed, 19 Nov 2025 08:30:00 +0000</pubDate>
    <category><![CDATA[AI]]></category>
    <category><![CDATA[LLMs]]></category>
    <category><![CDATA[Optimización]]></category>
    <guid isPermaLink="false">https://mstechgeeks.com/?p=1234</guid>
    <description><![CDATA[<p>Comparativa pr&#225;ctica entre <strong>TOON</strong> y JSON para reducir costes. [&#8230;]</p>]]></description>
  </item>
  <item>
    <title>Art&#237;culo de otro autor</title>
    <link>https://mstechgeeks.com/articulo-de-otro-autor/</link>
    <dc:creator><![CDATA[otroautor]]></dc:creator>
    <pubDate>Mon, 01 Dec 2025 10:00:00 +0000</pubDate>
    <category><![CDATA[Windows]]></category>
    <description><![CDATA[<p>Contenido de otro autor.</p>]]></description>
  </item>
</channel>
</rss>`;

test('parseRss extracts every <item> block', () => {
  assert.equal(parseRss(FIXTURE).length, 2);
});

test('parseRss unwraps CDATA and keeps accents', () => {
  const [first, second] = parseRss(FIXTURE);
  assert.equal(first.title, 'TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs');
  assert.equal(first.link, 'https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/');
  assert.equal(first.creator, 'nambu89');
  assert.deepEqual(first.categories, ['AI', 'LLMs', 'Optimización']);
  assert.equal(second.creator, 'otroautor');
});

test('stripHtml removes tags and decodes numeric entities', () => {
  assert.equal(stripHtml('<p>pr&#225;ctica <strong>real</strong></p>'), 'práctica real');
});

test('toArticle maps raw item to Article shape', () => {
  const article = toArticle(parseRss(FIXTURE)[0]);
  assert.deepEqual(article, {
    id: 'toon-vs-json-ahorrar-tokens-llms',
    title: 'TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs',
    url: 'https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/',
    date: '2025-11-19',
    tags: ['AI', 'LLMs', 'Optimización'],
    excerpt: 'Comparativa práctica entre TOON y JSON para reducir costes.',
  });
});
```

- [ ] **Step 2: Ejecutar el test y verlo FALLAR.** En `portfolio/`:

```
node --test scripts/lib/rss.test.mjs
```

Salida esperada: error `Cannot find module ... rss.mjs` (o `fail 1`) — confirma que el test corre y aún no hay implementación.

- [ ] **Step 3: Crear `portfolio/scripts/lib/rss.mjs`** con la implementación completa:

```js
/**
 * Minimal WordPress RSS 2.0 parser — zero dependencies.
 * Used by scripts/fetch-articles.mjs at build time.
 */

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, '&');
}

function unwrapCdata(text) {
  const match = text.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
  return match ? match[1] : text;
}

function tagContent(block, tag) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? unwrapCdata(match[1].trim()).trim() : '';
}

function tagContentAll(block, tag) {
  const results = [];
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g');
  let match;
  while ((match = re.exec(block)) !== null) {
    results.push(unwrapCdata(match[1].trim()).trim());
  }
  return results;
}

/** Parse an RSS 2.0 feed into raw item objects (strings as found in the XML). */
export function parseRss(xml) {
  const items = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = re.exec(xml)) !== null) {
    const block = match[1];
    items.push({
      title: tagContent(block, 'title'),
      link: tagContent(block, 'link'),
      creator: tagContent(block, 'dc:creator'),
      pubDate: tagContent(block, 'pubDate'),
      categories: tagContentAll(block, 'category'),
      description: tagContent(block, 'description'),
    });
  }
  return items;
}

/** Strip HTML tags, decode entities and collapse whitespace. */
export function stripHtml(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Map a raw RSS item to the Article shape used by src/data/articles.json. */
export function toArticle(item) {
  const parsed = new Date(item.pubDate);
  const date = Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
  const slug = item.link.replace(/\/+$/, '').split('/').pop() || item.link;
  const excerpt = stripHtml(item.description)
    .replace(/\s*\[…\]\s*$/, '…') // WordPress "[…]" truncation marker
    .replace(/\.…$/, '.'); // avoid ".…" when the excerpt already ends a sentence
  return {
    id: slug,
    title: stripHtml(item.title),
    url: item.link,
    date,
    tags: item.categories,
    excerpt,
  };
}
```

- [ ] **Step 4: Ejecutar el test y verlo PASAR.**

```
node --test scripts/lib/rss.test.mjs
```

Salida esperada: `pass 4`, `fail 0`, exit code 0.

- [ ] **Step 5: Commit.**

```
git add scripts/lib/rss.mjs scripts/lib/rss.test.mjs && git commit -m "feat: Add dependency-free RSS parser with node --test coverage"
```

---

### Task C4: `fetch-articles.mjs` + wiring `prebuild`

**Files:**
- Create: `portfolio/scripts/fetch-articles.mjs`
- Modify: `portfolio/package.json` (líneas 6-11, bloque `scripts`)

**Interfaces:**
- Consumes: `parseRss`, `toArticle` de `scripts/lib/rss.mjs` (C3); `src/data/articles.json` (C2).
- Produces: script `scripts/fetch-articles.mjs` y hook npm `prebuild`. **Coordinación**: el contrato final del `prebuild` es `node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs` — `stamp-seo.mjs` lo crea el track SEO. Aquí se cablea SOLO `fetch-articles` (ver Step 2) para que el build no rompa si `stamp-seo.mjs` aún no existe; el track SEO añade su parte manteniendo `fetch-articles` PRIMERO.

- [ ] **Step 1: Crear `portfolio/scripts/fetch-articles.mjs`** completo:

```js
/**
 * fetch-articles.mjs — build-time snapshot of blog articles (prebuild hook).
 * Fetches https://mstechgeeks.com/feed/ (WordPress RSS 2.0, native fetch, no deps),
 * filters items by author, and REPLACES src/data/articles.json only when the
 * fetch yields >= 1 article. Otherwise the committed snapshot is kept.
 * This script must NEVER fail the build: any error -> console.warn + exit 0.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parseRss, toArticle } from './lib/rss.mjs';

const FEED_URL = 'https://mstechgeeks.com/feed/';
const AUTHOR_PATTERN = /nambu89|fernando\s+prada/i;
const MAX_PAGES = 5; // safety cap for ?paged=N pagination
const WP_PAGE_SIZE = 10; // WordPress default items per feed page
const OUT_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../src/data/articles.json'
);

const normalizeUrl = (url) => url.replace(/\/+$/, '');

async function fetchFeedPage(page) {
  const url = page === 1 ? FEED_URL : `${FEED_URL}?paged=${page}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': 'fernandoprada.com build (articles snapshot)' },
  });
  if (!res.ok) return null; // WordPress returns 404 past the last page
  return res.text();
}

async function readSnapshot() {
  try {
    return JSON.parse(await readFile(OUT_FILE, 'utf8'));
  } catch {
    return [];
  }
}

/**
 * Author filter: use dc:creator when the feed provides it; otherwise fall back
 * to keeping items whose URL is already in the committed snapshot (known author URLs).
 */
function isByAuthor(item, knownUrls) {
  if (item.creator) return AUTHOR_PATTERN.test(item.creator);
  return knownUrls.has(normalizeUrl(item.link));
}

async function main() {
  const snapshot = await readSnapshot();
  const knownUrls = new Set(snapshot.map((a) => normalizeUrl(a.url)));

  const items = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const xml = await fetchFeedPage(page);
    if (!xml) break;
    const pageItems = parseRss(xml);
    if (pageItems.length === 0) break;
    items.push(...pageItems);
    if (pageItems.length < WP_PAGE_SIZE) break; // short page = last page
  }

  const byId = new Map();
  for (const item of items) {
    if (!isByAuthor(item, knownUrls)) continue;
    const article = toArticle(item);
    if (article.id && article.title && article.url && article.date) {
      byId.set(article.id, article);
    }
  }
  const articles = [...byId.values()].sort((a, b) => b.date.localeCompare(a.date));

  if (articles.length === 0) {
    console.warn('[fetch-articles] Feed yielded 0 author articles — keeping existing snapshot.');
    return;
  }

  await writeFile(OUT_FILE, JSON.stringify(articles, null, 2) + '\n', 'utf8');
  console.log(`[fetch-articles] Wrote ${articles.length} articles to src/data/articles.json`);
}

main().catch((err) => {
  console.warn(`[fetch-articles] Skipped, build continues: ${err instanceof Error ? err.message : err}`);
  process.exit(0);
});
```

- [ ] **Step 2: Cablear `prebuild` en `portfolio/package.json`.** Hunk exacto (líneas 6-8):

Antes:

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
```

Después:

```json
  "scripts": {
    "dev": "vite",
    "prebuild": "node scripts/fetch-articles.mjs",
    "build": "tsc -b && vite build",
```

**Nota de coordinación**: si el track SEO ya añadió un `prebuild` con `stamp-seo.mjs`, fusionar en una sola línea: `"prebuild": "node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs"` (fetch-articles primero — stamp-seo lee `articles.json`).

- [ ] **Step 3: Ejecutar el script en vivo.** En `portfolio/`:

```
node scripts/fetch-articles.mjs
```

Salida esperada (una de las dos, ambas exit 0):
- Con red: `[fetch-articles] Wrote N articles to src/data/articles.json` (N ≥ 4).
- Sin red / feed caído: `[fetch-articles] Skipped, build continues: ...` o `...keeping existing snapshot.`

- [ ] **Step 4: Revisar el diff del snapshot.**

```
git diff --stat src/data/articles.json
```

Resultado esperado: sin cambios, o cambios coherentes (excerpts reales del feed reemplazan a los redactados en C2 — revisar que las 4 URLs conocidas siguen presentes con `git diff src/data/articles.json`). Si el feed devolvió datos válidos, incluir el JSON actualizado en el commit.

- [ ] **Step 5: Verificar que el build completo pasa con el hook.**

```
npm run build
```

Salida esperada: primero la línea `[fetch-articles] ...`, después `tsc -b` limpio y `✓ built in ...`, exit 0.

- [ ] **Step 6: Commit.**

```
git add scripts/fetch-articles.mjs package.json src/data/articles.json && git commit -m "feat: Add build-time RSS fetch script with snapshot fallback"
```

---

### Task C5: Claves i18n de Artículos (ES/EN)

**Files:**
- Modify: `portfolio/src/i18n/locales/es.ts` (líneas 3-9 nav; insertar bloque tras línea 72)
- Modify: `portfolio/src/i18n/locales/en.ts` (líneas 3-9 nav; insertar bloque tras línea 72)

**Interfaces:**
- Consumes: nada.
- Produces: claves `nav.articles`, `articles.title`, `articles.subtitle`, `articles.viewAll`, `articles.readArticle` (contrato global; las consumen C6 y el Navbar derivado del registry de Track B). No se añade `articles.number`: los números de sección se derivan del registry.

- [ ] **Step 1: `es.ts` — añadir entrada nav.** Antes (líneas 3-9):

```ts
  nav: {
    about: 'Sobre mí',
    journey: 'Trayectoria',
    projects: 'Proyectos',
    skills: 'Skills',
    contact: 'Contacto'
  },
```

Después:

```ts
  nav: {
    about: 'Sobre mí',
    journey: 'Trayectoria',
    projects: 'Proyectos',
    articles: 'Artículos',
    skills: 'Skills',
    contact: 'Contacto'
  },
```

- [ ] **Step 2: `es.ts` — añadir bloque `articles` entre Projects y Skills.** Antes (líneas 71-75):

```ts
    limitReached: 'Límite alcanzado. Espera 1 minuto o accede a la versión completa.'
  },

  // Skills
  skills: {
```

Después:

```ts
    limitReached: 'Límite alcanzado. Espera 1 minuto o accede a la versión completa.'
  },

  // Articles
  articles: {
    title: 'Artículos',
    subtitle: 'Lo que escribo sobre IA en MSTechGeeks',
    viewAll: 'Ver todos en MSTechGeeks',
    readArticle: 'Leer artículo'
  },

  // Skills
  skills: {
```

- [ ] **Step 3: `en.ts` — añadir entrada nav.** Antes (líneas 3-9):

```ts
  nav: {
    about: 'About',
    journey: 'Journey',
    projects: 'Projects',
    skills: 'Skills',
    contact: 'Contact'
  },
```

Después:

```ts
  nav: {
    about: 'About',
    journey: 'Journey',
    projects: 'Projects',
    articles: 'Articles',
    skills: 'Skills',
    contact: 'Contact'
  },
```

- [ ] **Step 4: `en.ts` — añadir bloque `articles`.** Antes (líneas 71-75):

```ts
    limitReached: 'Limit reached. Wait 1 minute or access the full version.'
  },

  // Skills
  skills: {
```

Después:

```ts
    limitReached: 'Limit reached. Wait 1 minute or access the full version.'
  },

  // Articles
  articles: {
    title: 'Articles',
    subtitle: 'What I write about AI on MSTechGeeks',
    viewAll: 'View all on MSTechGeeks',
    readArticle: 'Read article'
  },

  // Skills
  skills: {
```

- [ ] **Step 5: Verificar.** En `portfolio/`: `npm run build` → exit 0 (los locales no están tipados cruzado, pero el build valida sintaxis).

- [ ] **Step 6: Commit.**

```
git add src/i18n/locales/es.ts src/i18n/locales/en.ts && git commit -m "feat: Add articles i18n keys (ES/EN)"
```

---

### Task C6: Componente `Articles` + CSS + alta en registry

**Files:**
- Create: `portfolio/src/components/sections/Articles.tsx`
- Create: `portfolio/src/components/sections/Articles.css`
- Modify: `portfolio/tsconfig.app.json` (línea 12, bloque "Bundler mode")
- Modify: `portfolio/src/data/sections.ts` (archivo de Track B — UNA línea)

**Interfaces:**
- Consumes: `sections: SectionDef[]` de `src/data/sections.ts` (**Track B — bloqueante**: este task requiere que el registry exista); `Article` (C1); `src/data/articles.json` (C2/C4); claves i18n (C5); `SectionTitle` (`{ number?, title, subtitle?, align? }`) y `useScrollAnimation<T>(): RefObject<T>` existentes.
- Produces: export nombrado `Articles: React.FC` con `<section id="articles">`, cargado lazy vía registry. Número de sección derivado del índice del registry (`String(index + 1).padStart(2, '0')` — contrato global).
- Nota GSAP: NO se importa `gsap` aquí — la animación entra por `useScrollAnimation` (Track E es dueño de los cambios GSAP).

- [ ] **Step 1: Habilitar import de JSON en TypeScript.** En `portfolio/tsconfig.app.json`, antes (líneas 11-13):

```json
    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
```

Después:

```json
    /* Bundler mode */
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
```

- [ ] **Step 2: Crear `portfolio/src/components/sections/Articles.css`** (tokens de `variables.css`; lima solo en interactivo; familia radius 2px como `.project-card__status`; grid 1 col móvil / 2 col ≥768px):

```css
/* =========================================
   Articles Section Styles
   ========================================= */

.articles {
    background: var(--color-bg-primary);
}

.articles__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-lg);
    margin-bottom: var(--space-2xl);
}

@media (min-width: 768px) {
    .articles__grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

.article-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    padding: var(--space-xl);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border);
    border-radius: 2px;
    text-decoration: none;
    transition: border-color var(--duration-normal) var(--ease-out-expo),
        transform var(--duration-normal) var(--ease-out-expo);
}

.article-card:hover {
    border-color: var(--color-accent-electric);
    transform: translateY(-4px);
}

.article-card:focus-visible {
    outline: 2px solid var(--color-accent-electric);
    outline-offset: 2px;
}

.article-card__date {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--color-text-muted);
}

.article-card__title {
    font-family: var(--font-heading);
    font-size: var(--text-xl);
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: var(--color-text-primary);
}

.article-card__excerpt {
    font-size: var(--text-base);
    color: var(--color-text-secondary);
    line-height: 1.6;
    flex-grow: 1;
}

.article-card__tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
}

.article-card__tag {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--color-accent-electric);
    background: rgba(210, 255, 0, 0.08);
    border: 1px solid rgba(210, 255, 0, 0.15);
    padding: var(--space-xs) var(--space-sm);
    border-radius: 2px;
}

.article-card__read {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--color-accent-electric);
}

.articles__footer {
    text-align: center;
}

.articles__view-all {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--color-accent-electric);
    text-decoration: none;
    border-bottom: 1px solid var(--color-accent-electric);
    padding-bottom: 2px;
    transition: color var(--duration-normal) var(--ease-out-expo),
        border-bottom-color var(--duration-normal) var(--ease-out-expo);
}

.articles__view-all:hover {
    color: var(--color-accent-electric-hover);
    border-bottom-color: var(--color-accent-electric-hover);
}
```

Nota: si Track E ya introdujo `--radius-brand`, sustituir los dos `border-radius: 2px` por `border-radius: var(--radius-brand)` (mismo valor).

- [ ] **Step 3: Crear `portfolio/src/components/sections/Articles.tsx`** (mismo patrón que Projects/Skills: `section` + `container` + `SectionTitle` + i18n; fecha con `Intl.DateTimeFormat`; card entera como link):

```tsx
/**
 * Articles Section - Blog articles published on MSTechGeeks
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionTitle } from '../ui';
import { useScrollAnimation } from '../../hooks';
import { sections } from '../../data/sections';
import articlesData from '../../data/articles.json';
import type { Article } from '../../types';
import './Articles.css';

const articles = articlesData as Article[];
const AUTHOR_URL = 'https://mstechgeeks.com/author/nambu89/';

export const Articles: React.FC = () => {
    const { t, i18n } = useTranslation();
    const gridRef = useScrollAnimation<HTMLDivElement>();

    const sectionNumber = String(
        sections.findIndex((s) => s.id === 'articles') + 1
    ).padStart(2, '0');

    const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
        year: 'numeric',
        month: 'long',
    });

    return (
        <section className="articles section" id="articles">
            <div className="container">
                <SectionTitle
                    number={sectionNumber}
                    title={t('articles.title')}
                    subtitle={t('articles.subtitle')}
                />

                <div ref={gridRef} className="articles__grid">
                    {articles.map((article) => (
                        <a
                            key={article.id}
                            className="article-card"
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <time className="article-card__date" dateTime={article.date}>
                                {dateFormatter.format(new Date(`${article.date}T00:00:00`))}
                            </time>
                            <h3 className="article-card__title">{article.title}</h3>
                            <p className="article-card__excerpt">{article.excerpt}</p>
                            <div className="article-card__tags">
                                {article.tags.map((tag) => (
                                    <span key={tag} className="article-card__tag">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <span className="article-card__read" aria-hidden="true">
                                {t('articles.readArticle')} ↗
                            </span>
                        </a>
                    ))}
                </div>

                <div className="articles__footer">
                    <a
                        className="articles__view-all"
                        href={AUTHOR_URL}
                        target="_blank"
                        rel="me noopener noreferrer"
                    >
                        {t('articles.viewAll')} ↗
                    </a>
                </div>
            </div>
        </section>
    );
};
```

(`new Date(\`${article.date}T00:00:00\`)` parsea en zona local — evita que `2025-12-01` se muestre como noviembre en timezones al oeste de UTC. No hay ciclo de imports: `sections.ts` solo referencia este archivo vía `import()` dinámico dentro de `lazy()`.)

- [ ] **Step 4: Dar de alta la sección en el registry de Track B.** En `portfolio/src/data/sections.ts`, insertar UNA línea entre la entrada `projects` y la entrada `skills` del array `sections` (hunk mínimo — archivo propiedad de Track B):

```ts
  { id: 'articles', i18nKey: 'nav.articles', Component: lazy(() => import('../components/sections/Articles').then(m => ({ default: m.Articles }))) },
```

Regla de coordinación: copiar EXACTAMENTE el formato de las entradas hermanas ya presentes (si Track B usa `i18nKey: 'about'` en vez de `'nav.about'`, usar aquí `'articles'`). El invariante innegociable: una sola entrada, `id: 'articles'`, posicionada entre `projects` y `skills` — así el orden queda about, journey, projects, articles, skills, contact y los números derivados pasan a 01-06.

- [ ] **Step 5: Build.** En `portfolio/`:

```
npm run build
```

Salida esperada: `tsc -b` sin errores (strict + verbatimModuleSyntax OK), `✓ built in ...`, y en el listado de chunks de Vite aparece un chunk `Articles-*.js`.

- [ ] **Step 6: Comprobación manual.** `npm run dev`, abrir `http://localhost:5173`:
  - Entre Proyectos y Skills aparece la sección "Artículos" con número `04` (y Skills/Contacto pasan a `05`/`06` vía registry).
  - 4 cards; a 375px de ancho 1 columna, a ≥768px 2 columnas.
  - Click en una card abre el artículo en pestaña nueva; hover pinta el borde lima.
  - CTA "Ver todos en MSTechGeeks" enlaza a `https://mstechgeeks.com/author/nambu89/` (inspeccionar: `rel="me noopener noreferrer"`).
  - Cambiar idioma a EN: título "Articles", CTA "View all on MSTechGeeks", fecha "November 2025" (en ES: "noviembre de 2025"). El navbar muestra "Artículos"/"Articles" (derivado del registry, Track B).

- [ ] **Step 7: Commit.**

```
git add src/components/sections/Articles.tsx src/components/sections/Articles.css src/data/sections.ts tsconfig.app.json && git commit -m "feat: Add Articles section between Projects and Skills"
```

---

### Task C7: Cobertura QA del script Playwright existente

**Files:**
- Modify: `portfolio/qa-visual-test.mjs` (línea 11)

**Interfaces:**
- Consumes: `<section id="articles">` (C6).
- Produces: screenshot + check de existencia `#articles` en el QA visual. (Checks de contenido prerendered y JSON-LD quedan para el track de verificación global.)

- [ ] **Step 1: Añadir `articles` al array de secciones.** Antes (línea 11):

```js
const SECTIONS = ['hero', 'about', 'journey', 'projects', 'skills', 'contact'];
```

Después:

```js
const SECTIONS = ['hero', 'about', 'journey', 'projects', 'articles', 'skills', 'contact'];
```

- [ ] **Step 2: Ejecutar el QA visual.** En `portfolio/`, terminal 1:

```
npx vite --port 5199
```

Terminal 2:

```
node qa-visual-test.mjs
```

Salida esperada: en `=== SECTION VISIBILITY ===` la línea `#articles: EXISTS`, y ficheros `qa-screenshots/*-articles.png` generados para los 4 viewports. Revisar en `mobile-375-articles.png` (1 col) y `desktop-1440-articles.png` (2 col) que las cards no desbordan.

- [ ] **Step 3: Build final del track.**

```
npm run build
```

Salida esperada: `[fetch-articles] ...` + `tsc -b` limpio + `✓ built in ...`, exit 0.

- [ ] **Step 4: Commit.**

```
git add qa-visual-test.mjs && git commit -m "chore: Cover articles section in Playwright QA script"
```

---

# Track D — SEO / AI discoverability

**Track dependencies (read first):**
- Consumes `portfolio/src/data/articles.json` (`Article[]`: `{ id, title, url, date, tags, excerpt }`) — created by Track C. Tasks D1–D9 work without it (graceful skip); D10 (package.json wiring) and D11 (full verification) require Track C's `scripts/fetch-articles.mjs` and `articles.json` to be merged.
- Prerender waits for `#articles` (Track C component) and benefits from Track E's reduced-motion work (without it the snapshot still contains all DOM text, but some nodes carry `opacity:0` inline styles — acceptable interim state).
- This track owns ALL `portfolio/index.html` edits (including deleting the Google Fonts preconnects on behalf of Track F).

---

### Task D1: TDD — write failing tests for the pure stamp helpers

**Files:**
- Create: `portfolio/scripts/lib/stamp.test.mjs`
- Test: `portfolio/scripts/lib/stamp.test.mjs`

**Interfaces:**
- Consumes: `Article` shape from the global contract (`{ id, title, url, date, tags, excerpt }`).
- Produces: the test spec for `scripts/lib/stamp.mjs` exports: `buildArticlesJsonLd(articles)`, `replaceBetweenMarkers(html, start, end, content)`, `buildLlmsArticlesSection(articles)`, plus helpers `replaceMarkdownSection`, `upsertLastUpdated`, `stampSitemapLastmod`, `stampDateModified`.

- [ ] **Step 1: Create the directory and test file.** Create `portfolio/scripts/lib/stamp.test.mjs` with exactly:

```js
/**
 * Unit tests for scripts/lib/stamp.mjs (pure functions, no I/O).
 * Run: node --test scripts/lib/stamp.test.mjs  (from portfolio/)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    buildArticlesJsonLd,
    replaceBetweenMarkers,
    buildLlmsArticlesSection,
    replaceMarkdownSection,
    upsertLastUpdated,
    stampSitemapLastmod,
    stampDateModified
} from './stamp.mjs';

const articles = [
    { id: 'a1', title: 'First "quoted" article', url: 'https://mstechgeeks.com/a1/', date: '2026-04-08', tags: ['AI'], excerpt: 'Excerpt one.' },
    { id: 'a2', title: 'Second article', url: 'https://mstechgeeks.com/a2/', date: '2025-12-01', tags: ['A2A'], excerpt: 'Excerpt two.' }
];

const START = '<!-- ARTICLES-JSONLD:START -->';
const END = '<!-- ARTICLES-JSONLD:END -->';

test('buildArticlesJsonLd wraps a parseable ItemList in a script tag', () => {
    const out = buildArticlesJsonLd(articles);
    assert.ok(out.startsWith('<script type="application/ld+json">'));
    assert.ok(out.endsWith('</script>'));
    const json = JSON.parse(out.slice(out.indexOf('>') + 1, out.lastIndexOf('<')));
    assert.equal(json['@context'], 'https://schema.org');
    assert.equal(json['@type'], 'ItemList');
    assert.equal(json.itemListElement.length, 2);
    const first = json.itemListElement[0];
    assert.equal(first['@type'], 'ListItem');
    assert.equal(first.position, 1);
    assert.equal(first.item['@type'], 'Article');
    assert.equal(first.item.headline, 'First "quoted" article');
    assert.equal(first.item.url, 'https://mstechgeeks.com/a1/');
    assert.equal(first.item.datePublished, '2026-04-08');
    assert.equal(first.item.inLanguage, 'es');
    assert.equal(first.item.author['@id'], 'https://fernandoprada.com/#fernando-prada');
});

test('replaceBetweenMarkers replaces content, keeps markers, is idempotent', () => {
    const html = `<head>\n    ${START}\n    old\n    ${END}\n</head>`;
    const once = replaceBetweenMarkers(html, START, END, 'NEW');
    assert.ok(once.includes('NEW'));
    assert.ok(!once.includes('old'));
    assert.ok(once.includes(START) && once.includes(END));
    assert.equal(replaceBetweenMarkers(once, START, END, 'NEW'), once);
});

test('replaceBetweenMarkers returns input unchanged when markers are missing', () => {
    assert.equal(replaceBetweenMarkers('<head></head>', START, END, 'NEW'), '<head></head>');
});

test('buildLlmsArticlesSection lists author page and one line per article', () => {
    const out = buildLlmsArticlesSection(articles);
    assert.ok(out.startsWith('## Articles'));
    assert.ok(out.includes('https://mstechgeeks.com/author/nambu89/'));
    assert.equal(out.split('\n').filter((l) => l.startsWith('- [')).length, 2);
    assert.ok(out.includes('(2026-04-08): Excerpt one.'));
});

test('replaceMarkdownSection replaces an existing section idempotently', () => {
    const md = '# T\n\n## Articles\n\n- old line\n\n## Certifications\n\n- cert\n';
    const section = '## Articles\n\n- new line';
    const once = replaceMarkdownSection(md, '## Articles', section);
    assert.ok(once.includes('- new line'));
    assert.ok(!once.includes('- old line'));
    assert.ok(once.includes('## Certifications'));
    assert.equal(replaceMarkdownSection(once, '## Articles', section), once);
});

test('replaceMarkdownSection inserts before ## Certifications when missing', () => {
    const md = '# T\n\n## Certifications\n\n- cert\n';
    const out = replaceMarkdownSection(md, '## Articles', '## Articles\n\n- new line');
    assert.ok(out.indexOf('## Articles') !== -1);
    assert.ok(out.indexOf('## Articles') < out.indexOf('## Certifications'));
});

test('upsertLastUpdated appends when absent and replaces when present', () => {
    const appended = upsertLastUpdated('# T\n', '2026-07-11');
    assert.ok(appended.includes('# Last updated: 2026-07-11'));
    const replaced = upsertLastUpdated(appended, '2026-07-12');
    assert.ok(replaced.includes('# Last updated: 2026-07-12'));
    assert.ok(!replaced.includes('2026-07-11'));
});

test('stampSitemapLastmod stamps every lastmod tag', () => {
    const xml = '<url><lastmod>2020-01-01</lastmod></url><url><lastmod>2021-01-01</lastmod></url>';
    const out = stampSitemapLastmod(xml, '2026-07-11');
    assert.equal((out.match(/<lastmod>2026-07-11<\/lastmod>/g) || []).length, 2);
});

test('stampDateModified stamps dateModified and leaves dateCreated alone', () => {
    const html = '"dateCreated": "2025-01-01",\n          "dateModified": "2026-03-09",';
    const out = stampDateModified(html, '2026-07-11');
    assert.ok(out.includes('"dateModified": "2026-07-11"'));
    assert.ok(out.includes('"dateCreated": "2025-01-01"'));
});
```

- [ ] **Step 2: Run the tests and confirm they fail (module does not exist yet).** In `portfolio/`:

```
node --test scripts/lib/stamp.test.mjs
```

Expected output: a failing run containing `Cannot find module` (ERR_MODULE_NOT_FOUND for `./stamp.mjs`) and `fail 1` (the whole file fails to load). This is the TDD red state.

- [ ] **Step 3: Commit.**

```
git add scripts/lib/stamp.test.mjs && git commit -m "test: Add failing unit tests for SEO stamp helpers (TDD red)"
```

---

### Task D2: Implement `scripts/lib/stamp.mjs` (pure functions, green tests)

**Files:**
- Create: `portfolio/scripts/lib/stamp.mjs`
- Test: `portfolio/scripts/lib/stamp.test.mjs` (from D1)

**Interfaces:**
- Produces: `buildArticlesJsonLd(articles): string`, `replaceBetweenMarkers(html, start, end, content): string`, `buildLlmsArticlesSection(articles): string` (contract names), plus `replaceMarkdownSection(md, heading, section): string`, `upsertLastUpdated(md, isoDate): string`, `stampSitemapLastmod(xml, isoDate): string`, `stampDateModified(html, isoDate): string`, and constants `PERSON_ID`, `AUTHOR_PAGE_URL`. Consumed by D4 (`stamp-seo.mjs`).

- [ ] **Step 1: Create `portfolio/scripts/lib/stamp.mjs`** with exactly:

```js
/**
 * Pure helpers for scripts/stamp-seo.mjs. No I/O here — everything is
 * unit-tested with `node --test scripts/lib/stamp.test.mjs`.
 * All functions are idempotent: applying them twice yields the same output.
 */

export const PERSON_ID = 'https://fernandoprada.com/#fernando-prada';
export const AUTHOR_PAGE_URL = 'https://mstechgeeks.com/author/nambu89/';

/**
 * Build the <script type="application/ld+json"> ItemList block for the
 * given articles (schema.org ItemList of ListItem > Article).
 */
export function buildArticlesJsonLd(articles) {
    const data = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Articles by Fernando Prada',
        itemListElement: articles.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'Article',
                headline: a.title,
                url: a.url,
                datePublished: a.date,
                inLanguage: 'es',
                author: { '@id': PERSON_ID }
            }
        }))
    };
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

/**
 * Replace everything between startMarker and endMarker (markers kept).
 * Returns the input unchanged if either marker is missing.
 */
export function replaceBetweenMarkers(text, startMarker, endMarker, content) {
    const startIdx = text.indexOf(startMarker);
    const endIdx = text.indexOf(endMarker);
    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return text;
    return (
        text.slice(0, startIdx + startMarker.length) +
        '\n' + content + '\n    ' +
        text.slice(endIdx)
    );
}

/** Markdown "## Articles" section: author page intro + one line per article. */
export function buildLlmsArticlesSection(articles) {
    const lines = articles.map((a) => `- [${a.title}](${a.url}) (${a.date}): ${a.excerpt}`);
    return [
        '## Articles',
        '',
        `Technical articles in Spanish published on [MSTechGeeks](${AUTHOR_PAGE_URL}):`,
        '',
        ...lines
    ].join('\n');
}

/**
 * Replace the markdown section that starts at `heading` (up to the next
 * "## " heading or EOF). If absent, insert it before "## Certifications",
 * or append at the end if that anchor is missing too.
 */
export function replaceMarkdownSection(md, heading, section) {
    const lines = md.split('\n');
    const start = lines.findIndex((l) => l.trim() === heading);
    if (start === -1) {
        const anchor = lines.findIndex((l) => l.trim() === '## Certifications');
        if (anchor === -1) return md.trimEnd() + '\n\n' + section + '\n';
        lines.splice(anchor, 0, ...section.split('\n'), '');
        return lines.join('\n');
    }
    let end = start + 1;
    while (end < lines.length && !lines[end].startsWith('## ')) end++;
    lines.splice(start, end - start, ...section.split('\n'), '');
    return lines.join('\n');
}

/** Replace the "# Last updated: yyyy-mm-dd" line, or append it at EOF. */
export function upsertLastUpdated(md, isoDate) {
    const line = `# Last updated: ${isoDate}`;
    const re = /^# Last updated: \d{4}-\d{2}-\d{2}$/m;
    if (re.test(md)) return md.replace(re, line);
    return md.trimEnd() + '\n\n' + line + '\n';
}

/** Stamp every <lastmod> in the sitemap with isoDate. */
export function stampSitemapLastmod(xml, isoDate) {
    return xml.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${isoDate}</lastmod>`);
}

/** Stamp the (single) "dateModified" value in index.html JSON-LD. */
export function stampDateModified(html, isoDate) {
    return html.replace(/"dateModified":\s*"[^"]*"/, `"dateModified": "${isoDate}"`);
}
```

- [ ] **Step 2: Run the tests — all green.** In `portfolio/`:

```
node --test scripts/lib/stamp.test.mjs
```

Expected output ends with: `# pass 9`, `# fail 0`.

- [ ] **Step 3: Commit.**

```
git add scripts/lib/stamp.mjs && git commit -m "feat: Add pure SEO stamp helpers (JSON-LD ItemList, marker/section replace)"
```

---

### Task D3: `index.html` overhaul (entity, credentials, markers, link hygiene)

**Files:**
- Modify: `portfolio/index.html` (lines 17, 25–26, 42–53, 63–64, 68, 74, 104–116, 129, 132, 140, 149, 154)

**Interfaces:**
- Consumes: cert names from `public/llms.txt` lines 49–53; profile URLs from `src/data/portfolio.ts` lines 33/39.
- Produces: `<!-- ARTICLES-JSONLD:START -->` / `<!-- ARTICLES-JSONLD:END -->` markers (consumed by D4) and absolute Person `@id` `https://fernandoprada.com/#fernando-prada`.
- Coordination: this track owns all `index.html` edits; the Google Fonts preconnect deletion here unblocks Track F (self-hosted fonts).

- [ ] **Step 1: Delete meta keywords.** In `portfolio/index.html` remove line 17 entirely:

Old:
```html
    <meta name="keywords" content="Fernando Prada, AI Architect, Tech Lead, Devoteam, Spain, multi-agent systems, RAG, Azure OpenAI, LangChain, FastAPI, React, Impuestify, OpoGuardia" />
```
New: (line deleted)

- [ ] **Step 2: Canonicalize og:url and extend og:image.** Replace lines 25–26:

Old:
```html
    <meta property="og:url" content="https://fernandoprada.com" />
    <meta property="og:image" content="https://fernandoprada.com/og-image.jpg" />
```
New:
```html
    <meta property="og:url" content="https://fernandoprada.com/" />
    <meta property="og:image" content="https://fernandoprada.com/og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Fernando Prada — AI Architect & Tech Lead" />
```

- [ ] **Step 3: Replace canonical + hreflang block with canonical + identity + manifest links.** Replace lines 42–46:

Old:
```html
    <!-- Canonical + hreflang -->
    <link rel="canonical" href="https://fernandoprada.com" />
    <link rel="alternate" hreflang="es" href="https://fernandoprada.com" />
    <link rel="alternate" hreflang="en" href="https://fernandoprada.com?lang=en" />
    <link rel="alternate" hreflang="x-default" href="https://fernandoprada.com" />
```
New:
```html
    <!-- Canonical -->
    <link rel="canonical" href="https://fernandoprada.com/" />

    <!-- Identity verification (rel=me) -->
    <link rel="me" href="https://www.linkedin.com/in/fernandopradagorge/" />
    <link rel="me" href="https://github.com/Nambu89" />
    <link rel="me" href="https://mstechgeeks.com/author/nambu89/" />

    <!-- PWA manifest -->
    <link rel="manifest" href="/manifest.json" />
```

- [ ] **Step 4: Delete Google Fonts preconnects.** Remove lines 51–53 (now shifted; match by content):

Old:
```html
    <!-- Fonts Preconnect -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
```
New: (three lines deleted — Track F self-hosts fonts via @fontsource)

- [ ] **Step 5: Make Person @id absolute and fix its 5 occurrences.** Apply these exact replacements inside the JSON-LD:

Old (line 64):
```json
          "mainEntity": { "@id": "#fernando-prada" }
```
New:
```json
          "mainEntity": { "@id": "https://fernandoprada.com/#fernando-prada" }
```

Old (line 68):
```json
          "@id": "#fernando-prada",
```
New:
```json
          "@id": "https://fernandoprada.com/#fernando-prada",
```

Old (line 74):
```json
          "url": "https://fernandoprada.com",
```
New:
```json
          "url": "https://fernandoprada.com/",
```

Old (line 132, WebSite):
```json
          "author": { "@id": "#fernando-prada" }
```
New:
```json
          "author": { "@id": "https://fernandoprada.com/#fernando-prada" }
```

Old (lines 140 and 149, both SoftwareApplication nodes — use replace-all for this hunk):
```json
          "author": { "@id": "#fernando-prada" },
```
New:
```json
          "author": { "@id": "https://fernandoprada.com/#fernando-prada" },
```

Old (line 129, WebSite):
```json
          "url": "https://fernandoprada.com",
```
New:
```json
          "url": "https://fernandoprada.com/",
```
(Note: lines 74 and 129 are identical text — replace one at a time by surrounding context: line 74 is preceded by `"description": "AI Architect and Tech Lead...` and line 129 by `"name": "Fernando Prada — AI Architect",`.)

- [ ] **Step 6: Add blog author page to sameAs.** Replace lines 104–108:

Old:
```json
          "sameAs": [
            "https://www.linkedin.com/in/fernandopradagorge/",
            "https://github.com/Nambu89",
            "https://cal.com/fernando-prada-s6nq1v/30min"
          ],
```
New:
```json
          "sameAs": [
            "https://www.linkedin.com/in/fernandopradagorge/",
            "https://github.com/Nambu89",
            "https://mstechgeeks.com/author/nambu89/",
            "https://cal.com/fernando-prada-s6nq1v/30min"
          ],
```

- [ ] **Step 7: Expand hasCredential to all 5 certifications** (names from `public/llms.txt` lines 49–53). Replace lines 109–116:

Old:
```json
          "hasCredential": [
            {
              "@type": "EducationalOccupationalCredential",
              "name": "Azure AI Engineer Associate",
              "credentialCategory": "certification",
              "recognizedBy": { "@type": "Organization", "name": "Microsoft" }
            }
          ],
```
New:
```json
          "hasCredential": [
            {
              "@type": "EducationalOccupationalCredential",
              "name": "Azure AI Engineer Associate",
              "credentialCategory": "certification",
              "recognizedBy": { "@type": "Organization", "name": "Microsoft" }
            },
            {
              "@type": "EducationalOccupationalCredential",
              "name": "Generative AI with Azure OpenAI & Semantic Kernel",
              "credentialCategory": "certification",
              "recognizedBy": { "@type": "Organization", "name": "Microsoft" }
            },
            {
              "@type": "EducationalOccupationalCredential",
              "name": "NLP with Azure AI Language",
              "credentialCategory": "certification",
              "recognizedBy": { "@type": "Organization", "name": "Microsoft" }
            },
            {
              "@type": "EducationalOccupationalCredential",
              "name": "Azure AI Fundamentals",
              "credentialCategory": "certification",
              "recognizedBy": { "@type": "Organization", "name": "Microsoft" }
            },
            {
              "@type": "EducationalOccupationalCredential",
              "name": "AI Engineer Level 3",
              "credentialCategory": "certification",
              "recognizedBy": { "@type": "Organization", "name": "Devoteam" }
            }
          ],
```

- [ ] **Step 8: Insert the ARTICLES-JSONLD markers** after the existing JSON-LD script. Replace lines 154–155:

Old:
```html
    </script>
  </head>
```
New:
```html
    </script>

    <!-- Articles ItemList JSON-LD — stamped at build time by scripts/stamp-seo.mjs -->
    <!-- ARTICLES-JSONLD:START -->
    <!-- ARTICLES-JSONLD:END -->
  </head>
```

- [ ] **Step 9: Verify JSON-LD still parses and build passes.** In `portfolio/`:

```
node -e "const h=require('fs').readFileSync('index.html','utf8'); const re=/<script type=.application.ld.json.>([^]*?)<\/script>/g; let m,n=0; while(m=re.exec(h)){JSON.parse(m[1]);n++} console.log(n+' JSON-LD blocks parsed OK')"
npm run build
```

Expected: `1 JSON-LD blocks parsed OK`, then build finishes with `✓ built in ...` and no TypeScript errors.

- [ ] **Step 10: Commit.**

```
git add index.html && git commit -m "feat: SEO entity overhaul in index.html (absolute @id, 5 certs, rel=me, JSON-LD markers)"
```

---

### Task D4: Create `scripts/stamp-seo.mjs` (build-time stamping, never fails)

**Files:**
- Create: `portfolio/scripts/stamp-seo.mjs`
- Modify: (writes at runtime) `portfolio/index.html`, `portfolio/public/sitemap.xml`, `portfolio/public/llms.txt`

**Interfaces:**
- Consumes: all exports of `scripts/lib/stamp.mjs` (D2); markers in `index.html` (D3); `src/data/articles.json` (Track C — script skips gracefully if absent).
- Produces: stamped `index.html` (ItemList between markers + `dateModified`), `public/sitemap.xml` (`<lastmod>`), `public/llms.txt` (`# Last updated:` line + `## Articles` section). Wired into `prebuild` in D10.

- [ ] **Step 1: Create `portfolio/scripts/stamp-seo.mjs`** with exactly:

```js
#!/usr/bin/env node
/**
 * stamp-seo.mjs — prebuild step (runs after fetch-articles.mjs).
 * Reads src/data/articles.json + today's date and stamps:
 *   1. index.html   — Articles ItemList JSON-LD between the
 *                     ARTICLES-JSONLD:START/END markers + ProfilePage dateModified
 *   2. public/sitemap.xml — <lastmod>
 *   3. public/llms.txt    — "# Last updated:" line + regenerated "## Articles" section
 * Idempotent: re-running on the same day produces byte-identical files.
 * NEVER fails the build: any error -> console.warn + exit 0.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    buildArticlesJsonLd,
    replaceBetweenMarkers,
    buildLlmsArticlesSection,
    replaceMarkdownSection,
    upsertLastUpdated,
    stampSitemapLastmod,
    stampDateModified
} from './lib/stamp.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- ARTICLES-JSONLD:START -->';
const END = '<!-- ARTICLES-JSONLD:END -->';

try {
    const articles = JSON.parse(readFileSync(resolve(ROOT, 'src/data/articles.json'), 'utf8'));
    if (!Array.isArray(articles) || articles.length === 0) {
        throw new Error('src/data/articles.json is empty or not an array');
    }
    const today = new Date().toISOString().slice(0, 10);

    const indexPath = resolve(ROOT, 'index.html');
    let html = readFileSync(indexPath, 'utf8');
    html = replaceBetweenMarkers(html, START, END, buildArticlesJsonLd(articles));
    html = stampDateModified(html, today);
    writeFileSync(indexPath, html);

    const sitemapPath = resolve(ROOT, 'public/sitemap.xml');
    writeFileSync(sitemapPath, stampSitemapLastmod(readFileSync(sitemapPath, 'utf8'), today));

    const llmsPath = resolve(ROOT, 'public/llms.txt');
    let llms = readFileSync(llmsPath, 'utf8');
    llms = replaceMarkdownSection(llms, '## Articles', buildLlmsArticlesSection(articles));
    llms = upsertLastUpdated(llms, today);
    writeFileSync(llmsPath, llms);

    console.log(`[stamp-seo] stamped index.html, sitemap.xml, llms.txt (${today}, ${articles.length} articles)`);
} catch (err) {
    console.warn(`[stamp-seo] skipped: ${err.message}`);
    process.exit(0);
}
```

- [ ] **Step 2: Run it once.** In `portfolio/`:

```
node scripts/stamp-seo.mjs
```

Expected output — one of:
- If Track C's `src/data/articles.json` is not merged yet: `[stamp-seo] skipped: ENOENT: no such file or directory ...` and exit code 0. (Full verification then happens in D11.)
- If it exists: `[stamp-seo] stamped index.html, sitemap.xml, llms.txt (2026-07-11, 4 articles)`.

- [ ] **Step 3: Verify idempotency (only if `articles.json` exists).** In `portfolio/`:

```
node -e "const f=require('fs');const cp=require('child_process');cp.execSync('node scripts/stamp-seo.mjs');const a=f.readFileSync('index.html','utf8')+f.readFileSync('public/llms.txt','utf8')+f.readFileSync('public/sitemap.xml','utf8');cp.execSync('node scripts/stamp-seo.mjs');const b=f.readFileSync('index.html','utf8')+f.readFileSync('public/llms.txt','utf8')+f.readFileSync('public/sitemap.xml','utf8');console.log(a===b?'IDEMPOTENT':'CHANGED ON SECOND RUN')"
```

Expected output: `IDEMPOTENT`.

- [ ] **Step 4: Commit** (include stamped files if they changed):

```
git add scripts/stamp-seo.mjs index.html public/sitemap.xml public/llms.txt && git commit -m "feat: Add stamp-seo build script (articles JSON-LD, sitemap lastmod, llms.txt)"
```

---

### Task D5: Reduce `public/sitemap.xml` to the single canonical URL

**Files:**
- Modify: `portfolio/public/sitemap.xml` (whole file, currently 39 lines)

**Interfaces:**
- Consumes: nothing.
- Produces: single-`<url>` sitemap whose `<lastmod>` D4's script stamps.

- [ ] **Step 1: Replace the entire file content** (currently 6 `<url>` entries, 5 of them hash-fragment URLs that are invalid sitemap entries) with:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://fernandoprada.com/</loc>
    <lastmod>2026-07-11</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```

- [ ] **Step 2: Verify it stays valid after stamping.** In `portfolio/`:

```
node scripts/stamp-seo.mjs
node -e "const s=require('fs').readFileSync('public/sitemap.xml','utf8'); console.log('urls:', (s.match(/<loc>/g)||[]).length, '| lastmod:', s.match(/<lastmod>([^<]*)</)[1])"
```

Expected output: `urls: 1 | lastmod: 2026-07-11` (today's date if `articles.json` exists; the committed placeholder date otherwise).

- [ ] **Step 3: Commit.**

```
git add public/sitemap.xml && git commit -m "fix: Sitemap reduced to single canonical URL (hash fragments removed)"
```

---

### Task D6: Allow four more AI crawlers in `public/robots.txt`

**Files:**
- Modify: `portfolio/public/robots.txt` (after line 22, the `anthropic-ai` group)

**Interfaces:**
- Consumes: nothing. Produces: nothing consumed elsewhere.

- [ ] **Step 1: Insert four new groups matching the existing two-line + blank style.** Replace:

Old (lines 21–25):
```
User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /
```
New:
```
User-agent: anthropic-ai
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /
```

- [ ] **Step 2: Add Meta-ExternalFetcher next to its sibling.** Replace:

Old (lines 39–40):
```
User-agent: Meta-ExternalAgent
Allow: /
```
New:
```
User-agent: Meta-ExternalAgent
Allow: /

User-agent: Meta-ExternalFetcher
Allow: /
```

- [ ] **Step 3: Verify.** In `portfolio/`:

```
node -e "const s=require('fs').readFileSync('public/robots.txt','utf8'); ['Claude-SearchBot','Claude-User','Perplexity-User','Meta-ExternalFetcher'].forEach(b=>console.log(b+': '+(s.includes('User-agent: '+b)?'OK':'MISSING')))"
```

Expected output: four lines all ending in `OK`.

- [ ] **Step 4: Commit.**

```
git add public/robots.txt && git commit -m "feat: Allow Claude-SearchBot, Claude-User, Perplexity-User, Meta-ExternalFetcher in robots.txt"
```

---

### Task D7: i18n — `?lang=` querystring detection + localStorage key fix

**Files:**
- Modify: `portfolio/src/i18n/config.ts` (lines 7–24)
- Modify: `portfolio/src/components/ui/LanguageSelector.tsx` (lines 8–12)

**Interfaces:**
- Consumes: `i18next-browser-languagedetector` (already a dependency).
- Produces: shareable `https://fernandoprada.com/?lang=en` links (spec §2 hreflang replacement). Coordination: Track E/B do not touch these two files' language logic.

Bug being fixed: `config.ts` line 16 sets `lng: localStorage.getItem('language') || 'es'` — an explicit `lng` **disables the LanguageDetector entirely**, and the detector's default cache key is `i18nextLng` while `LanguageSelector` writes `language`. Fix: remove `lng`, point the detector at the `language` key, and let it cache automatically.

- [ ] **Step 1: Rewrite the init block in `src/i18n/config.ts`.** Replace lines 7–24:

Old:
```ts
i18n
  .use(LanguageDetector) // Detecta el idioma del navegador
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es }
    },
    fallbackLng: 'es', // Español por defecto
    lng: localStorage.getItem('language') || 'es',
    interpolation: {
      escapeValue: false // React ya escapa por defecto
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    }
  });
```
New:
```ts
i18n
  .use(LanguageDetector) // Detecta el idioma: ?lang= → localStorage → navegador
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es }
    },
    fallbackLng: 'es', // Español por defecto
    interpolation: {
      escapeValue: false // React ya escapa por defecto
    },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'language',
      caches: ['localStorage']
    }
  });
```

- [ ] **Step 2: Drop the now-redundant manual cache write in `LanguageSelector.tsx`** (the detector caches under `language` on every `changeLanguage`). Replace lines 8–12:

Old:
```ts
    const toggleLanguage = () => {
        const newLang = i18n.language === 'es' ? 'en' : 'es';
        i18n.changeLanguage(newLang);
        localStorage.setItem('language', newLang);
    };
```
New:
```ts
    const toggleLanguage = () => {
        const newLang = i18n.language === 'es' ? 'en' : 'es';
        i18n.changeLanguage(newLang); // el detector cachea en localStorage('language')
    };
```

- [ ] **Step 3: Verify.** In `portfolio/`:

```
npm run build
```

Expected: `✓ built in ...`, no TS errors. Then `npm run dev`, open `http://localhost:5173/?lang=en` — the UI renders in English (e.g. Hero role/CTAs in English); open `http://localhost:5173/` in the same tab afterwards — stays English (cached under `language`); click the ES/EN toggle — switches and persists across reload.

- [ ] **Step 4: Commit.**

```
git add src/i18n/config.ts src/components/ui/LanguageSelector.tsx && git commit -m "fix: Enable ?lang= querystring detection and unify i18n localStorage key"
```

---

### Task D8: `rel="me"` on profile links (Button prop + Hero/Contact anchors)

**Files:**
- Modify: `portfolio/src/components/ui/Button.tsx` (lines 9–17, 19–30, 48–59)
- Modify: `portfolio/src/components/sections/Hero.tsx` (line 202)
- Modify: `portfolio/src/components/sections/Contact.tsx` (line 165)

**Interfaces:**
- Produces: `ButtonProps.me?: boolean` (opt-in `rel="me"`).
- Coordination: Track E restyles these buttons/CTAs (CSS + MagneticButton mounting) but does NOT change props; keep these hunks limited to the `rel` attribute and the prop plumbing. Hero/Contact social links are plain `<a>` tags today (Button is only used in Projects.tsx), so the anchors are edited directly.

- [ ] **Step 1: Add the `me` prop to `Button.tsx`.** Replace lines 9–17:

Old:
```ts
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
    href?: string;
    external?: boolean;
}
```
New:
```ts
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
    href?: string;
    external?: boolean;
    /** Adds rel="me" — identity link to a profile owned by the site author */
    me?: boolean;
}
```

- [ ] **Step 2: Destructure and apply it.** Replace lines 19–30:

Old:
```ts
export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    icon,
    iconPosition = 'right',
    fullWidth = false,
    href,
    external = false,
    className = '',
    ...props
}) => {
```
New:
```ts
export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    icon,
    iconPosition = 'right',
    fullWidth = false,
    href,
    external = false,
    me = false,
    className = '',
    ...props
}) => {
```

Then replace the anchor branch (lines 48–59):

Old:
```tsx
    if (href) {
        return (
            <a
                href={href}
                className={classes}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
            >
                {content}
            </a>
        );
    }
```
New:
```tsx
    if (href) {
        const rel = [me && 'me', external && 'noopener noreferrer']
            .filter(Boolean)
            .join(' ') || undefined;
        return (
            <a
                href={href}
                className={classes}
                target={external ? '_blank' : undefined}
                rel={rel}
            >
                {content}
            </a>
        );
    }
```

- [ ] **Step 3: Stamp `rel="me"` on Hero social anchors.** In `Hero.tsx`, replace line 202:

Old:
```tsx
                                    rel="noopener noreferrer"
```
New:
```tsx
                                    rel={link.id === 'email' ? 'noopener noreferrer' : 'me noopener noreferrer'}
```

- [ ] **Step 4: Same in Contact.** In `Contact.tsx`, replace line 165:

Old:
```tsx
                                rel="noopener noreferrer"
```
New:
```tsx
                                rel={link.id === 'email' ? 'noopener noreferrer' : 'me noopener noreferrer'}
```

- [ ] **Step 5: Verify.** In `portfolio/`:

```
npm run build
```

Expected: clean build. Then `npm run dev` and in browser devtools confirm: the LinkedIn and GitHub anchors in Hero (`.hero__social-link`) and Contact (`.contact__social-link`) have `rel="me noopener noreferrer"`, the mail anchor keeps `rel="noopener noreferrer"`.

- [ ] **Step 6: Commit.**

```
git add src/components/ui/Button.tsx src/components/sections/Hero.tsx src/components/sections/Contact.tsx && git commit -m "feat: rel=me identity links on LinkedIn/GitHub (Hero, Contact, Button prop)"
```

---

### Task D9: Create `scripts/prerender.mjs` (postbuild SPA snapshot)

**Files:**
- Create: `portfolio/scripts/prerender.mjs`

**Interfaces:**
- Consumes: `playwright` (existing devDependency), `dist/` output of `vite build`, section ids `#about #journey #projects #articles #skills #contact` (Tracks B/C registry) — `#articles` requires Track C merged; until then the script warns + exits 0 and leaves the SPA shell.
- Produces: prerendered `dist/index.html`. Wired as `postbuild` in D10.

- [ ] **Step 1: Create `portfolio/scripts/prerender.mjs`** with exactly:

```js
#!/usr/bin/env node
/**
 * prerender.mjs — postbuild step. Serves dist/ with `vite preview`, loads the
 * page in headless Chromium (reduced motion, 1440x900), scrolls to mount every
 * lazy section, then snapshots the rendered DOM back into dist/index.html so
 * non-JS crawlers (GPTBot, ClaudeBot, PerplexityBot) see real content.
 *
 * README:
 * - NEVER fails the build: any error -> console.warn + exit 0, dist/index.html
 *   is left as the original SPA shell.
 * - Vercel: the FIRST build on a fresh image downloads Chromium via
 *   `npx playwright install chromium`, so it can take a few minutes longer.
 * - React re-mounts over the prerendered HTML with createRoot (same content,
 *   imperceptible flash) — this is intentional, see design doc §2.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORTS = [4173, 4174, 4175];
const SECTION_SELECTORS = ['#about', '#journey', '#projects', '#articles', '#skills', '#contact'];

function startPreview(port) {
    return spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
        cwd: ROOT,
        shell: true,
        stdio: 'ignore'
    });
}

async function waitForServer(url, timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const res = await fetch(url);
            if (res.ok) return true;
        } catch {
            /* server not up yet */
        }
        await new Promise((r) => setTimeout(r, 500));
    }
    return false;
}

function killTree(child) {
    if (!child || child.killed) return;
    if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
        child.kill('SIGTERM');
    }
}

async function launchChromium() {
    const { chromium } = await import('playwright');
    try {
        return await chromium.launch({ headless: true });
    } catch {
        console.warn('[prerender] chromium launch failed — running `npx playwright install chromium` once...');
        spawnSync('npx', ['playwright', 'install', 'chromium'], { shell: true, stdio: 'inherit' });
        return await chromium.launch({ headless: true }); // second failure -> main catch
    }
}

async function main() {
    const distIndex = resolve(ROOT, 'dist/index.html');
    if (!existsSync(distIndex)) {
        console.warn('[prerender] dist/index.html not found — run vite build first. Skipping.');
        return;
    }

    let preview = null;
    let browser = null;
    try {
        let url = null;
        for (const port of PORTS) {
            const child = startPreview(port);
            const candidate = `http://localhost:${port}/`;
            if (await waitForServer(candidate, 10_000)) {
                preview = child;
                url = candidate;
                break;
            }
            killTree(child); // port busy or failed to boot — try next
        }
        if (!url) {
            console.warn('[prerender] vite preview did not start on any port. Skipping.');
            return;
        }

        browser = await launchChromium();
        const context = await browser.newContext({
            viewport: { width: 1440, height: 900 },
            reducedMotion: 'reduce'
        });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });

        // Scroll through the (growing) document to trigger lazy sections.
        await page.evaluate(async () => {
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            let y = 0;
            while (y < document.body.scrollHeight) {
                y += 600;
                window.scrollTo(0, y);
                await sleep(150);
            }
        });

        for (const selector of SECTION_SELECTORS) {
            await page.waitForSelector(selector, { state: 'attached', timeout: 30_000 });
        }

        await page.evaluate(() => window.scrollTo(0, 0));
        const html = await page.evaluate(() => document.documentElement.outerHTML);
        writeFileSync(distIndex, `<!DOCTYPE html>\n${html}`);
        console.log(`[prerender] dist/index.html snapshot written (${Math.round(html.length / 1024)} KB)`);
    } catch (err) {
        console.warn(`[prerender] skipped, dist/index.html left as SPA shell: ${err.message}`);
    } finally {
        if (browser) await browser.close().catch(() => {});
        killTree(preview);
    }
}

await main();
process.exit(0);
```

- [ ] **Step 2: Smoke-run against the current build.** In `portfolio/`:

```
npm run build
node scripts/prerender.mjs
```

Expected output — one of:
- Before Track C merges (no `#articles` section): `[prerender] skipped, dist/index.html left as SPA shell: page.waitForSelector: Timeout 30000ms exceeded ... #articles`, exit code 0. This proves error handling works.
- After Track C merges: `[prerender] dist/index.html snapshot written (NNN KB)`.

- [ ] **Step 3: Confirm the script never blocks the terminal** (preview server killed): after the run, `npx vite preview --port 4173 --strictPort` must be able to bind port 4173 (start it, see `Local: http://localhost:4173/`, Ctrl+C to stop).

- [ ] **Step 4: Commit.**

```
git add scripts/prerender.mjs && git commit -m "feat: Add postbuild prerender script (Playwright snapshot of dist/index.html)"
```

---

### Task D10: Wire `prebuild`/`postbuild` into `package.json`

**Files:**
- Modify: `portfolio/package.json` (lines 6–11)

**Interfaces:**
- Consumes: `scripts/fetch-articles.mjs` (**Track C — must be merged first**, otherwise `node scripts/fetch-articles.mjs` exits non-zero and breaks `npm run build`), `scripts/stamp-seo.mjs` (D4), `scripts/prerender.mjs` (D9).
- Produces: automatic stamp + prerender on every `npm run build` (Vercel runs npm lifecycle hooks; `vercel.json` untouched).

- [ ] **Step 1: Pre-flight check that all three scripts exist.** In `portfolio/`:

```
node -e "['scripts/fetch-articles.mjs','scripts/stamp-seo.mjs','scripts/prerender.mjs'].forEach(p=>console.log(p+': '+(require('fs').existsSync(p)?'OK':'MISSING')))"
```

Expected output: three lines ending in `OK`. If `fetch-articles.mjs` is `MISSING`, STOP — do this task after Track C lands.

- [ ] **Step 2: Add the two lifecycle scripts.** In `package.json`, replace lines 6–11:

Old:
```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
```
New:
```json
  "scripts": {
    "dev": "vite",
    "prebuild": "node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs",
    "build": "tsc -b && vite build",
    "postbuild": "node scripts/prerender.mjs",
    "lint": "eslint .",
    "preview": "vite preview"
  },
```

- [ ] **Step 3: Verify the lifecycle runs end to end.** In `portfolio/`:

```
npm run build
```

Expected output, in order: `[fetch-articles]` log (or its warn), `[stamp-seo] stamped ...`, `tsc`/`vite build` output ending `✓ built in ...`, then `[prerender] dist/index.html snapshot written (NNN KB)` (or its warn). Exit code 0 in every case.

- [ ] **Step 4: Commit.**

```
git add package.json && git commit -m "chore: Wire prebuild (fetch-articles, stamp-seo) and postbuild (prerender) hooks"
```

---

### Task D11: End-to-end verification of the stamped + prerendered output

**Files:**
- Test: `portfolio/dist/index.html`, `portfolio/dist/llms.txt`, `portfolio/dist/sitemap.xml` (build artifacts, not committed)

**Interfaces:**
- Consumes: everything from D1–D10 + Tracks B/C merged (sections registry with `#articles`).

- [ ] **Step 1: Clean full build.** In `portfolio/`:

```
npm run build
```

Expected: exits 0; last line `[prerender] dist/index.html snapshot written (NNN KB)`.

- [ ] **Step 2: Grep the prerendered HTML for real content.** In `portfolio/`:

```
node -e "const h=require('fs').readFileSync('dist/index.html','utf8'); ['Impuestify','Project Glasswing'].forEach(s=>console.log(s+': '+(h.includes(s)?'FOUND':'MISSING'))); console.log('articles section id: '+(/id=.articles./.test(h)?'FOUND':'MISSING'))"
```

Expected output:
```
Impuestify: FOUND
Project Glasswing: FOUND
articles section id: FOUND
```

- [ ] **Step 3: Validate every JSON-LD block parses.** In `portfolio/`:

```
node -e "const h=require('fs').readFileSync('dist/index.html','utf8'); const re=/<script type=.application.ld.json.>([^]*?)<\/script>/g; let m,n=0; while(m=re.exec(h)){const j=JSON.parse(m[1]);n++;if(j['@type']==='ItemList')console.log('ItemList articles:',j.itemListElement.length)} console.log(n+' JSON-LD blocks parsed OK')"
```

Expected output:
```
ItemList articles: 4
2 JSON-LD blocks parsed OK
```

- [ ] **Step 4: Confirm the date stamps landed in dist.** In `portfolio/`:

```
node -e "const f=require('fs'); console.log(f.readFileSync('dist/llms.txt','utf8').match(/# Last updated: .+/)[0]); console.log('sitemap lastmod:', f.readFileSync('dist/sitemap.xml','utf8').match(/<lastmod>([^<]*)</)[1])"
```

Expected output (today's date):
```
# Last updated: 2026-07-11
sitemap lastmod: 2026-07-11
```

- [ ] **Step 5: Confirm the SPA still hydrates over the prerendered HTML.** Run `npm run preview` and open `http://localhost:4173/` — page shows content immediately (view-source contains section text, not an empty `#root`), then behaves interactively (navbar scroll, FerBot launcher, language toggle). Stop the server.

- [ ] **Step 6: Commit stamped source files if the build re-stamped them.**

```
git add index.html public/llms.txt public/sitemap.xml src/data/articles.json && git commit -m "chore: Refresh stamped SEO artifacts from build"
```

(If `git status` shows nothing to commit, skip — stamping was already current.)

---

### Task D12: Author-side backlink instructions (docs)

**Files:**
- Create: `docs/blog-backlink-instructions.md` (repo root `docs/`, next to `docs/superpowers/`)

**Interfaces:**
- Consumes: Person `@id` `https://fernandoprada.com/#fernando-prada` (D3). Produces: manual action guide for the user (outside this repo).

- [ ] **Step 1: Create `docs/blog-backlink-instructions.md`** with exactly:

```markdown
# Backlink desde MSTechGeeks hacia fernandoprada.com

Acción manual (fuera de este repo) para cerrar el loop de entidad bidireccional:
el portfolio ya enlaza a tu página de autor con `rel="me"` y `sameAs`; falta que
el blog enlace de vuelta.

## 1. Bio de autor (mínimo imprescindible)

En el WordPress de mstechgeeks.com: **Usuarios → Tu perfil**.

- Campo **Web**: `https://fernandoprada.com/`
- Campo **Información biográfica** (sugerencia):

> Fernando Prada es AI Architect & Tech Lead en Devoteam. Escribe sobre sistemas
> multiagente, RAG e IA en producción. Más en
> [fernandoprada.com](https://fernandoprada.com/).

Con esto, la página de autor (https://mstechgeeks.com/author/nambu89/) y la caja
de autor bajo cada artículo enlazarán al portfolio.

## 2. Byline de los artículos

Verifica en el código fuente de cualquier artículo que el nombre del autor
enlaza a la página de autor, y que esta contiene el enlace del punto 1. Si el
theme lo permite, añade el enlace directo a `https://fernandoprada.com/` en la
caja de autor de cada post.

## 3. JSON-LD ideal en el blog (si usas Rank Math / Yoast / snippet propio)

Cada artículo debería declarar este `author` en su `BlogPosting`:

```json
{
  "@type": "BlogPosting",
  "author": {
    "@type": "Person",
    "@id": "https://fernandoprada.com/#fernando-prada",
    "name": "Fernando Prada",
    "url": "https://fernandoprada.com/"
  }
}
```

El `@id` debe ser exactamente `https://fernandoprada.com/#fernando-prada` — es
el identificador de entidad que declara el JSON-LD del portfolio, y usar el
mismo valor en ambos sitios es lo que une las dos presencias para Google y los
crawlers de IA.

## 4. Verificación

1. Abre un artículo → Ver código fuente → busca `fernandoprada.com` (debe aparecer).
2. Pasa la URL del artículo por el Rich Results Test de Google y comprueba que
   el `author.url` apunta a `https://fernandoprada.com/`.
3. En unos días, busca "Fernando Prada mstechgeeks" en Perplexity/ChatGPT y
   comprueba que asocia los artículos con el portfolio.
```

- [ ] **Step 2: Commit** (from `portfolio/`, the file lives one level up):

```
git add ../docs/blog-backlink-instructions.md && git commit -m "docs: Add MSTechGeeks backlink instructions (author bio + BlogPosting JSON-LD)"
```

---

# Track E — Visual + Motion

> Working dir for all `npm`/`node`/`git` commands: `portfolio/`. Palette values in `variables.css` are **never changed** — only where colors are applied. Self-hosted font weights available after Track F: Space Grotesk variable (300–700), Inter variable, JetBrains Mono 400/500/700 — no CSS below requests anything outside that.

---

### Task E1: Central GSAP module (`src/lib/gsap.ts`)

**Files:**
- Create: `portfolio/src/lib/gsap.ts`
- Modify: `portfolio/src/components/sections/Skills.tsx` (lines 7–13), `portfolio/src/components/sections/Journey.tsx` (lines 8–14), `portfolio/src/components/sections/Contact.tsx` (lines 8–14), `portfolio/src/components/ui/ScrollProgress.tsx` (lines 7–11), `portfolio/src/hooks/useScrollAnimation.ts` (lines 7–10)

**Interfaces:**
- Consumes: `gsap` 3.14.2, `@gsap/react` 2.1.2 (both already installed).
- Produces: `portfolio/src/lib/gsap.ts` re-exporting `{ gsap, ScrollTrigger }` — **the only file calling `gsap.registerPlugin`**. All later E-tasks and other tracks import GSAP from here. (Locked global contract.)

- [ ] **Step 1: Create `portfolio/src/lib/gsap.ts`** with this exact content:

```ts
/**
 * Central GSAP module — the ONLY place plugins are registered.
 * Always import { gsap, ScrollTrigger } from this module, never from 'gsap' directly.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, ScrollTrigger };
```

- [ ] **Step 2: Swap imports in `Skills.tsx`.** Replace (lines 7–8 and 13):

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
```
with:
```ts
import { gsap, ScrollTrigger } from '../../lib/gsap';
```
and delete the standalone line:
```ts
gsap.registerPlugin(ScrollTrigger);
```

- [ ] **Step 3: Swap imports in `Journey.tsx`.** Replace (lines 8–9 and 14):

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
```
with:
```ts
import { gsap, ScrollTrigger } from '../../lib/gsap';
```
and delete:
```ts
gsap.registerPlugin(ScrollTrigger);
```

- [ ] **Step 4: Swap imports in `Contact.tsx`.** Replace (lines 8–9 and 14):

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
```
with:
```ts
import { gsap, ScrollTrigger } from '../../lib/gsap';
```
and delete:
```ts
gsap.registerPlugin(ScrollTrigger);
```

- [ ] **Step 5: Swap imports in `ScrollProgress.tsx`.** Replace (lines 7–8 and 11):

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
```
with:
```ts
import { gsap, ScrollTrigger } from '../../lib/gsap';
```
and delete:
```ts
gsap.registerPlugin(ScrollTrigger);
```

- [ ] **Step 6: Swap imports in `useScrollAnimation.ts`.** This file never references the `ScrollTrigger` identifier directly (only the `scrollTrigger` config key), so import gsap alone (TS strict fails on unused imports). Replace (lines 7–8 and 10):

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
```
with:
```ts
import { gsap } from '../lib/gsap';
```

- [ ] **Step 7: Verify single registration point.** Run in `portfolio/`:

```
npx --no-install eslint --version > NUL 2>&1 || echo skip
```
Then grep (any tool): search `registerPlugin` under `portfolio/src` — expected: exactly **one** match, in `src/lib/gsap.ts`.

- [ ] **Step 8: Build.** Run `npm run build` in `portfolio/`. Expected: `tsc -b` passes silently and Vite prints `✓ built in …` with no errors.

- [ ] **Step 9: Commit:**
```
git add src/lib/gsap.ts src/components/sections/Skills.tsx src/components/sections/Journey.tsx src/components/sections/Contact.tsx src/components/ui/ScrollProgress.tsx src/hooks/useScrollAnimation.ts
git commit -m "refactor: centralize gsap plugin registration in src/lib/gsap"
```

---

### Task E2: Hero — `useGSAP` + reduced-motion + a11y

**Files:**
- Modify: `portfolio/src/components/sections/Hero.tsx` (lines 5–8, 57–72, 74–114, 146, 156–158)

**Interfaces:**
- Consumes: `{ gsap } from '../../lib/gsap'` (E1), `useGSAP` from `@gsap/react`.
- Produces: Hero renders final state instantly under `prefers-reduced-motion: reduce` (required by prerender.mjs, Track A/D). `aria-hidden` char spans + `aria-label` h1.
- Coordination: **Track F also edits Hero.tsx** (FloatingOrb deferred mount, lines 13–16 / 213–217). Keep hunks strictly to the ranges below.

- [ ] **Step 1: Update imports.** Replace (lines 5–8):

```tsx
import React, { useEffect, useRef, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '@vercel/analytics';
import gsap from 'gsap';
```
with:
```tsx
import React, { useEffect, useRef, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '@vercel/analytics';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsap';
```
(`useEffect` stays — the spotlight effect keeps using it.)

- [ ] **Step 2: Hide char spans from screen readers.** In `SplitChars` (lines 62–69), replace:

```tsx
            <span
                key={i}
                className={className}
                style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : undefined }}
            >
```
with:
```tsx
            <span
                key={i}
                className={className}
                aria-hidden="true"
                style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : undefined }}
            >
```

- [ ] **Step 3: Add a scope ref.** After line 76 (`const spotlightRef = useRef<HTMLDivElement>(null);`), the ref list starts. Add one more ref at the top of the list:

```tsx
    const heroRef = useRef<HTMLElement>(null);
```

- [ ] **Step 4: Replace the timeline `useEffect` with `useGSAP` + `matchMedia`.** Replace the entire block (lines 85–114):

```tsx
    // Kinetic typography + staggered reveal
    useEffect(() => {
        if (!nameRef.current) return;

        const chars = nameRef.current.querySelectorAll('.hero__char');
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        // Set initial states
        gsap.set(chars, { y: '100%', opacity: 0 });
        gsap.set(
            [roleRef.current, subtitleRef.current, proofRef.current, ctaRef.current, socialRef.current],
            { opacity: 0, y: 20 }
        );
        gsap.set(visualRef.current, { opacity: 0, scale: 0.8 });

        // Stagger character reveal
        tl.to(chars, {
            y: '0%',
            opacity: 1,
            stagger: 0.04,
            duration: 0.8,
            delay: 0.3
        })
        .to(roleRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
        .to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
        .to(proofRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
        .to(socialRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
        .to(visualRef.current, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.4)' }, '-=0.6');
    }, []);
```
with:
```tsx
    // Kinetic typography + staggered reveal.
    // Initial hidden states are set ONLY inside the no-preference context,
    // so reduced-motion users (and the prerender snapshot) see final states — no opacity:0 flash.
    useGSAP(
        () => {
            if (!nameRef.current) return;

            const chars = nameRef.current.querySelectorAll('.hero__char');
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.set(chars, { y: '100%', opacity: 0 });
                gsap.set(
                    [roleRef.current, subtitleRef.current, proofRef.current, ctaRef.current, socialRef.current],
                    { opacity: 0, y: 20 }
                );
                gsap.set(visualRef.current, { opacity: 0, scale: 0.8 });

                const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
                tl.to(chars, {
                    y: '0%',
                    opacity: 1,
                    stagger: 0.04,
                    duration: 0.8,
                    delay: 0.3
                })
                    .to(roleRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
                    .to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
                    .to(proofRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
                    .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
                    .to(socialRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
                    .to(visualRef.current, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.4)' }, '-=0.6');
            });
        },
        { scope: heroRef }
    );
```

- [ ] **Step 5: Wire scope ref + h1 aria-label.** Replace (line 146):

```tsx
        <section className="hero" id="hero">
```
with:
```tsx
        <section className="hero" id="hero" ref={heroRef}>
```
and replace (lines 156–158):
```tsx
                        <h1 ref={nameRef} className="hero__name">
                            <SplitChars text={personalInfo.name} className="hero__char" />
                        </h1>
```
with:
```tsx
                        <h1 ref={nameRef} className="hero__name" aria-label={personalInfo.name}>
                            <SplitChars text={personalInfo.name} className="hero__char" />
                        </h1>
```

- [ ] **Step 6: Build + visual check.** `npm run build` → `✓ built in …`. Then `npm run dev`, open the site:
  - Normal: hero name staggers in char by char, then role/subtitle/CTAs fade up. No behavior change.
  - DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion: reduce" → hard reload: hero name, role, CTAs and orb placeholder are **fully visible immediately** (no fade, no blank frame, nothing stuck at `opacity: 0`).
  - Elements panel: `<h1 class="hero__name" aria-label="Fernando Prada">` and every `.hero__char` span has `aria-hidden="true"`.

- [ ] **Step 7: Commit:**
```
git add src/components/sections/Hero.tsx
git commit -m "feat: hero timeline via useGSAP with reduced-motion context and a11y labels"
```

---

### Task E3: Skills, Contact, HoverCard — reduced-motion contexts

**Files:**
- Modify: `portfolio/src/components/sections/Skills.tsx` (lines 5–9, 19–46), `portfolio/src/components/sections/Contact.tsx` (lines 5–9, 73–129), `portfolio/src/components/ui/HoverCard.tsx` (lines 6–8, 24–113)

**Interfaces:**
- Consumes: `{ gsap } from '../../lib/gsap'` (E1), `useGSAP`.
- Produces: all three components show final states instantly under reduced motion (consumed by prerender.mjs). No API/prop changes.

- [ ] **Step 1: Skills — rewrite effect.** Replace imports (lines 5–7, after E1 they read):

```tsx
import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap, ScrollTrigger } from '../../lib/gsap';
```
with:
```tsx
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsap';
```
Then replace the whole `useEffect` block (lines 19–46):
```tsx
    useEffect(() => {
        if (!skillsRef.current) return;

        const words = skillsRef.current.querySelectorAll('.skills__word');

        gsap.set(words, { opacity: 0, y: 20 });

        gsap.to(words, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.03,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: skillsRef.current,
                start: 'top 80%',
                once: true,
            },
        });

        return () => {
            ScrollTrigger.getAll().forEach((trigger) => {
                if (trigger.trigger === skillsRef.current) {
                    trigger.kill();
                }
            });
        };
    }, []);
```
with:
```tsx
    // Word stagger only when motion is allowed; reduce-users see words instantly.
    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                const words = gsap.utils.toArray<HTMLElement>('.skills__word');
                gsap.set(words, { opacity: 0, y: 20 });
                gsap.to(words, {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.03,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: skillsRef.current,
                        start: 'top 80%',
                        once: true,
                    },
                });
            });
        },
        { scope: skillsRef }
    );
```
(Manual `ScrollTrigger.getAll()` cleanup is gone — `useGSAP` reverts everything created inside its context, including triggers.)

- [ ] **Step 2: Contact — rewrite effect.** Replace imports (lines 5–9, after E1):

```tsx
import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '@vercel/analytics';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { getCalApi } from '@calcom/embed-react';
```
with:
```tsx
import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '@vercel/analytics';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsap';
import { getCalApi } from '@calcom/embed-react';
```
(`useEffect` stays for the Cal.com init.) Then replace the whole animation `useEffect` (lines 73–129):
```tsx
    useEffect(() => {
        if (!titleRef.current || !contentRef.current) return;

        const titleText = titleRef.current.textContent || '';
        titleRef.current.innerHTML = '';

        const chars = titleText.split('').map((char) => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.display = 'inline-block';
            span.style.opacity = '0';
            span.style.transform = 'translateY(40px)';
            titleRef.current?.appendChild(span);
            return span;
        });

        gsap.to(chars, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.02,
            ease: 'power4.out',
            scrollTrigger: {
                trigger: titleRef.current,
                start: 'top 80%',
                once: true,
            },
        });

        const contentElements = contentRef.current.querySelectorAll(
            '.contact__text, .contact__email, .contact__cta, .contact__social'
        );

        gsap.from(contentElements, {
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: contentRef.current,
                start: 'top 70%',
                once: true,
            },
        });

        return () => {
            ScrollTrigger.getAll().forEach((trigger) => {
                if (
                    trigger.trigger === titleRef.current ||
                    trigger.trigger === contentRef.current
                ) {
                    trigger.kill();
                }
            });
        };
    }, []);
```
with:
```tsx
    // Split-text reveal only when motion is allowed. Under reduced motion the
    // title stays as plain text (also what the prerender snapshot captures).
    useGSAP(
        () => {
            const title = titleRef.current;
            const content = contentRef.current;
            if (!title || !content) return;

            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                const titleText = title.textContent || '';
                title.innerHTML = '';
                title.setAttribute('aria-label', titleText);

                const chars = titleText.split('').map((char) => {
                    const span = document.createElement('span');
                    span.textContent = char === ' ' ? '\u00A0' : char;
                    span.style.display = 'inline-block';
                    span.setAttribute('aria-hidden', 'true');
                    title.appendChild(span);
                    return span;
                });

                gsap.set(chars, { opacity: 0, y: 40 });
                gsap.to(chars, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.02,
                    ease: 'power4.out',
                    scrollTrigger: { trigger: title, start: 'top 80%', once: true },
                });

                const contentElements = content.querySelectorAll(
                    '.contact__text, .contact__email, .contact__cta, .contact__social'
                );
                gsap.from(contentElements, {
                    opacity: 0,
                    y: 30,
                    duration: 0.8,
                    stagger: 0.15,
                    ease: 'power3.out',
                    scrollTrigger: { trigger: content, start: 'top 70%', once: true },
                });

                // Restore plain text if the media context flips at runtime
                return () => {
                    title.textContent = titleText;
                    title.removeAttribute('aria-label');
                };
            });
        },
        { scope: contentRef }
    );
```

- [ ] **Step 3: HoverCard — gate listeners behind the motion context.** Replace imports (lines 6–7):

```tsx
import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
```
with:
```tsx
import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsap';
```
Then replace the effect wrapper. Old (lines 24–33 and 104–113):
```tsx
    useEffect(() => {
        const card = cardRef.current;
        const glow = glowRef.current;
        if (!card || !glow) return;
```
…(keep `handleMouseMove`, `handleMouseEnter`, `handleMouseLeave` bodies **unchanged**)…
```tsx
        card.addEventListener('mousemove', handleMouseMove);
        card.addEventListener('mouseenter', handleMouseEnter);
        card.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            card.removeEventListener('mousemove', handleMouseMove);
            card.removeEventListener('mouseenter', handleMouseEnter);
            card.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [intensity]);
```
New — the three handler declarations move inside the context unchanged:
```tsx
    useGSAP(
        () => {
            const card = cardRef.current;
            const glow = glowRef.current;
            if (!card || !glow) return;

            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                let xTo: gsap.QuickToFunc;
                let yTo: gsap.QuickToFunc;
                let glowXTo: gsap.QuickToFunc;
                let glowYTo: gsap.QuickToFunc;

                // ⬇ paste the existing handleMouseMove / handleMouseEnter / handleMouseLeave
                //    function bodies here EXACTLY as they are today (lines 34-102) ⬇

                card.addEventListener('mousemove', handleMouseMove);
                card.addEventListener('mouseenter', handleMouseEnter);
                card.addEventListener('mouseleave', handleMouseLeave);

                return () => {
                    card.removeEventListener('mousemove', handleMouseMove);
                    card.removeEventListener('mouseenter', handleMouseEnter);
                    card.removeEventListener('mouseleave', handleMouseLeave);
                };
            });
        },
        { scope: cardRef, dependencies: [intensity] }
    );
```
(The `let xTo…` declarations that were at the top of the old effect move into the context; nothing else in the handlers changes.)

- [ ] **Step 4: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`:
  - Normal: Skills words stagger in on scroll; Contact headline splits and reveals; small project cards tilt on hover.
  - Emulate `prefers-reduced-motion: reduce` + reload: Skills words and the whole Contact section are visible immediately at rest; Contact `<h2 class="contact__title">` contains **plain text, no spans**; hovering a small project card does nothing (no tilt, no glow).

- [ ] **Step 5: Commit:**
```
git add src/components/sections/Skills.tsx src/components/sections/Contact.tsx src/components/ui/HoverCard.tsx
git commit -m "feat: gate Skills/Contact/HoverCard animations behind prefers-reduced-motion via useGSAP"
```

---

### Task E4: Journey — static vertical fallback + fonts-ready refresh

**Files:**
- Modify: `portfolio/src/components/sections/Journey.tsx` (lines 6, 22–60), `portfolio/src/components/sections/Journey.css` (append after line 111)

**Interfaces:**
- Consumes: `{ gsap, ScrollTrigger } from '../../lib/gsap'` (E1), `useGSAP`.
- Produces: `.journey--static` CSS class (reduce context) — prerender.mjs relies on the pinless layout; the `setTimeout(100)` hack is replaced by `document.fonts.ready` + `ScrollTrigger.refresh()`.
- Coordination: Track B touches Journey.tsx only for section-number/i18n keys in the JSX — this task edits only the imports + effect block.

- [ ] **Step 1: Update React import.** Replace (line 6):

```tsx
import React, { useRef, useEffect } from 'react';
```
with:
```tsx
import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
```
(Line 8 already reads `import { gsap, ScrollTrigger } from '../../lib/gsap';` after E1.)

- [ ] **Step 2: Replace the whole `useEffect` (lines 22–60)** — old code:

```tsx
    useEffect(() => {
        const container = containerRef.current;
        const scroller = scrollerRef.current;
        const progressBar = progressRef.current;
        if (!container || !scroller) return;

        // Delay initialization to let lazy-loaded layout settle and prevent auto-scroll
        const timer = setTimeout(() => {
            const ctx = gsap.context(() => {
                ScrollTrigger.refresh();
                const totalWidth = scroller.scrollWidth - container.offsetWidth;

                gsap.to(scroller, {
                    x: -totalWidth,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: container,
                        pin: true,
                        scrub: 1,
                        end: () => `+=${totalWidth}`,
                        onUpdate: (self) => {
                            if (progressBar) {
                                progressBar.style.width = `${self.progress * 100}%`;
                            }
                        },
                    },
                });
            }, container);

            // Store ctx for cleanup
            (container as HTMLDivElement & { _gsapCtx?: gsap.Context })._gsapCtx = ctx;
        }, 100);

        return () => {
            clearTimeout(timer);
            const ctx = (container as HTMLDivElement & { _gsapCtx?: gsap.Context })._gsapCtx;
            if (ctx) ctx.revert();
        };
    }, []);
```
New code:
```tsx
    useGSAP(
        () => {
            const container = containerRef.current;
            const scroller = scrollerRef.current;
            const progressBar = progressRef.current;
            if (!container || !scroller) return;

            const mm = gsap.matchMedia();

            // Reduced motion: vertical stacked list — no pin, no horizontal scrub
            mm.add('(prefers-reduced-motion: reduce)', () => {
                container.classList.add('journey--static');
                return () => container.classList.remove('journey--static');
            });

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                const getDistance = () => scroller.scrollWidth - container.offsetWidth;

                gsap.to(scroller, {
                    x: () => -getDistance(),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: container,
                        pin: true,
                        scrub: 1,
                        end: () => `+=${getDistance()}`,
                        invalidateOnRefresh: true,
                        onUpdate: (self) => {
                            if (progressBar) {
                                progressBar.style.width = `${self.progress * 100}%`;
                            }
                        },
                    },
                });

                // Re-measure once webfonts settle (replaces the old setTimeout(100) hack)
                document.fonts.ready.then(() => ScrollTrigger.refresh());
            });
        },
        { scope: containerRef }
    );
```

- [ ] **Step 3: Add the static-fallback CSS.** Append to the end of `Journey.css` (after the `@media (min-width: 768px)` block, line 111):

```css
/* =========================================
   Reduced motion — vertical stacked fallback
   (.journey--static is added by Journey.tsx inside the
   prefers-reduced-motion: reduce matchMedia context)
   ========================================= */
.journey--static .journey__scroller {
    flex-direction: column;
    gap: var(--space-xl);
}

.journey--static .journey__card {
    width: 100%;
    max-width: 700px;
}

.journey--static .journey__progress {
    display: none;
}
```

- [ ] **Step 4: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`:
  - Normal: Journey section pins and scrolls horizontally with the progress bar filling; no layout jump ~100ms after the section mounts (old hack gone).
  - Emulate reduce + reload: Journey cards render as a **vertical list**, page scrolls normally past the section, no pin spacer in the DOM, progress bar hidden.

- [ ] **Step 5: Commit:**
```
git add src/components/sections/Journey.tsx src/components/sections/Journey.css
git commit -m "feat: journey reduced-motion vertical fallback and fonts-ready ScrollTrigger refresh"
```

---

### Task E5: Mount MagneticButton on Hero + Contact CTAs

**Files:**
- Modify: `portfolio/src/components/ui/MagneticButton.tsx` (lines 7, 10–30, 116–121, 138–146), `portfolio/src/components/ui/MagneticButton.css` (lines 17–28), `portfolio/src/components/sections/Hero.tsx` (lines 9, 176–193), `portfolio/src/components/sections/Contact.tsx` (lines 11, 140–150), `portfolio/src/components/sections/Hero.css` (lines 105–141), `portfolio/src/components/sections/Contact.css` (lines 55–76)

**Interfaces:**
- Consumes: existing `MagneticButton` props `{ children, href?, onClick?, variant?, size?, icon?, className?, strength? }`.
- Produces: `MagneticButtonProps` gains `'data-cal-link'?: string; 'data-cal-config'?: string` (minimal addition; Cal.com's global click listener needs these attributes on the rendered `<button>`).
- Coordination: **Track D adds a `rel="me"` prop to `Button.tsx`** — this task does not touch `Button.tsx`. Hero.tsx also edited by Track F (orb) — hunks below stay inside the CTA block and imports.

- [ ] **Step 1: Add data-cal passthrough props to `MagneticButton.tsx`.** Replace the interface (lines 10–19):

```tsx
interface MagneticButtonProps {
    children: React.ReactNode;
    href?: string;
    onClick?: (e: React.MouseEvent) => void;
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    className?: string;
    strength?: number; // Magnetic strength (0-1), default 0.5
}
```
with:
```tsx
interface MagneticButtonProps {
    children: React.ReactNode;
    href?: string;
    onClick?: (e: React.MouseEvent) => void;
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    className?: string;
    strength?: number; // Magnetic strength (0-1), default 0.5
    /** Cal.com embed attributes — must land on the rendered <button> */
    'data-cal-link'?: string;
    'data-cal-config'?: string;
}
```
Replace the destructuring (lines 21–30):
```tsx
export const MagneticButton: React.FC<MagneticButtonProps> = ({
    children,
    href,
    onClick,
    variant = 'primary',
    size = 'md',
    icon,
    className = '',
    strength = 0.5
}) => {
```
with:
```tsx
export const MagneticButton: React.FC<MagneticButtonProps> = ({
    children,
    href,
    onClick,
    variant = 'primary',
    size = 'md',
    icon,
    className = '',
    strength = 0.5,
    'data-cal-link': dataCalLink,
    'data-cal-config': dataCalConfig
}) => {
```
Replace the button render (lines 138–146):
```tsx
    return (
        <button
            ref={buttonRef as React.RefObject<HTMLButtonElement>}
            onClick={onClick}
            className={classes}
        >
            {content}
        </button>
    );
```
with:
```tsx
    return (
        <button
            ref={buttonRef as React.RefObject<HTMLButtonElement>}
            onClick={onClick}
            className={classes}
            data-cal-link={dataCalLink}
            data-cal-config={dataCalConfig}
        >
            {content}
        </button>
    );
```
Also update line 7: `import gsap from 'gsap';` → `import { gsap } from '../../lib/gsap';`

- [ ] **Step 2: Let inline SVGs sit inside button text.** In `MagneticButton.css`, replace (lines 26–28):

```css
.magnetic-button__text {
    display: inline-block;
}
```
with:
```css
.magnetic-button__text {
    display: inline-flex;
    align-items: center;
    gap: var(--space-sm);
}
```

- [ ] **Step 3: Hero — swap CTAs.** In `Hero.tsx`, replace the ui import (line 9):

```tsx
import { ParticleBackground } from '../ui';
```
with:
```tsx
import { MagneticButton, ParticleBackground } from '../ui';
```
Replace the CTA block (lines 176–193):
```tsx
                        <div ref={ctaRef} className="hero__cta">
                            <a
                                href="#projects"
                                onClick={handleScrollToProjects}
                                className="hero__cta-button hero__cta-button--primary"
                            >
                                <span>{t('hero.cta1')}</span>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </a>
                            <button
                                onClick={handleOpenFerBot}
                                className="hero__cta-button hero__cta-button--outline"
                            >
                                <span>{t('hero.cta2')}</span>
                            </button>
                        </div>
```
with:
```tsx
                        <div ref={ctaRef} className="hero__cta">
                            <MagneticButton variant="primary" size="md" onClick={handleScrollToProjects}>
                                {t('hero.cta1')}
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </MagneticButton>
                            <MagneticButton variant="outline" size="md" onClick={handleOpenFerBot}>
                                {t('hero.cta2')}
                            </MagneticButton>
                        </div>
```
(`handleScrollToProjects` / `handleOpenFerBot` keep their `track(...)` calls — analytics unchanged.)

- [ ] **Step 4: Contact — swap booking CTA.** In `Contact.tsx`, replace the data import (line 11):

```tsx
import { personalInfo, socialLinks } from '../../data/portfolio';
```
with:
```tsx
import { MagneticButton } from '../ui';
import { personalInfo, socialLinks } from '../../data/portfolio';
```
Replace the CTA block (lines 140–150):
```tsx
                    <div className="contact__cta">
                        <button
                            className="contact__book-button"
                            data-cal-link="fernando-prada-s6nq1v/30min"
                            data-cal-config='{"theme":"dark"}'
                            onClick={() => track('booking_clicked', { source: 'contact' })}
                        >
                            <CalendarIcon />
                            <span>{t('contact.button')}</span>
                        </button>
                    </div>
```
with:
```tsx
                    <div className="contact__cta">
                        <MagneticButton
                            variant="primary"
                            size="lg"
                            icon={<CalendarIcon />}
                            data-cal-link="fernando-prada-s6nq1v/30min"
                            data-cal-config='{"theme":"dark"}'
                            onClick={() => track('booking_clicked', { source: 'contact' })}
                        >
                            {t('contact.button')}
                        </MagneticButton>
                    </div>
```

- [ ] **Step 5: Delete dead CTA CSS.** In `Hero.css`, delete lines 105–141 entirely (blocks `.hero__cta-button`, `.hero__cta-button--primary`, `.hero__cta-button--primary:hover`, `.hero__cta-button--outline`, `.hero__cta-button--outline:hover`). In `Contact.css`, delete lines 55–76 entirely (blocks `.contact__book-button` and `.contact__book-button:hover`).

- [ ] **Step 6: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`:
  - Hero CTAs: primary lime button "Ver proyectos" with arrow, outline "Hablemos" — both attract toward the cursor on hover and spring back on leave. Clicking primary scrolls to Projects; clicking outline opens FerBot.
  - Contact: booking button is magnetic, and clicking it **opens the Cal.com popup** (data attributes reached the real `<button>`) and fires `booking_clicked`.
  - Emulated reduce: buttons don't translate (existing `@media (prefers-reduced-motion: reduce)` rules in MagneticButton.css).

- [ ] **Step 7: Commit:**
```
git add src/components/ui/MagneticButton.tsx src/components/ui/MagneticButton.css src/components/sections/Hero.tsx src/components/sections/Hero.css src/components/sections/Contact.tsx src/components/sections/Contact.css
git commit -m "feat: mount MagneticButton on hero and contact CTAs with cal.com passthrough"
```

---

### Task E6: Display typography — real 700 + tightened tracking

**Files:**
- Modify: `portfolio/src/components/sections/Hero.css` (lines 46–55), `portfolio/src/components/sections/About.css` (lines 74–80), `portfolio/src/components/sections/Contact.css` (lines 20–27), `portfolio/src/components/sections/Journey.css` (lines 30–41), `portfolio/src/components/sections/Projects.css` (lines 36–49)

**Interfaces:**
- Consumes: Track F self-hosted fonts — Space Grotesk variable tops out at **700**; JetBrains Mono ships 400/500/700. All weights below stay inside those ranges (today's 900/800 were synthesized faux-bold).
- Produces: nothing consumed downstream; pure CSS.

- [ ] **Step 1: Hero name.** In `Hero.css` replace (lines 46–55):

```css
.hero__name {
    font-family: var(--font-heading);
    font-size: var(--text-hero);
    font-weight: 900;
    color: var(--color-text-primary);
    line-height: 0.9;
    letter-spacing: -0.04em;
    overflow: hidden;
    margin: 0;
}
```
with:
```css
.hero__name {
    font-family: var(--font-heading);
    font-size: var(--text-hero);
    font-weight: 700; /* Space Grotesk real max — was synthesized 900 */
    color: var(--color-text-primary);
    line-height: 0.9;
    letter-spacing: -0.05em; /* tightened to compensate lighter weight */
    overflow: hidden;
    margin: 0;
}
```

- [ ] **Step 2: About stat numbers.** In `About.css` replace (lines 74–80):

```css
.about__stat-number {
    font-family: var(--font-heading);
    font-size: var(--text-display, 3rem);
    font-weight: 900;
    color: var(--color-accent-electric, var(--color-accent-light));
    line-height: 1;
}
```
with:
```css
.about__stat-number {
    font-family: var(--font-heading);
    font-size: var(--text-display, 3rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--color-accent-electric, var(--color-accent-light));
    line-height: 1;
}
```

- [ ] **Step 3: Contact title.** In `Contact.css` replace (lines 20–27):

```css
.contact__title {
    font-family: var(--font-heading);
    font-size: clamp(1.8rem, 5vw, 3.5rem);
    font-weight: 900;
    color: var(--color-text-primary);
    line-height: 1.1;
    letter-spacing: -0.03em;
}
```
with:
```css
.contact__title {
    font-family: var(--font-heading);
    font-size: clamp(1.8rem, 5vw, 3.5rem);
    font-weight: 700;
    color: var(--color-text-primary);
    line-height: 1.1;
    letter-spacing: -0.04em;
}
```

- [ ] **Step 4: Journey giant year.** In `Journey.css` replace (lines 30–41):

```css
.journey__year {
    font-family: var(--font-heading);
    font-size: clamp(4rem, 10vw, 8rem);
    font-weight: 900;
    color: var(--color-text-primary);
    opacity: 0.06;
    position: absolute;
    top: -1rem;
    right: 0;
    line-height: 1;
    pointer-events: none;
}
```
with:
```css
.journey__year {
    font-family: var(--font-heading);
    font-size: clamp(4rem, 10vw, 8rem);
    font-weight: 700;
    letter-spacing: -0.03em;
    color: var(--color-text-primary);
    opacity: 0.06;
    position: absolute;
    top: -1rem;
    right: 0;
    line-height: 1;
    pointer-events: none;
}
```

- [ ] **Step 5: Projects decorative number.** In `Projects.css` replace (lines 36–49):

```css
.project-card__number {
    position: absolute;
    top: var(--space-xl);
    left: -0.05em;
    font-family: var(--font-mono);
    font-size: 8rem;
    font-weight: 800;
    color: var(--color-accent);
    opacity: 0.06;
    line-height: 1;
    pointer-events: none;
    user-select: none;
    z-index: 0;
}
```
with:
```css
.project-card__number {
    position: absolute;
    top: var(--space-xl);
    left: -0.05em;
    font-family: var(--font-mono);
    font-size: 8rem;
    font-weight: 500; /* JetBrains Mono real weight — was synthesized 800 */
    color: var(--color-accent);
    opacity: 0.06;
    line-height: 1;
    pointer-events: none;
    user-select: none;
    z-index: 0;
}
```

- [ ] **Step 6: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`: hero name, About stat numbers, Contact title and Journey years look marginally lighter but crisper (no smeared faux-bold edges); tracking keeps blocks the same visual width — hero name must still fit on one line at ≥768px (`white-space: nowrap` rule). Project background numbers (`01`, `02`…) render thinner, still at 6% opacity.

- [ ] **Step 7: Commit:**
```
git add src/components/sections/Hero.css src/components/sections/About.css src/components/sections/Contact.css src/components/sections/Journey.css src/components/sections/Projects.css
git commit -m "fix: normalize display type to real 700 with tightened tracking"
```

---

### Task E7: Accent hierarchy — lime interactive, green ambient

**Files:**
- Modify: `portfolio/src/styles/base.css` (lines 83–92, 141–145), `portfolio/src/components/ui/SectionTitle.css` (lines 13–19, 31–38), `portfolio/src/components/ui/ScrollProgress.css` (lines 12–24), `portfolio/src/components/layout/Navbar.css` (lines 199–206), `portfolio/src/components/ui/Button.css` (lines 37–48), `portfolio/src/components/ui/MagneticButton.css` (lines 36–49, 75–85)

**Interfaces:**
- Consumes: existing tokens only — `--color-accent-electric`, `--color-accent-electric-hover`, `--color-accent-electric-glow` (values unchanged).
- Produces: nothing programmatic. Ambient green stays untouched by design: ParticleBackground canvas (`rgba(45,138,94,…)` — Track F owns that file), `.journey__card` `border-left: 2px solid var(--color-accent)` (subtle border), `.hero__proof-separator`, `.journey__year`/`.project-card__number` watermarks.
- Coordination: `base.css` is also edited by Track F (removes the `@import` on line 5) — the hunks below don't touch line 5.

- [ ] **Step 1: Links → lime.** In `base.css` replace (lines 83–92):

```css
/* Links */
a {
    color: var(--color-accent-light);
    text-decoration: none;
    transition: color var(--duration-fast) var(--ease-out-quart);
}

a:hover {
    color: var(--color-accent);
}
```
with:
```css
/* Links — interactive: electric lime */
a {
    color: var(--color-accent-electric);
    text-decoration: none;
    transition: color var(--duration-fast) var(--ease-out-quart);
}

a:hover {
    color: var(--color-accent-electric-hover);
}
```

- [ ] **Step 2: Focus rings → lime.** In `base.css` replace (lines 141–145):

```css
/* Focus Styles */
:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
}
```
with:
```css
/* Focus Styles — interactive: electric lime */
:focus-visible {
    outline: 2px solid var(--color-accent-electric);
    outline-offset: 2px;
}
```

- [ ] **Step 3: SectionTitle number + underline → lime.** In `SectionTitle.css` replace (lines 13–19):

```css
.section-title__number {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--color-accent-light);
    margin-bottom: var(--space-sm);
}
```
with:
```css
.section-title__number {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--color-accent-electric);
    margin-bottom: var(--space-sm);
}
```
and replace (lines 31–38):
```css
.section-title--left .section-title__heading::after {
    content: '';
    display: block;
    width: 60px;
    height: 3px;
    background: var(--color-accent);
    margin-top: var(--space-md);
}
```
with:
```css
.section-title--left .section-title__heading::after {
    content: '';
    display: block;
    width: 60px;
    height: 3px;
    background: var(--color-accent-electric);
    margin-top: var(--space-md);
}
```

- [ ] **Step 4: ScrollProgress gradient → lime.** In `ScrollProgress.css` replace (lines 12–24):

```css
.scroll-progress__bar {
    height: 100%;
    width: 0%;
    background: linear-gradient(
        90deg,
        var(--color-accent) 0%,
        var(--color-accent-light) 50%,
        var(--color-accent-electric) 100%
    );
    box-shadow: 0 0 10px rgba(210, 255, 0, 0.5);
    transform-origin: left;
    will-change: width;
}
```
with:
```css
.scroll-progress__bar {
    height: 100%;
    width: 0%;
    background: linear-gradient(
        90deg,
        rgba(210, 255, 0, 0.35) 0%,
        var(--color-accent-electric) 100%
    );
    box-shadow: 0 0 10px rgba(210, 255, 0, 0.5);
    transform-origin: left;
    will-change: width;
}
```

- [ ] **Step 5: Navbar menu numbers → lime.** In `Navbar.css` replace (lines 199–206):

```css
/* Link Number (Decorative) */
.mobile-menu__link-number {
    font-size: clamp(0.75rem, 2vw, 1rem);
    font-family: var(--font-mono);
    color: var(--color-accent);
    font-weight: 400;
    line-height: 1;
}
```
with:
```css
/* Link Number */
.mobile-menu__link-number {
    font-size: clamp(0.75rem, 2vw, 1rem);
    font-family: var(--font-mono);
    color: var(--color-accent-electric);
    font-weight: 400;
    line-height: 1;
}
```

- [ ] **Step 6: `.btn--primary` → lime.** In `Button.css` replace (lines 37–48):

```css
.btn--primary {
    background: var(--color-accent);
    color: var(--color-bg-primary);
    border: 2px solid var(--color-accent);
}

.btn--primary:hover {
    background: var(--color-accent-hover);
    border-color: var(--color-accent-hover);
    box-shadow: var(--shadow-glow);
    transform: translateY(-2px);
}
```
with:
```css
.btn--primary {
    background: var(--color-accent-electric);
    color: var(--color-bg-primary);
    border: 2px solid var(--color-accent-electric);
}

.btn--primary:hover {
    background: var(--color-accent-electric-hover);
    border-color: var(--color-accent-electric-hover);
    box-shadow: 0 0 30px var(--color-accent-electric-glow);
    transform: translateY(-2px);
}
```

- [ ] **Step 7: MagneticButton (now the primary hero/contact CTA) — hover states → lime.** In `MagneticButton.css` replace (lines 36–49):

```css
.magnetic-button__glow {
    position: absolute;
    inset: -2px;
    background: radial-gradient(
        circle at center,
        rgba(45, 138, 94, 0.4) 0%,
        rgba(210, 255, 0, 0.2) 50%,
        transparent 100%
    );
    opacity: 0;
    transition: opacity var(--duration-normal) var(--ease-out-expo);
    z-index: 0;
    border-radius: inherit;
}
```
with:
```css
.magnetic-button__glow {
    position: absolute;
    inset: -2px;
    background: radial-gradient(
        circle at center,
        rgba(210, 255, 0, 0.3) 0%,
        rgba(210, 255, 0, 0.12) 50%,
        transparent 100%
    );
    opacity: 0;
    transition: opacity var(--duration-normal) var(--ease-out-expo);
    z-index: 0;
    border-radius: inherit;
}
```
and replace (lines 81–85):
```css
.magnetic-button--outline:hover {
    border-color: var(--color-accent);
    color: var(--color-accent-light);
    background: rgba(45, 138, 94, 0.1);
}
```
with:
```css
.magnetic-button--outline:hover {
    border-color: var(--color-accent-electric);
    color: var(--color-accent-electric);
    background: rgba(210, 255, 0, 0.06);
}
```

- [ ] **Step 8: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`:
  - Every clickable affordance reads lime: raw `<a>` links, section-title numbers (`01`…) and underlines, top scroll-progress bar, fullscreen-menu numbers, `.btn--primary` buttons in Projects, hero/contact CTA hovers, Tab-key focus rings.
  - Green remains only ambient: hero particles, `/` separators in the proof line, Journey card left border, background watermark numbers.

- [ ] **Step 9: Commit:**
```
git add src/styles/base.css src/components/ui/SectionTitle.css src/components/ui/ScrollProgress.css src/components/layout/Navbar.css src/components/ui/Button.css src/components/ui/MagneticButton.css
git commit -m "feat: lime for interactive elements, forest green demoted to ambient"
```

---

### Task E8: `--radius-brand` + dark elevation tokens

**Files:**
- Modify: `portfolio/src/styles/variables.css` (lines 74–85), `portfolio/src/components/ui/Button.css` (line 13), `portfolio/src/components/ui/MagneticButton.css` (line 11), `portfolio/src/components/sections/Projects.css` (lines 79–87, 213–222, 265–280), `portfolio/src/components/sections/Journey.css` (lines 82–89)

**Interfaces:**
- Consumes: palette values (unchanged).
- Produces: tokens `--radius-brand: 2px`, `--elevation-highlight`, `--elevation-hover-glow` in `:root` — other tracks (Articles cards, Track C) may consume them.

- [ ] **Step 1: Add tokens in `variables.css`.** Replace (lines 74–85):

```css
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
  --shadow-glow: 0 0 40px var(--color-accent-glow);
  
  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;
  --radius-full: 9999px;
```
with:
```css
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
  --shadow-glow: 0 0 40px var(--color-accent-glow);

  /* Dark elevation — inset top highlight instead of invisible black shadows */
  --elevation-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  --elevation-hover-glow: 0 0 24px rgba(210, 255, 0, 0.12);

  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;
  --radius-full: 9999px;
  --radius-brand: 2px; /* sharp brand radius: CTAs, buttons, tags */
```

- [ ] **Step 2: Buttons adopt brand radius.** In `Button.css` line 13, replace `    border-radius: var(--radius-md);` with `    border-radius: var(--radius-brand);`. In `MagneticButton.css` line 11, replace `    border-radius: var(--radius-md);` with `    border-radius: var(--radius-brand);` (Hero/Contact CTAs are MagneticButtons since E5, so this covers them.)

- [ ] **Step 3: Tags adopt the token (replace hardcoded `2px`).** In `Projects.css`:
  - Line 87 (`.project-card__status`): `    border-radius: 2px;` → `    border-radius: var(--radius-brand);`
  - Line 219 (`.project-card__tech-tag`): `    border-radius: 2px;` → `    border-radius: var(--radius-brand);`

  In `Journey.css` line 88 (`.journey__tech-tag`): `    border-radius: 2px;` → `    border-radius: var(--radius-brand);`

- [ ] **Step 4: Elevation on small project cards.** In `Projects.css` replace (lines 265–280):

```css
.project-card--small {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--color-border);
    border-radius: 2px;
    padding: var(--space-xl);
    transition: border-color var(--duration-normal), transform var(--duration-normal);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    box-shadow: none;
}

.project-card--small:hover {
    border-color: var(--color-accent);
    transform: translateY(-2px);
}
```
with:
```css
.project-card--small {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-brand);
    padding: var(--space-xl);
    transition: border-color var(--duration-normal), transform var(--duration-normal),
                box-shadow var(--duration-normal);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    box-shadow: var(--elevation-highlight);
}

.project-card--small:hover {
    border-color: var(--color-accent);
    transform: translateY(-2px);
    box-shadow: var(--elevation-highlight), var(--elevation-hover-glow);
}
```

- [ ] **Step 5: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`: hero/contact CTAs and `.btn` buttons show sharp 2px corners; project/journey tags unchanged visually (token now, same 2px); small project cards show a faint 1px top light edge, and hovering adds a soft lime halo instead of nothing.

- [ ] **Step 6: Commit:**
```
git add src/styles/variables.css src/components/ui/Button.css src/components/ui/MagneticButton.css src/components/sections/Projects.css src/components/sections/Journey.css
git commit -m "feat: add radius-brand and dark elevation tokens, apply to CTAs, buttons, tags, cards"
```

---

### Task E9: FerBot restyle — elevated surface, lime accents, mono label

**Files:**
- Modify: `portfolio/src/components/ui/FerBot.css` (lines 8–31, 33–50, 52–121, 179–198, 281–304, 358–366)

**Interfaces:**
- Consumes: `--color-bg-elevated`, `--color-bg-card`, `--color-accent-electric`, `--color-accent-electric-hover`, `--font-mono`, `--radius-brand` (E8). No TSX/class-name changes — `FerBot.tsx` untouched.
- Produces: nothing programmatic.

- [ ] **Step 1: Launcher — elevated surface + lime ring/icon (stays a circle).** Replace (lines 8–31):

```css
/* Floating Button */
.ferbot__button {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-light) 100%);
    border: none;
    color: white;
    cursor: pointer;
    box-shadow: 0 4px 20px var(--color-accent-glow);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
}

.ferbot__button:hover {
    transform: translateY(-4px);
    box-shadow: 0 6px 25px var(--color-accent-glow);
}

.ferbot__button--open {
    background: var(--color-accent-hover);
}
```
with:
```css
/* Floating Button — elevated surface, lime ring + icon, stays circular */
.ferbot__button {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: var(--color-bg-elevated);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: var(--color-accent-electric);
    cursor: pointer;
    box-shadow: 0 0 0 2px rgba(210, 255, 0, 0.2), 0 4px 20px rgba(0, 0, 0, 0.4);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
}

.ferbot__button:hover {
    transform: translateY(-4px);
    box-shadow: 0 0 0 2px rgba(210, 255, 0, 0.45), 0 6px 25px rgba(0, 0, 0, 0.5);
}

.ferbot__button--open {
    background: var(--color-bg-card);
}
```

- [ ] **Step 2: Panel — sharp radius family.** In the `.ferbot__chat` block (lines 34–50), replace the single line:

```css
    border-radius: 16px;
```
with:
```css
    border-radius: 4px;
```
(The panel already has `border: 1px solid rgba(255, 255, 255, 0.1);` — keep it.)

- [ ] **Step 3: Header — elevated bg, mono label, lime status dot.** Replace (lines 52–60):

```css
/* Header */
.ferbot__header {
    padding: 1.25rem;
    background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-light) 100%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: space-between;
    align-items: center;
}
```
with:
```css
/* Header — elevated surface, no gradient */
.ferbot__header {
    padding: 1.25rem;
    background: var(--color-bg-elevated);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: space-between;
    align-items: center;
}
```
Replace the avatar block (lines 68–80):
```css
.ferbot__avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.875rem;
    color: white;
    border: 2px solid rgba(255, 255, 255, 0.3);
}
```
with:
```css
.ferbot__avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(210, 255, 0, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.875rem;
    color: var(--color-accent-electric);
    border: 2px solid rgba(210, 255, 0, 0.3);
}
```
Replace title/subtitle (lines 82–93):
```css
.ferbot__title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: white;
}

.ferbot__subtitle {
    margin: 0;
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.8);
}
```
with:
```css
.ferbot__title {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 1rem;
    font-weight: 600;
    color: var(--color-text-primary);
}

.ferbot__subtitle {
    margin: 0;
    font-size: 0.75rem;
    color: var(--color-text-secondary);
}
```
Replace status dot + text (lines 101–107 and 118–121):
```css
.ferbot__status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #4ade80;
    animation: pulse 2s ease-in-out infinite;
}
```
with:
```css
.ferbot__status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color-accent-electric);
    animation: pulse 2s ease-in-out infinite;
}
```
and:
```css
.ferbot__status-text {
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.9);
}
```
with:
```css
.ferbot__status-text {
    font-size: 0.75rem;
    color: var(--color-text-secondary);
}
```

- [ ] **Step 4: User bubble + send button — lime instead of green gradient.** Replace (lines 187–191):

```css
.ferbot__message--user .ferbot__message-content {
    background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-light) 100%);
    color: white;
    border-bottom-right-radius: 4px;
}
```
with:
```css
.ferbot__message--user .ferbot__message-content {
    background: var(--color-accent-electric);
    color: var(--color-bg-primary);
    border-bottom-right-radius: 4px;
}
```
Replace the send button (lines 281–304):
```css
.ferbot__send {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-light) 100%);
    border: none;
    color: white;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.ferbot__send:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px var(--color-accent-glow);
}
```
with:
```css
.ferbot__send {
    width: 40px;
    height: 40px;
    border-radius: 4px;
    background: var(--color-accent-electric);
    border: none;
    color: var(--color-bg-primary);
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.ferbot__send:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px var(--color-accent-electric-glow);
}
```

- [ ] **Step 5: Input focus → lime.** Replace (lines 266–270):

```css
.ferbot__input:focus {
    outline: none;
    border-color: var(--color-accent);
    background: rgba(255, 255, 255, 0.08);
}
```
with:
```css
.ferbot__input:focus {
    outline: none;
    border-color: var(--color-accent-electric);
    background: rgba(255, 255, 255, 0.08);
}
```
and in the light-scheme block replace (lines 363–366):
```css
    .ferbot__input:focus {
        border-color: rgba(102, 126, 234, 0.5);
        background: rgba(0, 0, 0, 0.08);
    }
```
with:
```css
    .ferbot__input:focus {
        border-color: rgba(210, 255, 0, 0.5);
        background: rgba(0, 0, 0, 0.08);
    }
```

- [ ] **Step 6: Verify no green gradients remain.** Grep `linear-gradient(135deg, var(--color-accent)` in `portfolio/src/components/ui/FerBot.css` — expected: **0 matches**.

- [ ] **Step 7: Build + visual check.** `npm run build` → `✓ built in …`. `npm run dev`: launcher is a dark circular button with lime chat icon and subtle lime ring; open panel: dark elevated header, "FerBot" in JetBrains Mono, lime pulsing status dot, 4px panel corners; send a message: user bubble is lime with near-black text; send button lime; input focus border lime. Nothing green-gradient anywhere in the widget.

- [ ] **Step 8: Commit:**
```
git add src/components/ui/FerBot.css
git commit -m "feat: restyle FerBot on elevated surface with lime accents and mono label"
```

---

### Task E10: Delete global MouseGlow + `useMousePosition`

**Files:**
- Modify: `portfolio/src/App.tsx` (lines 8, 37), `portfolio/src/components/layout/index.ts` (line 2), `portfolio/src/hooks/index.ts` (line 2)
- Delete: `portfolio/src/components/layout/MouseGlow.tsx`, `portfolio/src/components/layout/MouseGlow.css`, `portfolio/src/hooks/useMousePosition.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `layout/index.ts` exports only `{ Navbar }`; `hooks/index.ts` exports only the `useScrollAnimation` family.
- Coordination: **Track B rewrites App.tsx** (sections registry). Keep this hunk to exactly two lines so it merges cleanly regardless of order. The Hero lime spotlight (`.hero__spotlight`, ref-based) is intentionally **kept**.

- [ ] **Step 1: Verify there are no other consumers.** Run from `portfolio/`:

```
git grep -n "MouseGlow\|useMousePosition\|useRelativeMousePosition" -- src
```
Expected output — only these locations (the files being deleted plus the three files edited below):
```
src/App.tsx:8 / src/App.tsx:37
src/components/layout/index.ts:2
src/components/layout/MouseGlow.tsx (self)
src/hooks/index.ts:2
src/hooks/useMousePosition.ts (self)
```
If any **other** file appears, stop and report before deleting.

- [ ] **Step 2: Remove from `App.tsx`.** Replace (line 8):

```tsx
import { Navbar, MouseGlow } from './components/layout';
```
with:
```tsx
import { Navbar } from './components/layout';
```
and delete line 37:
```tsx
      <MouseGlow />
```

- [ ] **Step 3: Remove barrel exports.** In `src/components/layout/index.ts`, delete line 2 so the file becomes:

```ts
export { Navbar } from './Navbar';
```
In `src/hooks/index.ts`, delete line 2 (`useRelativeMousePosition` has no consumer either — verified in Step 1) so the file becomes:
```ts
export { useScrollAnimation, useStaggerAnimation, useCinematicScroll } from './useScrollAnimation';
```

- [ ] **Step 4: Delete the files.** Run from `portfolio/`:

```
git rm src/components/layout/MouseGlow.tsx src/components/layout/MouseGlow.css src/hooks/useMousePosition.ts
```
Expected: `rm 'portfolio/src/components/layout/MouseGlow.tsx'` (and the other two).

- [ ] **Step 5: Build + visual check.** `npm run build` → `✓ built in …` (a stale import would fail `tsc`). `npm run dev`: moving the mouse over About/Projects/Skills shows **no** trailing green glow anywhere; the Hero section still shows the lime cursor spotlight (that effect lives in `Hero.tsx` `spotlightRef` and was not touched). No `mousemove`-driven React re-renders outside Hero (React DevTools highlight-updates stays quiet while moving the cursor over lower sections).

- [ ] **Step 6: Commit:**
```
git add src/App.tsx src/components/layout/index.ts src/hooks/index.ts
git commit -m "refactor: remove global MouseGlow and useMousePosition (hero spotlight remains)"
```

---

# Track F — Performance

> Working dir for all `npm`/`node` commands: `portfolio/` (i.e. `C:/Users/Fernando Prada/OneDrive - SVAN TRADING SL/Escritorio/Personal/Proyectos/Profile/portfolio`). Git commands run from repo root.
> Task order matters: F2 → F5 (both edit `Hero.tsx`/`FloatingOrb.tsx`), F3 → F8 (both edit `App.tsx`). F8 additionally requires Track B's `sections.ts` and Track C's `Articles.tsx` to exist.

---

### Task F1: Self-host fonts with @fontsource (kill render-blocking Google Fonts @import)

**Files:**
- Modify: `portfolio/package.json` (dependencies)
- Modify: `portfolio/src/main.tsx` (lines 1–10, whole file shown)
- Modify: `portfolio/src/styles/base.css` (line 5)
- Modify: `portfolio/src/styles/variables.css` (lines 31–33)

**Interfaces:**
- Consumes: nothing from other tracks.
- Produces: font families `'Inter Variable'`, `'Space Grotesk Variable'`, `'JetBrains Mono'` (400/500/700) available app-wide; hashed `*.woff2` assets in `dist/assets`. Track E relies on real weights 700 (Space Grotesk) and 500/700 (JetBrains Mono) existing.
- Coordination: Track D owns ALL `portfolio/index.html` edits (it removes the Google Fonts preconnects; any `<link rel="preload">` decision is Track D's — hashed asset names make static preload impractical, so none is added here). `variables.css` is also touched by Track E (tokens) — the hunk below only changes lines 31–32, keep it minimal. Do NOT touch `vercel.json` CSP (removing fonts.googleapis needs explicit user confirmation per project rules).

- [ ] **Step 1: Install the three asset-only packages** (justified by spec §4: removes render-blocking Google Fonts chain, zero runtime JS):
  ```
  npm i @fontsource-variable/inter @fontsource-variable/space-grotesk @fontsource/jetbrains-mono
  ```
  Expected output ends with something like `added 3 packages` and exit code 0. `package.json` gains the three deps.

- [ ] **Step 2: Confirm the exact font-family names shipped by the packages** (spec requires checking, not assuming):
  ```
  node -e "const fs=require('fs');['node_modules/@fontsource-variable/inter/index.css','node_modules/@fontsource-variable/space-grotesk/index.css','node_modules/@fontsource/jetbrains-mono/400.css'].forEach(p=>console.log(p,'->',fs.readFileSync(p,'utf8').match(/font-family:[^;]+/)[0]))"
  ```
  Expected output:
  ```
  node_modules/@fontsource-variable/inter/index.css -> font-family: 'Inter Variable'
  node_modules/@fontsource-variable/space-grotesk/index.css -> font-family: 'Space Grotesk Variable'
  node_modules/@fontsource/jetbrains-mono/400.css -> font-family: 'JetBrains Mono'
  ```
  If any printed name differs, use the printed name in Step 5.

- [ ] **Step 3: Import the font CSS at the top of `src/main.tsx`.** Replace the whole file (current content is exactly the OLD block):

  OLD:
  ```tsx
  import { StrictMode } from 'react'
  import { createRoot } from 'react-dom/client'
  import './i18n/config' // Initialize i18n
  import App from './App.tsx'

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  ```
  NEW:
  ```tsx
  import { StrictMode } from 'react'
  import { createRoot } from 'react-dom/client'
  // Self-hosted fonts (replaces the Google Fonts @import removed from base.css)
  import '@fontsource-variable/inter'
  import '@fontsource-variable/space-grotesk'
  import '@fontsource/jetbrains-mono/400.css'
  import '@fontsource/jetbrains-mono/500.css'
  import '@fontsource/jetbrains-mono/700.css'
  import './i18n/config' // Initialize i18n
  import App from './App.tsx'

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  ```

- [ ] **Step 4: Remove the render-blocking `@import` from `src/styles/base.css`** (line 5). Delete this line (and the blank line after it):

  OLD (lines 1–6):
  ```css
  /* =========================================
     Base Styles - CSS Reset & Foundation
     ========================================= */

  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap');

  ```
  NEW:
  ```css
  /* =========================================
     Base Styles - CSS Reset & Foundation
     ========================================= */

  ```

- [ ] **Step 5: Update the font stacks in `src/styles/variables.css`** (lines 31–33) to the variable family names confirmed in Step 2 (JetBrains Mono name is unchanged):

  OLD:
  ```css
    --font-heading: 'Space Grotesk', 'Inter', -apple-system, sans-serif;
    --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  ```
  NEW:
  ```css
    --font-heading: 'Space Grotesk Variable', 'Inter Variable', -apple-system, sans-serif;
    --font-body: 'Inter Variable', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  ```

- [ ] **Step 6: Build and confirm woff2 assets are emitted:**
  ```
  npm run build
  ```
  Expected: `tsc -b && vite build` finishes with `✓ built in …`, exit 0.
  ```
  node -e "console.log(require('fs').readdirSync('dist/assets').filter(f=>f.endsWith('.woff2')).join(', '))"
  ```
  Expected: a non-empty list including files matching `inter-latin-wght-normal-*.woff2`, `space-grotesk-latin-wght-normal-*.woff2`, `jetbrains-mono-latin-400-normal-*.woff2`, `…-500-…`, `…-700-…` (plus other unicode-range subsets — normal).

- [ ] **Step 7: Manual devtools font check:** run `npm run preview`, open `http://localhost:4173`. DevTools → Network → filter **Font** → hard reload: every font request is same-origin (`/assets/*.woff2`); there are **zero** requests to `fonts.googleapis.com` or `fonts.gstatic.com`. Then Elements → select the `h1.hero__name` → Computed → scroll to **Rendered Fonts**: shows `Space Grotesk Variable — Network resource` (body text shows `Inter Variable`).

- [ ] **Step 8: Commit:**
  ```
  git add portfolio/package.json portfolio/package-lock.json portfolio/src/main.tsx portfolio/src/styles/base.css portfolio/src/styles/variables.css && git commit -m "feat: self-host fonts via @fontsource (Inter, Space Grotesk, JetBrains Mono)"
  ```

---

### Task F2: `useDeferredMount()` hook + deferred FloatingOrb mount in Hero

**Files:**
- Create: `portfolio/src/hooks/useDeferredMount.ts`
- Modify: `portfolio/src/hooks/index.ts` (add 1 export line)
- Modify: `portfolio/src/components/sections/Hero.tsx` (imports, line ~74–77, lines 212–217)
- Modify: `portfolio/src/components/three/FloatingOrb.tsx` (Canvas `style`, lines 92–95)

**Interfaces:**
- Consumes: nothing from other tracks.
- Produces: `export function useDeferredMount(): boolean` (hooks barrel). Task F5 builds on the Hero JSX produced here.
- Coordination: Track E also edits `Hero.tsx` (GSAP timelines) — hunks here touch only the imports, one hook call, and the `hero__visual` block. Track B later wraps this Suspense in its `ErrorBoundary` (spec §5) — structure below is compatible. Track B may delete the `useMousePosition` line in `hooks/index.ts`; only ADD a line there, don't reorder.

- [ ] **Step 1: Create `portfolio/src/hooks/useDeferredMount.ts`** with this complete content:
  ```ts
  import { useEffect, useState } from 'react';

  /**
   * Defers mounting of heavy, purely-decorative components (e.g. WebGL).
   *
   * Returns `true` only after the window 'load' event has fired AND the
   * browser reports idle time (requestIdleCallback, setTimeout(200) fallback).
   *
   * Returns `false` permanently when the user prefers reduced motion or is
   * on a small-viewport / coarse-pointer device.
   */
  export function useDeferredMount(): boolean {
      const [ready, setReady] = useState(false);

      useEffect(() => {
          const blocked =
              window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
              window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
          if (blocked) return;

          let cancelled = false;
          const mount = () => {
              if (!cancelled) setReady(true);
          };

          const schedule = () => {
              if ('requestIdleCallback' in window) {
                  window.requestIdleCallback(mount);
              } else {
                  window.setTimeout(mount, 200);
              }
          };

          if (document.readyState === 'complete') {
              schedule();
          } else {
              window.addEventListener('load', schedule, { once: true });
          }

          return () => {
              cancelled = true;
              window.removeEventListener('load', schedule);
          };
      }, []);

      return ready;
  }
  ```

- [ ] **Step 2: Export it from the hooks barrel.** In `portfolio/src/hooks/index.ts`:

  OLD:
  ```ts
  export { useScrollAnimation, useStaggerAnimation, useCinematicScroll } from './useScrollAnimation';
  export { useMousePosition, useRelativeMousePosition } from './useMousePosition';
  ```
  NEW:
  ```ts
  export { useScrollAnimation, useStaggerAnimation, useCinematicScroll } from './useScrollAnimation';
  export { useMousePosition, useRelativeMousePosition } from './useMousePosition';
  export { useDeferredMount } from './useDeferredMount';
  ```

- [ ] **Step 3: Wire the hook into `Hero.tsx`.** Add the import (after line 9, `import { ParticleBackground } from '../ui';`):

  OLD:
  ```tsx
  import { ParticleBackground } from '../ui';
  import { personalInfo, socialLinks } from '../../data/portfolio';
  ```
  NEW:
  ```tsx
  import { ParticleBackground } from '../ui';
  import { useDeferredMount } from '../../hooks';
  import { personalInfo, socialLinks } from '../../data/portfolio';
  ```
  Then call it (lines 74–76):

  OLD:
  ```tsx
  export const Hero: React.FC = () => {
      const { t } = useTranslation();
      const spotlightRef = useRef<HTMLDivElement>(null);
  ```
  NEW:
  ```tsx
  export const Hero: React.FC = () => {
      const { t } = useTranslation();
      const orbReady = useDeferredMount();
      const spotlightRef = useRef<HTMLDivElement>(null);
  ```

- [ ] **Step 4: Gate the orb and keep the static placeholder always present** (Hero.tsx lines 212–217):

  OLD:
  ```tsx
                      {/* Right column: 3D interactive orb */}
                      <div className="hero__visual" ref={visualRef}>
                          <Suspense fallback={<div className="hero__orb" />}>
                              <FloatingOrb />
                          </Suspense>
                      </div>
  ```
  NEW:
  ```tsx
                      {/* Right column: 3D interactive orb — deferred until load + idle */}
                      <div className="hero__visual" ref={visualRef}>
                          <div className="hero__orb" />
                          {orbReady && (
                              <Suspense fallback={null}>
                                  <FloatingOrb />
                              </Suspense>
                          )}
                      </div>
  ```

- [ ] **Step 5: Make the Canvas overlay the placeholder** (it is now a sibling, not a replacement). In `portfolio/src/components/three/FloatingOrb.tsx` (lines 92–95; `.hero__visual` is already `position: relative` in Hero.css line 170):

  OLD:
  ```tsx
          <Canvas
              camera={{ position: [0, 0, 5], fov: 45 }}
              style={{ width: '100%', height: '100%' }}
  ```
  NEW:
  ```tsx
          <Canvas
              camera={{ position: [0, 0, 5], fov: 45 }}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
  ```

- [ ] **Step 6: Build:** `npm run build` → exits 0, and the output still lists a separate `three-*.js` chunk (from `manualChunks`).

- [ ] **Step 7: Manual waterfall check:** `npm run preview` → `http://localhost:4173` (desktop width > 768px). DevTools → Network → JS filter → hard reload with "Disable cache":
  - `three-*.js` + `FloatingOrb-*.js` requests start **after** the red load-event line in the waterfall (previously they queued with the initial module graph).
  - DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion: **reduce**" → reload → `three-*.js` is **never requested**; the blurred `.hero__orb` glow still shows.
  - Device toolbar → iPhone preset (coarse pointer, ≤768px) → reload → `three-*.js` never requested.

- [ ] **Step 8: Commit:**
  ```
  git add portfolio/src/hooks/useDeferredMount.ts portfolio/src/hooks/index.ts portfolio/src/components/sections/Hero.tsx portfolio/src/components/three/FloatingOrb.tsx && git commit -m "feat: defer FloatingOrb mount until page load + idle via useDeferredMount"
  ```

---

### Task F3: Lazy-load FerBot behind an eager launcher button

**Files:**
- Create: `portfolio/src/components/ui/FerBotLauncher.tsx`
- Modify: `portfolio/src/components/ui/FerBot.tsx` (lines 12–20)
- Modify: `portfolio/src/components/ui/index.ts` (line 13)
- Modify: `portfolio/src/App.tsx` (lines 6–10, 24–28, 39)

**Interfaces:**
- Consumes: existing CSS classes `.ferbot`, `.ferbot__button` (FerBot.css lines 1–17) and i18n key `ferbot.openChat` (already used in FerBot.tsx line 177).
- Produces: `FerBotLauncher: React.FC<{ onOpen: () => void }>` (ui barrel); `FerBot: React.FC<{ initialOpen?: boolean }>`; App state `ferbotActive` + idle-prefetch effect that Task F8 extends.
- Coordination: Track E restyles `FerBot.css` — **no CSS class is renamed here**, launcher reuses `.ferbot`/`.ferbot__button` verbatim. Track B rewrites App's section rendering — the FerBot hunks below are orthogonal to that block. Analytics events preserved: `ferbot_opened` (launcher click), `cta_talk_ferbot` (Hero, untouched).

- [ ] **Step 1: Create `portfolio/src/components/ui/FerBotLauncher.tsx`** — same markup, class names, icon and pulse animation as the closed-state button inside FerBot.tsx (lines 171–189), so swapping is pixel-identical:
  ```tsx
  /**
   * FerBotLauncher — Eager floating button shown before the FerBot chat
   * chunk is loaded. Markup/classes mirror the closed-state launcher in
   * FerBot.tsx so the swap on first open is visually seamless.
   */

  import React, { useEffect, useRef } from 'react';
  import { useTranslation } from 'react-i18next';
  import gsap from 'gsap';
  import './FerBot.css';

  interface FerBotLauncherProps {
      onOpen: () => void;
  }

  export const FerBotLauncher: React.FC<FerBotLauncherProps> = ({ onOpen }) => {
      const { t } = useTranslation();
      const buttonRef = useRef<HTMLButtonElement>(null);

      // Same pulse as FerBot's own button (FerBot.tsx lines 78-88)
      useEffect(() => {
          if (!buttonRef.current) return;
          const tween = gsap.to(buttonRef.current, {
              scale: 1.1,
              duration: 1.5,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut'
          });
          return () => {
              tween.kill();
          };
      }, []);

      return (
          <div className="ferbot">
              <button
                  ref={buttonRef}
                  className="ferbot__button"
                  onClick={onOpen}
                  aria-label={t('ferbot.openChat')}
              >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
              </button>
          </div>
      );
  };
  ```

- [ ] **Step 2: Add `initialOpen` prop to `FerBot.tsx`** (lines 12–20) so the chat opens immediately when mounted by the launcher flow:

  OLD:
  ```tsx
  interface Message {
      role: 'user' | 'assistant';
      content: string;
      timestamp: Date;
  }

  export const FerBot: React.FC = () => {
      const { t, i18n } = useTranslation();
      const [isOpen, setIsOpen] = useState(false);
  ```
  NEW:
  ```tsx
  interface Message {
      role: 'user' | 'assistant';
      content: string;
      timestamp: Date;
  }

  interface FerBotProps {
      /** Open the chat immediately on mount (lazy-launcher flow). */
      initialOpen?: boolean;
  }

  export const FerBot: React.FC<FerBotProps> = ({ initialOpen = false }) => {
      const { t, i18n } = useTranslation();
      const [isOpen, setIsOpen] = useState(initialOpen);
  ```

- [ ] **Step 3: Fix the ui barrel** so the static re-export doesn't drag FerBot into the eager bundle. In `portfolio/src/components/ui/index.ts` line 13:

  OLD:
  ```ts
  export { FerBot } from './FerBot';
  ```
  NEW:
  ```ts
  export { FerBotLauncher } from './FerBotLauncher';
  ```
  (FerBot's only consumer is App.tsx — verified by grep — which now imports it dynamically by direct file path.)

- [ ] **Step 4: Rewire `App.tsx`.** Three hunks against current content:

  OLD (lines 6–10):
  ```tsx
  import React, { Suspense, lazy, useEffect } from 'react';
  import { Analytics } from '@vercel/analytics/react';
  import { Navbar, MouseGlow } from './components/layout';
  import { Hero } from './components/sections/Hero';
  import { ScrollProgress, FerBot } from './components/ui';
  ```
  NEW:
  ```tsx
  import React, { Suspense, lazy, useEffect, useState } from 'react';
  import { Analytics } from '@vercel/analytics/react';
  import { track } from '@vercel/analytics';
  import { Navbar, MouseGlow } from './components/layout';
  import { Hero } from './components/sections/Hero';
  import { ScrollProgress, FerBotLauncher } from './components/ui';

  // FerBot chat panel — loaded on first open (launcher click or 'openFerBot' event)
  const FerBot = lazy(() => import('./components/ui/FerBot').then(m => ({ default: m.FerBot })));
  ```

  OLD (lines 24–28):
  ```tsx
  const App: React.FC = () => {
    // Ensure page starts at top on load
    useEffect(() => {
      window.scrollTo(0, 0);
    }, []);
  ```
  NEW:
  ```tsx
  const App: React.FC = () => {
    const [ferbotActive, setFerbotActive] = useState(false);

    // Ensure page starts at top on load
    useEffect(() => {
      window.scrollTo(0, 0);
    }, []);

    const handleLauncherClick = () => {
      track('ferbot_opened'); // preserved: FerBot.toggleChat fired this on first open
      setFerbotActive(true);
    };

    // Mount the chat when the Hero CTA (or anything else) fires the global event
    useEffect(() => {
      const activate = () => setFerbotActive(true);
      window.addEventListener('openFerBot', activate);
      return () => window.removeEventListener('openFerBot', activate);
    }, []);

    // Prefetch the FerBot chunk while the browser is idle
    useEffect(() => {
      let cancelled = false;
      const prefetch = () => {
        if (cancelled) return;
        void import('./components/ui/FerBot');
      };
      const schedule = () => {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(prefetch);
        } else {
          window.setTimeout(prefetch, 200);
        }
      };
      if (document.readyState === 'complete') {
        schedule();
      } else {
        window.addEventListener('load', schedule, { once: true });
      }
      return () => {
        cancelled = true;
        window.removeEventListener('load', schedule);
      };
    }, []);
  ```

  OLD (line 39):
  ```tsx
        <FerBot />
  ```
  NEW:
  ```tsx
        {ferbotActive ? (
          <Suspense fallback={null}>
            <FerBot initialOpen />
          </Suspense>
        ) : (
          <FerBotLauncher onOpen={handleLauncherClick} />
        )}
  ```
  (Once mounted, FerBot's own `openFerBot` listener — FerBot.tsx lines 41–48 — handles subsequent opens; App's listener setting `true` again is a no-op.)

- [ ] **Step 5: Build and confirm FerBot is its own chunk:**
  ```
  npm run build
  ```
  Expected: exit 0. Then:
  ```
  node -e "const a=require('fs').readdirSync('dist/assets');console.log(a.filter(f=>f.startsWith('FerBot-')&&f.endsWith('.js')).join(', ')||'NO FerBot CHUNK - FAIL')"
  ```
  Expected: exactly one `FerBot-<hash>.js` (a `FerBot-<hash>.css` will also exist — fine).

- [ ] **Step 6: Manual check:** `npm run preview` → `http://localhost:4173`:
  - Launcher button appears bottom-right with pulse, identical to before.
  - Network tab: `FerBot-*.js` loads during idle (after `load`), **not** in the initial waterfall. Throttle to "Slow 3G" + hard reload + click launcher immediately: chat panel opens (with welcome message) once the chunk lands.
  - Hero's "Hablemos" CTA (second hero button) opens the chat.
  - Close chat → FerBot's own button remains → click reopens.

- [ ] **Step 7: Commit:**
  ```
  git add portfolio/src/components/ui/FerBotLauncher.tsx portfolio/src/components/ui/FerBot.tsx portfolio/src/components/ui/index.ts portfolio/src/App.tsx && git commit -m "feat: lazy-load FerBot chat behind eager launcher with idle prefetch"
  ```

---

### Task F4: Remove dead `vendor` manualChunk from vite.config.ts

**Files:**
- Modify: `portfolio/vite.config.ts` (lines 65–75)

**Interfaces:**
- Consumes/Produces: nothing cross-track. Keeps `three` and `gsap` splits that F2/F5 verification relies on.

- [ ] **Step 1: Record the before state:** run `npm run build` and note the `dist/assets/vendor-*.js` line in Vite's output (~1 byte / near-empty chunk — React is already hoisted into the index chunk).

- [ ] **Step 2: Delete the dead entry.** In `portfolio/vite.config.ts`:

  BEFORE (lines 65–76):
  ```ts
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            three: ['three', '@react-three/fiber', '@react-three/drei'],
            gsap: ['gsap', '@gsap/react']
          }
        }
      }
    }
  ```
  AFTER:
  ```ts
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            three: ['three', '@react-three/fiber', '@react-three/drei'],
            gsap: ['gsap', '@gsap/react']
          }
        }
      }
    }
  ```

- [ ] **Step 3: Verify:**
  ```
  npm run build
  ```
  Expected: exit 0, `three-*.js` and `gsap-*.js` still listed. Then:
  ```
  node -e "const a=require('fs').readdirSync('dist/assets');console.log('vendor chunks:',a.filter(f=>f.startsWith('vendor-')).length)"
  ```
  Expected output: `vendor chunks: 0`. Quick smoke: `npm run preview` → page renders normally.

- [ ] **Step 4: Commit:**
  ```
  git add portfolio/vite.config.ts && git commit -m "chore: remove dead vendor manualChunk from vite config"
  ```

---

### Task F5: Pause Hero animations off-screen + reduced-motion guard (ParticleBackground rAF, FloatingOrb frameloop)

**Files:**
- Modify: `portfolio/src/components/ui/ParticleBackground.tsx` (whole file shown)
- Modify: `portfolio/src/components/three/FloatingOrb.tsx` (lines 90–92, post-F2 state)
- Modify: `portfolio/src/components/sections/Hero.tsx` (imports, hooks block, lines 146–147, orb render — post-F2 state)

**Interfaces:**
- Consumes: Task F2's `orbReady` gating in Hero.
- Produces: `ParticleBackground: React.FC<{ paused?: boolean }>`; `FloatingOrb: React.FC<{ frameloop?: 'always' | 'never' }>`. One IntersectionObserver in Hero drives both (spec §4 "combine").
- Coordination: Track E owns GSAP reduced-motion work (spec §3) — this task only covers the canvas rAF loop and the R3F frameloop. Track E's Hero timeline edits don't overlap these hunks.

- [ ] **Step 1: Replace `portfolio/src/components/ui/ParticleBackground.tsx` in full** (changes: `paused` prop, reduced-motion early return before starting rAF, particle init guarded so positions survive pause/resume, FPS consts hoisted to module scope, loop start conditional on `paused`; the `animate` body and JSX are byte-identical to current lines 60–121 / 135–146):
  ```tsx
  /**
   * ParticleBackground - Modern particle system with connections
   * Creates floating particles with connecting lines
   */

  import React, { useEffect, useRef } from 'react';
  import './ParticleBackground.css';

  interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
  }

  interface ParticleBackgroundProps {
      /** Stops the animation loop (e.g. while Hero is scrolled out of view). */
      paused?: boolean;
  }

  const TARGET_FPS = 30;
  const FRAME_INTERVAL = 1000 / TARGET_FPS;

  export const ParticleBackground: React.FC<ParticleBackgroundProps> = ({ paused = false }) => {
      const canvasRef = useRef<HTMLCanvasElement>(null);
      const particlesRef = useRef<Particle[]>([]);
      const mouseRef = useRef({ x: 0, y: 0 });
      const animationFrameRef = useRef<number | undefined>(undefined);
      const lastFrameTimeRef = useRef<number>(0);

      useEffect(() => {
          // Reduced motion: never start the rAF loop — static background only
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

          const canvas = canvasRef.current;
          if (!canvas) return;

          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          // Set canvas size
          const resize = () => {
              canvas.width = window.innerWidth;
              canvas.height = window.innerHeight;
          };
          resize();
          window.addEventListener('resize', resize);

          // Initialize particles once (guarded so positions persist across
          // pause/resume) — fewer on mobile for performance
          if (particlesRef.current.length === 0) {
              const isMobile = canvas.width < 768;
              const maxParticles = isMobile ? 40 : 100;
              const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 15000), maxParticles);
              particlesRef.current = Array.from({ length: particleCount }, () => ({
                  x: Math.random() * canvas.width,
                  y: Math.random() * canvas.height,
                  vx: (Math.random() - 0.5) * 0.5,
                  vy: (Math.random() - 0.5) * 0.5,
                  radius: Math.random() * 2 + 1
              }));
          }

          // Track mouse position
          const handleMouseMove = (e: globalThis.MouseEvent) => {
              mouseRef.current = { x: e.clientX, y: e.clientY };
          };
          window.addEventListener('mousemove', handleMouseMove);

          // Animation loop — throttled to TARGET_FPS
          const animate = (timestamp: number) => {
              if (!canvas || !ctx) return;

              const elapsed = timestamp - lastFrameTimeRef.current;
              if (elapsed < FRAME_INTERVAL) {
                  animationFrameRef.current = requestAnimationFrame(animate);
                  return;
              }
              lastFrameTimeRef.current = timestamp - (elapsed % FRAME_INTERVAL);

              ctx.clearRect(0, 0, canvas.width, canvas.height);

              const particles = particlesRef.current;

              // Update and draw particles
              particles.forEach((particle, i) => {
                  // Update position
                  particle.x += particle.vx;
                  particle.y += particle.vy;

                  // Bounce off edges
                  if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                  if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

                  // Mouse interaction - attract particles
                  const dx = mouseRef.current.x - particle.x;
                  const dy = mouseRef.current.y - particle.y;
                  const distance = Math.sqrt(dx * dx + dy * dy);

                  if (distance < 150) {
                      const force = (150 - distance) / 150;
                      particle.x += dx * force * 0.01;
                      particle.y += dy * force * 0.01;
                  }

                  // Draw particle
                  ctx.beginPath();
                  ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                  ctx.fillStyle = 'rgba(45, 138, 94, 0.6)'; // Forest green
                  ctx.fill();

                  // Draw connections
                  for (let j = i + 1; j < particles.length; j++) {
                      const p2 = particles[j];
                      const dx = particle.x - p2.x;
                      const dy = particle.y - p2.y;
                      const distance = Math.sqrt(dx * dx + dy * dy);

                      if (distance < 150) {
                          ctx.beginPath();
                          ctx.moveTo(particle.x, particle.y);
                          ctx.lineTo(p2.x, p2.y);
                          const opacity = (1 - distance / 150) * 0.3;
                          ctx.strokeStyle = `rgba(45, 138, 94, ${opacity})`;
                          ctx.lineWidth = 0.5;
                          ctx.stroke();
                      }
                  }
              });

              animationFrameRef.current = requestAnimationFrame(animate);
          };

          if (!paused) {
              animationFrameRef.current = requestAnimationFrame(animate);
          }

          // Cleanup — also runs when `paused` flips, cancelling the loop
          return () => {
              window.removeEventListener('resize', resize);
              window.removeEventListener('mousemove', handleMouseMove);
              if (animationFrameRef.current) {
                  cancelAnimationFrame(animationFrameRef.current);
              }
          };
      }, [paused]);

      return (
          <div className="particle-background" aria-hidden="true">
              <canvas ref={canvasRef} className="particle-background__canvas" />
              {/* Gradient orbs for depth */}
              <div className="particle-background__orb particle-background__orb--1" />
              <div className="particle-background__orb particle-background__orb--2" />
              <div className="particle-background__orb particle-background__orb--3" />
              {/* Vignette overlay */}
              <div className="particle-background__vignette" />
          </div>
      );
  };
  ```

- [ ] **Step 2: Add the `frameloop` prop to FloatingOrb.** In `portfolio/src/components/three/FloatingOrb.tsx` (post-F2):

  OLD:
  ```tsx
  export const FloatingOrb: React.FC = () => {
      return (
          <Canvas
              camera={{ position: [0, 0, 5], fov: 45 }}
  ```
  NEW:
  ```tsx
  interface FloatingOrbProps {
      /** 'never' freezes the R3F render loop while Hero is off-screen. */
      frameloop?: 'always' | 'never';
  }

  export const FloatingOrb: React.FC<FloatingOrbProps> = ({ frameloop = 'always' }) => {
      return (
          <Canvas
              frameloop={frameloop}
              camera={{ position: [0, 0, 5], fov: 45 }}
  ```

- [ ] **Step 3: One IntersectionObserver in Hero drives both.** In `Hero.tsx` (post-F2). Add `useState` to the React import (line 5):

  OLD:
  ```tsx
  import React, { useEffect, useRef, lazy, Suspense } from 'react';
  ```
  NEW:
  ```tsx
  import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
  ```
  Add ref + state + observer right after the `orbReady` line added in F2:

  OLD:
  ```tsx
      const orbReady = useDeferredMount();
      const spotlightRef = useRef<HTMLDivElement>(null);
  ```
  NEW:
  ```tsx
      const orbReady = useDeferredMount();
      const sectionRef = useRef<HTMLElement>(null);
      const [isHeroVisible, setIsHeroVisible] = useState(true);
      const spotlightRef = useRef<HTMLDivElement>(null);
  ```
  Add the observer effect immediately after the "Cursor spotlight effect" `useEffect` (after current line 127):
  ```tsx
      // Pause particle rAF + orb render loop while Hero is out of the viewport
      useEffect(() => {
          const el = sectionRef.current;
          if (!el) return;

          const observer = new IntersectionObserver(
              ([entry]) => setIsHeroVisible(entry.isIntersecting),
              { threshold: 0 }
          );
          observer.observe(el);

          return () => observer.disconnect();
      }, []);
  ```

- [ ] **Step 4: Wire the flags into the JSX.** Two hunks in `Hero.tsx`:

  OLD (lines 146–147):
  ```tsx
          <section className="hero" id="hero">
              <ParticleBackground />
  ```
  NEW:
  ```tsx
          <section className="hero" id="hero" ref={sectionRef}>
              <ParticleBackground paused={!isHeroVisible} />
  ```
  OLD (orb render from F2):
  ```tsx
                          {orbReady && (
                              <Suspense fallback={null}>
                                  <FloatingOrb />
                              </Suspense>
                          )}
  ```
  NEW:
  ```tsx
                          {orbReady && (
                              <Suspense fallback={null}>
                                  <FloatingOrb frameloop={isHeroVisible ? 'always' : 'never'} />
                              </Suspense>
                          )}
  ```

- [ ] **Step 5: Build:** `npm run build` → exit 0 (TS validates the new props).

- [ ] **Step 6: Manual check:** `npm run preview` → `http://localhost:4173`:
  - DevTools → Cmd/Ctrl+Shift+P → "Show frames per second (FPS) meter". At Hero: meter shows continuous activity. Scroll to Contact: GPU/paint activity drops to ~0 (no rAF from particles, no WebGL frames). Scroll back up: particles resume from their previous positions, orb animates again.
  - Rendering tab → emulate `prefers-reduced-motion: reduce` → reload: particle canvas stays empty (static gradient orbs/vignette only render), no rAF ever starts (Performance recording shows zero "Animation Frame Fired" events at Hero).

- [ ] **Step 7: Commit:**
  ```
  git add portfolio/src/components/ui/ParticleBackground.tsx portfolio/src/components/three/FloatingOrb.tsx portfolio/src/components/sections/Hero.tsx && git commit -m "feat: pause Hero particle rAF and orb frameloop when off-screen or reduced motion"
  ```

---

### Task F6: Passive, threshold-guarded scroll listener in Navbar

**Files:**
- Modify: `portfolio/src/components/layout/Navbar.tsx` (lines 25–32)

**Interfaces:**
- Consumes/Produces: nothing cross-track. (Track B later derives `navItems` from the sections registry — different lines of the same file; this hunk stays valid.)

- [ ] **Step 1: Replace the scroll effect** (lines 25–32):

  OLD:
  ```tsx
      useEffect(() => {
          const handleScroll = () => {
              setIsScrolled(window.scrollY > 50);
          };

          window.addEventListener('scroll', handleScroll);
          return () => window.removeEventListener('scroll', handleScroll);
      }, []);
  ```
  NEW:
  ```tsx
      useEffect(() => {
          const handleScroll = () => {
              const next = window.scrollY > 50;
              // Only touch state when crossing the 50px threshold —
              // avoids scheduling a re-render on every scroll event
              setIsScrolled(prev => (prev === next ? prev : next));
          };

          handleScroll(); // sync initial state (page can load mid-scroll)
          window.addEventListener('scroll', handleScroll, { passive: true });
          return () => window.removeEventListener('scroll', handleScroll);
      }, []);
  ```

- [ ] **Step 2: Build:** `npm run build` → exit 0.

- [ ] **Step 3: Manual check:** `npm run preview` → scroll down past 50px: navbar gains the `navbar--scrolled` class (background appears); scroll back to top: class removed. React DevTools → Profiler → record while scrolling within the hero: `Navbar` renders only twice (once per threshold crossing), not continuously.

- [ ] **Step 4: Commit:**
  ```
  git add portfolio/src/components/layout/Navbar.tsx && git commit -m "refactor: passive scroll listener with threshold guard in Navbar"
  ```

---

### Task F7: Explicit width/height on About images (CLS)

**Files:**
- Modify: `portfolio/src/components/sections/About.tsx` (lines 87–92 and 120)

**Interfaces:**
- Consumes: measured intrinsic pixel dimensions — `src/assets/profile.jpg` = **416x368**, `src/assets/ai102-badge.png` = **600x600** (verified against the actual files). CSS keeps controlling rendered size (`.about__image { width: 100%; aspect-ratio: 1 }` About.css line 26; `.about__certification-badge { width: 80px }` line 126); the attributes give the browser the intrinsic ratio before load, eliminating layout shift.
- Produces: nothing cross-track.

- [ ] **Step 1: Add dimensions to the profile image** (lines 87–92):

  OLD:
  ```tsx
                              <img
                                  src={profileImage}
                                  alt={personalInfo.name}
                                  className="about__image"
                                  loading="lazy"
                                  decoding="async"
                              />
  ```
  NEW:
  ```tsx
                              <img
                                  src={profileImage}
                                  alt={personalInfo.name}
                                  className="about__image"
                                  width={416}
                                  height={368}
                                  loading="lazy"
                                  decoding="async"
                              />
  ```

- [ ] **Step 2: Add dimensions to the certification badge** (line 120):

  OLD:
  ```tsx
                                  <img src={ai102Badge} alt="Azure AI Engineer Associate" className="about__certification-badge" loading="lazy" decoding="async" />
  ```
  NEW:
  ```tsx
                                  <img src={ai102Badge} alt="Azure AI Engineer Associate" className="about__certification-badge" width={600} height={600} loading="lazy" decoding="async" />
  ```

- [ ] **Step 3: Build:** `npm run build` → exit 0.

- [ ] **Step 4: Manual check:** `npm run preview` → DevTools → Network → "Slow 3G" + disable cache → reload and scroll to About: image boxes reserve space before pixels arrive (no content jump). Lighthouse (Performance) reports no "Image elements do not have explicit width and height" warning for these two images, CLS contribution from About ≈ 0.

- [ ] **Step 5: Commit:**
  ```
  git add portfolio/src/components/sections/About.tsx && git commit -m "fix: explicit width/height on About images to prevent CLS"
  ```

---

### Task F8: Idle prefetch of lazy section chunks

**Files:**
- Modify: `portfolio/src/data/sections.ts` (append one export — file is created by Track B)
- Modify: `portfolio/src/App.tsx` (extend the idle-prefetch effect from Task F3)

**Interfaces:**
- Consumes: **Track B's** `portfolio/src/data/sections.ts` (`sections: SectionDef[]`, order: about, journey, projects, articles, skills, contact) and **Track C's** `portfolio/src/components/sections/Articles.tsx`. **Run this task only after both exist.** Also consumes Task F3's prefetch effect in App.tsx.
- Produces: `export function prefetchSections(): void` from `src/data/sections.ts`.
- Coordination: this appends to a Track B-owned file — add at end of file, change nothing else. Vite/Rollup dedupes dynamic imports of the same module, so these imports resolve to the exact chunks the registry's `lazy()` calls create.

- [ ] **Step 1: Append `prefetchSections()` to `portfolio/src/data/sections.ts`** (at end of file, below the `sections` array):
  ```ts
  /**
   * Warm the lazy section chunks while the browser is idle so Suspense never
   * shows an empty fallback when the user scrolls.
   * IMPORTANT: import paths must mirror the lazy() calls in `sections` above —
   * Vite dedupes them into the same chunks.
   */
  export function prefetchSections(): void {
    void Promise.allSettled([
      import('../components/sections/About'),
      import('../components/sections/Journey'),
      import('../components/sections/Projects'),
      import('../components/sections/Articles'),
      import('../components/sections/Skills'),
      import('../components/sections/Contact'),
    ])
  }
  ```

- [ ] **Step 2: Call it from App's existing idle-prefetch effect** (added in Task F3). Two hunks in `portfolio/src/App.tsx`:

  OLD (import block, line added in F3):
  ```tsx
  import { ScrollProgress, FerBotLauncher } from './components/ui';
  ```
  NEW:
  ```tsx
  import { ScrollProgress, FerBotLauncher } from './components/ui';
  import { prefetchSections } from './data/sections';
  ```
  OLD (inside the idle-prefetch effect from F3):
  ```tsx
        const prefetch = () => {
          if (cancelled) return;
          void import('./components/ui/FerBot');
        };
  ```
  NEW:
  ```tsx
        const prefetch = () => {
          if (cancelled) return;
          prefetchSections();
          void import('./components/ui/FerBot');
        };
  ```

- [ ] **Step 3: Build:** `npm run build` → exit 0; output still lists one JS chunk per section (`About-*.js`, `Journey-*.js`, `Projects-*.js`, `Articles-*.js`, `Skills-*.js`, `Contact-*.js`) — no duplicated section code in `index-*.js` (its size is unchanged vs. the previous build).

- [ ] **Step 4: Manual check:** `npm run preview` → `http://localhost:4173`, DevTools → Network → JS filter → hard reload and **do not scroll**: after the load event, during idle, all six section chunks + `FerBot-*.js` appear in the waterfall (initiated by `sections.ts`/`App.tsx`, low priority). Now scroll to the bottom: **zero** new JS requests fire and no Suspense gap/blank strip appears between sections.

- [ ] **Step 5: Commit:**
  ```
  git add portfolio/src/data/sections.ts portfolio/src/App.tsx && git commit -m "feat: idle-prefetch lazy section and FerBot chunks after window load"
  ```

---

### Task G1: Actualizar CLAUDE.md (React 19, árbol de arquitectura, build hooks)

**Files:**
- Modify: `CLAUDE.md` (repo root; líneas 5–36)

**Interfaces:**
- Consumes: estado final de otros tracks — Track B (borrado de BlurText/MouseGlow/NeuralBrain), Track C (sección Articles, `src/data/articles.json`, `src/data/sections.ts`), pipeline de scripts (`portfolio/scripts/fetch-articles.mjs`, `stamp-seo.mjs`, `prerender.mjs` + wiring `prebuild`/`postbuild` en `portfolio/package.json`). **Ejecutar este task DESPUÉS de que esos tracks estén mergeados** para que la doc no describa código que aún no existe.
- Produces: CLAUDE.md actualizado (fuente de verdad para futuros agentes).

- [ ] **Step 1: Actualizar el árbol de arquitectura.** En `CLAUDE.md`, reemplazar el bloque actual del árbol (dentro del fence ` ``` ` de la sección `## Arquitectura`):

  Código actual:
  ```
  │   ├── src/
  │   │   ├── components/
  │   │   │   ├── layout/      # Navbar, MouseGlow
  │   │   │   ├── sections/    # Hero, About, Journey, Projects, Skills, Contact
  │   │   │   ├── ui/          # FerBot, BlurText, ChatDemo, MagneticButton...
  │   │   │   └── three/       # NeuralBrain, FloatingOrb (React Three Fiber)
  │   │   ├── data/            # Portfolio data (projects, skills)
  │   │   ├── hooks/           # Custom React hooks
  │   │   ├── i18n/            # Internationalization ES/EN
  │   │   ├── styles/          # Global CSS
  │   │   └── types/           # TypeScript types
  │   ├── api/                 # CV data + preprocessing
  │   ├── public/              # Static assets
  │   └── dist/                # Build output
  ```

  Código nuevo:
  ```
  │   ├── src/
  │   │   ├── components/
  │   │   │   ├── layout/      # Navbar
  │   │   │   ├── sections/    # Hero, About, Journey, Projects, Articles, Skills, Contact
  │   │   │   ├── ui/          # FerBot, ChatDemo, MagneticButton, ErrorBoundary...
  │   │   │   └── three/       # FloatingOrb (React Three Fiber)
  │   │   ├── data/            # Portfolio data + articles.json (snapshot RSS) + sections.ts (registry de secciones)
  │   │   ├── hooks/           # Custom React hooks
  │   │   ├── i18n/            # Internationalization ES/EN
  │   │   ├── styles/          # Global CSS
  │   │   └── types/           # TypeScript types
  │   ├── api/                 # CV data + preprocessing
  │   ├── scripts/             # fetch-articles.mjs, stamp-seo.mjs, prerender.mjs (build hooks)
  │   ├── public/              # Static assets
  │   └── dist/                # Build output
  ```

- [ ] **Step 2: Actualizar Stack a React 19.** En la sección `## Stack`, reemplazar:

  Código actual:
  ```
  - **Frontend**: React 18, TypeScript 5.9, Vite 7, Three.js 0.182, R3F, Drei
  ```

  Código nuevo:
  ```
  - **Frontend**: React 19, TypeScript 5.9, Vite 7, Three.js 0.182, R3F, Drei
  ```

- [ ] **Step 3: Documentar los build hooks.** En la misma sección `## Stack`, reemplazar:

  Código actual:
  ```
  - **Deploy frontend**: Vercel (vercel.json con rewrites)
  ```

  Código nuevo:
  ```
  - **Deploy frontend**: Vercel (vercel.json con rewrites)
  - **Build hooks**: `prebuild` ejecuta `scripts/fetch-articles.mjs` (snapshot RSS de mstechgeeks.com → `src/data/articles.json`) y `scripts/stamp-seo.mjs` (estampa JSON-LD, llms.txt, sitemap.xml); `postbuild` ejecuta `scripts/prerender.mjs` (prerender de `dist/index.html` con Playwright). Los scripts NUNCA rompen el build: ante error → warning + exit 0
  ```

- [ ] **Step 4: Commit.**
  ```
  git add CLAUDE.md && git commit -m "docs: Update CLAUDE.md with React 19, Articles section and build hooks"
  ```
  Salida esperada: `1 file changed` con inserciones/borrados en CLAUDE.md.

---

### Task G2: Fusionar DEPLOY.md + DEPLOYMENT.md en un único DEPLOY.md

**Files:**
- Modify: `portfolio/DEPLOY.md` (reemplazo completo del contenido)
- Delete: `portfolio/DEPLOYMENT.md`

**Interfaces:**
- Consumes: pipeline de scripts (`prebuild`/`postbuild` en `portfolio/package.json`) — ejecutar tras el track que los crea. Estructura real verificada de `portfolio/api/`: `index.py`, `preprocess_cv.py`, `data/cv_data.json`, `data/CV_LinkedIn.pdf`.
- Produces: `portfolio/DEPLOY.md` único (guía de deploy consolidada).

Nota de fusión: se conserva de DEPLOY.md el flujo GitHub/CLI, deploy automático, dominio, troubleshooting frontend y URLs; de DEPLOYMENT.md las env vars, rutas de API, desarrollo local, cold starts y monitoreo. Se corrige la estructura de `api/` (el activo es `api/index.py`, no `chat.py`/`health.py`) y las URLs de demos obsoletas se reemplazan por referencia a los rewrites reales de `vercel.json` (`taxia-production.up.railway.app`, `proyectopicolo-production.up.railway.app`).

- [ ] **Step 1: Reemplazar el contenido completo de `portfolio/DEPLOY.md`** por:

  ````markdown
  # Deploy a Vercel — Portfolio + FerBot

  Este proyecto se despliega completamente en Vercel: frontend (Vite) + backend FerBot (serverless Python).

  ## Estructura del deploy

  ```
  portfolio/
  ├── api/                    # Backend FerBot (Vercel Serverless Function)
  │   ├── index.py            # FastAPI app — endpoint de chat (el activo; NO hay chat.py/health.py)
  │   ├── preprocess_cv.py    # Preprocesado del CV
  │   └── data/
  │       ├── cv_data.json    # CV procesado (usado por RAG)
  │       └── CV_LinkedIn.pdf # CV original
  ├── scripts/                # Hooks de build (prebuild/postbuild)
  │   ├── fetch-articles.mjs  # Snapshot RSS de mstechgeeks.com → src/data/articles.json
  │   ├── stamp-seo.mjs       # Estampa JSON-LD, llms.txt y sitemap.xml
  │   └── prerender.mjs       # Prerender de dist/index.html con Playwright
  ├── src/                    # Frontend React
  ├── dist/                   # Build output
  └── vercel.json             # Rewrites + headers (NO modificar sin confirmar con el usuario)
  ```

  ## Build pipeline

  `npm run build` ejecuta automáticamente (npm lifecycle hooks, sin tocar vercel.json):

  1. `prebuild` → `node scripts/fetch-articles.mjs && node scripts/stamp-seo.mjs`
  2. `build` → `tsc -b && vite build`
  3. `postbuild` → `node scripts/prerender.mjs`

  Los tres scripts **nunca rompen el build**: ante cualquier error hacen `console.warn` y `exit 0`.
  RSS caído → se usa el snapshot commiteado de `src/data/articles.json`. Chromium no disponible →
  queda el `dist/index.html` SPA original.

  Nota: el prerender necesita el Chromium de Playwright. Si el build de Vercel no puede lanzarlo,
  el deploy sigue con la SPA sin prerender; en ese caso ejecutar `npm run build` en local (donde
  Playwright ya está instalado) antes de un deploy manual con `vercel --prod`.

  ## Variables de entorno en Vercel

  Settings → Environment Variables:

  ```
  OPENAI_API_KEY=tu_api_key_de_openai
  GROQ_API_KEY=tu_api_key_de_groq
  ```

  ## Opción 1: Deploy mediante GitHub (recomendado)

  1. Ve a [vercel.com](https://vercel.com) → "Add New Project" → importa `Nambu89/Profile`.
  2. Build Settings:
     - Framework Preset: `Vite`
     - Root Directory: `portfolio`
     - Build Command: `npm run build`
     - Output Directory: `dist`
  3. Deploy (~2-3 minutos).
  4. Dominio personalizado: Settings → Domains → `fernandoprada.com`.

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

  ## Rutas de la API

  - `/api/ferbot/chat` → chat de FerBot (POST), servido por `api/index.py`
  - `/api/demo/*` y `/api/v1/demo/*` → demos de Impuestify/OpoGuardia, reescritos a Railway (ver rewrites en `vercel.json`)

  ## Desarrollo local

  ```bash
  # Frontend
  cd portfolio
  npm run dev

  # Backend FerBot (opcional, para testing local)
  cd FerBot/backend
  uvicorn app.main:app --reload
  ```

  El proxy de Vite redirige `/api/ferbot/*` a `localhost:8000` en desarrollo.

  ## Configuración incluida (vercel.json)

  - Rewrites para SPA + proxies de demos (Railway)
  - Headers de seguridad (HSTS, CSP, X-Frame-Options DENY, Permissions-Policy)
  - Headers CORS para `/api/*`
  - Cache inmutable (1 año) para `/assets/*`

  ## URLs del proyecto

  - **Production**: https://fernandoprada.com (alias: https://fernandoprada.vercel.app)
  - **Preview**: se genera automáticamente para cada PR/rama

  ## Troubleshooting

  ### Build falla
  ```bash
  npm run build                                              # reproducir en local
  rm -rf node_modules dist && npm install && npm run build   # limpiar caché
  ```

  ### API no responde
  - Verifica `OPENAI_API_KEY` / `GROQ_API_KEY` en Vercel.
  - Logs: Vercel Dashboard → Deployments → [deploy] → Function Logs.

  ### Cold starts lentos
  - Primera llamada tras inactividad: 5-10 s (Vercel mantiene la función warm ~5 min).
  - Los embeddings se cachean en memoria global; el CV se parsea una vez por función warm.

  ### Chat demos no funcionan
  - Verifica los endpoints de Railway definidos en los rewrites de `vercel.json`.
  - Verifica CORS en los backends.

  ### Favicon no aparece
  - `/favicon.svg` debe estar en `public/`; limpia caché del navegador (Ctrl+Shift+R).

  ## Monitoreo

  - **Analytics**: Vercel Analytics activado (habilitar en dashboard: Settings → Analytics).
  - **Function Logs**: Vercel Dashboard.
  - Los errores del chat se muestran al usuario en el propio chat.
  ````

- [ ] **Step 2: Borrar DEPLOYMENT.md** (desde `portfolio/`):
  ```
  git rm DEPLOYMENT.md
  ```
  Salida esperada: `rm 'portfolio/DEPLOYMENT.md'`.

- [ ] **Step 3: Commit** (desde `portfolio/`):
  ```
  git add DEPLOY.md && git commit -m "docs: Merge DEPLOYMENT.md into DEPLOY.md as single deploy guide"
  ```
  Salida esperada: `2 files changed` (DEPLOY.md modificado, DEPLOYMENT.md borrado).

---

### Task G3: Script QA de prerender (contenido, sellos SEO, JSON-LD, responsive)

**Files:**
- Create: `portfolio/qa-prerender-test.mjs`
- Modify: `portfolio/qa-visual-test.mjs` (línea 11)
- Modify: `portfolio/.gitignore` (tras línea 13)

**Interfaces:**
- Consumes: `dist/` generado por `npm run build` completo (con prebuild/postbuild); `id="articles"` y texto "Project Glasswing" en el HTML prerendered (Track C); `aria-label="Fernando Prada"` en el h1 del Hero (Track E, §3 Hero a11y); marcadores de `stamp-seo.mjs` (`## Articles` y `Last updated` en llms.txt, `<lastmod>` en sitemap.xml); `playwright ^1.58.2` y `vite ^7.2.4` ya en devDependencies (cero deps nuevas). Usa la API Node de Vite (`import { preview } from 'vite'`) en vez de spawn para evitar procesos huérfanos en Windows.
- Produces: `node qa-prerender-test.mjs` → exit 0 si todos los checks pasan, exit 1 si alguno falla. Screenshots en `qa-screenshots/prerender-*.png`. Task G4 lo ejecuta.

- [ ] **Step 1: Crear `portfolio/qa-prerender-test.mjs`** (mismo estilo que `qa-visual-test.mjs`: .mjs plano, chromium de playwright, tabla por consola):

  ```js
  import { chromium } from 'playwright';
  import { preview } from 'vite';
  import { existsSync, mkdirSync } from 'fs';

  const PORT = 4199;
  const BASE = `http://localhost:${PORT}`;
  const checks = [];

  function record(name, pass, detail = '') {
      checks.push({ name, pass, detail });
  }

  async function run() {
      if (!existsSync('dist/index.html')) {
          console.error('dist/index.html not found. Run "npm run build" first.');
          process.exit(1);
      }
      mkdirSync('qa-screenshots', { recursive: true });

      const server = await preview({ preview: { port: PORT, strictPort: true } });

      try {
          // (a) Prerendered HTML: raw fetch (NO JS execution — what crawlers see)
          const html = await (await fetch(`${BASE}/`)).text();
          const contentChecks = [
              ['hero name (aria-label)', 'aria-label="Fernando Prada"'],
              ['project: Impuestify', 'Impuestify'],
              ['article: Project Glasswing', 'Project Glasswing'],
              ['section id: hero', 'id="hero"'],
              ['section id: about', 'id="about"'],
              ['section id: journey', 'id="journey"'],
              ['section id: projects', 'id="projects"'],
              ['section id: articles', 'id="articles"'],
              ['section id: skills', 'id="skills"'],
              ['section id: contact', 'id="contact"'],
          ];
          for (const [name, needle] of contentChecks) {
              record(`prerender: ${name}`, html.includes(needle), needle);
          }

          // (b) llms.txt stamped by stamp-seo.mjs
          const llms = await (await fetch(`${BASE}/llms.txt`)).text();
          record('llms.txt: "## Articles" section', llms.includes('## Articles'));
          record('llms.txt: "Last updated" line', llms.includes('Last updated'));

          // (c) sitemap.xml lastmod is recent
          const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
          const lastmod = sitemap.match(/<lastmod>(\d{4}-\d{2}-\d{2})/);
          if (!lastmod) {
              record('sitemap.xml: <lastmod> present', false);
          } else {
              const ageDays = Math.abs(Date.now() - new Date(lastmod[1]).getTime()) / 86400000;
              record('sitemap.xml: <lastmod> recent (<= 3 days)', ageDays <= 3, lastmod[1]);
          }

          // (d) Every JSON-LD block parses cleanly
          const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
          record('JSON-LD: at least one block', blocks.length > 0, `${blocks.length} blocks`);
          blocks.forEach(([, body], i) => {
              let pass = true;
              let detail = '';
              try { JSON.parse(body); } catch (e) { pass = false; detail = e.message; }
              record(`JSON-LD: block ${i + 1} parses`, pass, detail);
          });

          // (e) Responsive smoke: hero + articles screenshots at 375px and 1440px
          const browser = await chromium.launch();
          const viewports = [
              { name: 'mobile-375', width: 375, height: 812 },
              { name: 'desktop-1440', width: 1440, height: 900 },
          ];
          for (const vp of viewports) {
              const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
              const page = await context.newPage();
              await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
              await page.waitForTimeout(2000); // Hydration + GSAP animations

              const hero = await page.$('#hero');
              if (hero) await hero.screenshot({ path: `qa-screenshots/prerender-${vp.name}-hero.png` });
              record(`screenshot: ${vp.name} hero`, Boolean(hero));

              await page.evaluate(() => document.getElementById('articles')?.scrollIntoView());
              await page.waitForTimeout(1500); // Lazy chunk + entrance animations
              const articles = await page.$('#articles');
              if (articles) await articles.screenshot({ path: `qa-screenshots/prerender-${vp.name}-articles.png` });
              record(`screenshot: ${vp.name} articles`, Boolean(articles));

              await context.close();
          }
          await browser.close();
      } finally {
          await server.close();
      }

      console.log('\n=== PRERENDER QA RESULTS ===\n');
      console.log('Check                                        | Status | Detail');
      console.log('---------------------------------------------|--------|-------');
      for (const c of checks) {
          console.log(`${c.name.padEnd(45)}| ${(c.pass ? 'PASS' : 'FAIL').padEnd(7)}| ${c.detail}`);
      }
      const failures = checks.filter(c => !c.pass).length;
      console.log(`\n${checks.length - failures}/${checks.length} checks passed. Screenshots saved to qa-screenshots/`);
      process.exit(failures ? 1 : 0);
  }

  run().catch(err => { console.error(err); process.exit(1); });
  ```

- [ ] **Step 2: Añadir `articles` al script visual existente.** En `portfolio/qa-visual-test.mjs`:

  Código actual (línea 11):
  ```js
  const SECTIONS = ['hero', 'about', 'journey', 'projects', 'skills', 'contact'];
  ```

  Código nuevo:
  ```js
  const SECTIONS = ['hero', 'about', 'journey', 'projects', 'articles', 'skills', 'contact'];
  ```

- [ ] **Step 3: Ignorar los screenshots QA** (hoy `qa-screenshots/` está vacío y sin trackear; sin esto, ejecutar QA ensucia `git status` y rompe el check de G4). En `portfolio/.gitignore`:

  Código actual (líneas 10-13):
  ```
  node_modules
  dist
  dist-ssr
  *.local
  ```

  Código nuevo:
  ```
  node_modules
  dist
  dist-ssr
  *.local

  # QA artifacts
  qa-screenshots
  ```

- [ ] **Step 4: Smoke-run del script** (desde `portfolio/`; requiere un build previo de cualquier track anterior):
  ```
  node qa-prerender-test.mjs
  ```
  Salida esperada: tabla `=== PRERENDER QA RESULTS ===` con los ~20 checks. Si los tracks C/E aún no están mergeados, los checks `id: articles` / `aria-label` fallarán (exit 1) — es el comportamiento correcto; se re-ejecuta en G4 cuando todo esté integrado.

- [ ] **Step 5: Commit** (desde `portfolio/`):
  ```
  git add qa-prerender-test.mjs qa-visual-test.mjs .gitignore && git commit -m "chore: Add prerender QA script with SEO and responsive checks"
  ```
  Salida esperada: `3 files changed`.

---

### Task G4: Verificación final (preparación de /verify — RPI paso 5)

**Files:**
- Test: ninguno nuevo — ejecuta `portfolio/package.json` scripts, `portfolio/scripts/lib/` tests y `portfolio/qa-prerender-test.mjs`

**Interfaces:**
- Consumes: TODOS los tracks mergeados (este es el último task del plan). `npm run build` con hooks `prebuild`/`postbuild`; tests unitarios en `portfolio/scripts/lib/*.test.mjs` (track de scripts); `qa-prerender-test.mjs` (G3).
- Produces: evidencia de verificación para declarar VERIFIED. Ningún cambio de código (salvo el posible refresh de sellos SEO, ver Step 5).

Todos los comandos se ejecutan en `portfolio/` salvo que se indique lo contrario.

- [ ] **Step 1: Build completo.**
  ```
  npm run build
  ```
  Esperado: exit 0. La salida incluye, en orden: logs de `fetch-articles.mjs` y `stamp-seo.mjs` (prebuild), `tsc -b` sin errores, `vite build` terminando en `✓ built in ...`, y la línea de log de `scripts/prerender.mjs` (postbuild) confirmando que reescribió `dist/index.html` (o un `console.warn` si Chromium no lanzó — en la máquina local Chromium está instalado, así que se espera éxito, no warning).

- [ ] **Step 2: Confirmar que el prerender quedó en dist.**
  ```
  node -e "const h=require('fs').readFileSync('dist/index.html','utf8'); console.log(h.includes('id=\"articles\"') ? 'PRERENDER OK' : 'PRERENDER MISSING')"
  ```
  Esperado: `PRERENDER OK`.

- [ ] **Step 3: Tests unitarios de los scripts de build.**
  ```
  node --test scripts/lib/
  ```
  Esperado: exit 0; resumen del runner con `pass <N>` y `fail 0`.

- [ ] **Step 4: QA de prerender completo.**
  ```
  node qa-prerender-test.mjs
  ```
  Esperado: exit 0; tabla con TODOS los checks en `PASS` (contenido de las 7 secciones, llms.txt con `## Articles` + `Last updated`, `<lastmod>` reciente, todos los bloques JSON-LD parseables, 4 screenshots en `qa-screenshots/`). Revisar visualmente `qa-screenshots/prerender-mobile-375-articles.png` y `prerender-desktop-1440-articles.png`: cards de artículos legibles, sin overflow horizontal, CTA "Ver todos" visible.

- [ ] **Step 5: Árbol limpio + commit de sellos si aplica** (desde la raíz del repo):
  ```
  git status --short
  ```
  Esperado: salida vacía, O únicamente estos archivos modificados por el prebuild (los sellos de fecha cambian con cada build): `portfolio/index.html`, `portfolio/public/llms.txt`, `portfolio/public/sitemap.xml`, `portfolio/src/data/articles.json`. Cualquier OTRO archivo modificado = investigar antes de continuar. Si solo aparecen los archivos sellados:
  ```
  git add portfolio/index.html portfolio/public/llms.txt portfolio/public/sitemap.xml portfolio/src/data/articles.json && git commit -m "chore: Refresh SEO stamps and articles snapshot"
  ```
  Si la salida ya estaba vacía, no hay commit en este task (task de solo verificación). NO hacer push (regla del proyecto: push solo con confirmación explícita del usuario).

---

### Task G5 (ASK-USER-FIRST — opcional): Limpieza del CSP en vercel.json tras self-hostear las fuentes

**Files:**
- Modify: `portfolio/vercel.json` (línea 72) — **SOLO tras confirmación explícita del usuario**

**Interfaces:**
- Consumes: Track F completado (fuentes via @fontsource en `main.tsx`) y Track D completado (preconnects de Google Fonts eliminados de `index.html`). Sin ambos, este cambio ROMPE la carga de fuentes en producción.
- Produces: CSP sin `fonts.googleapis.com` / `fonts.gstatic.com`.

**REGLA DEL PROYECTO: NO modificar `vercel.json` sin confirmar con el usuario. El ejecutor DEBE preguntar al usuario y recibir un "sí" explícito ANTES del Step 2. Si el usuario no confirma, saltar este task entero.**

- [ ] **Step 1: Preguntar al usuario.** Mensaje exacto a plantear: "Las fuentes ya son self-hosted (@fontsource) y no queda ninguna referencia a Google Fonts en index.html ni en CSS. ¿Confirmas que retire `fonts.googleapis.com` y `fonts.gstatic.com` del CSP de vercel.json?" — Detenerse aquí hasta obtener respuesta. Antes de preguntar, verificar que no quedan referencias:
  ```
  node -e "const fs=require('fs');const hits=['index.html','src'].flatMap(p=>{const walk=d=>fs.statSync(d).isDirectory()?fs.readdirSync(d).flatMap(f=>walk(d+'/'+f)):(fs.readFileSync(d,'utf8').includes('fonts.g')?[d]:[]);return walk(p)});console.log(hits.length?hits.join('\n'):'NO GOOGLE FONTS REFS')"
  ```
  Esperado: `NO GOOGLE FONTS REFS` (ejecutado en `portfolio/`). Si lista archivos, NO proceder: Track D/F incompletos.

- [ ] **Step 2 (solo con confirmación): Editar el header CSP.** En `portfolio/vercel.json` línea 72:

  Código actual:
  ```json
  "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://app.cal.com https://cdn.vercel-insights.com https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://app.cal.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://fernandoprada.com https://*.railway.app https://app.cal.com https://vitals.vercel-insights.com https://va.vercel-scripts.com; frame-src https://app.cal.com;"
  ```

  Código nuevo (cambios: `style-src` pierde `https://fonts.googleapis.com`; `font-src` pierde `https://fonts.gstatic.com`; todo lo demás idéntico):
  ```json
  "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://app.cal.com https://cdn.vercel-insights.com https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline' https://app.cal.com; font-src 'self'; img-src 'self' data: blob: https:; connect-src 'self' https://fernandoprada.com https://*.railway.app https://app.cal.com https://vitals.vercel-insights.com https://va.vercel-scripts.com; frame-src https://app.cal.com;"
  ```

- [ ] **Step 3: Validar JSON** (desde `portfolio/`):
  ```
  node -e "JSON.parse(require('fs').readFileSync('vercel.json','utf8')); console.log('vercel.json VALID')"
  ```
  Esperado: `vercel.json VALID`.

- [ ] **Step 4: Verificación post-deploy (manual, en el siguiente deploy de preview):** abrir el preview de Vercel con DevTools → Console, cargar la página y abrir el popup de Cal.com desde Contact. Esperado: cero errores `Refused to load ... because it violates the following Content Security Policy` y fuentes renderizando en Space Grotesk/Inter (no serif fallback).

- [ ] **Step 5: Commit** (solo si el usuario confirmó y los Steps 3-4 pasaron):
  ```
  git add portfolio/vercel.json && git commit -m "chore: Remove Google Fonts from CSP after self-hosting fonts"
  ```
  Salida esperada: `1 file changed, 1 insertion(+), 1 deletion(-)`.
