# Diseño — Página 404 + Remontaje del ChatDemo en vivo

**Fecha:** 2026-07-26
**Estado:** Aprobado por el usuario, pendiente de plan de implementación

Dos huecos de completitud del sitio, independientes entre sí, agrupados en un
solo spec por cercanía temporal:

- **Parte A** — página 404 (no existe; Vercel sirve su pantalla genérica desde
  que se quitó el rewrite SPA).
- **Parte B** — remontar el ChatDemo interactivo (se perdió en la migración a
  Astro) contra los backends de demo reales de Impuestify y OpoGuardia.

---

## Contexto verificado

- Stack: Astro 5 multipágina, 0 KB de JS salvo FerBot (`client:idle`). Cualquier
  JS nuevo se justifica.
- `react-i18next` **se eliminó de las páginas** en la migración. No reintroducir.
- Los proyectos se renderizan en `src/pages/index.astro` y `.../en/index.astro`
  vía `ProjectCard.astro`, desde `src/data/portfolio.ts` (`projects`, 5).
- `ProjectDemo` (en `src/types/index.ts`): `{ apiUrl, icon, welcome, exampleQuestions }`.
  Solo Impuestify tiene bloque `demo` hoy; su `apiUrl` es relativo (`/api/demo/chat`).
- `ChatDemo.tsx`/`.css` sobreviven sin montar en `src/components/ui/`. Usan
  `react-i18next` y props que ya no casan con `ProjectDemo` (drift).

### Backends de demo (probados en vivo 2026-07-26)

| | Impuestify | OpoGuardia |
|---|---|---|
| URL base | `https://taxia-production.up.railway.app` | `https://proyectopicolo-production.up.railway.app` |
| Endpoint | `POST /api/demo/chat` | `POST /api/v1/demo/chat` |
| Respuesta | `{response, sources:[{title,page}], demo, remaining_requests, processing_time}` | `{response, ...}` |
| Latencia real | 11-13 s (no cold start) | ~18 s |
| Rate limit | 10 req/min/IP | sí |
| CORS `fernandopradagorge.dev` | ✅ ACAO emitido | ✅ ACAO emitido |

CORS resuelto por el usuario en Railway (`ALLOWED_ORIGINS` en Impuestify,
`CORS_ORIGINS` en OpoGuardia). Ambos backends tienen `allow_credentials: true` y
devuelven el origin exacto — el fetch cliente **no** debe enviar
`credentials: 'include'` (no hacen falta cookies).

---

## Parte A — Página 404

### Archivos
- `src/pages/404.astro` (único). En build estático Astro genera `dist/404.html`
  y Vercel lo sirve para cualquier ruta no encontrada. **No** hay 404 por idioma:
  el hosting estático sirve un solo `404.html`.

### Bilingüe sin isla
Script inline mínimo (no hidratado, no React): al cargar, si
`location.pathname` empieza por `/en/` muestra los textos EN, si no, ES. Ambos
bloques van en el HTML; el script solo alterna `hidden`. Degradación: sin JS se
ve el ES (default del sitio).

### Contenido
- `404` grande en `--font-mono` / `--color-accent-electric-text`.
- Titular corto + frase ("La página no existe o se movió").
- Links de vuelta: Home · Casos/Cases · Perfil/Profile · Artículos/Articles
  (rutas correctas por idioma).
- Guiño a FerBot ("o pregúntale al bot, abajo a la derecha").
- Envuelto en `Base.astro` (nav, footer, tema, tokens). Cero color hardcodeado.
  `Base.astro` exige props `{ lang, title, description, altPath }`: `lang='es'`,
  `altPath` apuntando a `/en/404` o `/` (irrelevante para SEO, la página es
  `noindex` por naturaleza — añadir `<meta name="robots" content="noindex">`).
- **Limitación aceptada:** al ser un único `404.html` con `lang='es'`, el
  **nav y footer (chrome de `Base.astro`) salen en ES** también para un
  visitante que caiga en `/en/...`. Solo el **cuerpo** de la 404 alterna ES/EN
  por el script. Aceptable para una página de error; alternar el chrome
  completo exigiría duplicar `Base` en runtime y no compensa.

### Fuera de alcance
- No detección de idioma por `navigator.language` (el prefijo de ruta basta y es
  determinista).

---

## Parte B — ChatDemo remontado

### B1. `ChatDemo.tsx` — reescritura sin `react-i18next`
Recibe **todos** los textos por props (patrón isla FerBot). Nueva interfaz:

```ts
interface ChatDemoProps {
  appName: string;
  icon: string;
  apiUrl: string;          // URL absoluta del backend Railway
  appUrl: string;          // liveUrl para "versión completa"
  welcome: string;         // ya localizado
  exampleQuestions: string[]; // ya localizados
  labels: {
    placeholder: string;
    send: string;
    fullVersion: string;   // "Accede a la versión completa →"
    remaining: (n: number) => string; // "N preguntas restantes"
    latencyNote: string;   // "La demo puede tardar unos segundos (modelo real)"
    errorGeneric: string;
    errorRateLimit: string;
  };
}
```

