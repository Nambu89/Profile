/**
 * Pure helpers for building the two LLM-facing surfaces of the site:
 *   1. the markdown twin of a single case page (`/casos/<slug>.md`,
 *      `/en/cases/<slug>.md`) — consumed by the Astro endpoints
 *      `src/pages/casos/[slug].md.ts` and `src/pages/en/cases/[slug].md.ts`,
 *      which already hold real, Zod-validated `entry.data` + raw `entry.body`
 *      via astro:content, so they never need `parseCaseFrontmatter` below.
 *   2. `public/llms.txt` — consumed by scripts/build-llms.mjs, a plain Node
 *      script that runs OUTSIDE the Astro/Vite pipeline and therefore has no
 *      access to astro:content. It reads the .mdx files itself and hands
 *      them to `parseCaseFrontmatter` to get the same shape of `data`.
 *
 * No I/O anywhere in this file — everything is unit-tested with
 * `node --test scripts/lib/llms.test.mjs` using inline fixtures, no disk
 * reads required.
 */
import { SITE_ORIGIN, buildLlmsArticlesSection, buildLlmsTalksSection, upsertLastUpdated } from './stamp.mjs';

/**
 * Mirrors `casePath()` in `src/lib/cases.ts`. Duplicated instead of imported
 * because that file is TypeScript compiled by Vite/Astro, and this module is
 * plain Node ESM run directly by `node` in `prebuild` — importing a .ts file
 * without Astro's runtime would need `--experimental-strip-types` wired into
 * every caller. Keep the two in sync if the URL scheme ever changes.
 */
export function caseUrl(lang, slug) {
  return lang === 'en' ? `${SITE_ORIGIN}/en/cases/${slug}/` : `${SITE_ORIGIN}/casos/${slug}/`;
}

// ---------------------------------------------------------------------------
// Frontmatter parsing (build-llms.mjs only — see file header)
// ---------------------------------------------------------------------------

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const BLOCK_ITEM_RE = /^\s{2}-\s?/;
const METRIC_RE = /^\{\s*value:\s*"([^"]*)",\s*label:\s*"([^"]*)"\s*\}$/;

function dequote(raw) {
  const s = raw.trim();
  if (s.length >= 2) {
    const first = s[0];
    const last = s[s.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return s.slice(1, -1);
    }
  }
  return s;
}

function parseBlockItem(raw) {
  const m = METRIC_RE.exec(raw.trim());
  if (m) return { value: m[1], label: m[2] };
  return dequote(raw);
}

function parseScalar(value) {
  if (/^\[[\s\S]*\]$/.test(value)) {
    const inner = value.slice(1, -1).trim();
    if (inner === '') return [];
    return inner.split(',').map((s) => dequote(s));
  }
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(value);
  return dequote(value);
}

/**
 * Parses one raw .mdx file (frontmatter + body) into `{ data, body }`.
 * Scoped to the exact YAML subset used under src/content/cases/**: scalar
 * strings, booleans, numbers, ISO dates, inline arrays (`[a, b, c]`) and
 * block sequences (`- item` / `- { value: "...", label: "..." }`). Not a
 * general YAML parser — it only needs to survive the schema declared in
 * src/content.config.ts.
 */
export function parseCaseFrontmatter(raw) {
  const match = FRONTMATTER_RE.exec(raw);
  if (!match) return { data: {}, body: raw };
  const [, frontmatter, rest] = match;
  const lines = frontmatter.split(/\r?\n/);
  const data = {};
  let i = 0;
  while (i < lines.length) {
    const keyMatch = /^([A-Za-z_][\w-]*):[ \t]?(.*)$/.exec(lines[i]);
    if (!keyMatch) {
      i++;
      continue;
    }
    const [, key, tail] = keyMatch;
    const value = tail.trim();
    if (value === '') {
      const items = [];
      let j = i + 1;
      while (j < lines.length && BLOCK_ITEM_RE.test(lines[j])) {
        items.push(lines[j].replace(BLOCK_ITEM_RE, ''));
        j++;
      }
      data[key] = items.map(parseBlockItem);
      i = j;
      continue;
    }
    data[key] = parseScalar(value);
    i++;
  }
  return { data, body: rest.replace(/^\r?\n/, '') };
}

// ---------------------------------------------------------------------------
// Per-case markdown twin
// ---------------------------------------------------------------------------

const TWIN_LABELS = {
  es: { metrics: 'Métricas', impact: 'Impacto', stack: 'Stack', caseStudy: 'Ficha completa', updated: 'Actualizado' },
  en: { metrics: 'Metrics', impact: 'Impact', stack: 'Stack', caseStudy: 'Full case study', updated: 'Updated' },
};

function toIsoDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const s = String(value ?? '').trim();
  const m = /^\d{4}-\d{2}-\d{2}/.exec(s);
  return m ? m[0] : s;
}

