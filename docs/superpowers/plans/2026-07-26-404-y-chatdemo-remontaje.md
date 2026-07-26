# Página 404 + Remontaje ChatDemo — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir una página 404 bilingüe y remontar el ChatDemo interactivo contra los backends Railway reales de Impuestify y OpoGuardia.

**Architecture:** Astro 5 multipágina, 0 KB JS salvo islas. La 404 es un `404.astro` estático con toggle ES/EN por script inline (sin isla). El ChatDemo es una isla React `client:idle` dentro de un `<dialog>` nativo, alimentada 100% por props (sin `react-i18next`), que hace `fetch` directo al backend Railway (CORS ya resuelto en ambos backends).

**Tech Stack:** Astro 5, TypeScript strict, React 19 (solo islas), `node --test` (invariantes sobre `dist/`), CSS con tokens del proyecto.

## Global Constraints

- **0 KB JS salvo islas justificadas.** Nuevo JS solo: la isla ChatDemo y un script vanilla mínimo para el `<dialog>`. Nada más.
- **Prohibido `react-i18next` en páginas/componentes.** El ChatDemo recibe textos por props.
- **TypeScript strict, sin `any` explícito.**
- **Todo texto visible vía `t()` / claves i18n** (`src/i18n/ui.ts`), nunca hardcodeado. Simetría ES/EN obligatoria (la vigila `src/i18n/utils.test.mjs`).
- **Tokens de color del sistema**, nunca `rgba(255,255,255,a)` ni hex sueltos. Usar `--color-*`, `--veil-*`, `--text-*`, `--radius-brand`.
- **NO tocar** `vercel.json`, `api/index.py`, FerBot.
- **Commits semánticos.** No `push` sin OK del usuario.
- **`npm run build` antes de `npm test`** (varios tests leen `dist/`). Windows: build vía npm normal.
- URLs de backend (absolutas, verificadas vivas + CORS OK el 2026-07-26):
  - Impuestify: `https://taxia-production.up.railway.app/api/demo/chat`
  - OpoGuardia: `https://proyectopicolo-production.up.railway.app/api/v1/demo/chat`
- El `fetch` del demo **no** envía `credentials` (los backends usan `allow_credentials:true` y devuelven el origin exacto; no hacen falta cookies).

---

## Estructura de archivos

| Archivo | Acción | Responsabilidad |
|---|---|---|
| `src/i18n/ui.ts` | Modificar | Claves nuevas de controles del demo + 404 (ES/EN) |
| `src/layouts/Base.astro` | Modificar | Nuevo prop `noindex?: boolean` (para la 404) |
| `src/pages/404.astro` | Crear | Página 404 bilingüe (toggle por prefijo `/en/`) |
| `scripts/lib/four-oh-four.test.mjs` | Crear | Invariantes estructurales de `dist/404.html` |
| `src/components/ui/ChatDemo.tsx` | Reescribir | Isla chat prop-driven, sin `react-i18next` |
| `src/data/portfolio.ts` | Modificar | `apiUrl` relativo → absoluto (Impuestify + OpoGuardia) |
| `src/components/ProjectCard.astro` | Modificar | Botón "Probar demo" + `<dialog>` + isla + toggle vanilla + CSS |
| `scripts/lib/invariants.test.mjs` | Modificar | Invariante: home emite dialog+trigger para proyectos con demo |
| `package.json` | Modificar | Desinstalar `react-i18next` + `i18next` (quedan muertos) |

**Orden de tareas:** 1 (i18n) → 2 (404, independiente) → 3 (ChatDemo) → 4 (portfolio data) → 5 (ProjectCard wiring) → 6 (limpieza deps + verificación integral).

---

### Task 1: Claves i18n de los controles del demo y la 404

**Files:**
- Modify: `src/i18n/ui.ts` (bloques `es` y `en`)
- Test: `src/i18n/utils.test.mjs` (existente, guardia de simetría)