- Se elimina `import { useTranslation }` y todo `t(...)`.
- El resto de la lógica (estado de mensajes, fetch, typing indicator, scroll
  contenido, sources) se conserva.
- El fetch queda igual salvo: `apiUrl` absoluto; **sin** `credentials`.
- Mensajes de error salen de `labels`, no hardcodeados en español.

### B2. `portfolio.ts` — datos
**Ambos proyectos ya tienen bloque `demo` completo** (Impuestify icon `🧾`,
OpoGuardia icon `🦅`, ambos con `welcome`/`exampleQuestions` ES/EN). El único
cambio es el `apiUrl` relativo → absoluto:
- Impuestify: `/api/demo/chat` → `https://taxia-production.up.railway.app/api/demo/chat`
- OpoGuardia: `/api/v1/demo/chat` → `https://proyectopicolo-production.up.railway.app/api/v1/demo/chat`
- Quitar los comentarios obsoletos "Use relative path to leverage Vite proxy".
- `ProjectDemo` (`{ apiUrl, icon, welcome, exampleQuestions }`) **no cambia**.

### B3. `ProjectCard.astro` — botón + modal
- Si `project.demo` existe: renderizar botón "Probar demo" junto a "Ver app".
- El chat vive en un `<dialog>` nativo (a11y: focus trap + cierre con Esc de
  serie). Estructura: `<dialog><header con título + botón cerrar><ChatDemo island></dialog>`.
- Toggle en **vanilla** (~15 líneas, script `is:inline` o módulo pequeño):
  `btn.onclick → dialog.showModal()`; botón cerrar y click en backdrop →
  `dialog.close()`. Un `id` por card para aislar varios dialogs en la misma
  página.
- La isla `ChatDemo` se monta con **`client:load`** dentro del dialog. Como el
  dialog arranca cerrado pero presente en el DOM, aceptamos que hidrate al
  cargar la sección. (Alternativa `client:visible` evaluada en el plan si el
  peso preocupa; `client:load` es el patrón simple y solo afecta a 2 cards.)
- Los textos de `labels`, `welcome` y `exampleQuestions` se resuelven en el
  `.astro` (por `lang`) y se pasan como props a la isla → sin `react-i18next`.

### B4. i18n — `src/i18n/ui.ts`
Claves nuevas ES/EN (vigiladas por el guard de simetría):
- `projects.tryDemo` ("Probar demo" / "Try the demo")
- `projects.closeDemo` ("Cerrar" / "Close")
- `chatDemo.placeholder`, `chatDemo.send`, `chatDemo.fullVersion`,
  `chatDemo.remaining`, `chatDemo.latencyNote`, `chatDemo.errorGeneric`,
  `chatDemo.errorRateLimit`.

### B5. UX de latencia
- Nota fija visible bajo el input o en el header del modal: `latencyNote`.
- Typing indicator ya existe; se conserva.
- Input y botón enviar deshabilitados mientras `isLoading`.

### Sin tocar
- `vercel.json` (fetch directo, sin proxy → sin `maxDuration`).
- Backend del portfolio (`api/index.py`) y FerBot.
- La lógica de rate limit vive en los backends; el front solo muestra
  `remaining_requests` y el mensaje de 429.

---

## Criterios de éxito

- [ ] `/ruta-inexistente` y `/en/ruta-inexistente` muestran la 404 con nav,
      footer, tema y links de vuelta correctos por idioma.
- [ ] La 404 lleva `noindex`.
- [ ] Botón "Probar demo" aparece en las cards de Impuestify y OpoGuardia
      (ambos idiomas), no en las demás.
- [ ] El modal abre/cierra (botón, Esc, backdrop) y atrapa el foco.
- [ ] Enviar una pregunta a cada demo devuelve respuesta real del backend
      Railway (verificado en navegador, CORS OK).
- [ ] `ChatDemo.tsx` no importa `react-i18next`.
- [ ] `npm run build` pasa (TypeScript + astro check).
- [ ] `npm test` verde (incluida simetría i18n ES/EN por el guard).
- [ ] Home no hidrata islas de ChatDemo salvo las dos previstas.

## Riesgos
- **Latencia 11-18 s**: mitigada con nota + typing indicator, no eliminable
  (inferencia real). Aceptado.
- **Dependencia de uptime externo**: si un backend Railway cae, el demo muestra
  el mensaje de error de `labels`. No tumba el sitio.
- **OpoGuardia**: repo sin tocar desde 2026-02-16 pero backend responde 200 y
  CORS OK. Aceptado.
