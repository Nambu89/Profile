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
    Certification,
    EnablementTrack,
    Award,
    LocalizedString
} from '../types';

// =========================================
// Personal Information
// =========================================

export const personalInfo: PersonalInfo = {
    name: 'Fernando Prada',
    fullName: 'Fernando Prada Gorgé',
    title: 'AI Architect & Tech Lead',
    location: 'Zaragoza, España',
    email: 'fernandopradagorge@gmail.com'
};

// =========================================
// Marquee de la home (bajo el hero)
// =========================================

// Fila principal: credenciales y especialidades. La segunda fila es el stack,
// nombres propios que no se traducen.
export const marqueeHighlights: LocalizedString[] = [
    { es: 'Microsoft MVP', en: 'Microsoft MVP' },
    { es: 'Sistemas multiagente', en: 'Multi-agent systems' },
    { es: 'RAG', en: 'RAG' },
    { es: 'Microsoft Foundry', en: 'Microsoft Foundry' },
    { es: 'Claude Certified Architect', en: 'Claude Certified Architect' },
    { es: 'Azure AI Apps & Agents', en: 'Azure AI Apps & Agents' },
    { es: 'GitHub Agentic AI Developer', en: 'GitHub Agentic AI Developer' },
    { es: 'Gobierno de IA', en: 'AI governance' },
];

