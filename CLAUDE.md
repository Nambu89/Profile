# Profile — Portfolio personal de Fernando Prada

Web en producción: https://fernandopradagorge.dev (mudanza de Vercel a Cloudflare Workers en curso; ver `portfolio/DEPLOY.md`).

## Arquitectura

```
Profile/
├── portfolio/                 # La web (Astro 7 + una isla React) y la función FerBot
│   ├── src/
│   │   ├── pages/             # Rutas. ES sin prefijo, EN bajo /en/. Las páginas
│   │   │                      #   grandes son envoltorios de components/pages/*
│   │   ├── components/
│   │   │   ├── pages/         # HomePage, ProfilePage: una sola plantilla para ES y EN
│   │   │   ├── islands/       # FerBotIsland.tsx: la ÚNICA isla React (client:idle)
│   │   │   ├── ui/            # FerBot.tsx + Markdown.tsx (render seguro de respuestas)
│   │   │   └── *.astro        # Hero, Nav, Footer, CaseCard, ProjectCard, Schema...
│   │   ├── content/cases/     # Casos enterprise en MDX, es/ y en/ con el mismo slug
│   │   ├── diagrams/          # Un diagrama SVG por caso (se monta si existe)
│   │   ├── data/              # portfolio.ts (fuente de verdad), articles/talks/shorts JSON
│   │   ├── i18n/              # ui.ts (diccionario ES/EN) + utils.ts (useTranslations)
│   │   ├── layouts/           # Base.astro (head, OG, tema, FerBot) y CaseLayout.astro
│   │   └── styles/            # variables.css (tokens), base.css, animations.css
│   ├── worker/                # FerBot: Worker de Cloudflare en Python sin dependencias (RAG sobre el CV)
│   ├── tests/                 # Tests de FerBot (`npm run test:ferbot`)
│   ├── api/index.py           # FerBot anterior, en Vercel (FastAPI). Se borra al mover el dominio
│   ├── api/data/cv_data.json  # CV preprocesado que usa el RAG
│   ├── requirements.txt       # Deps Python de FerBot. NO BORRAR (ver Reglas críticas)
│   ├── scripts/               # Hooks de prebuild (RSS, Sessionize, Shorts, i18n, llms.txt, worklets de voz)
│   │                          #   y generate-narrations.mjs (manual, gasta créditos de ElevenLabs)
│   ├── public/                # Estáticos: og-image.jpg, badges/, guias/, .well-known/
│   ├── vercel.json            # Headers de seguridad (CSP), rewrite de FerBot, redirects. Fuente también
│   │                          #   de dist/_headers y dist/_redirects (scripts/build-cloudflare.mjs)
│   └── wrangler.jsonc         # Worker de Cloudflare: dist/ y FerBot
├── .github/workflows/         # Refrescos automáticos: artículos (diario), Shorts (cada hora), charlas (mensual)
├── README Proyectos/          # READMEs de los proyectos propios (fuente para las fichas)
├── docs/                      # Planes y notas de trabajo anteriores (histórico)
└── CV/                        # Recursos del CV
```

## Stack

- **Web**: Astro 7 (estático, sin adapter SSR, Vite 8), TypeScript 5.9, React 19 solo para FerBot. Node ≥ 22.23.4 (lo exige Astro 7)
- **Content collections**: `src/content.config.ts` con el loader `glob`; `z` se importa de `astro/zod` (el de `astro:content` está obsoleto)
- **Estilo**: CSS propio con tokens en `src/styles/variables.css`; tema claro/oscuro sin parpadeo (script inline en Base.astro)
- **Animación**: solo CSS. Entrada del hero con keyframes, secciones `.reveal` con `animation-timeline: view()` y View Transitions entre páginas. Todo respeta `prefers-reduced-motion`. No hay GSAP ni Three.js
- **Tipografía**: self-hosted con @fontsource (Inter, Space Grotesk, JetBrains Mono)
- **i18n**: rutas paralelas ES/EN; textos de interfaz en `src/i18n/ui.ts`; datos bilingües con `LocalizedString` (`{ es, en }`)
- **FerBot**: Python puro + RAG, llamando por HTTP a las APIs (sin SDKs); LLM y embeddings en Microsoft Foundry (respaldo: OpenAI directo, GPT-5.4 mini); defensas: regex anti-inyección, Prompt Guard y moderación (Groq), rate limit con un Durable Object (15 peticiones / 5 min por IP), solo acepta el `Origin` de la propia web. El tope de gasto está en la cuota de Foundry
- **FerBot por voz**: agente de ElevenLabs (`agent_4001m8a5kx2se70s8sdqhtaf5t46`, voz clonada de Fernando con `eleven_v4_turbo`, base de conocimiento con el CV). El navegador pide una signed URL de un solo uso a `POST /api/ferbot/voice-session` (Origin obligatorio, 3 sesiones/IP/hora) y abre la conversación con `@elevenlabs/client`, que se carga bajo demanda. Los worklets de audio se copian de `node_modules` a `public/ferbot-voice/` en prebuild (ignorado en git) para no abrir la CSP. Límites en el agente: 3 min por charla, 2 a la vez, 8 al día. Env: `ELEVENLABS_API_KEY` (y opcional `ELEVENLABS_AGENT_ID`)
- **Fichas narradas de Hierro Hispano**: MP3 pregenerados en `public/audio/hierro-hispano/` con `npm run narrations` (modelo `eleven_v4`: la voz de Fernando va siempre con Eleven v4; lanzado a mano con `ELEVENLABS_API_KEY` en el entorno; `--dry-run`, `--budget=N`, `--only=slug`). `src/data/narrations.json` dice qué fichas tienen audio; solo esas pintan el reproductor. Las 44 fichas suman ~40.500 caracteres: no caben en un mes del plan Starter (30.000 créditos, compartidos con la voz de FerBot)
- **Reserva de reuniones**: enlace a Cal.com (no hay embed)
- **Analytics**: ninguna. Si se activa Cloudflare Web Analytics, hay que permitirla en la CSP