**Interfaces:**
- Produces: claves `projects.tryDemo`, `projects.closeDemo`, `projects.demoFullVersion`, `projects.demoLatency`, `projects.demoError`, `projects.demoRateLimit`, `projects.demoSources`, `projects.demoPage`, `notFound.title`, `notFound.lead`, `notFound.backHome`, `notFound.backCases`, `notFound.backProfile`, `notFound.backArticles`, `notFound.askBot`. Consumidas por Task 2 (404) y Task 5 (ProjectCard).
- Reutiliza (ya existen, no recrear): `projects.send`, `projects.questionsLeft`, `projects.tryAsking`, `projects.typeQuestion`, `projects.typeQuestionOpo`.

- [ ] **Step 1: Añadir las claves al bloque `es` de `ui.ts`**

En `src/i18n/ui.ts`, dentro del objeto `es`, junto a las demás `projects.*` (tras `"projects.typeQuestionOpo"`), añade:

```ts
    "projects.tryDemo": "Probar demo",
    "projects.closeDemo": "Cerrar demo",
    "projects.demoFullVersion": "Accede a la versión completa →",
    "projects.demoLatency": "La demo usa el modelo real: la respuesta puede tardar unos segundos.",
    "projects.demoError": "Error al procesar tu pregunta. Inténtalo de nuevo.",
    "projects.demoRateLimit": "Límite alcanzado. Espera un minuto o accede a la versión completa.",
    "projects.demoSources": "Fuentes",
    "projects.demoPage": "pág.",
    "notFound.title": "Página no encontrada",
    "notFound.lead": "La página que buscas no existe o se movió.",
    "notFound.backHome": "Inicio",
    "notFound.backCases": "Casos",
    "notFound.backProfile": "Perfil",
    "notFound.backArticles": "Artículos",
    "notFound.askBot": "¿Perdido? Pregúntale al bot, abajo a la derecha.",
```

- [ ] **Step 2: Añadir las mismas claves al bloque `en` de `ui.ts`**

Dentro del objeto `en`, junto a las demás `projects.*`, añade:

```ts
    "projects.tryDemo": "Try the demo",
    "projects.closeDemo": "Close demo",
    "projects.demoFullVersion": "Go to the full version →",
    "projects.demoLatency": "The demo uses the real model: responses can take a few seconds.",
    "projects.demoError": "Something went wrong. Please try again.",
    "projects.demoRateLimit": "Limit reached. Wait a minute or go to the full version.",
    "projects.demoSources": "Sources",
    "projects.demoPage": "p.",
    "notFound.title": "Page not found",
    "notFound.lead": "The page you are looking for does not exist or has moved.",
    "notFound.backHome": "Home",
    "notFound.backCases": "Cases",
    "notFound.backProfile": "Profile",
    "notFound.backArticles": "Articles",
    "notFound.askBot": "Lost? Ask the bot, bottom right.",
```

- [ ] **Step 3: Correr la guardia de simetría i18n**

Run: `npm test --prefix portfolio -- src/i18n/utils.test.mjs`
(o desde `portfolio/`: `node --experimental-strip-types --test src/i18n/utils.test.mjs`)
Expected: PASS — en particular `ui: es y en tienen exactamente el mismo conjunto de claves`. Si falla con `missingInEn`/`missingInEs`, hay una clave desalineada: corrígela.

- [ ] **Step 4: Commit**

```bash
git add portfolio/src/i18n/ui.ts
git commit -m "feat(i18n): claves para el ChatDemo y la página 404"
```

---

### Task 2: Página 404 bilingüe

**Files:**
- Modify: `src/layouts/Base.astro:20-27` y `:83` (prop `noindex`)
- Create: `src/pages/404.astro`
- Create: `scripts/lib/four-oh-four.test.mjs`

**Interfaces:**
- Consumes: claves `notFound.*` de Task 1; `Base.astro` (layout).
- Produces: `dist/404.html` tras build. Marcadores estructurales `data-lang-block="es"` y `data-lang-block="en"` que consume el test.

- [ ] **Step 1: Escribir el test de invariantes de la 404 (fallará primero)**

Crea `portfolio/scripts/lib/four-oh-four.test.mjs`:

```js
/**
 * Invariantes estructurales de dist/404.html. No conoce ni una frase de copy:
 * comprueba que la 404 existe, es noindex, trae ambos bloques de idioma y el
 * script que alterna por prefijo /en/, y links de vuelta. Requiere `npm run build`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE = join(ROOT, 'dist', '404.html');
const HINT = 'ejecuta `npm run build` antes de este test';

const exists = existsSync(FILE);
const html = exists ? readFileSync(FILE, 'utf8') : '';

test('dist/404.html existe', () => {
  assert.ok(exists, `dist/404.html no existe — ${HINT}`);
});

test('la 404 es noindex', () => {
  assert.match(html, /<meta name="robots" content="[^"]*noindex[^"]*"/i);
});

test('la 404 trae ambos bloques de idioma', () => {
  assert.match(html, /data-lang-block="es"/);
  assert.match(html, /data-lang-block="en"/);
});

test('la 404 trae el script que alterna por prefijo /en/', () => {
  assert.ok(html.includes("/en/"), 'el script debe comprobar el prefijo /en/');
  assert.match(html, /data-lang-block/);
});

test('la 404 enlaza de vuelta al inicio en ambos idiomas', () => {
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/en\/"/);
});
```

- [ ] **Step 2: Build y correr el test para verlo fallar**

Run (desde `portfolio/`): `npm run build` (o si aún no hay build previo, igualmente) y luego
`node --experimental-strip-types --test scripts/lib/four-oh-four.test.mjs`
Expected: FAIL en `dist/404.html existe` (aún no se ha creado `404.astro`).

- [ ] **Step 3: Añadir el prop `noindex` a `Base.astro`**

En `src/layouts/Base.astro`, amplía la interfaz `Props` (líneas ~20-26):

```ts
interface Props {
  lang: 'es' | 'en';
  title: string;
  description: string;
  /** Ruta equivalente en el otro idioma, para el par hreflang. */
  altPath: string;
  /** true en páginas que no deben indexarse (p. ej. la 404). */
  noindex?: boolean;
}
const { lang, title, description, altPath, noindex = false } = Astro.props;
```

Y reemplaza la línea `<meta name="robots" ...>` (actual línea 83) por:

```astro
    <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-snippet:-1, max-image-preview:large"} />
```

- [ ] **Step 4: Crear `src/pages/404.astro`**

```astro
---
import Base from '../layouts/Base.astro';
import { useTranslations } from '../i18n/utils.ts';

const es = useTranslations('es');
const en = useTranslations('en');
---
<Base lang="es" title="404" description="404" altPath="/" noindex>
  <main class="notfound">
    <p class="notfound__code" aria-hidden="true">404</p>

    <div data-lang-block="es">
      <h1 class="notfound__title">{es('notFound.title')}</h1>
      <p class="notfound__lead">{es('notFound.lead')}</p>
      <nav class="notfound__links" aria-label="404 ES">
        <a href="/">{es('notFound.backHome')}</a>
        <a href="/casos">{es('notFound.backCases')}</a>
        <a href="/perfil">{es('notFound.backProfile')}</a>
        <a href="/articulos">{es('notFound.backArticles')}</a>
      </nav>
      <p class="notfound__bot">{es('notFound.askBot')}</p>
    </div>

    <div data-lang-block="en" hidden>
      <h1 class="notfound__title">{en('notFound.title')}</h1>
      <p class="notfound__lead">{en('notFound.lead')}</p>
      <nav class="notfound__links" aria-label="404 EN">
        <a href="/en/">{en('notFound.backHome')}</a>
        <a href="/en/cases">{en('notFound.backCases')}</a>
        <a href="/en/profile">{en('notFound.backProfile')}</a>
        <a href="/en/articles">{en('notFound.backArticles')}</a>
      </nav>
      <p class="notfound__bot">{en('notFound.askBot')}</p>
    </div>
  </main>

  <script is:inline>
    // Hosting estático sirve un único 404.html. Si la ruta rota empieza por
    // /en/, mostramos el bloque inglés; si no, el español (default sin JS).
    (function () {
      if (location.pathname.startsWith('/en/')) {
        var es = document.querySelector('[data-lang-block="es"]');
        var en = document.querySelector('[data-lang-block="en"]');
        if (es) es.hidden = true;
        if (en) en.hidden = false;
      }
    })();
  </script>
</Base>

<style>
  .notfound {
    max-width: 40rem;
    margin: 0 auto;
    padding: 6rem 1.5rem 8rem;
    text-align: center;
  }
  .notfound__code {
    font-family: var(--font-mono);
    font-size: var(--text-3xl);
    color: var(--color-accent-electric-text);
    letter-spacing: 0.1em;
    margin: 0 0 1rem;
  }
  .notfound__title { font-size: var(--text-2xl); margin: 0 0 0.75rem; }
  .notfound__lead { color: var(--color-text-secondary); margin: 0 0 2rem; }
  .notfound__links {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    justify-content: center;
    margin-bottom: 2rem;
  }
  .notfound__links a {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--color-accent-electric-text);
    text-decoration: none;
    border: 1px solid var(--veil-10);
    border-radius: 999px;
    padding: 0.35rem 0.9rem;
  }
  .notfound__links a:hover { border-color: var(--color-accent-light); }
  .notfound__bot { color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
```

