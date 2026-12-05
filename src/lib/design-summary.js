/**
 * Resumen del Design System para la guía del proyecto.
 * Orden de lectura: README → archivo de reglas IA → package.json (contrato
 * detect-official-documentation.md). Las categorías de librerías son
 * condicionales: si no hay evidencia, la sección no se dibuja.
 */

export const LIBRARY_URLS = {
  Lucide: "https://lucide.dev",
  Octicons: "https://primer.style/octicons/",
  "Tabler Icons": "https://tabler.io/icons",
  "Phosphor Icons": "https://phosphoricons.com",
  "Radix Icons": "https://www.radix-ui.com/icons",
  Iconoir: "https://iconoir.com",
  "Carbon Icons": "https://carbondesignsystem.com",
  "Fluent UI Icons": "https://github.com/microsoft/fluentui-system-icons",
  "Bootstrap Icons": "https://icons.getbootstrap.com",
  "Font Awesome": "https://fontawesome.com",
  Heroicons: "https://heroicons.com",
  "Feather Icons": "https://feathericons.com",
  "Remix Icon": "https://remixicon.com",
  "Material Icons": "https://fonts.google.com/icons",
  "Ant Design Icons": "https://ant.design/components/icon",
  "React Icons": "https://react-icons.github.io/react-icons",
  "Material UI": "https://mui.com",
  "Chakra UI": "https://chakra-ui.com",
  "Radix UI": "https://www.radix-ui.com",
  "shadcn/ui": "https://ui.shadcn.com",
  Mantine: "https://mantine.dev",
  "Ant Design": "https://ant.design",
  Bootstrap: "https://getbootstrap.com",
  "Headless UI": "https://headlessui.com",
  "React Aria": "https://react-spectrum.adobe.com/react-aria/",
  "Tailwind CSS": "https://tailwindcss.com",
  "Style Dictionary": "https://styledictionary.com",
  "Tokens Studio": "https://tokens.studio",
  "Vanilla Extract": "https://vanilla-extract.style",
  "Panda CSS": "https://panda-css.com",
  Supernova: "https://supernova.io",
  zeroheight: "https://zeroheight.com",
  React: "https://react.dev",
  Vue: "https://vuejs.org",
  Angular: "https://angular.dev",
  Svelte: "https://svelte.dev",
  "Next.js": "https://nextjs.org",
  Nuxt: "https://nuxt.com",
  Lit: "https://lit.dev",
  Emotion: "https://emotion.sh",
  "styled-components": "https://styled-components.com",
  Motion: "https://motion.dev",
  GSAP: "https://gsap.com",
  "React Spring": "https://www.react-spring.dev",
  CVA: "https://cva.style",
  Recharts: "https://recharts.org",
  "Chart.js": "https://www.chartjs.org",
  D3: "https://d3js.org",
  ApexCharts: "https://apexcharts.com",
  "TanStack Table": "https://tanstack.com/table",
  "React Flow": "https://reactflow.dev",
};

