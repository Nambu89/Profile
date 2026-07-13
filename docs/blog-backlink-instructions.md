# Backlink desde MSTechGeeks hacia fernandoprada.com

Acción manual (fuera de este repo) para cerrar el loop de entidad bidireccional:
el portfolio ya enlaza a tu página de autor con `rel="me"` y `sameAs`; falta que
el blog enlace de vuelta. Un enlace en una sola dirección es solo una mención;
cuando ambos sitios se enlazan mutuamente, Google y los crawlers de IA (GPTBot,
ClaudeBot, PerplexityBot) pueden confirmar que el autor del blog y el dueño del
portfolio son la misma entidad, y atribuyen los artículos a tu perfil.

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
    "url": "https://fernandoprada.com/",
    "sameAs": [
      "https://www.linkedin.com/in/fernandopradagorge/",
      "https://github.com/Nambu89"
    ]
  }
}
```

El `@id` debe ser exactamente `https://fernandoprada.com/#fernando-prada` — es
el identificador de entidad que declara el JSON-LD del portfolio, y usar el
mismo valor en ambos sitios es lo que une las dos presencias para Google y los
crawlers de IA. El `sameAs` repite los mismos perfiles de LinkedIn y GitHub que
declara el portfolio: cuantos más sitios afirmen la misma lista, más fuerte es
la señal de entidad.

## 4. Verificación

1. Abre un artículo → Ver código fuente → busca `fernandoprada.com` (debe aparecer).
2. Pasa la URL del artículo por el Rich Results Test de Google y comprueba que
   el `author.url` apunta a `https://fernandoprada.com/`.
3. En unos días, busca "Fernando Prada mstechgeeks" en Perplexity/ChatGPT y
   comprueba que asocia los artículos con el portfolio.
