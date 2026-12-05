/** Mapa de ejemplo que se muestra antes de analizar un repositorio. */
const DEFAULT_FILES = [
  ".github/workflows/ci.yml", "AGENTS.md", "README.md", "docs/architecture.md", "public/logo.svg", "src/api/products.js",
  "src/components/Button.jsx", "src/components/ProductCard.jsx", "src/components/SearchBar.jsx",
  "src/pages/Home.jsx", "src/styles/tokens.css", "src/App.jsx", "src/main.jsx", "package.json", "vite.config.js",
];

const DEFAULT_LAYERS = [
  { id: "context", label: "Context", sub: "Instrucciones y contexto: README, reglas de IA, ADR y skills", sub_en: "Instructions and context: README, AI rules, ADRs and skills", color: "#64748b" },
  { id: "tokens", label: "Tokens", sub: "Valores y definiciones del sistema", sub_en: "System values and definitions", color: "#fbbf24" },
  { id: "components", label: "Components", sub: "Piezas reutilizables de la interfaz", sub_en: "Reusable interface building blocks", color: "#34d399" },
  { id: "app", label: "Application", sub: "Pantallas, datos y punto de entrada", sub_en: "Screens, data, and entry point", color: "#38bdf8" },
  { id: "docs", label: "Docs", sub: "Documentación del sistema y lo que se publica", sub_en: "System documentation and what gets published", color: "#a78bfa" },
  { id: "quality", label: "Quality & Governance", sub: "Tests, lints, checks, evals y gobernanza", sub_en: "Tests, lints, checks, evals & governance", color: "#f472b6" },
];

const DEFAULT_NODES = [
  { id: "agents", layer: "context", title: "AGENTS.md", sub: ["reglas para agentes de IA", "rules for AI agents"], tag: "rule", files: ["AGENTS.md"], what: "Instrucciones que cualquier agente de IA lee antes de tocar el proyecto.", what_en: "Instructions every AI agent reads before touching the project.", does: "Fija qué tokens y componentes se usan y cómo se trabaja en el repositorio.", does_en: "Sets which tokens and components are used and how work is done in the repository." },
  { id: "readme", layer: "context", title: "README.md", sub: ["qué es y cómo empezar", "what it is and how to start"], tag: "doc", files: ["README.md"], what: "Presentación del proyecto: qué es y cómo ponerlo en marcha.", what_en: "Project introduction: what it is and how to get it running.", does: "Es la primera lectura de cualquier persona que llega al repositorio.", does_en: "It is the first read for anyone arriving at the repository." },
  { id: "architecture", layer: "docs", title: "architecture.md", sub: "docs · system overview", tag: "doc", files: ["docs/architecture.md"], what: "Documento que resume las partes del proyecto y cómo se relacionan.", what_en: "Document summarizing the project parts and how they relate.", does: "Ayuda a una persona nueva a entender la arquitectura antes de editar código.", does_en: "Helps a newcomer understand the architecture before editing code." },
  { id: "ci", layer: "quality", title: "CI checks", sub: ".github/workflows", tag: "quality", files: [".github/workflows/ci.yml"], what: "Automatización que comprueba cada cambio enviado al repositorio.", what_en: "Automation that checks every change pushed to the repository.", does: "Instala dependencias, ejecuta pruebas y genera la aplicación.", does_en: "Installs dependencies, runs tests, and builds the application." },
  { id: "tokens", layer: "tokens", title: "tokens.css", sub: "color · type · spacing", tag: "tokens", files: ["src/styles/tokens.css"], what: "Variables visuales compartidas por toda la interfaz.", what_en: "Visual variables shared across the interface.", does: "Mantiene colores, tipografía y espaciado consistentes.", does_en: "Keeps colors, typography, and spacing consistent." },
  { id: "button", layer: "components", title: "Button", sub: "src/components", tag: "component", files: ["src/components/Button.jsx"], what: "Botón reutilizable con variantes primaria y secundaria.", what_en: "Reusable button with primary and secondary variants.", does: "Unifica las acciones principales de la interfaz.", does_en: "Standardizes primary actions throughout the interface." },
  { id: "search", layer: "components", title: "SearchBar", sub: "src/components", tag: "component", files: ["src/components/SearchBar.jsx"], what: "Campo de búsqueda controlado para filtrar productos.", what_en: "Controlled search field for filtering products.", does: "Comunica cada consulta a la pantalla que presenta el catálogo.", does_en: "Sends each query to the screen displaying the catalog." },
  { id: "card", layer: "components", title: "ProductCard", sub: "src/components", tag: "component", files: ["src/components/ProductCard.jsx"], what: "Tarjeta que presenta un producto, su precio y una acción.", what_en: "Card presenting a product, its price, and an action.", does: "Convierte los datos del catálogo en una pieza visual reutilizable.", does_en: "Turns catalog data into a reusable visual piece." },
  { id: "api", layer: "app", title: "products API", sub: "src/api", tag: "data", files: ["src/api/products.js"], what: "Módulo que obtiene los productos para la aplicación.", what_en: "Module fetching products for the application.", does: "Aísla el acceso a datos del resto de la interfaz.", does_en: "Isolates data access from the rest of the interface." },
  { id: "home", layer: "app", title: "Home", sub: "src/pages", tag: "page", files: ["src/pages/Home.jsx"], what: "Pantalla principal del catálogo de ejemplo.", what_en: "Main screen of the sample catalog.", does: "Combina búsqueda, datos y tarjetas de producto.", does_en: "Combines search, data, and product cards." },
  { id: "app", layer: "app", title: "App", sub: "src/App.jsx", tag: "entry", files: ["src/App.jsx", "src/main.jsx"], what: "Raíz de la aplicación y punto de montaje en el navegador.", what_en: "Application root and browser mounting point.", does: "Inicia la interfaz y presenta la pantalla principal.", does_en: "Starts the interface and renders the main screen." },
];