/** Paquete npm → [categoría, nombre visible]. Storybook se excluye a propósito. */
const PACKAGE_RULES = [
  [/^lucide-(react|vue|svelte)$|^lucide$/, "icons", "Lucide"],
  [/^@primer\/octicons/, "icons", "Octicons"],
  [/^@heroicons\//, "icons", "Heroicons"],
  [/^@tabler\/icons/, "icons", "Tabler Icons"],
  [/^@phosphor-icons\//, "icons", "Phosphor Icons"],
  [/^@radix-ui\/react-icons$/, "icons", "Radix Icons"],
  [/^iconoir/, "icons", "Iconoir"],
  [/^@carbon\/icons/, "icons", "Carbon Icons"],
  [/^@fluentui\/react-icons/, "icons", "Fluent UI Icons"],
  [/^(react-)?bootstrap-icons$/, "icons", "Bootstrap Icons"],
  [/^@fortawesome\//, "icons", "Font Awesome"],
  [/^(feather-icons|react-feather)$/, "icons", "Feather Icons"],
  [/^remixicon/, "icons", "Remix Icon"],
  [/^@mui\/icons-material$/, "icons", "Material Icons"],
  [/^@ant-design\/icons$/, "icons", "Ant Design Icons"],
  [/^react-icons$/, "icons", "React Icons"],
  [/^@mui\/material$/, "components", "Material UI"],
  [/^@chakra-ui\/react$/, "components", "Chakra UI"],
  [/^@radix-ui\/react-(?!icons)|^radix-ui$/, "components", "Radix UI"],
  [/^@mantine\/core$/, "components", "Mantine"],
  [/^antd$/, "components", "Ant Design"],
  [/^(bootstrap|react-bootstrap)$/, "components", "Bootstrap"],
  [/^@headlessui\//, "components", "Headless UI"],
  [/^react-aria(-components)?$/, "components", "React Aria"],
  [/^tailwindcss$/, "tokens", "Tailwind CSS"],
  [/^style-dictionary$/, "tokens", "Style Dictionary"],
  [/^@tokens-studio\//, "tokens", "Tokens Studio"],
  [/^@vanilla-extract\/css$/, "tokens", "Vanilla Extract"],
  [/^@pandacss\/dev$/, "tokens", "Panda CSS"],
  [/^(framer-motion|motion)$/, "animations", "Motion"],
  [/^gsap$/, "animations", "GSAP"],
  [/^@react-spring\/web$|^react-spring$/, "animations", "React Spring"],
  [/^recharts$/, "charts", "Recharts"],
  [/^(chart\.js|react-chartjs-2)$/, "charts", "Chart.js"],
  [/^d3$/, "charts", "D3"],
  [/^(apexcharts|react-apexcharts)$/, "charts", "ApexCharts"],
  [/^@tanstack\/(react-)?table$/, "tables", "TanStack Table"],
  [/^react$/, "core", "React"],
  [/^vue$/, "core", "Vue"],
  [/^@angular\/core$/, "core", "Angular"],
  [/^svelte$/, "core", "Svelte"],
  [/^next$/, "core", "Next.js"],
  [/^nuxt$/, "core", "Nuxt"],
  [/^lit$/, "core", "Lit"],
  [/^@emotion\/react$/, "core", "Emotion"],
  [/^styled-components$/, "core", "styled-components"],
  [/^class-variance-authority$/, "core", "CVA"],
  [/^@xyflow\/react$|^reactflow$/, "core", "React Flow"],
];

/** Menciones en README que indican librerías de pago o sin paquete npm. */
const README_MENTIONS = [
  [/font\s?-?awesome\s+pro/i, "icons", { es: "Font Awesome Pro (Pago)", en: "Font Awesome Pro (Paid)" }],
  [/streamline\s?-?icons?/i, "icons", { es: "Streamline Icons (Pago)", en: "Streamline Icons (Paid)" }],
  [/noun\s?project/i, "icons", { es: "The Noun Project (Pago)", en: "The Noun Project (Paid)" }],
  [/tailwind\s+ui/i, "components", { es: "Tailwind UI (Pago)", en: "Tailwind UI (Paid)" }],
  [/kendo\s?-?ui/i, "components", { es: "Kendo UI (Pago)", en: "Kendo UI (Paid)" }],
  [/syncfusion/i, "components", { es: "Syncfusion (Pago)", en: "Syncfusion (Paid)" }],
  [/\bshadcn\b/i, "components", "shadcn/ui"],
  [/supernova/i, "tokens", "Supernova"],
  [/zeroheight/i, "tokens", "zeroheight"],
  [/style[\s-]dictionary/i, "tokens", "Style Dictionary"],
  [/tokens[\s-]studio/i, "tokens", "Tokens Studio"],
];

const REJECTED_DOC_HOSTS = /(fast\.design|npmjs\.(com|org)|yarnpkg\.com|pypi\.org|crates\.io|rubygems\.org|pkg\.go\.dev|github\.com|githubusercontent\.com|shields\.io|storybook\.js\.org)/i;
const URL_TAIL = /[,.)\]]+$/;

function cleanUrl(url) {
  return url.replace(URL_TAIL, "");
}

function findReadme(fileContents) {
  const entries = Object.entries(fileContents || {});
  const byDepth = (a, b) => a[0].split("/").length - b[0].split("/").length;
  return (
    entries.filter(([p]) => /(^|\/)discovery\.md$/i.test(p)).sort(byDepth)[0]?.[1] ||
    entries.filter(([p]) => /(^|\/)readme\.mdx?$/i.test(p)).sort(byDepth)[0]?.[1] ||
    ""
  );
}

function findStorybookUrl(source) {
  const match = source.match(/https?:\/\/[^\s)>"'\]]*(?:storybook\.[^\s)>"'\]]+|chromatic\.com\/[^\s)>"'\]]+|\.github\.io\/[^\s)>"'\]]*storybook[^\s)>"'\]]*)/i);
  if (!match) return null;
  const url = cleanUrl(match[0]);
  if (url.includes("storybook.js.org")) return null;
  const deprecated = /(?:deprecated|archived|discontinued|no longer|legacy|obsolete)[^.!?\n]{0,60}storybook|storybook[^.!?\n]{0,60}(?:deprecated|archived|discontinued|no longer|legacy|obsolete)/i;
  return deprecated.test(source) ? null : url;
}

function findDocsUrl(source) {
  const match = source.match(/https?:\/\/[^\s)>"'\]]*(?:atmeta\.com|primer\.style|zeroheight\.com|supernova\.io|knapsack\.cloud|[^\s)>"'\]/]+\.design|[^\s)>"'\]/]+\.style)[^\s)>"'\]]*/i);
  if (!match) return null;
  const url = cleanUrl(match[0]);
  return REJECTED_DOC_HOSTS.test(url) ? null : url;
}

