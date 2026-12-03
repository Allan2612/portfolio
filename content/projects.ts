import type { MDXContent } from "mdx/types";
import type { StaticImageData } from "next/image";
import type { Locale } from "@/lib/i18n";
import tytHomeEn from "./images/tyt/home-en.webp";
import tytHomeEnDark from "./images/tyt/home-en-dark.webp";
import tytHomeEs from "./images/tyt/home-es.webp";
import tytHomeEsDark from "./images/tyt/home-es-dark.webp";
import agujaSale from "./images/aguja/sale.webp";
import agujaSaleDark from "./images/aguja/sale-dark.webp";
import agujaHome from "./images/aguja/home.webp";
import agujaHomeDark from "./images/aguja/home-dark.webp";
import AgujaEn from "./projects/aguja-de-oro.en.mdx";
import AgujaEs from "./projects/aguja-de-oro.es.mdx";
import InvoicingEn from "./projects/e-invoicing.en.mdx";
import InvoicingEs from "./projects/e-invoicing.es.mdx";
import mikuPanel from "./images/miku/panel.webp";
import reparoPanel from "./images/reparo/panel.webp";
import reparoPanelDark from "./images/reparo/panel-dark.webp";
import ReparoEn from "./projects/reparo.en.mdx";
import ReparoEs from "./projects/reparo.es.mdx";
import MikuEn from "./projects/miku.en.mdx";
import MikuEs from "./projects/miku.es.mdx";
import ruticaWelcome from "./images/rutica/welcome.webp";
import ruticaWelcomeDark from "./images/rutica/welcome-dark.webp";
import ruticaHome from "./images/rutica/home.webp";
import ruticaHomeDark from "./images/rutica/home-dark.webp";
import RuticaEn from "./projects/rutica.en.mdx";
import RuticaEs from "./projects/rutica.es.mdx";
import ErpEn from "./projects/modular-erp.en.mdx";
import ErpEs from "./projects/modular-erp.es.mdx";
import TytEn from "./projects/tyt.en.mdx";
import TytEs from "./projects/tyt.es.mdx";

export type Kind = "live" | "internship" | "open-source" | "course";

type Text = {
  title: string;
  /** One line for the home card and the meta description (≤ 160 characters). */
  summary: string;
  role: string;
  team: string;
  /** Three short points: the case study’s "In short" box and the home page’s "Full detail" mode. */
  keyPoints: [string, string, string];
  /** The project’s strongest fact, set large on the home page when there is no screenshot. */
  highlight: { value: string; label: string };
};

export type Project = {
  slug: string;
  kind: Kind;
  /** YYYY-MM */
  start: string;
  end: string | null;
  stack: string[];
  cardStack: string[];
  links: { live?: string; repo?: string };
  /** dark: the same screenshot in the dark theme, shown when the site is dark (components/themed-image.tsx). */
  cover?: Record<Locale, { src: StaticImageData; dark?: StaticImageData; alt: string }>;
  /** Home-page picture for the project row (the cover is used in the intro instead). */
  thumb?: { src: StaticImageData; dark?: StaticImageData; alt: Record<Locale, string> };
  /** JPEG under content/images/og drawn into the case's share image (next/og cannot read WebP). */
  ogShot?: Record<Locale, string>;
  text: Record<Locale, Text>;
  /** The case study, one MDX file per language. */
  body: Record<Locale, MDXContent>;
};