export const marqueeStack: string[] = [
    'Python', 'FastAPI', 'Agent Service', 'Power BI / Fabric', 'Azure Functions', 'A2A', 'MCP', 'Copilot Studio',
];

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
        id: 'youtube',
        name: 'YouTube',
        url: 'https://www.youtube.com/@Nambu89',
        icon: 'youtube'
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
            es: 'AI Architect & Tech Lead',
            en: 'AI Architect & Tech Lead'
        },
        startDate: new Date('2025-05-01'),
        endDate: null,
        description: {
            es: 'Diseño y construyo sistemas de IA agéntica de punta a punta en el pilar Microsoft: de la preventa (descubrimiento, arquitectura, estimación) a producción, traspaso y soporte.',
            en: 'I design and build agentic AI systems end to end in the Microsoft practice: from pre-sales (discovery, architecture, estimation) to production, handover and support.'
        },
        highlights: [
            {
                es: 'Dos agentes en producción para un fabricante de automóviles (leads por WhatsApp y licitaciones de flotas), con más de 1.600 tests y actas de aceptación firmadas',
                en: 'Two agents in production for a car maker (WhatsApp leads and fleet tenders), with 1,600+ automated tests and signed acceptance'
            },
            {
                es: 'Sistema de 15 agentes para el ciclo de vida de Power BI, construido en unos 3 meses como único desarrollador, a ~0,29 € por informe',
                en: 'A 15-agent system for the Power BI lifecycle, built in about 3 months as sole developer, at ~€0.29 per report'
            },
            {
                es: 'MVP de agentes para un ITSM corporativo de 14.000 usuarios (en curso)',
                en: 'Agent MVP for a corporate ITSM serving 14,000 users (in progress)'
            },
            {
                es: 'Plan de adopción de IA para un ayuntamiento y agente en Copilot Studio para una ONG, entregado sin defectos',
                en: 'AI adoption plan for a municipality and a Copilot Studio agent for an NGO, delivered with zero defects'
            },
            {
                es: 'Equipos de desarrollo con subagentes de IA y un principio fijo: el LLM propone y el código dispone',
                en: 'Development teams of AI subagents and one fixed principle: the LLM proposes, the code decides'
            }
        ],
        technologies: ['Microsoft Foundry', 'Agent Framework', 'Azure AI Search', 'Copilot Studio', 'Fabric / Power BI', 'Python', '.NET'],
        interview: {
            url: 'https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/',
            source: 'Devoteam',
            quote: {
                es: 'Solo es imposible aquello que no se intenta. La regla del 1%: siempre un 1% mejor que ayer.',
                en: "The only thing that's impossible is what you don't attempt. The 1% rule: always 1% better than yesterday."
            }
        },
        type: 'tech'
    },
    {
        id: 'docencia-master-ia',
        company: 'Escuela de negocios online',
        role: {
            es: 'Profesor y tutor de máster de IA',
            en: "AI master's lecturer and tutor"
        },
        // Aproximada: el portfolio profesional dice "desde mediados de 2026".
        startDate: new Date('2026-06-01'),
        endDate: null,
        description: {
            es: 'Docencia y tutoría en un máster de IA a distancia, con unos 200 alumnos por edición.',
            en: "Teaching and tutoring on an online AI master's programme, with around 200 students per cohort."
        },
        highlights: [
            {
                es: 'Corrección asistida por IA con rúbrica y evidencia por página: la IA propone y la nota la decide siempre el tutor',
                en: 'AI-assisted marking against a rubric with per-page evidence: the AI proposes, the tutor always sets the grade'
            },
            {
                es: 'Más de 1.500 entregas corregidas, sin errores de identidad ni de suma en los paquetes del campus',
                en: '1,500+ submissions marked, with zero identity or arithmetic errors in the campus packages'
            }
        ],
        technologies: ['Python', 'Claude Code', 'OCR', 'Moodle'],
        type: 'education'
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
        technologies: ['Python', 'OpenAI', 'APIs', 'Automation', 'SQL'],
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
        id: 'nuclio',
        company: 'Nuclio Digital School',
        role: {
            es: 'Máster en Data Science & AI',
            en: "Master's in Data Science & AI"
        },
        startDate: new Date('2023-09-01'),
        endDate: new Date('2024-04-01'),
        description: {
            es: 'Mi salto formal al mundo del dato y la IA, compaginado con el último tramo de la etapa militar. Es el punto de inflexión de toda la trayectoria posterior.',
            en: 'My formal jump into data and AI, combined with the last stretch of my military years. It is the turning point for everything that came after.'
        },
        highlights: [
            {
                es: 'Fundamentos de Machine Learning y Deep Learning',
                en: 'Machine Learning and Deep Learning foundations'
            },
            {
                es: 'Redes neuronales y predicción de series temporales',
                en: 'Neural networks and time series forecasting'
            },
            {
                es: 'Primeros sistemas de IA aplicados a problemas de negocio',
                en: 'First AI systems applied to business problems'
            }
        ],
        technologies: ['Python', 'Machine Learning', 'Deep Learning', 'Data Science'],
        type: 'education'
    },
    {
        id: 'asesor-financiero',
        company: 'Ejercicio independiente',
        role: {
            es: 'Asesor Financiero y Fiscal',
            en: 'Independent Financial & Tax Advisor'
        },
        startDate: new Date('2019-06-01'),
        endDate: new Date('2024-01-01'),
        description: {
            es: 'Compaginado con la etapa militar. Este background fiscal es el origen directo de Impuestify: conocía el problema desde dentro antes de construir la solución.',
            en: 'Alongside my military years. This tax background is where Impuestify came from: I knew the problem from the inside before building the solution.'
        },
        highlights: [
            {
                es: 'Gestión de IRPF e Impuesto de Sociedades',
                en: 'IRPF and corporate tax management'
            },
            {
                es: 'Trimestrales de autónomos',
                en: 'Quarterly returns for the self-employed'
            },
            {
                es: 'IRPF de despliegues en el extranjero de militares y guardias civiles',
                en: 'IRPF for overseas deployments of military and Guardia Civil personnel'
            },
            {
                es: 'Carteras de inversión en criptoactivos',
                en: 'Crypto investment portfolios'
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
            es: 'Plataforma de asistencia fiscal con IA que usaba RAG y sistemas multi-agente para responder consultas sobre normativa española, con AI Act y RGPD desde el diseño.',
            en: 'AI-powered tax assistance platform that used RAG and multi-agent systems to answer questions about Spanish tax regulations, with the AI Act and GDPR built in from the design.'
        },
        longDescription: {
            es: 'Impuestify fue un asistente fiscal completo, migrado a Azure, con un agente en Microsoft Foundry que combinaba sistemas de recuperación de información (RAG) y una arquitectura multi-agente. Diseñado con seguridad enterprise desde el inicio: defensa en profundidad contra ataques LLM, cumplimiento normativo europeo y protección de datos sensibles.',
            en: 'Impuestify was a complete tax assistant, migrated to Azure, with an agent on Microsoft Foundry that combined retrieval-augmented generation (RAG) and a multi-agent architecture. Designed with enterprise security from the start: defense in depth against LLM attacks, European regulatory compliance, and protection of sensitive data.'
        },
        technologies: ['FastAPI', 'React', 'Azure', 'Microsoft Foundry', 'Turso', 'Redis', 'Llama Guard', 'Multi-Agent Framework'],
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
        // Cerrado: sin enlace a la app (ya no está en línea).
        status: 'archived',
        highlighted: true,
        category: 'ai',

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
        githubUrl: 'https://github.com/Nambu89/AI_Exam_Assistant',
        status: 'archived',
        highlighted: true,
        category: 'ai',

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
        technologies: ['Python', 'OpenAI', 'APIs', 'Automation'],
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
        name: { es: 'Asistente IA SAT', en: 'After-Sales AI Assistant' },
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
        technologies: ['Python', 'LangChain', 'OpenAI', 'Agent Architecture'],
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
// Enablement / Technical Leadership
// =========================================

export const enablementTracks: EnablementTrack[] = [
    {
        id: 'foundry-workshops',
        title: {
            es: 'Workshops de Microsoft Foundry, Terraform y despliegue enterprise',
            en: 'Microsoft Foundry, Terraform and enterprise deployment workshops'
        },
        description: {
            es: 'Diseño e imparto workshops técnicos para equipos que necesitan aterrizar IA en Azure. Hasta la fecha, 100 horas impartidas, workshops de hasta 60 asistentes y alrededor de 20 componentes desplegados. No son sesiones teóricas: el objetivo no es que entiendan la tecnología, sino que puedan desplegarla y operarla con criterios enterprise.',
            en: 'I design and deliver technical workshops for teams that need to land AI on Azure. So far: 100 hours delivered, workshops of up to 60 attendees, and around 20 components deployed. Not abstract theory sessions: the goal is not that they understand the technology, but that they can deploy and run it to enterprise standards.'
        },
        metrics: [
            { value: '100 h', label: { es: 'de formación impartidas', en: 'of training delivered' } },
            { value: '60', label: { es: 'asistentes en el mayor workshop', en: 'attendees in the largest workshop' } },
            { value: '~20', label: { es: 'componentes desplegados', en: 'components deployed' } }
        ],
        topics: [
            { es: 'Microsoft Foundry', en: 'Microsoft Foundry' },
            { es: 'Despliegue de modelos', en: 'Model deployment' },
            { es: 'Permisos y roles', en: 'Permissions and roles' },
            { es: 'OIDC / Workload Identity Federation', en: 'OIDC / Workload Identity Federation' },
            { es: 'Terraform', en: 'Terraform' },
            { es: 'Azure Pipelines', en: 'Azure Pipelines' },
            { es: 'Despliegue reproducible', en: 'Reproducible deployment' }
        ]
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
            { id: 'azure-ai', name: 'Microsoft Foundry', category: 'cloud', level: 'advanced' },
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
// Awards
// =========================================

export const awards: Award[] = [
    {
        id: 'microsoft-mvp',
        name: 'Microsoft Most Valuable Professional (MVP)',
        issuer: 'Microsoft',
        category: { es: 'Python', en: 'Python' },
        date: { es: '2026-2027', en: '2026-2027' },
        year: 2026,
        url: 'https://www.credly.com/badges/63f663f6-f3dd-42c7-afa9-4ca4451f9e2f/public_url',
        badgeUrl: '/badges/microsoft-mvp-2026-2027.webp',
    },
];

// =========================================
// Certifications
// =========================================

export const certifications: Certification[] = [
    {
        id: 'github-agentic-ai-developer',
        name: 'GitHub Certified: Agentic AI Developer',
        issuer: 'GitHub',
        date: { es: 'Diciembre 2026', en: 'December 2026' },
        // Examen GH-600, emitida en Microsoft Learn (válida hasta dic 2027).
        credentialUrl: 'https://learn.microsoft.com/en-us/users/fernandoprada-9858/credentials/5e266eaa4388ba4a',
        badgeUrl: '/badges/github-agentic-ai-developer.webp',
        featured: true
    },
    {
        id: 'claude-architect-professional',
        name: 'Claude Certified Architect – Professional',
        issuer: 'Anthropic',
        date: { es: 'Diciembre 2026', en: 'December 2026' },
        credentialUrl: 'https://www.credly.com/badges/36f0bd04-f4cd-466b-a63f-311e8dc4f8fb/public_url',
        badgeUrl: '/badges/claude-certified-architect-professional.webp',
        featured: true
    },
    {
        id: 'claude-architect-foundations',
        name: 'Claude Certified Architect – Foundations',
        issuer: 'Anthropic',
        date: { es: 'Septiembre 2026', en: 'September 2026' },
        credentialUrl: 'https://www.credly.com/badges/b7211b72-943c-4bf2-a5c7-02ee05f59000/public_url',
        badgeUrl: '/badges/claude-certified-architect-foundations.webp',
        // Superada por la Professional: sigue en el perfil, fuera del hero.
        featured: false
    },
    {
        id: 'ai-103',
        name: 'Azure AI Apps and Agents Developer Associate',
        issuer: 'Microsoft',
        date: { es: 'Noviembre 2026', en: 'November 2026' },
        credentialUrl: 'https://learn.microsoft.com/en-us/users/fernandoprada-9858/credentials/1723946f828d32df',
        badgeUrl: '/badges/azure-ai-apps-agents-developer-associate.webp',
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
