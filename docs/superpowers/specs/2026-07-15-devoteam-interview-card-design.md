# Devoteam interview card — design spec

**Date:** 2026-07-15
**Status:** Approved (design), pending implementation

## Goal

Surface the Devoteam "People Stories" interview
(`https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/`)
in the portfolio as third-party social proof, and register it as an authority
backlink for SEO / AI discoverability.

Chosen shape (after brainstorming): a **minimal sub-card inside the Devoteam
card of the Journey section** (label + quote + link to the full interview),
plus discoverability entries in `llms.txt` and `index.html` JSON-LD.

## Constraints / findings

- Journey is a **pinned horizontal scroller** mapping `experiences`
  (`src/components/sections/Journey.tsx`). Each experience renders one card
  (year, role, company, description, tech tags). The interview sub-card must fit
  inside a card without breaking the horizontal scroll (contained height).
- `stamp-seo.mjs` rewrites **only** the `## Articles` section and the
  `# Last updated:` line of `public/llms.txt`, and **only** the content between
  `ARTICLES-JSONLD:START/END` markers + `dateModified` in `index.html`.
  → A new `## Press` section in `llms.txt` and a `subjectOf` field in the Person
  JSON-LD both survive the build. Verified against `scripts/stamp-seo.mjs`.
- `Experience` type has no interview field → add an optional one so only the
  Devoteam entry carries it; other experiences untouched.

## Changes

### 1. Type — `src/types/index.ts`
Add optional field to `Experience`:
```ts
interview?: {
  url: string;
  source: string;          // "Devoteam"
  quote: LocalizedString;  // pull quote
};
```

### 2. Data — `src/data/portfolio.ts` (`experiences[0]`, devoteam)
```ts
interview: {
  url: 'https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/',
  source: 'Devoteam',
  quote: {
    es: 'Solo es imposible aquello que no se intenta. La regla del 1%: siempre un 1% mejor que ayer.',
    en: "The only thing that's impossible is what you don't attempt. The 1% rule: always 1% better than yesterday."
  }
}
```

### 3. Render — `src/components/sections/Journey.tsx`
After `journey__tech-tags`, render `{exp.interview && (...)}`: a sub-card with
- label: `📰 {t('journey.interview.label')} · {exp.interview.source}`
- quote: `<blockquote>{localized(exp.interview.quote)}</blockquote>`
- link: `<a href={exp.interview.url} target="_blank" rel="noopener noreferrer">{t('journey.interview.readFull')} ↗</a>`

### 4. Styles — `src/components/sections/Journey.css`
`.journey__interview` — contained block inside the card: surface `#1a1a1f`,
border `rgba(255,255,255,0.1)`, lime accent `#D2FF00` on the link / left border.
Must not grow the card enough to break horizontal scroll.

### 5. i18n — ES + EN resource files
- `journey.interview.label` → "Entrevista" / "Interview"
- `journey.interview.readFull` → "Leer entrevista completa" / "Read full interview"

### 6. SEO — `public/llms.txt`
New `## Press` section (placed before `## Certifications`, outside the
stamp-managed `## Articles` section):
```
## Press

- [Interview: Fernando Prada, AI Tech Lead & Architect at Devoteam](https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/) — People Stories feature by Devoteam on his role, working approach, and enterprise AI projects.
```

### 7. SEO — `index.html` Person JSON-LD
Add `subjectOf` to the existing `Person` object (outside the ARTICLES-JSONLD
markers so `stamp-seo.mjs` never touches it):
```json
"subjectOf": {
  "@type": "NewsArticle",
  "headline": "Conoce a Fernando Prada, Líder técnico y Arquitecto en IA en Devoteam",
  "url": "https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/",
  "publisher": { "@type": "Organization", "name": "Devoteam" }
}
```

## Out of scope (YAGNI)

- Enriching Devoteam highlights with named enterprise clients (Cellnex, TOLSA,
  Masnou, ANESVAD).
- A dedicated top-level "Press" section in the section registry.
- The "musicals fan" personal detail.

## Verification

- `npm run build` (cwd `portfolio/`) green → `tsc -b` passes (types OK) +
  `vite build` passes. This is the gate.
- Optional: `/qa` visual check of the card in the Journey section.