/**
 * Builds the full markdown twin of a case page: title, sector/type,
 * description, metrics, the complete narrative body, impact and stack —
 * every part of the ficha that carries information a language model can
 * cite, none of it locked behind a DOM.
 *
 * @param {{title:string, sector:string, type:string, description:string,
 *   metrics:{value:string,label:string}[], impact:string[], stack:string[],
 *   updated:Date|string}} data  Matches CaseEntry['data'] (src/lib/cases.ts).
 * @param {string} body  Raw MDX body (CaseEntry['body']), prose only.
 * @param {{lang:'es'|'en', slug:string}} meta
 */
export function formatCaseTwin(data, body, { lang, slug }) {
  const labels = TWIN_LABELS[lang] ?? TWIN_LABELS.en;
  const url = caseUrl(lang, slug);
  const metricsList = data.metrics.map((m) => `- **${m.value}** — ${m.label}`).join('\n');
  const impactList = data.impact.map((line) => `- ${line}`).join('\n');
  const stackList = data.stack.join(', ');

  return [
    `# ${data.title}`,
    '',
    `${data.sector} · ${data.type}`,
    '',
    `> ${data.description}`,
    '',
    `## ${labels.metrics}`,
    '',
    metricsList,
    '',
    body.trim(),
    '',
    `## ${labels.impact}`,
    '',
    impactList,
    '',
    `## ${labels.stack}`,
    '',
    stackList,
    '',
    '---',
    '',
    `${labels.caseStudy}: ${url}`,
    `${labels.updated}: ${toIsoDate(data.updated)}`,
    '',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// llms.txt assembly
// ---------------------------------------------------------------------------

/**
 * "## Case Studies" section: intro + one bullet per case, sorted by `order`.
 * @param {{slug:string, order:number, title:string, sector:string, description:string}[]} cases
 *   English copy (title/sector/description) — llms.txt is written in English
 *   throughout, same as the identity blocks around it.
 */
export function buildCasesIndexSection(cases) {
  const sorted = [...cases].sort((a, b) => a.order - b.order);
  const lines = sorted.map((c) => {
    const esUrl = caseUrl('es', c.slug);
    return (
      `- **${c.title}** (${c.sector}): ${c.description} ` +
      `Case study: ${esUrl} · Markdown: ${esUrl.replace(/\/$/, '')}.md`
    );
  });
  return [
    '## Case Studies',
    '',
    'Client names are withheld; sector, problem, architecture, metrics and impact are public. ' +
      'Every case study in Spanish has a markdown twin: drop the trailing slash and append `.md` for a ' +
      'clean, DOM-free version built for language models (e.g. `/casos/<slug>.md`).',
    '',
    ...lines,
  ].join('\n');
}

const HEADER = `# Fernando Prada

> Consultor IA para PYMEs y empresas medianas en España, y AI Architect & Tech Lead (Devoteam). Independent consulting focused on Spanish SMBs (PYMEs) with bounded project phases (€900–€8,500) across AI systems architecture, agents, Microsoft Foundry, Vertex AI reference architectures, open-source private AI, and AI Act governance & security, separate from full-time enterprise client delivery at Devoteam.

## About

Fernando Prada Gorgé is an AI Consultant for Spanish SMBs (Consultor IA para PYMEs) based in Zaragoza, Spain, and works full-time as AI Architect and Tech Lead at Devoteam. Over 8 years of professional experience. His career path spans from the Spanish Armed Forces, via a Master's in Data Science & AI (Nuclio Digital School, September 2023 to April 2024), to production AI architecture. He transfers enterprise-grade engineering discipline—multi-agent systems, retrieval-augmented generation (RAG) pipelines, document automation and AI governance—to bounded SMB scopes and budgets (€900–€8,500 per phase, €50–€400/month typical API/cloud ops), without competing on large corporate or multinational enterprise programs. His stack includes Microsoft Foundry, Azure OpenAI, Microsoft Agent Framework, Copilot Studio, Google Cloud Vertex AI reference architectures, open-source private deployments, LangChain, LangGraph, FastAPI, React, TypeScript and Terraform. He is a Microsoft Most Valuable Professional (MVP) in Python (2026–2027), and holds GitHub Certified: Agentic AI Developer (GH-600), Microsoft Azure AI Apps and Agents Developer Associate (AI-103) and Anthropic Claude Certified Architect – Professional and Foundations.

## Key Links

- [Consultor IA para PYMEs — Home](${SITE_ORIGIN}/): Main AI consulting landing page for Spanish SMBs in Spanish — services, SMB indicative pricing ranges (€900–€6,500 per phase), featured cases and lead contact form
- [Servicios](${SITE_ORIGIN}/servicios/): 5 SMB-focused B2B AI consulting pillars and 8 specialized technical services (${SITE_ORIGIN}/servicios/arquitectura-sistemas-ia/, /servicios/sistemas-multiagente/, /servicios/ia-microsoft-google-cloud/, /servicios/ia-open-source-privada/, /servicios/gobierno-seguridad-ia/)
- [Case Studies](${SITE_ORIGIN}/casos/): 12 anonymized enterprise AI case studies in Spanish, each with a markdown twin
- [Enterprise AI](${SITE_ORIGIN}/#enterprise): Featured case studies on the homepage
- [Projects](${SITE_ORIGIN}/#projects): Own AI products, archived
- [Profile](${SITE_ORIGIN}/perfil/): Career journey, skills, awards (Microsoft MVP), certifications and leadership/enablement work
- [Talks](${SITE_ORIGIN}/charlas/): Conference talks and confirmed speaking engagements
- [Videos](${SITE_ORIGIN}/videos/): Short vertical videos (YouTube Shorts) on Microsoft Foundry, Copilot and AI agents
- [Guides](${SITE_ORIGIN}/guias/): 36 technical guides on RAG architecture, multi-agent systems, Microsoft Foundry, Vertex AI, private open-source AI, OWASP security, ISO/IEC 42001 and EU AI Act compliance
- [Guide: RAG architecture in production for SMBs](${SITE_ORIGIN}/guias/arquitectura-rag-empresas/): Decoupled ingestion, chunking, hybrid BM25 + vector search, ACL permissions and verified citations
- [Guide: AESIA guides & EU AI Act compliance in Spain](${SITE_ORIGIN}/guias/guias-aesia-cumplimiento-ia/): Mapping the 16 AESIA practical guides to Git, CI/CD and traceability controls
- [Guide: Azure AI Foundry & Microsoft Foundry architecture](${SITE_ORIGIN}/guias/azure-ai-foundry/): Naming evolution, Foundry Tools, Prompt vs Hosted Agents, Terraform and OIDC
- [Guide: Vertex AI Agent Builder vs ADK](${SITE_ORIGIN}/guias/vertex-ai-agent-builder/): Vendor-neutral technical comparison across Agent Builder, ADK on Agent Engine/Cloud Run and VPC Service Controls
- [Guide: How to choose an AI consultant in Spain](${SITE_ORIGIN}/guias/como-elegir-consultor-ia-empresas/): 12-question due-diligence checklist, red flags and SMB pricing ranges
- [Guide: Where should I build my agent?](${SITE_ORIGIN}/guias/donde-construyo-mi-agente/): Comparing Agent Builder, Copilot Studio, Microsoft Foundry and GPUs/containers
- [Guide: One agent or many?](${SITE_ORIGIN}/guias/un-agente-o-varios/): When to split an AI agent into several, per Microsoft's Cloud Adoption Framework
- [Guide: Browser Automation or Computer Use?](${SITE_ORIGIN}/guias/browser-automation-o-computer-use/): Comparing the two Microsoft Foundry tools for agents that operate websites and apps without an API
- [Guide: Prompt Agent or Hosted Agent?](${SITE_ORIGIN}/guias/prompt-agent-o-hosted-agent/): Comparing the two agent types in Microsoft Foundry Agent Service
- [Guide: Your first Hosted Agent in Foundry](${SITE_ORIGIN}/guias/tu-primer-hosted-agent/): Deploying a Python Hosted Agent to Microsoft Foundry with azd, step by step, with an Azure cost estimator as the example
- [Glossary: AI architecture, agents & governance](${SITE_ORIGIN}/glosario-ia/): 18 canonical technical definitions (RAG, chunking, hybrid search, MCP, HITL, vLLM, TCO, VPC Service Controls, guardrails, prompt injection, SGIA ISO/IEC 42001, EU AI Act)
- [Guide: Arquitectura de agentes de IA en producción para PYMEs](${SITE_ORIGIN}/guias/arquitectura-agentes-ia/): Capas reales de memoria, herramientas MCP, guardrails, evaluación automatizada y telemetría para llevar agentes a producción en PYMEs.
- [Guide: Orquestador de agentes de IA: cuándo usar workflows o autonomía](${SITE_ORIGIN}/guias/orquestador-agentes-ia/): Router, supervisor, ejecución paralela y workflows deterministas: qué patrón elegir según latencia, control de errores y gasto por tarea.
- [Guide: Agentes autónomos de IA en PYMEs: matriz de control humano](${SITE_ORIGIN}/guias/agentes-autonomos-ia-empresas/): Matriz práctica de autonomía controlada: qué acciones automatizar sin fricción y dónde exigir validación humana en finanzas, CRM y compliance.
- [Guide: Qué son los agentes de IA y qué problemas resuelven en una PYME](${SITE_ORIGIN}/guias/agentes-ia-guia-empresarial/): Taxonomía clara entre RPA, workflows con LLM y agentes con herramientas, junto con casos reales de retorno en empresas medianas.
- [Guide: Frameworks para construir agentes de IA: criterio de elección](${SITE_ORIGIN}/guias/frameworks-agentes-ia/): Cuándo elegir SDK directo, Microsoft Agent Framework, LangGraph o soluciones low-code según complejidad de estado y equipo técnico.
- [Guide: Microsoft Agent Framework en producción: patrones y Hosted Agents](${SITE_ORIGIN}/guias/microsoft-agent-framework/): Unificación de Semantic Kernel y AutoGen en Python, soporte MCP, telemetría OpenTelemetry y despliegue como Hosted Agent en Microsoft Foundry.
- [Guide: LangGraph para sistemas multiagente con estado persistente](${SITE_ORIGIN}/guias/langgraph-en-produccion/): Grafos con estado, checkpoints en base de datos, reanudación tras fallos y control de pausas humanas para procesos largos con agentes.
- [Guide: Microsoft Agent Framework frente a LangGraph: qué elegir](${SITE_ORIGIN}/guias/microsoft-agent-framework-vs-langgraph/): Veredicto técnico por nube objetivo, persistencia de estado, observabilidad y dependencia de proveedor entre ambos frameworks.
- [Guide: Microsoft Foundry Agent Service en producción para empresas](${SITE_ORIGIN}/guias/microsoft-foundry-agent-service/): Capacidades gestionadas, hilos y herramientas en Agent Service frente a Hosted Agents propios, con identidad Entra ID y red VNet.
- [Guide: Copilot Studio frente a Microsoft Foundry: costes y arquitectura](${SITE_ORIGIN}/guias/copilot-studio-vs-microsoft-foundry/): Comparativa TCO, conectores M365, modelo de consumo por mensajes frente a tokens y criterio de salto entre low-code y pro-code en Azure.
- [Guide: Qué es Vertex AI y cómo estructurarlo en producción para PYMEs](${SITE_ORIGIN}/guias/vertex-ai-arquitectura/): Mapa técnico de Model Garden, RAG Engine, Agent Engine y Cloud Run con IAM, residencia europea de datos y límites presupuestarios.
- [Guide: Gemini Enterprise frente a la API de Vertex AI en empresas](${SITE_ORIGIN}/guias/gemini-enterprise-empresas/): Cuándo basta Gemini integrado en Google Workspace y cuándo conviene desarrollar flujos propios sobre la API de Vertex AI y Cloud IAM.
- [Guide: Microsoft Foundry frente a Google Cloud Vertex AI en PYMEs](${SITE_ORIGIN}/guias/microsoft-foundry-vs-vertex-ai/): Identidad Entra ID frente a Cloud IAM, redes VNet frente a VPC Service Controls, residencia en Europa y portabilidad con código abierto.
- [Guide: RAG on-premise: arquitectura privada en red propia](${SITE_ORIGIN}/guias/rag-on-premise/): Stack privado de extremo a extremo en servidor propio o CPD europeo: OCR local, Qdrant/pgvector, vLLM y prefiltrado de permisos RBAC.
- [Guide: Modelos de IA locales: Ollama en desarrollo o vLLM en producción](${SITE_ORIGIN}/guias/modelos-ia-locales-empresas/): Comparativa operativa entre ejecución local individual con Ollama y servidor multiusuario de producción con vLLM o llama.cpp.
- [Guide: IA open source en arquitectura empresarial: licencias y estrategia](${SITE_ORIGIN}/guias/ia-open-source-empresas/): Mapa legal y técnico entre licencias Apache 2.0/MIT y licencias de pesos abiertos restringidas para comités de dirección y CTOs.
- [Guide: Modelos de IA open source para empresas: criterios de selección](${SITE_ORIGIN}/guias/modelos-ia-open-source-empresas/): Criterios objetivos para seleccionar familias de pesos abiertos según español técnico, salidas JSON fiables, contexto útil y tamaño en VRAM.
- [Guide: LLM open source en producción: latencia, servicio y economía](${SITE_ORIGIN}/guias/llm-open-source-empresas/): Rendimiento en concurrencia, decodificación guiada para JSON, gestión de colas y cálculo real de infraestructura en GPU privada o dedicada.
- [Guide: Agentes de IA open source para empresas: patrón de fiabilidad](${SITE_ORIGIN}/guias/agentes-ia-open-source/): Checklist de ingeniería para operar agentes sobre stack abierto sin perder fiabilidad en llamadas a herramientas ni quedar atrapado en APIs cerradas.
- [Guide: LLM open source frente a API propietaria: análisis TCO real](${SITE_ORIGIN}/guias/llm-open-source-vs-api-propietaria/): Modelo numérico transparente de punto de equilibrio mensual entre GPU dedicada y consumo por token en API, incluyendo operación y latencia.
- [Guide: Seguridad en agentes de IA: permisos, herramientas y riesgos](${SITE_ORIGIN}/guias/seguridad-agentes-ia/): Modelo de mínimo privilegio, tokens efímeros por usuario, entornos aislados de ejecución y bloqueo previo a acciones destructivas.
- [Guide: OWASP Top 10 for LLM y defensas reales contra prompt injection](${SITE_ORIGIN}/guias/owasp-llm-top-10-prompt-injection/): Controles concretos frente a LLM01 Prompt Injection, exposición de información sensible, consumo sin límite y abuso de agencias.
- [Guide: Gobernanza de inteligencia artificial operativa para PYMEs](${SITE_ORIGIN}/guias/gobernanza-inteligencia-artificial/): Modelo RACI ligero, registro de sistemas de IA, evaluación previa de riesgos y métricas de seguimiento para empresas medianas.
- [Guide: Gobierno de agentes de IA: identidad, límites de gasto y trazas](${SITE_ORIGIN}/guias/gobierno-agentes-ia/): Inventario de agentes, identidades diferenciadas de usuario frente a servicio, topes de consumo mensual y trazas auditables por acción.
- [Guide: Reglamento Europeo de Inteligencia Artificial (AI Act) para PYMEs](${SITE_ORIGIN}/guias/reglamento-inteligencia-artificial-empresas/): Clasificación de riesgos, diferencias entre proveedor y deployer en PYMEs, plazos vigentes hasta 2027 y registro documental exigido.
- [Guide: Norma ISO/IEC 42001: Sistema de Gestión de IA aplicado a código](${SITE_ORIGIN}/guias/iso-42001-guia-tecnica/): Controles técnicos del Anexo A/B de ISO/IEC 42001 mapeados a repositorios Git, inventarios de modelos, pruebas RAG y seguimiento en producción.
- [Contact](${SITE_ORIGIN}/#contacto): Contact form to request an AI architecture assessment or book a call

## Products

- Impuestify: Archived (closed, no longer live). AI-powered tax assistant that helped users navigate Spanish tax obligations using RAG and multi-agent systems (CoordinatorAgent, TaxAgent, PayslipAgent), ran on Azure with an agent on Microsoft Foundry. Compliant with EU AI Act and GDPR. 95%+ accuracy on verified tax queries.
- [OpoGuardia](https://github.com/Nambu89/AI_Exam_Assistant): Archived (no longer live; source on GitHub). Intelligent exam preparation platform for Spanish civil service exams (oposiciones de Guardia Civil) with AI-generated adaptive practice tests, RAG-powered tutoring, and multi-tenant support for academies. 60% reported reduction in preparation time while it was live.`;

const WORKSHOPS = `## Workshops & Enablement

- **Microsoft Foundry, Terraform and enterprise deployment workshops**: Design and delivery of technical workshops for teams landing AI on Azure. To date: **100 hours of training delivered**, workshops of up to **60 attendees**, and around **20 technical components deployed**. Covers Microsoft Foundry, model deployment, permissions and roles, OIDC / Workload Identity Federation, Terraform, Azure Pipelines and reproducible deployment. Not abstract theory: the goal is not that teams understand the technology, but that they can deploy and run it to enterprise standards. Keywords: Microsoft Foundry workshops, Terraform enablement, enterprise AI training, OIDC Azure workshops, technical enablement AI.`;

const EXPERIENCE = `## Professional Experience

- **AI Architect & Tech Lead** at Devoteam Drago SAU (May 2025 – Present): designs and builds agentic AI systems end to end in the Microsoft practice, from pre-sales to production. Two agents in production for a car maker (1,600+ automated tests, signed acceptance), a 15-agent Power BI lifecycle system (~€0.29 per report) and an agent MVP for a 14,000-user corporate ITSM.
- **AI master's lecturer and tutor** at an online business school (2026 – Present): around 200 students per cohort; AI-assisted marking where the tutor always sets the grade.
- **IT Department Manager** at Grupo SVAN (Jul 2024 – May 2025): Led digital transformation, built AmazonIA (e-commerce sync bot) and AI Technical Support Assistant.
- **Professional Soldier** in Spanish Army (Oct 2016 – Feb 2024): 7+ years of service developing leadership, discipline, strategic planning, and high-pressure decision making.

## Professional Links

- [LinkedIn](https://www.linkedin.com/in/fernandopradagorge/): Professional profile and network
- [GitHub](https://github.com/Nambu89): Open-source contributions and repositories
- [Schedule a Call](https://cal.com/fernando-prada-s6nq1v/30min): Book a 30-minute meeting

## Expertise

- Multi-agent systems (Microsoft Agent Framework, LangGraph, LangChain, Semantic Kernel, custom orchestration)
- Retrieval-Augmented Generation (RAG) with traceable sources
- Microsoft Foundry and Azure OpenAI
- Enterprise AI governance, compliance and traceability
- Document automation and complex document pipelines
- AI compliance assessment (EU AI Act, GDPR)
- Power BI / Microsoft Fabric engineering and governance (XMLA, TOM, DAX)
- Production AI security (prompt injection protection, PII detection, content moderation)
- FastAPI and Python backend development
- React + TypeScript frontend
- Cloud architecture and IaC (Azure, Terraform, OIDC / Workload Identity Federation, Azure Pipelines)
- Technical workshops, enablement and team leadership`;

const PRESS_AND_CONTACT = `## Press

- [Interview: Fernando Prada, AI Tech Lead & Architect at Devoteam](https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/) — People Stories feature by Devoteam on his role, working approach, and enterprise AI projects.

## Certifications

- GitHub Certified: Agentic AI Developer (GitHub, GH-600, Dec 2026)
- Claude Certified Architect – Professional (Anthropic, Dec 2026)
- Claude Certified Architect – Foundations (Anthropic, Sep 2026)
- Azure AI Apps and Agents Developer Associate (Microsoft, AI-103, Nov 2026)
- Generative AI with Azure OpenAI & Semantic Kernel (Microsoft Applied Skills, Jan 2026)
- NLP with Azure AI Language (Microsoft Applied Skills, Jan 2026)
- Azure AI Fundamentals (Microsoft, Jul 2025)
- AI Engineer Level 3 (Devoteam, Dec 2025)

## Contact

- Email: fernandopradagorge@gmail.com
- Location: Zaragoza, Spain
- Booking: https://cal.com/fernando-prada-s6nq1v/30min`;

/**
 * Assembles the full llms.txt body (everything except the trailing
 * "# Last updated:" line, added last so it always wins re-running the build).
 *
 * Tolerates empty `articles`/`talks`/`events`: a dead RSS or Sessionize
 * fetch (fetch-articles.mjs / fetch-talks.mjs both fail soft) must not
 * remove the rest of the file — it just omits that one section instead of
 * rendering a heading with an empty list under it.
 *
 * @param {{cases: object[], articles: object[], talks: object[], events: object[], profileUrl: string, updatedIso: string}} input
 */
export function buildLlmsTxt({ cases, articles = [], talks = [], events = [], profileUrl = '', updatedIso }) {
  const sections = [
    HEADER,
    buildCasesIndexSection(cases),
    WORKSHOPS,
    EXPERIENCE,
  ];

  if (talks.length > 0 || events.length > 0) {
    sections.push(buildLlmsTalksSection(talks, events, profileUrl));
  }
  if (articles.length > 0) {
    sections.push(buildLlmsArticlesSection(articles));
  }

  sections.push(PRESS_AND_CONTACT);

  const body = sections.join('\n\n') + '\n';
  return upsertLastUpdated(body, updatedIso);
}