- [ ] **Step 5: Build y correr el test para verlo pasar**

Run (desde `portfolio/`): `npm run build` y luego
`node --experimental-strip-types --test scripts/lib/four-oh-four.test.mjs`
Expected: PASS los 5 tests.

- [ ] **Step 6: Commit**

```bash
git add portfolio/src/layouts/Base.astro portfolio/src/pages/404.astro portfolio/scripts/lib/four-oh-four.test.mjs
git commit -m "feat(404): página 404 bilingüe con noindex e invariantes"
```

---

### Task 3: Reescribir `ChatDemo.tsx` sin `react-i18next`

**Files:**
- Modify (reescritura completa): `src/components/ui/ChatDemo.tsx`
- Sin cambios: `src/components/ui/ChatDemo.css` (los nombres de clase se conservan)

**Interfaces:**
- Produces: `export const ChatDemo: React.FC<ChatDemoProps>` con esta interfaz **exacta** (la consume Task 5):

```ts
export interface ChatDemoLabels {
  placeholder: string;
  send: string;
  tryAsking: string;
  fullVersion: string;
  remaining: string;      // sufijo tras el número, p. ej. "preguntas restantes"
  latencyNote: string;
  errorGeneric: string;
  errorRateLimit: string;
  sources: string;        // "Fuentes"
  page: string;           // "pág."
}
export interface ChatDemoProps {
  appName: string;
  icon: string;
  apiUrl: string;
  appUrl: string;
  welcome: string;
  exampleQuestions: string[];
  labels: ChatDemoLabels;
}
```

- [ ] **Step 1: Reescribir el componente**

Reemplaza **todo** el contenido de `src/components/ui/ChatDemo.tsx` por:

```tsx
/**
 * ChatDemo — isla de chat en vivo para las demos de proyectos.
 * Prop-driven: NO usa react-i18next (los textos llegan ya localizados como
 * props desde el .astro que la monta). Hace fetch directo al backend Railway
 * (CORS resuelto en el backend); sin credentials.
 */
import React, { useState, useRef, useEffect } from 'react';
import './ChatDemo.css';

export interface ChatDemoLabels {
    placeholder: string;
    send: string;
    tryAsking: string;
    fullVersion: string;
    remaining: string;
    latencyNote: string;
    errorGeneric: string;
    errorRateLimit: string;
    sources: string;
    page: string;
}

export interface ChatDemoProps {
    appName: string;
    icon: string;
    apiUrl: string;
    appUrl: string;
    welcome: string;
    exampleQuestions: string[];
    labels: ChatDemoLabels;
}

interface Message {
    id: string;
    type: 'user' | 'assistant';
    content: string;
    sources?: Array<{ title: string; page?: number }>;
}

interface ChatResponse {
    response: string;
    sources?: Array<{ title: string; page?: number }>;
    remaining_requests?: number;
}

export const ChatDemo: React.FC<ChatDemoProps> = ({
    appName,
    icon,
    apiUrl,
    appUrl,
    welcome,
    exampleQuestions,
    labels,
}) => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 'welcome', type: 'assistant', content: welcome },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [remainingRequests, setRemainingRequests] = useState<number | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Solo la lista interna hace scroll, nunca el documento (scrollIntoView
    // arrastraría toda la página hacia este widget bajo el fold).
    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) container.scrollTop = container.scrollHeight;
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            type: 'user',
            content: input.trim(),
        };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: userMessage.content }),
            });

            if (!response.ok) {
                throw new Error(response.status === 429 ? labels.errorRateLimit : labels.errorGeneric);
            }

            const data: ChatResponse = await response.json();
            setMessages((prev) => [
                ...prev,
                { id: `${Date.now()}-a`, type: 'assistant', content: data.response, sources: data.sources },
            ]);
            if (typeof data.remaining_requests === 'number') {
                setRemainingRequests(data.remaining_requests);
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : labels.errorGeneric;
            setMessages((prev) => [...prev, { id: `${Date.now()}-e`, type: 'assistant', content: `❌ ${msg}` }]);
        } finally {
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    return (
        <div className="chat-demo">
            <div className="chat-demo__header">
                <div className="chat-demo__header-content">
                    <div className="chat-demo__icon">{icon}</div>
                    <div>
                        <h3 className="chat-demo__title">{appName}</h3>
                        <p className="chat-demo__subtitle">{labels.latencyNote}</p>
                    </div>
                </div>
                {remainingRequests !== null && (
                    <div className="chat-demo__counter">
                        <span className="chat-demo__counter-badge">
                            {remainingRequests} {labels.remaining}
                        </span>
                    </div>
                )}
            </div>

            <div className="chat-demo__messages" ref={messagesContainerRef}>
                {messages.map((message) => (
                    <div key={message.id} className={`chat-demo__message chat-demo__message--${message.type}`}>
                        <div className="chat-demo__message-avatar">{message.type === 'user' ? '👤' : '🤖'}</div>
                        <div className="chat-demo__message-content">
                            <div className="chat-demo__message-text">
                                {message.content.split('\n').map((line, i) => (
                                    <p key={i}>{line}</p>
                                ))}
                            </div>
                            {message.sources && message.sources.length > 0 && (
                                <div className="chat-demo__sources">
                                    <strong>📚 {labels.sources}:</strong>
                                    <ul>
                                        {message.sources.map((source, idx) => (
                                            <li key={idx}>
                                                {source.title}
                                                {source.page && ` (${labels.page} ${source.page})`}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="chat-demo__message chat-demo__message--assistant">
                        <div className="chat-demo__message-avatar">🤖</div>
                        <div className="chat-demo__message-content">
                            <div className="chat-demo__typing"><span></span><span></span><span></span></div>
                        </div>
                    </div>
                )}
            </div>

            {messages.length === 1 && !isLoading && exampleQuestions.length > 0 && (
                <div className="chat-demo__examples">
                    <p className="chat-demo__examples-label">💡 {labels.tryAsking}</p>
                    <div className="chat-demo__examples-buttons">
                        {exampleQuestions.map((question, idx) => (
                            <button key={idx} onClick={() => { setInput(question); inputRef.current?.focus(); }} className="chat-demo__example-button">
                                {question}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="chat-demo__input-form">
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={labels.placeholder}
                    className="chat-demo__input"
                    maxLength={500}
                    disabled={isLoading}
                />
                <button type="submit" disabled={!input.trim() || isLoading} className="chat-demo__send-button" aria-label={labels.send}>
                    {isLoading ? (
                        <span className="chat-demo__send-loading">⏳</span>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                        </svg>
                    )}
                </button>
            </form>

            <div className="chat-demo__footer">
                <a href={appUrl} target="_blank" rel="noopener noreferrer" className="chat-demo__footer-link">
                    🚀 {labels.fullVersion}
                </a>
            </div>
        </div>
    );
};
```

- [ ] **Step 2: Type-check vía build**

Run (desde `portfolio/`): `npm run build`
Expected: PASS `astro check` + `tsc` sin errores. Como aún nadie importa la nueva firma, esto solo valida que el componente compila.

- [ ] **Step 3: Commit**

```bash
git add portfolio/src/components/ui/ChatDemo.tsx
git commit -m "refactor(chatdemo): isla prop-driven sin react-i18next"
```

---

### Task 4: `portfolio.ts` — apiUrl absolutos

**Files:**
- Modify: `src/data/portfolio.ts` (bloque `demo` de Impuestify ~línea 300 y de OpoGuardia ~línea 387)

**Interfaces:**
- Consumes: nada. Produces: `projects[].demo.apiUrl` absolutos (los consume Task 5).

