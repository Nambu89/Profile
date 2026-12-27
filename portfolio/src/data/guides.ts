// portfolio/src/data/guides.ts
// Índice completo de las 36 guías técnicas y descargables bajo /guias/.
import type { Guide } from '../types';

export const guides: Guide[] = [
  {
    "path": {
      "es": "/guias/arquitectura-rag-empresas/"
    },
    "title": {
      "es": "Arquitectura RAG para empresas y PYMEs en producción"
    },
    "summary": {
      "es": "Cómo pasar RAG de un prototipo frágil a producción en PYMEs: ingesta documental, chunking, búsqueda híbrida BM25 y vectorial, permisos ACL, citas y costes."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "arquitectura",
    "cover": "/guias/arquitectura-rag-empresas.webp",
    "datePublished": "2026-12-27"
  },
  {
    "path": {
      "es": "/guias/guias-aesia-cumplimiento-ia/"
    },
    "title": {
      "es": "Guías de la AESIA: cumplimiento técnico del AI Act en España"
    },
    "summary": {
      "es": "Mapa práctico de las 16 guías de la AESIA para PYMEs en España: fechas de aplicación del AI Act, requisitos técnicos y cómo generar evidencias reales desde código."
    },
    "badge": {
      "es": "Guía regulatoria · Lectura web"
    },
    "pillar": "gobierno",
    "cover": "/guias/guias-aesia-cumplimiento-ia.webp",
    "datePublished": "2026-12-26"
  },
  {
    "path": {
      "es": "/guias/azure-ai-foundry/"
    },
    "title": {
      "es": "Azure AI Foundry y Microsoft Foundry: mapa técnico y arquitectura"
    },
    "summary": {
      "es": "Qué cambió entre Azure AI Studio, Azure AI Foundry y Microsoft Foundry, cómo encajan Foundry Tools y cuándo elegir Prompt Agent, Hosted Agent o Copilot Studio."
    },
    "badge": {
      "es": "Guía de plataforma · Lectura web"
    },
    "pillar": "cloud",
    "cover": "/guias/azure-ai-foundry.webp",
    "datePublished": "2026-12-25"
  },
  {
    "path": {
      "es": "/guias/vertex-ai-agent-builder/"
    },
    "title": {
      "es": "Vertex AI Agent Builder frente a ADK: comparativa técnica"
    },
    "summary": {
      "es": "Diferencias técnicas entre Vertex AI Agent Builder, ADK en Agent Engine y Cloud Run, RAG Engine, seguridad con VPC Service Controls y portabilidad con MCP."
    },
    "badge": {
      "es": "Comparativa técnica · Lectura web"
    },
    "pillar": "cloud",
    "cover": "/guias/vertex-ai-agent-builder.webp",
    "datePublished": "2026-12-24"
  },
  {
    "path": {
      "es": "/guias/como-elegir-consultor-ia-empresas/"
    },
    "title": {
      "es": "Cómo elegir un consultor de IA para PYMEs en España"
    },
    "summary": {
      "es": "Checklist de 12 preguntas técnicas para evaluar consultores de IA, señales de alerta antes de firmar y rangos orientativos reales para PYMEs y empresas medianas."
    },
    "badge": {
      "es": "Guía de compra · PYMEs"
    },
    "pillar": "arquitectura",
    "cover": "/guias/como-elegir-consultor-ia-empresas.webp",
    "datePublished": "2026-12-23"
  },
  {
    "path": {
      "es": "/guias/arquitectura-agentes-ia/"
    },
    "title": {
      "es": "Arquitectura de agentes de IA en producción para PYMEs"
    },
    "summary": {
      "es": "Capas reales de memoria, herramientas MCP, guardrails, evaluación automatizada y telemetría para llevar agentes a producción en PYMEs."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-12-18",
    "cover": "/guias/arquitectura-agentes-ia.webp"
  },
  {
    "path": {
      "es": "/guias/orquestador-agentes-ia/"
    },
    "title": {
      "es": "Orquestador de agentes de IA: cuándo usar workflows o autonomía"
    },
    "summary": {
      "es": "Router, supervisor, ejecución paralela y workflows deterministas: qué patrón elegir según latencia, control de errores y gasto por tarea."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-12-17",
    "cover": "/guias/orquestador-agentes-ia.webp"
  },
  {
    "path": {
      "es": "/guias/agentes-autonomos-ia-empresas/"
    },
    "title": {
      "es": "Agentes autónomos de IA en PYMEs: matriz de control humano"
    },
    "summary": {
      "es": "Matriz práctica de autonomía controlada: qué acciones automatizar sin fricción y dónde exigir validación humana en finanzas, CRM y compliance."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-12-16",
    "cover": "/guias/agentes-autonomos-ia-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/agentes-ia-guia-empresarial/"
    },
    "title": {
      "es": "Qué son los agentes de IA y qué problemas resuelven en una PYME"
    },
    "summary": {
      "es": "Taxonomía clara entre RPA, workflows con LLM y agentes con herramientas, junto con casos reales de retorno en empresas medianas."
    },
    "badge": {
      "es": "Guía empresarial · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-11-29",
    "cover": "/guias/agentes-ia-guia-empresarial.webp"
  },
  {
    "path": {
      "es": "/guias/frameworks-agentes-ia/"
    },
    "title": {
      "es": "Frameworks para construir agentes de IA: criterio de elección"
    },
    "summary": {
      "es": "Cuándo elegir SDK directo, Microsoft Agent Framework, LangGraph o soluciones low-code según complejidad de estado y equipo técnico."
    },
    "badge": {
      "es": "Comparativa técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-12-10",
    "cover": "/guias/frameworks-agentes-ia.webp"
  },
  {
    "path": {
      "es": "/guias/microsoft-agent-framework/"
    },
    "title": {
      "es": "Microsoft Agent Framework en producción: patrones y Hosted Agents"
    },
    "summary": {
      "es": "Unificación de Semantic Kernel y AutoGen en Python, soporte MCP, telemetría OpenTelemetry y despliegue como Hosted Agent en Microsoft Foundry."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-12-08",
    "cover": "/guias/microsoft-agent-framework.webp"
  },
  {
    "path": {
      "es": "/guias/langgraph-en-produccion/"
    },
    "title": {
      "es": "LangGraph para sistemas multiagente con estado persistente"
    },
    "summary": {
      "es": "Grafos con estado, checkpoints en base de datos, reanudación tras fallos y control de pausas humanas para procesos largos con agentes."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-11-28",
    "cover": "/guias/langgraph-en-produccion.webp"
  },
  {
    "path": {
      "es": "/guias/microsoft-agent-framework-vs-langgraph/"
    },
    "title": {
      "es": "Microsoft Agent Framework frente a LangGraph: qué elegir"
    },
    "summary": {
      "es": "Veredicto técnico por nube objetivo, persistencia de estado, observabilidad y dependencia de proveedor entre ambos frameworks."
    },
    "badge": {
      "es": "Comparativa técnica · Lectura web"
    },
    "pillar": "multiagente",
    "datePublished": "2026-12-02",
    "cover": "/guias/microsoft-agent-framework-vs-langgraph.webp"
  },
  {
    "path": {
      "es": "/guias/microsoft-foundry-agent-service/"
    },
    "title": {
      "es": "Microsoft Foundry Agent Service en producción para empresas"
    },
    "summary": {
      "es": "Capacidades gestionadas, hilos y herramientas en Agent Service frente a Hosted Agents propios, con identidad Entra ID y red VNet."
    },
    "badge": {
      "es": "Guía de plataforma · Lectura web"
    },
    "pillar": "cloud",
    "datePublished": "2026-12-12",
    "cover": "/guias/microsoft-foundry-agent-service.webp"
  },
  {
    "path": {
      "es": "/guias/copilot-studio-vs-microsoft-foundry/"
    },
    "title": {
      "es": "Copilot Studio frente a Microsoft Foundry: costes y arquitectura"
    },
    "summary": {
      "es": "Comparativa TCO, conectores M365, modelo de consumo por mensajes frente a tokens y criterio de salto entre low-code y pro-code en Azure."
    },
    "badge": {
      "es": "Comparativa técnica · Lectura web"
    },
    "pillar": "cloud",
    "datePublished": "2026-12-04",
    "cover": "/guias/copilot-studio-vs-microsoft-foundry.webp"
  },
  {
    "path": {
      "es": "/guias/vertex-ai-arquitectura/"
    },
    "title": {
      "es": "Qué es Vertex AI y cómo estructurarlo en producción para PYMEs"
    },
    "summary": {
      "es": "Mapa técnico de Model Garden, RAG Engine, Agent Engine y Cloud Run con IAM, residencia europea de datos y límites presupuestarios."
    },
    "badge": {
      "es": "Guía de plataforma · Lectura web"
    },
    "pillar": "cloud",
    "datePublished": "2026-11-27",
    "cover": "/guias/vertex-ai-arquitectura.webp"
  },
  {
    "path": {
      "es": "/guias/gemini-enterprise-empresas/"
    },
    "title": {
      "es": "Gemini Enterprise frente a la API de Vertex AI en empresas"
    },
    "summary": {
      "es": "Cuándo basta Gemini integrado en Google Workspace y cuándo conviene desarrollar flujos propios sobre la API de Vertex AI y Cloud IAM."
    },
    "badge": {
      "es": "Guía de plataforma · Lectura web"
    },
    "pillar": "cloud",
    "datePublished": "2026-11-26",
    "cover": "/guias/gemini-enterprise-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/microsoft-foundry-vs-vertex-ai/"
    },
    "title": {
      "es": "Microsoft Foundry frente a Google Cloud Vertex AI en PYMEs"
    },
    "summary": {
      "es": "Identidad Entra ID frente a Cloud IAM, redes VNet frente a VPC Service Controls, residencia en Europa y portabilidad con código abierto."
    },
    "badge": {
      "es": "Comparativa técnica · Lectura web"
    },
    "pillar": "cloud",
    "datePublished": "2026-12-03",
    "cover": "/guias/microsoft-foundry-vs-vertex-ai.webp"
  },
  {
    "path": {
      "es": "/guias/rag-on-premise/"
    },
    "title": {
      "es": "RAG on-premise: arquitectura privada en red propia"
    },
    "summary": {
      "es": "Stack privado de extremo a extremo en servidor propio o CPD europeo: OCR local, Qdrant/pgvector, vLLM y prefiltrado de permisos RBAC."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-21",
    "cover": "/guias/rag-on-premise.webp"
  },
  {
    "path": {
      "es": "/guias/modelos-ia-locales-empresas/"
    },
    "title": {
      "es": "Modelos de IA locales: Ollama en desarrollo o vLLM en producción"
    },
    "summary": {
      "es": "Comparativa operativa entre ejecución local individual con Ollama y servidor multiusuario de producción con vLLM o llama.cpp."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-13",
    "cover": "/guias/modelos-ia-locales-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/ia-open-source-empresas/"
    },
    "title": {
      "es": "IA open source en arquitectura empresarial: licencias y estrategia"
    },
    "summary": {
      "es": "Mapa legal y técnico entre licencias Apache 2.0/MIT y licencias de pesos abiertos restringidas para comités de dirección y CTOs."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-07",
    "cover": "/guias/ia-open-source-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/modelos-ia-open-source-empresas/"
    },
    "title": {
      "es": "Modelos de IA open source para empresas: criterios de selección"
    },
    "summary": {
      "es": "Criterios objetivos para seleccionar familias de pesos abiertos según español técnico, salidas JSON fiables, contexto útil y tamaño en VRAM."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-20",
    "cover": "/guias/modelos-ia-open-source-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/llm-open-source-empresas/"
    },
    "title": {
      "es": "LLM open source en producción: latencia, servicio y economía"
    },
    "summary": {
      "es": "Rendimiento en concurrencia, decodificación guiada para JSON, gestión de colas y cálculo real de infraestructura en GPU privada o dedicada."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-06",
    "cover": "/guias/llm-open-source-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/agentes-ia-open-source/"
    },
    "title": {
      "es": "Agentes de IA open source para empresas: patrón de fiabilidad"
    },
    "summary": {
      "es": "Checklist de ingeniería para operar agentes sobre stack abierto sin perder fiabilidad en llamadas a herramientas ni quedar atrapado en APIs cerradas."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-11",
    "cover": "/guias/agentes-ia-open-source.webp"
  },
  {
    "path": {
      "es": "/guias/llm-open-source-vs-api-propietaria/"
    },
    "title": {
      "es": "LLM open source frente a API propietaria: análisis TCO real"
    },
    "summary": {
      "es": "Modelo numérico transparente de punto de equilibrio mensual entre GPU dedicada y consumo por token en API, incluyendo operación y latencia."
    },
    "badge": {
      "es": "Comparativa técnica · Lectura web"
    },
    "pillar": "opensource",
    "datePublished": "2026-12-05",
    "cover": "/guias/llm-open-source-vs-api-propietaria.webp"
  },
  {
    "path": {
      "es": "/guias/seguridad-agentes-ia/"
    },
    "title": {
      "es": "Seguridad en agentes de IA: permisos, herramientas y riesgos"
    },
    "summary": {
      "es": "Modelo de mínimo privilegio, tokens efímeros por usuario, entornos aislados de ejecución y bloqueo previo a acciones destructivas."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "gobierno",
    "datePublished": "2026-12-22",
    "cover": "/guias/seguridad-agentes-ia.webp"
  },
  {
    "path": {
      "es": "/guias/owasp-llm-top-10-prompt-injection/"
    },
    "title": {
      "es": "OWASP Top 10 for LLM y defensas reales contra prompt injection"
    },
    "summary": {
      "es": "Controles concretos frente a LLM01 Prompt Injection, exposición de información sensible, consumo sin límite y abuso de agencias."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "gobierno",
    "datePublished": "2026-11-30",
    "cover": "/guias/owasp-llm-top-10-prompt-injection.webp"
  },
  {
    "path": {
      "es": "/guias/gobernanza-inteligencia-artificial/"
    },
    "title": {
      "es": "Gobernanza de inteligencia artificial operativa para PYMEs"
    },
    "summary": {
      "es": "Modelo RACI ligero, registro de sistemas de IA, evaluación previa de riesgos y métricas de seguimiento para empresas medianas."
    },
    "badge": {
      "es": "Guía operativa · Lectura web"
    },
    "pillar": "gobierno",
    "datePublished": "2026-12-15",
    "cover": "/guias/gobernanza-inteligencia-artificial.webp"
  },
  {
    "path": {
      "es": "/guias/gobierno-agentes-ia/"
    },
    "title": {
      "es": "Gobierno de agentes de IA: identidad, límites de gasto y trazas"
    },
    "summary": {
      "es": "Inventario de agentes, identidades diferenciadas de usuario frente a servicio, topes de consumo mensual y trazas auditables por acción."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "gobierno",
    "datePublished": "2026-12-14",
    "cover": "/guias/gobierno-agentes-ia.webp"
  },
  {
    "path": {
      "es": "/guias/reglamento-inteligencia-artificial-empresas/"
    },
    "title": {
      "es": "Reglamento Europeo de Inteligencia Artificial (AI Act) para PYMEs"
    },
    "summary": {
      "es": "Clasificación de riesgos, diferencias entre proveedor y deployer en PYMEs, plazos vigentes hasta 2027 y registro documental exigido."
    },
    "badge": {
      "es": "Guía regulatoria · Lectura web"
    },
    "pillar": "gobierno",
    "datePublished": "2026-12-19",
    "cover": "/guias/reglamento-inteligencia-artificial-empresas.webp"
  },
  {
    "path": {
      "es": "/guias/iso-42001-guia-tecnica/"
    },
    "title": {
      "es": "Norma ISO/IEC 42001: Sistema de Gestión de IA aplicado a código"
    },
    "summary": {
      "es": "Controles técnicos del Anexo A/B de ISO/IEC 42001 mapeados a repositorios Git, inventarios de modelos, pruebas RAG y seguimiento en producción."
    },
    "badge": {
      "es": "Guía técnica · Lectura web"
    },
    "pillar": "gobierno",
    "datePublished": "2026-11-25",
    "cover": "/guias/iso-42001-guia-tecnica.webp"
  },
  {
    "path": {
      "es": "/guias/tu-primer-hosted-agent/"
    },
    "title": {
      "es": "Tu primer Hosted Agent en Foundry"
    },
    "summary": {
      "es": "Del código en Python al agente desplegado con azd: requisitos, la API de precios de Azure, los comandos en orden, trazas, versiones y los errores que me encontré."
    },
    "pillar": "cloud",
    "cover": "/guias/tu-primer-hosted-agent.webp",
    "pages": 8,
    "datePublished": "2026-12-09"
  },
  {
    "path": {
      "es": "/guias/prompt-agent-o-hosted-agent/"
    },
    "title": {
      "es": "¿Prompt Agent o Hosted Agent?"
    },
    "summary": {
      "es": "Los dos tipos de agente de Microsoft Foundry: configurar o traer tu propio código. Qué te da cada uno, cuánto cuesta, cómo afecta a tu red y cuándo dar el salto."
    },
    "pillar": "cloud",
    "cover": "/guias/prompt-agent-o-hosted-agent.webp",
    "pages": 8,
    "datePublished": "2026-12-01"
  },
  {
    "path": {
      "es": "/guias/browser-automation-o-computer-use/"
    },
    "title": {
      "es": "¿Browser Automation o Computer Use?"
    },
    "summary": {
      "es": "Las dos herramientas de Microsoft Foundry para que un agente use una web o una aplicación sin API: cómo funciona cada una, sus límites y los riesgos que avisa Microsoft."
    },
    "pillar": "cloud",
    "cover": "/guias/browser-automation-o-computer-use.webp",
    "pages": 8,
    "datePublished": "2026-11-24"
  },
  {
    "path": {
      "es": "/guias/un-agente-o-varios/"
    },
    "title": {
      "es": "¿Un agente o varios?"
    },
    "summary": {
      "es": "Cuándo partir tu agente en varios: el precio de cada agente de más, los tres casos en los que Microsoft recomienda empezar con varios y la trampa de los roles."
    },
    "pillar": "multiagente",
    "cover": "/guias/un-agente-o-varios.webp",
    "pages": 8,
    "datePublished": "2026-11-17"
  },
  {
    "path": {
      "es": "/guias/donde-construyo-mi-agente/"
    },
    "title": {
      "es": "¿Dónde construyo mi agente?"
    },
    "summary": {
      "es": "Agent Builder, Copilot Studio, Microsoft Foundry o GPU con contenedores: cuándo elegir cada camino y cómo validar la decisión."
    },
    "pillar": "cloud",
    "cover": "/guias/donde-construyo-mi-agente.webp",
    "pages": 9,
    "datePublished": "2026-11-10"
  }
];

/** Del más reciente al más antiguo. */
export function sortedGuides(): Guide[] {
  return [...guides].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}