const DEFAULT_EDGES = [
  { id: "e1", source: "tokens", target: "button", verb: "styles", color: "#fbbf24" },
  { id: "e2", source: "tokens", target: "card", verb: "styles", color: "#fbbf24" },
  { id: "e3", source: "search", target: "home", verb: "used by", color: "#34d399" },
  { id: "e4", source: "card", target: "home", verb: "used by", color: "#34d399" },
  { id: "e5", source: "api", target: "home", verb: "feeds", color: "#38bdf8" },
  { id: "e6", source: "home", target: "app", verb: "renders", color: "#a78bfa" },
  { id: "e7", source: "agents", target: "tokens", verb: "orchestrates", color: "#fb7185" },
];

const DEFAULT_CONTENTS = {
  "src/components/Button.jsx": `export function Button({ children, variant = "primary", onClick }) {\n  return (\n    <button className={\`button button--\${variant}\`} onClick={onClick}>\n      {children}\n    </button>\n  );\n}\n`,
  "src/components/ProductCard.jsx": `import { Button } from "./Button.jsx";\n\nexport function ProductCard({ product }) {\n  return (\n    <article className="product-card">\n      <img src={product.image} alt="" />\n      <h2>{product.name}</h2>\n      <p>{product.price}</p>\n      <Button>Add to cart</Button>\n    </article>\n  );\n}\n`,
  "src/components/SearchBar.jsx": `export function SearchBar({ value, onChange }) {\n  return <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Search products" />;\n}\n`,
  "src/pages/Home.jsx": `import { SearchBar } from "../components/SearchBar.jsx";\nimport { ProductCard } from "../components/ProductCard.jsx";\n\nexport function Home({ products }) {\n  return <main>{products.map((product) => <ProductCard key={product.id} product={product} />)}</main>;\n}\n`,
  "src/styles/tokens.css": `:root {\n  --color-brand: #2563eb;\n  --color-surface: #ffffff;\n  --space-md: 16px;\n  --radius-md: 8px;\n}\n`,
  "src/App.jsx": `import { Home } from "./pages/Home.jsx";\n\nexport default function App() {\n  return <Home products={[]} />;\n}\n`,
  "src/main.jsx": `import { createRoot } from "react-dom/client";\nimport App from "./App.jsx";\n\ncreateRoot(document.getElementById("root")).render(<App />);\n`,
  "src/api/products.js": `export async function getProducts() {\n  const response = await fetch("/api/products");\n  return response.json();\n}\n`,
  "package.json": `{"name":"cmdbase","private":true,"scripts":{"dev":"vite","build":"vite build"},"dependencies":{"react":"^18.3.1","react-dom":"^18.3.1"},"devDependencies":{"vite":"^6.0.0"}}`,
  "AGENTS.md": `# AGENTS.md\n\nRead this before changing anything.\n\n- Use the tokens in src/styles/tokens.css; never hard-code colors or spacing.\n- Reuse the components in src/components before creating new ones.\n`,
  "README.md": `# Atlas Shop\n\nExample storefront built on a small design system: tokens, reusable components and pages.\n\n## Getting started\n\nnpm install && npm run dev\n`,
  "docs/architecture.md": `# Atlas Shop\n\nA small example storefront organized into foundations, reusable UI, data access, and pages.\n`,
  ".github/workflows/ci.yml": `name: CI\non: [push, pull_request]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm run build\n`,
};

export const DEMO_MAP = {
  repoName: "cmdbase",
  repoUrl: null,
  files: DEFAULT_FILES,
  fileContents: DEFAULT_CONTENTS,
  layers: DEFAULT_LAYERS,
  nodes: DEFAULT_NODES,
  edges: DEFAULT_EDGES,
  verbDefs: {
    es: { styles: "Aplica los tokens visuales.", "used by": "La pantalla utiliza este componente.", feeds: "Proporciona datos a la pantalla.", renders: "Renderiza la vista principal.", orchestrates: "Las reglas para agentes fijan cómo se usan los tokens." },
    en: { styles: "Applies visual tokens.", "used by": "The screen uses this component.", feeds: "Provides data to the screen.", renders: "Renders the main view.", orchestrates: "The agent rules set how the tokens are used." },
  },
};