- [ ] **Step 1: Cambiar el `apiUrl` de Impuestify**

En `src/data/portfolio.ts`, bloque `demo` de Impuestify, reemplaza:

```ts
            // Use relative path to leverage Vite proxy (avoids CORS)
            apiUrl: '/api/demo/chat',
```

por:

```ts
            apiUrl: 'https://taxia-production.up.railway.app/api/demo/chat',
```

- [ ] **Step 2: Cambiar el `apiUrl` de OpoGuardia**

En el bloque `demo` de OpoGuardia, reemplaza:

```ts
            // Use relative path to leverage Vite proxy (avoids CORS)
            apiUrl: '/api/v1/demo/chat',
```

por:

```ts
            apiUrl: 'https://proyectopicolo-production.up.railway.app/api/v1/demo/chat',
```

- [ ] **Step 3: Type-check vía build**

Run (desde `portfolio/`): `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add portfolio/src/data/portfolio.ts
git commit -m "feat(demo): apiUrl absolutos a los backends Railway"
```

---

### Task 5: `ProjectCard.astro` — botón + `<dialog>` + isla

**Files:**
- Modify: `src/components/ProjectCard.astro` (frontmatter, markup, script, `<style>`)
- Test: `scripts/lib/invariants.test.mjs` (añadir un bloque)

**Interfaces:**
- Consumes: `ChatDemo` / `ChatDemoProps` (Task 3); `project.demo` (Task 4); claves `projects.*` (Task 1).
- Produces: en `dist/index.html` y `dist/en/index.html`, para cada proyecto con `demo`: un `<button data-demo-open="...">` y un `<dialog id="...">`.

- [ ] **Step 1: Escribir el invariante (fallará primero)**

En `portfolio/scripts/lib/invariants.test.mjs`, tras los tests existentes, añade al final:

```js
// --- ChatDemo: los proyectos con demo emiten trigger + dialog en la home ---
test('la home ES emite botón "probar demo" y un <dialog> para los demos', () => {
    const home = pages.find((p) => p.rel === '/index.html');
    assert.ok(home, `no se encontró dist/index.html — ${BUILD_HINT}`);
    const openers = (home.html.match(/data-demo-open="/g) || []).length;
    const dialogs = (home.html.match(/<dialog\b/g) || []).length;
    assert.ok(openers >= 2, `esperados >=2 data-demo-open (Impuestify + OpoGuardia), hay ${openers}`);
    assert.ok(dialogs >= 2, `esperados >=2 <dialog>, hay ${dialogs}`);
});

test('la home EN también emite los triggers de demo', () => {
    const home = pages.find((p) => p.rel === '/en/index.html');
    assert.ok(home, `no se encontró dist/en/index.html — ${BUILD_HINT}`);
    const openers = (home.html.match(/data-demo-open="/g) || []).length;
    assert.ok(openers >= 2, `EN: esperados >=2 data-demo-open, hay ${openers}`);
});
```

- [ ] **Step 2: Build y correr para verlo fallar**

Run (desde `portfolio/`): `npm run build` y luego
`node --experimental-strip-types --test scripts/lib/invariants.test.mjs`
Expected: FAIL en los dos tests nuevos (`hay 0`), porque `ProjectCard` aún no emite dialogs.

- [ ] **Step 3: Reescribir el frontmatter de `ProjectCard.astro`**

Reemplaza el frontmatter (líneas 1-22, hasta el cierre `---`) por:

```astro
---
// portfolio/src/components/ProjectCard.astro
import type { Project } from '../types';
import type { Lang } from '../i18n/ui.ts';
import { useTranslations } from '../i18n/utils.ts';
import { ChatDemo } from './ui/ChatDemo.tsx';

interface Props { project: Project; lang: Lang }
const { project, lang } = Astro.props;
const t = useTranslations(lang);
const { id, name, tagline, description, technologies, liveUrl, githubUrl, status, demo } = project;

const link = liveUrl ?? githubUrl;
const linkLabel = liveUrl ? t('projects.goToApp') : t('projects.viewCode');
const statusLabel = status === 'production'
  ? t('projects.production')
  : status === 'development'
    ? t('projects.development')
    : t('projects.archived');

const dialogId = `demo-${id}`;
const demoLabels = demo && {
  placeholder: id === 'opoguardia' ? t('projects.typeQuestionOpo') : t('projects.typeQuestion'),
  send: t('projects.send'),
  tryAsking: t('projects.tryAsking'),
  fullVersion: t('projects.demoFullVersion'),
  remaining: t('projects.questionsLeft'),
  latencyNote: t('projects.demoLatency'),
  errorGeneric: t('projects.demoError'),
  errorRateLimit: t('projects.demoRateLimit'),
  sources: t('projects.demoSources'),
  page: t('projects.demoPage'),
};
---
```