## Comandos (desde `portfolio/`)

- `npm run dev`: servidor local
- `npm run build`: `prebuild` (scripts de datos + guardián i18n + llms.txt) → `astro check && astro build` → `postbuild` (guardián de la CSP)
- `npm test`: tests de `scripts/lib/*.test.mjs` y `src/i18n/*.test.mjs` con `node --test`
- `node generate-og-image.mjs`: regenera `public/og-image.jpg` (necesita Playwright)
- `node scripts/generate-og-pages.mjs`: regenera las imágenes OG por página en `public/og/` (podcast y cada episodio, charlas, vídeos, cada caso en ES y EN). Lánzalo al añadir un caso, cambiar un título o publicar un episodio; sin imagen propia, la página usa `og-image.jpg` (y un episodio, la del podcast)

Los scripts de prebuild **no rompen el build** si una fuente externa falla: conservan el snapshot commiteado. La excepción es `guard-i18n.mjs`, que **sí** lo rompe si un caso no tiene paridad ES/EN o si hay castellano en `content/cases/en/`.

`check-csp.mjs` (postbuild) también rompe el build: la CSP de `vercel.json` no lleva `'unsafe-inline'` en `script-src`, sino el hash SHA-256 de cada `<script>` inline. Si tocas un script inline o actualizas Astro (cambia la hidratación de la isla de FerBot), te imprime los hashes que faltan para `script-src`.

## Convenciones

- TypeScript strict, sin `any` explícito
- Componentes `.astro` por defecto; React solo si hace falta estado en cliente (hoy, solo FerBot)
- Textos visibles siempre por `t('clave')` o `LocalizedString`, nunca hardcodeados
- Una página que existe en ES y EN se escribe una vez en `components/pages/` y las rutas solo pasan `lang`
- Casos nuevos: un `.mdx` en `content/cases/es/` y otro con el mismo nombre en `content/cases/en/`
- Commits semánticos: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`
- Imports: Astro/React → libs externas → componentes → datos/utils → tipos → estilos

## Paleta

- Fondo `#0a0a0b`; superficies `#111113` → `#1a1a1f` → `#252530`
- Acento principal `#D2FF00` (lima); secundario `#2d8a5e` (verde bosque)
- Texto `#e2e8f0` / `#94a3b8` / `#64748b`; borde `rgba(255,255,255,0.1)`
- Usa siempre los tokens de `variables.css` (tienen su versión para tema claro), no hex sueltos

## Reglas críticas

- **NO** modificar `vercel.json` sin confirmar con el usuario
- **NO** instalar dependencias sin justificación
- **NO** hacer push sin confirmación explícita
- **NO** escribir secrets en archivos (todo via env vars en Vercel)
- **NO** borrar `portfolio/requirements.txt`: el runtime Python de Vercel instala desde ahí las deps de FerBot. Borrarlo rompe FerBot en producción
- Casos enterprise siempre anonimizados: sector y tamaño, nunca el nombre del cliente
- Entorno Windows del usuario: usar `venv/Scripts/python.exe` para Python
- Siempre `npm run build` después de cambiar algo, para pasar `astro check` y el guardián i18n
- **Archivos que reescriben los workflows**: `src/data/articles.json`, `src/data/talks.json` y `src/data/shorts-live.json` se actualizan solos desde GitHub Actions. Que aparezcan modificados tras un build es normal

## Seguridad

Antes de abrir **cualquier PR con cambios de código**, pasa la skill de seguridad de Fernando (`security-audit-fernando`, que sigue https://github.com/Nambu89/security-audit-skill) en modo revisión del diff. Arregla lo confirmado y lista en el PR lo que quede pendiente de validar. Para una auditoría completa, usa el flujo entero de la skill (perfil `quick` por defecto).

## Flujo de trabajo

1. **Investiga** antes de tocar nada: lee el código real, no te fíes de documentación vieja
2. **Planifica** los pasos concretos y los archivos afectados
3. **Implementa** en una rama, nunca en `main`
4. **Verifica**: `npm run build` (incluye `astro check` y el guardián i18n), `npm test` y, si cambia la interfaz, capturas con Playwright en escritorio y móvil, en ES y EN y en los dos temas
5. **Seguridad**: la skill de seguridad sobre el diff (ver arriba)
6. **PR** con lo que cambia, cómo se ha probado y lo que necesita decisión de Fernando