function collectPackages(fileContents) {
  const packages = new Set();
  for (const [path, source] of Object.entries(fileContents || {})) {
    if (!/(^|\/)package\.json$/i.test(path) || /(^|\/)node_modules\//.test(path)) continue;
    try {
      const manifest = JSON.parse(source);
      for (const group of [manifest.dependencies, manifest.devDependencies, manifest.peerDependencies]) {
        Object.keys(group || {}).forEach((name) => packages.add(name));
      }
    } catch {
      /* package.json parcial o inválido: se ignora */
    }
  }
  return packages;
}

export function buildDesignSummary(data, lang) {
  const fileContents = data?.fileContents || {};
  const readme = findReadme(fileContents);
  const groups = { components: [], tokens: [], icons: [], animations: [], charts: [], tables: [], core: [] };
  const seen = new Set();
  const add = (group, name) => {
    const key = name.toLowerCase();
    if (seen.has(key)) return; // una tecnología aparece en una sola categoría
    seen.add(key);
    groups[group].push(name);
  };

  for (const [pattern, group, name] of README_MENTIONS) {
    if (pattern.test(readme)) add(group, typeof name === "string" ? name : name[lang]);
  }
  for (const pkg of collectPackages(fileContents)) {
    if (/storybook/i.test(pkg)) continue; // Storybook no es un framework UI
    const rule = PACKAGE_RULES.find(([pattern]) => pattern.test(pkg));
    if (rule) add(rule[1], rule[2]);
  }

  // Los assets externos se muestran en Información; los SVG internos solo en su card.
  const externalAssets = data?.iconAnalysis?.externalLibrary && data.iconAnalysis.externalLibrary !== "None"
    ? data.iconAnalysis.externalLibrary
    : null;
  if (externalAssets) {
    groups.icons = groups.icons.filter((name) => name.toLowerCase() !== externalAssets.toLowerCase());
  }

  const figmaMatch = readme.match(/https?:\/\/(?:www\.)?figma\.com\/[^\s)>"'\]]+/i);
  const docsUrl = data?.iconAnalysis?.externalDocUrl || findDocsUrl(readme);

  const files = data?.files || [];
  const hasTokens = (data?.nodes || []).some((n) => n.layer === "tokens" || n.layer === "foundation");
  const hasStories = files.some((f) => /\.stories?\.(jsx?|tsx?|mdx)$/i.test(f));
  const componentNodes = (data?.nodes || []).filter((n) => n.tag === "component").length;
  const hasDesignSystem = hasTokens || hasStories || componentNodes >= 3 || files.some((f) => /design-system|storybook/i.test(f));

  return {
    groups,
    externalAssets,
    docsUrl: docsUrl && !REJECTED_DOC_HOSTS.test(docsUrl) ? docsUrl : null,
    storybookUrl: findStorybookUrl(readme),
    figmaUrl: figmaMatch ? cleanUrl(figmaMatch[0]) : null,
    hasDesignSystem,
    storyCount: files.filter((f) => /\.stories?\.(jsx?|tsx?|mdx)$/i.test(f)).length,
    workspace: data?.workspace || null,
  };
}

export const LIBRARY_GROUP_LABELS = {
  components: { es: "Componentes", en: "Components" },
  tokens: { es: "Tokens", en: "Tokens" },
  icons: { es: "Iconos", en: "Icons" },
  animations: { es: "Animaciones", en: "Animations" },
  charts: { es: "Gráficos", en: "Charts" },
  tables: { es: "Tablas/Filtros", en: "Tables/Filters" },
  core: { es: "Otros/Frameworks", en: "Others/Frameworks" },
};

/** Carpetas de primer nivel ordenadas por número de archivos. */
export function topLevelFolders(files = [], lang) {
  const counts = new Map();
  for (const file of files) {
    const top = file.includes("/") ? file.split("/")[0] : lang === "es" ? "raíz" : "root";
    counts.set(top, (counts.get(top) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

const FOLDER_PURPOSES = {
  src: ["Contiene el código fuente principal de la aplicación.", "Contains the application's main source code."],
  app: ["Organiza las pantallas, rutas y lógica de la aplicación.", "Organizes the application's screens, routes, and logic."],
  apps: ["Agrupa las aplicaciones del monorepo.", "Groups the monorepo's applications."],
  components: ["Agrupa piezas reutilizables de interfaz.", "Groups reusable interface building blocks."],
  packages: ["Separa los paquetes y módulos del repositorio.", "Separates the repository's packages and modules."],
  public: ["Guarda recursos estáticos que se publican directamente.", "Stores static assets served directly."],
  server: ["Contiene la API y la lógica que se ejecuta en el servidor.", "Contains the API and server-side logic."],
  docs: ["Reúne la documentación del proyecto.", "Collects project documentation."],
  test: ["Incluye pruebas que verifican el comportamiento del código.", "Contains tests that verify code behavior."],
  tests: ["Incluye pruebas que verifican el comportamiento del código.", "Contains tests that verify code behavior."],
  scripts: ["Automatiza tareas de desarrollo, compilación o mantenimiento.", "Automates development, build, or maintenance tasks."],
  contracts: ["Define cómo se detecta cada parte del sistema.", "Defines how each part of the system is detected."],
};

export function folderPurpose(name, lang) {
  const pair = FOLDER_PURPOSES[name.toLowerCase()] || [`Agrupa los archivos relacionados con ${name}.`, `Groups files related to ${name}.`];
  return lang === "es" ? pair[0] : pair[1];
}

export function buildOverviewText(data, summary, counts, lang) {
  const byId = Object.fromEntries(counts.map((c) => [c.id, c.count]));
  const libs = [...new Set(Object.values(summary.groups).flat())];
  const libText = libs.length ? libs.join(", ") : null;
  if (lang === "es") {
    return [
      `${summary.hasDesignSystem ? "Sí veo una base de sistema de diseño" : "No veo un sistema de diseño formal, pero sí una base visual"} en ${data.repoName}.`,
      `El mapa muestra ${byId.components} componentes, ${byId.tokens} archivos de tokens y ${byId.documentation} de documentación.`,
      libText ? `Las librerías que afectan a la interfaz son ${libText}.` : "No he podido confirmar una librería visual desde los package.json analizados.",
      "Los tokens guardan decisiones como color, tipografía y espacio. Los componentes aplican esas decisiones. La documentación explica cómo usarlo todo de forma consistente.",
      summary.storyCount ? `Además, hay ${summary.storyCount} archivos de historias que enseñan estados y variantes.` : "",
    ].filter(Boolean).join(" ");
  }
  return [
    `${summary.hasDesignSystem ? "I found a design-system foundation" : "I did not find a formal design system, but I did find a visual foundation"} in ${data.repoName}.`,
    `The map shows ${byId.components} components, ${byId.tokens} token files and ${byId.documentation} documentation files.`,
    libText ? `The libraries that affect the interface are ${libText}.` : "I could not confirm a visual library from the analyzed package.json files.",
    "Tokens store decisions such as color, type and spacing. Components apply those decisions. Documentation explains how to use everything consistently.",
    summary.storyCount ? `There are also ${summary.storyCount} story files showing states and variants.` : "",
  ].filter(Boolean).join(" ");
}