- [ ] **Step 4: Añadir botón + dialog al markup**

Dentro del `<article class="project-card">`, tras el bloque del link existente (el `{link && (...)}`), añade:

```astro
  {demo && demoLabels && (
    <>
      <button type="button" class="project-card__demo-btn" data-demo-open={dialogId}>
        {t('projects.tryDemo')} ▶
      </button>
      <dialog id={dialogId} class="demo-dialog" aria-label={name}>
        <div class="demo-dialog__head">
          <span class="demo-dialog__name">{demo.icon} {name}</span>
          <button type="button" class="demo-dialog__close" data-demo-close aria-label={t('projects.closeDemo')}>✕</button>
        </div>
        <ChatDemo
          client:idle
          appName={name}
          icon={demo.icon}
          apiUrl={demo.apiUrl}
          appUrl={liveUrl ?? '#'}
          welcome={demo.welcome[lang]}
          exampleQuestions={demo.exampleQuestions.map((q) => q[lang])}
          labels={demoLabels}
        />
      </dialog>
    </>
  )}
```

- [ ] **Step 5: Añadir el script vanilla del dialog (delegado, una vez)**

Tras el `</article>` (fuera del `<style>`), añade un `<script>` de módulo (Astro lo deduplica aunque la card se use N veces):

```astro
<script>
  // Control del <dialog> nativo por delegación. Un solo listener para todas
  // las cards. showModal() da focus trap + cierre con Esc de serie.
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const opener = target.closest('[data-demo-open]');
    if (opener) {
      const dlg = document.getElementById(opener.getAttribute('data-demo-open')!);
      if (dlg instanceof HTMLDialogElement) dlg.showModal();
      return;
    }
    if (target.closest('[data-demo-close]')) {
      target.closest('dialog')?.close();
      return;
    }
    // Click en el backdrop (el propio <dialog>) cierra.
    if (target instanceof HTMLDialogElement) target.close();
  });
</script>
```

- [ ] **Step 6: Añadir estilos del botón y el dialog**

Dentro del `<style>` de `ProjectCard.astro`, añade:

```css
  .project-card__demo-btn {
    margin-top: 0.75rem;
    align-self: flex-start;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--color-on-accent-electric);
    background: var(--color-accent-electric);
    border: none;
    border-radius: 999px;
    padding: 0.4rem 1rem;
    cursor: pointer;
  }
  .project-card__demo-btn:hover { filter: brightness(1.05); }

  .demo-dialog {
    width: min(32rem, 92vw);
    max-height: 85vh;
    padding: 0;
    border: 1px solid var(--veil-10);
    border-radius: var(--radius-brand);
    background: var(--color-bg-elevated);
    color: var(--color-text-primary);
    overflow: hidden;
  }
  .demo-dialog::backdrop { background: rgba(0, 0, 0, 0.6); }
  .demo-dialog__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--veil-10);
  }
  .demo-dialog__name { font-family: var(--font-mono); font-size: var(--text-sm); }
  .demo-dialog__close {
    background: none;
    border: none;
    color: var(--color-text-secondary);
    font-size: var(--text-lg);
    cursor: pointer;
    line-height: 1;
  }
  .demo-dialog__close:hover { color: var(--color-text-primary); }
```

> `::backdrop` no admite variables CSS de forma fiable en todos los motores; el `rgba(0,0,0,.6)` es un overlay de scrim negro, no un color de marca — excepción consciente a la regla de tokens.

- [ ] **Step 7: Build y correr los invariantes para verlos pasar**

Run (desde `portfolio/`): `npm run build` y luego
`node --experimental-strip-types --test scripts/lib/invariants.test.mjs`
Expected: PASS, incluidos los dos tests nuevos (`>=2` openers y dialogs en ES y EN).