/** Featured projects, in the order they appear on the home page (Allan's order). */
export const projects: Project[] = [
  {
    slug: "tyt",
    ogShot: { en: "tyt-en.jpg", es: "tyt-es.jpg" },
    kind: "live",
    start: "2026-07",
    end: null,
    stack: ["Next.js 16", "React 19", "TypeScript", "Prisma", "PostgreSQL", "Auth.js", "next-intl", "TanStack Query", "Zustand", "Zod", "Tailwind CSS", "Cloudflare R2", "Gemini", "Vitest", "Playwright", "GitHub Actions", "Docker"],
    cardStack: ["Next.js", "Prisma", "PostgreSQL", "Playwright"],
    links: { live: "https://www.tytsoluciones.net" },
    cover: {
      en: { src: tytHomeEn, dark: tytHomeEnDark, alt: "TyT Tecnología home page in English: security cameras and computers, with the services as four blocks built from the brand’s shapes." },
      es: { src: tytHomeEs, dark: tytHomeEsDark, alt: "Inicio de TyT Tecnología en español: cámaras de seguridad y computadoras, con los servicios en cuatro bloques hechos con las formas de la marca." },
    },
    thumb: {
      src: tytHomeEn,
      dark: tytHomeEnDark,
      alt: {
        en: "TyT Tecnología home page: security cameras and computers, with the services as four blocks built from the brand’s shapes.",
        es: "Inicio de TyT Tecnología: cámaras de seguridad y computadoras, con los servicios en cuatro bloques hechos con las formas de la marca.",
      },
    },
    text: {
      en: {
        title: "TyT Tecnología",
        summary: "Website, product catalog and admin dashboard for a tech repair and security camera shop. Sole developer.",
        role: "Sole developer: requirements, design, development, testing, deployment and support",
        team: "Sole developer, part-time",
        keyPoints: [
          "Sole developer, from the first requirements to deployment",
          "WhatsApp checkout and an admin dashboard the owners run themselves",
          "119 test files in CI; images moved to Cloudflare R2 by swapping one adapter",
        ],
        highlight: { value: "119", label: "test files in CI, as the sole developer" },
      },
      es: {
        title: "TyT Tecnología",
        summary: "Sitio web, catálogo y panel de administración para un taller de tecnología y cámaras de seguridad. Único desarrollador.",
        role: "Único desarrollador: requerimientos, diseño, desarrollo, pruebas, despliegue y soporte",
        team: "Único desarrollador, tiempo parcial",
        keyPoints: [
          "Único desarrollador, desde los requerimientos hasta el despliegue",
          "Pedidos por WhatsApp y un panel que los dueños manejan solos",
          "119 archivos de pruebas en CI; imágenes migradas a Cloudflare R2 cambiando un adaptador",
        ],
        highlight: { value: "119", label: "archivos de pruebas en CI, como único desarrollador" },
      },
    },
    body: { en: TytEn, es: TytEs },
  },
  {
    slug: "aguja-de-oro",
    ogShot: { en: "aguja.jpg", es: "aguja.jpg" },
    kind: "live",
    start: "2024-09",
    end: null,
    stack: ["Odoo 17", "Python", "XML/QWeb", "PostgreSQL", "Docker Compose (development)", "Ubuntu", "Nginx", "Let’s Encrypt", "DigitalOcean"],
    cardStack: ["Odoo 17", "Python", "PostgreSQL", "Nginx"],
    links: { live: "https://agujadeoro.org" },
    cover: {
      en: { src: agujaSale, dark: agujaSaleDark, alt: "A sale in the La Aguja de Oro system, in Spanish: a sewing machine and thread with tax per line, the sale status bar and the totals. Test data." },
      es: { src: agujaSale, dark: agujaSaleDark, alt: "Una venta en el sistema de La Aguja de Oro: una máquina de coser e hilo con el IVA por línea, la barra de estados de la venta y los totales. Datos de prueba." },
    },
    thumb: {
      src: agujaHome,
      dark: agujaHomeDark,
      alt: {
        en: "The La Aguja de Oro system's home screen: the shop's apps, such as Quick service, Workshop, Sales and Reports.",
        es: "El inicio del sistema de La Aguja de Oro: las aplicaciones de la tienda, como Servicio Rápido, Taller, Ventas y Reportes.",
      },
    },
    text: {
      en: {
        title: "La Aguja de Oro",
        summary: "Odoo 17 ERP for a sewing machine shop, built with a partner. I set up and run its production server.",
        role: "Full stack developer: sales, quick-service and reporting modules, and the production server",
        team: "With a partner",
        keyPoints: [
          "Sales, quick-service and reporting modules, built with a partner",
          "A production server I set up: HTTPS, hardened SSH, firewall and daily backups",
          "The business has run on it every day since December 2025",
        ],
        highlight: { value: "Dec 2025", label: "the business has run its day-to-day on it since then" },
      },
      es: {
        title: "La Aguja de Oro",
        summary: "ERP en Odoo 17 para una tienda de máquinas de coser, desarrollado en pareja. Monté y administro su servidor de producción.",
        role: "Desarrollador full stack: módulos de ventas, servicio rápido y reportes, y el servidor de producción",
        team: "En pareja",
        keyPoints: [
          "Módulos de ventas, servicio rápido y reportes, desarrollados en pareja",
          "Un servidor de producción que monté yo: HTTPS, SSH reforzado, firewall y respaldos diarios",
          "El negocio lo usa a diario desde diciembre de 2025",
        ],
        highlight: { value: "dic. 2025", label: "desde entonces el negocio opera su día a día en el sistema" },
      },
    },
    body: { en: AgujaEn, es: AgujaEs },
  },
  {
    slug: "rutica",
    ogShot: { en: "rutica.jpg", es: "rutica.jpg" },
    kind: "course",
    start: "2026-01",
    end: null,
    stack: ["Expo 54", "React Native 0.81", "Expo Router", "TypeScript", "Supabase (PostgreSQL, Auth, Storage, Edge Functions)", "Row-level security", "TanStack Query", "Zustand", "React Hook Form + Zod", "PGlite", "GitHub Actions", "Vercel"],
    cardStack: ["React Native", "Expo", "Supabase", "PostgreSQL (RLS)"],
    links: { live: "https://rutica.avt.codes", repo: "https://github.com/Allan2612/app-rutica" },
    cover: {
      en: { src: ruticaHome, dark: ruticaHomeDark, alt: "Rutica's home screen, in Spanish: a search box, category filters and featured businesses near San Isidro de El General. Made-up data." },
      es: { src: ruticaHome, dark: ruticaHomeDark, alt: "El inicio de Rutica: un buscador, filtros por categoría y comercios destacados cerca de San Isidro de El General. Datos inventados." },
    },
    thumb: {
      src: ruticaWelcome,
      dark: ruticaWelcomeDark,
      alt: {
        en: "Rutica's welcome screen, in Spanish: the logo, “Welcome to Rutica” and buttons to explore without an account or sign in.",
        es: "Pantalla de bienvenida de Rutica: el logo, “Bienvenido a Rutica” y botones para explorar sin cuenta o iniciar sesión.",
      },
    },
    text: {
      en: {
        title: "Rutica",
        summary: "Mobile app for nearby businesses, events and deals, built from scratch with another student. Then I audited it and took it to production.",
        role: "Full stack developer with another student; the audit and the release are mine",
        team: "In a pair (course project), from scratch; audit and release on my own",
        keyPoints: [
          "Built from scratch in a pair: the database, the backend and the app",
          "More than 140 findings turned into an 88-task plan, carried out and released",
          "Security rules enforced by the database and checked in CI on every push",
        ],
        highlight: { value: "140+", label: "audit findings in 8 reports, from security to legal compliance" },
      },
      es: {
        title: "Rutica",
        summary: "App móvil de comercios, eventos y promociones cercanos, hecha desde cero en pareja. Después la audité por completo y la llevé a producción.",
        role: "Desarrollador full stack junto a otro estudiante; la auditoría y la puesta en producción son mías",
        team: "En pareja (proyecto de curso), desde cero; auditoría y puesta en producción por mi cuenta",
        keyPoints: [
          "Hecha desde cero en pareja: la base de datos, el backend y la app",
          "Más de 140 hallazgos convertidos en un plan de 88 tareas, ejecutado y publicado",
          "Reglas de seguridad que hace cumplir la base de datos, revisadas en CI en cada push",
        ],
        highlight: { value: "140+", label: "hallazgos de auditoría en 8 informes, de la seguridad al cumplimiento legal" },
      },
    },
    body: { en: RuticaEn, es: RuticaEs },
  },
  {
    slug: "miku",
    ogShot: { en: "miku.jpg", es: "miku.jpg" },
    kind: "open-source",
    start: "2026-10",
    end: null,
    stack: ["Tauri v2", "TypeScript", "Vite", "PixiJS (Live2D)", "Python (asyncio)", "WebSocket", "Whisper", "Gemini", "edge-tts", "RVC"],
    cardStack: ["Tauri", "TypeScript", "Python asyncio"],
    links: { repo: "https://github.com/Allan2612/miku-assistant" },
    thumb: {
      src: mikuPanel,
      alt: {
        en: "Miku Assistant's control panel: Miku on and waiting, the state of each part and the day's requests.",
        es: "El panel de control de Miku Assistant: Miku encendida y esperando, el estado de cada pieza y las peticiones del día.",
      },
    },
    text: {
      en: {
        title: "Miku Assistant",
        summary: "A voice assistant for Windows with an animated character: you talk to it and it handles apps, tabs, music and reminders, asking before anything destructive.",
        role: "Personal project",
        team: "Solo",
        keyPoints: [
          "Designed to answer in under 3 seconds",
          "0 MB of GPU memory in use while idle",
          "A closed list of tools, with confirmation for anything destructive",
        ],
        highlight: { value: "< 3 s", label: "designed response time, with 0 MB of GPU memory in use while idle" },
      },
      es: {
        title: "Miku Assistant",
        summary: "Asistente de voz para Windows con un personaje animado: se le habla y maneja aplicaciones, pestañas, música y recordatorios; pregunta antes de lo destructivo.",
        role: "Proyecto personal",
        team: "Individual",
        keyPoints: [
          "Diseñado para responder en menos de 3 segundos",
          "0 MB de memoria de GPU en uso en reposo",
          "Una lista cerrada de herramientas, con confirmación para todo lo destructivo",
        ],
        highlight: { value: "< 3 s", label: "tiempo de respuesta de diseño, con 0 MB de memoria de GPU en uso en reposo" },
      },
    },
    body: { en: MikuEn, es: MikuEs },
  },
  {
    slug: "reparo",
    ogShot: { en: "reparo.jpg", es: "reparo.jpg" },
    kind: "live",
    start: "2026-12",
    end: null,
    stack: ["C#", ".NET 10", "ASP.NET Core MVC", "Razor Pages", "ASP.NET Core Identity", "EF Core 10", "SQL Server 2025", "htmx", "xUnit v3", "GitHub Actions", "IIS"],
    cardStack: ["ASP.NET Core MVC", "EF Core", "SQL Server", "IIS"],
    links: { live: "https://reparo.runasp.net", repo: "https://github.com/Allan2612/reparo" },
    cover: {
      en: { src: reparoPanel, dark: reparoPanelDark, alt: "Reparo's dashboard, in Spanish: orders ready to collect, waiting for the customer and stalled, the shop's flow by status, 14 days of takings and the latest activity. Made-up data." },
      es: { src: reparoPanel, dark: reparoPanelDark, alt: "Panel de Reparo: órdenes listas para cobrar, esperando al cliente y estancadas, el flujo del taller por estado, la caja de 14 días y el movimiento reciente. Datos inventados." },
    },
    thumb: {
      src: reparoPanel,
      dark: reparoPanelDark,
      alt: {
        en: "Reparo's dashboard, in Spanish: the shop's open orders by status, 14 days of takings and the latest activity.",
        es: "Panel de Reparo: las órdenes abiertas del taller por estado, la caja de 14 días y el movimiento reciente.",
      },
    },
    text: {
      en: {
        title: "Reparo",
        summary: "Service orders for a device repair shop, built alone with ASP.NET Core MVC and SQL Server, published on IIS with a live demo.",
        role: "Personal project",
        team: "Solo",
        keyPoints: [
          "ASP.NET Core MVC on .NET 10, EF Core and SQL Server, published on IIS",
          "Reports with every kind of SQL query, from LEFT JOIN to a recursive CTE",
          "164 tests, including a real SQL Server and 20 parallel PIN attempts",
        ],
        highlight: { value: "164", label: "automated tests: domain, real SQL Server, HTTP and every screen" },
      },
      es: {
        title: "Reparo",
        summary: "Órdenes de servicio para un taller de reparación de equipos, hecho solo con ASP.NET Core MVC y SQL Server, publicado en IIS con una demo en vivo.",
        role: "Proyecto personal",
        team: "Individual",
        keyPoints: [
          "ASP.NET Core MVC en .NET 10, EF Core y SQL Server, publicado en IIS",
          "Reportes con cada tipo de consulta SQL, del LEFT JOIN al CTE recursivo",
          "164 pruebas, incluidas las de SQL Server real y 20 intentos de PIN en paralelo",
        ],
        highlight: { value: "164", label: "pruebas automatizadas: dominio, SQL Server real, HTTP y cada pantalla" },
      },
    },
    body: { en: ReparoEn, es: ReparoEs },
  },
  {
    slug: "modular-erp",
    kind: "internship",
    start: "2026-08",
    end: "2026-11",
    stack: ["TypeScript", "NestJS", "Drizzle ORM", "PostgreSQL", "Redis", "MongoDB", "pnpm + Turborepo", "Vitest"],
    cardStack: ["NestJS", "Drizzle", "PostgreSQL", "Vitest"],
    links: {},
    text: {
      en: {
        title: "Modular ERP",
        summary: "Measured, requirement by requirement, how well a modular ERP met an international accounting standard, and built accounting rules it was missing.",
        role: "Software development intern (backend)",
        team: "Team of five; top contributor",
        keyPoints: [
          "311 requirements checked against the code and the running system",
          "AI agents I designed cross-checked every verdict",
          "Accounting rules built test-first; top contributor on a team of five",
        ],
        highlight: { value: "311", label: "requirements checked against the code and the running system" },
      },
      es: {
        title: "ERP modular",
        summary: "Medí, requisito por requisito, cuánto cumplía un ERP modular una norma contable internacional, y construí reglas contables que le faltaban.",
        role: "Practicante de desarrollo de software (backend)",
        team: "Equipo de cinco; principal contribuidor",
        keyPoints: [
          "311 requisitos contrastados con el código y con el sistema en ejecución",
          "Agentes de IA que diseñé verificaron cada veredicto",
          "Reglas contables construidas con TDD; principal contribuidor de un equipo de cinco",
        ],
        highlight: { value: "311", label: "requisitos contrastados con el código y con el sistema en ejecución" },
      },
    },
    body: { en: ErpEn, es: ErpEs },
  },
  {
    slug: "e-invoicing",
    kind: "internship",
    start: "2026-07",
    end: "2026-08",
    stack: ["TypeScript", "NestJS", "React", "PostgreSQL (row-level security)", "XAdES-EPES", "AES-256-GCM", "Argon2id", "JWT and API keys", "Webhooks", "pnpm + Turborepo"],
    cardStack: ["NestJS", "React", "PostgreSQL (RLS)"],
    links: {},
    text: {
      en: {
        title: "E-invoicing SaaS",
        summary: "Wrote the pre-launch audit of a multi-tenant e-invoicing platform and fixed all 17 findings.",
        role: "Software development intern (full stack)",
        team: "Product team at Argana",
        keyPoints: [
          "Wrote the pre-launch audit and fixed all 17 findings",
          "Tenant isolation with PostgreSQL row-level security, tested on all 20 tables in CI",
          "Idempotent invoicing: a retry never issues the same invoice twice",
        ],
        highlight: { value: "17", label: "audit findings fixed before launch: 8 tax-compliance defects and 9 business-logic bugs" },
      },
      es: {
        title: "SaaS de facturación electrónica",
        summary: "Auditoría previa al lanzamiento de una plataforma de facturación electrónica multiempresa, con sus 17 hallazgos corregidos.",
        role: "Practicante de desarrollo de software (full stack)",
        team: "Equipo de producto de Argana",
        keyPoints: [
          "Escribí la auditoría previa al lanzamiento y corregí sus 17 hallazgos",
          "Aislamiento entre empresas con RLS de PostgreSQL, probado en las 20 tablas en CI",
          "Emisión idempotente: un reintento nunca emite dos veces el mismo comprobante",
        ],
        highlight: { value: "17", label: "hallazgos de la auditoría corregidos antes del lanzamiento: 8 fiscales y 9 de lógica de negocio" },
      },
    },
    body: { en: InvoicingEn, es: InvoicingEs },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
