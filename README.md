# Fernando Prada — Microsoft MVP · AI Architect & Tech Lead

Código de mi web personal: https://fernandopradagorge.dev

Sistemas multiagente, RAG y gobierno de IA enterprise en producción, sobre el stack de Microsoft. La web reúne casos reales anonimizados, proyectos propios, charlas, vídeos, guías, artículos y FerBot, un asistente con RAG sobre mi trayectoria.

## Stack

| Parte | Tecnología |
|-------|------------|
| Web | Astro 7 (estático), TypeScript, CSS propio con tokens |
| Interactividad | Una sola isla React: FerBot |
| FerBot | FastAPI serverless en Vercel, RAG con embeddings de OpenAI, GPT-5.4 mini, moderación y Prompt Guard con Groq |
| Idiomas | Español (por defecto) e inglés |
| Deploy | Cloudflare Workers (web) y Vercel (FerBot) |

## Arrancar en local

```bash
cd portfolio
npm install
npm run dev
```

Build completo (scripts de datos, guardián de traducciones y `astro check`):

```bash
npm run build
npm test
```

Más detalle en [`portfolio/DEPLOY.md`](portfolio/DEPLOY.md) y en [`CLAUDE.md`](CLAUDE.md).

## Contacto

- [LinkedIn](https://www.linkedin.com/in/fernandopradagorge/)
- [Reserva 30 minutos](https://cal.com/fernando-prada-s6nq1v/30min)