- [ ] **Step 8: Commit**

```bash
git add portfolio/src/components/ProjectCard.astro portfolio/scripts/lib/invariants.test.mjs
git commit -m "feat(demo): botón 'probar demo' + dialog con la isla ChatDemo"
```

---

### Task 6: Limpieza de deps muertas + verificación integral

**Files:**
- Modify: `package.json` (quitar `react-i18next`, `i18next`)

**Interfaces:** Consumes: todo lo anterior. Produces: build + suite verde, deps muertas fuera.

- [ ] **Step 1: Confirmar que `react-i18next`/`i18next` quedan sin uso**

Run (desde `portfolio/`): `grep -rnE "from ['\"]react-i18next['\"]|from ['\"]i18next['\"]|initReactI18next" src`
Expected: **sin resultados** (ChatDemo era el único consumidor y ya no lo usa). Si aparece algo, resuélvelo antes de desinstalar.

- [ ] **Step 2: Desinstalar ambas deps**

Run (desde `portfolio/`): `npm uninstall react-i18next i18next`
Expected: se actualizan `package.json` y `package-lock.json`.

- [ ] **Step 3: Build completo**

Run (desde `portfolio/`): `npm run build`
Expected: PASS `astro check` + `tsc` + `vite build`. Sin errores de import por las deps quitadas.

- [ ] **Step 4: Suite completa de tests**

Run (desde `portfolio/`): `npm test`
Expected: PASS todo (≥219 previos + los nuevos de 404 e invariantes de demo + simetría i18n).

- [ ] **Step 5: Verificación manual en navegador (no automatizable)**

Con el sitio construido (`npm run preview` desde `portfolio/`):
1. Abrir `/proyecto-inexistente` → ver la 404 en ES, links de vuelta OK.
2. Abrir `/en/does-not-exist` → cuerpo de la 404 en EN.
3. Home: pulsar "Probar demo ▶" en Impuestify → abre modal → enviar "¿Qué es el IRPF?" → llega respuesta real (esperar 11-13 s, con typing indicator). Cerrar con ✕ y con Esc.
4. Repetir con OpoGuardia (respuesta ~18 s).
5. Confirmar en DevTools → Network que el `fetch` va a la URL Railway absoluta y responde 200 (sin error CORS en consola).

Marcar este step como hecho solo tras verlo funcionar en el navegador.

- [ ] **Step 6: Commit**

```bash
git add portfolio/package.json portfolio/package-lock.json
git commit -m "chore(deps): quitar react-i18next e i18next (ya sin uso)"
```

---

## Self-review (hecho por el autor del plan)

**Cobertura del spec:**
- Parte A (404): Task 2 ✅ — 404.astro, bilingüe por prefijo, noindex, Base con prop `noindex`, limitación de chrome ES aceptada (documentada en spec).
- Parte B1 (ChatDemo sin react-i18next): Task 3 ✅.
- Parte B2 (apiUrl absolutos; ambos ya tienen demo): Task 4 ✅.
- Parte B3 (botón + dialog + isla client:idle): Task 5 ✅. `client:idle` (no `client:visible`) porque el `<dialog>` cerrado es `display:none` y un IntersectionObserver nunca dispararía → la isla no hidrataría.
- Parte B4 (claves i18n): Task 1 ✅.
- Parte B5 (UX latencia): nota en el subtítulo del header + typing indicator + input disabled ✅ (Task 3).
- "Sin tocar vercel.json / FerBot / api": respetado ✅.
- Extra no previsto en el spec pero correcto: desinstalar `react-i18next`/`i18next` (Task 6), muertas tras la reescritura.

**Placeholders:** ninguno — todos los steps traen código/comandos reales.

**Consistencia de tipos:** `ChatDemoProps`/`ChatDemoLabels` definidos en Task 3 y consumidos idénticos en Task 5 (`demoLabels` mapea las 10 propiedades de `ChatDemoLabels`). `project.demo` (`ProjectDemo`) sin cambios de tipo.

**Nota de verificación:** los tests de `dist/` exigen `npm run build` antes; cada tarea con test lo incluye explícitamente.
