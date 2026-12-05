import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", ".next", ".nuxt", "coverage",
  ".cache", "out", ".turbo", ".vercel", "target", ".idea", ".vscode",
  "__pycache__", ".venv", "vendor", "ios", "android", "Pods", "DerivedData",
]);

const CONTAINER_DIRS = new Set([
  "src", "components", "packages", "ui", "lib", "app", "core", "react",
  "frontend", "web", "source", "libs", "public",
  // Atomic design categories (each file inside gets its own node)
  "atoms", "molecules", "organisms", "primitives", "base", "elements",
  "generic", "common", "shared",
]);

// Directories that are never components — excluded from candidate scan
const UTILITY_DIRS = /(?:^|\/)(?:utils?|helpers?|hooks?|typings?|types?|constants?|contexts?|services?|api|store|stores?|configs?|assets|styles?|themes?|scripts?|middleware|guards?|directives?|adapters?|metadata|selectors?|reducers?|actions?|providers?|generators?|seeds?|migrations?)(\/|$)/i;

const TOP_LEVEL_BASENAMES = new Set([
  "main", "app", "index", "vite-env", "react-app-env", "reportWebVitals",
  "setupTests", "setup",
]);

const LAYER_DEFS = [
  { id: "context", label: "Context", color: "#64748b" },
  { id: "tokens", label: "Tokens", color: "#fbbf24" },
  { id: "icons", label: "Assets", color: "#60a5fa" },
  { id: "components", label: "Components", color: "#34d399" },
  { id: "stories", label: "Stories", color: "#38bdf8" },
  { id: "docs", label: "Docs", color: "#a78bfa" },
  { id: "quality", label: "Quality & Governance", color: "#f472b6" },
];

const LAYER_SUB = {
  context: ["Instrucciones y contexto: README, reglas de IA, ADR y skills", "Instructions and context: README, AI rules, ADRs and skills"],
  docs: ["Documentación del sistema y lo que se publica", "System documentation and what gets published"],
  tokens: ["Valores y definiciones del sistema", "System values and definitions"],
  icons: ["Assets vectoriales y recursos visuales", "Vector assets and visual resources"],
  components: ["Código fuente del design system", "Design system source code"],
  stories: ["Variantes y props visibles", "Visible variants & props"],
  quality: ["Tests, lints, checks, evals y gobernanza", "Tests, lints, checks, evals & governance"],
};

const VERB_COLORS = {
  defines: "#34d399",
  uses: "#fbbf24",
  imports: "#a78bfa",
  reads: "#38bdf8",
  writes: "#f472b6",
  orchestrates: "#fb7185",
  checks: "#f472b6",
  documents: "#a78bfa",
};

const VERB_DEFS_ES = {
  defines: "Los stories definen las variantes y props del componente.",
  uses: "El componente importa y usa estos tokens del sistema.",
  imports: "Un componente importa otro componente del sistema.",
  reads: "El script lee configuración o datos para automatizar.",
  writes: "El script escribe o sincroniza artefactos.",
  orchestrates: "El documento o regla orquesta cómo se construye el sistema.",
  checks: "Un test, lint o check comprueba esta parte del sistema.",
  documents: "La documentación explica cómo usar esta parte del sistema.",
};

const VERB_DEFS_EN = {
  defines: "The stories define the component's variants and props.",
  uses: "The component imports and uses these system tokens.",
  imports: "A component imports another system component.",
  reads: "The script reads configuration or data to automate.",
  writes: "The script writes or syncs artifacts.",
  orchestrates: "The document or rule orchestrates how the system is built.",
  checks: "A test, lint or check verifies this part of the system.",
  documents: "The documentation explains how to use this part of the system.",
};

const SOURCE_EXT = /\.(tsx?|jsx?|mjs|vue|svelte)$/;
const CSS_EXT = /\.(css|scss|sass)$/;

// Step 0 — always read the root README.md before any detection contract runs.
function readReadme(repoDir, files) {
  const readmePath = files.find((f) => /^readme\.mdx?$/i.test(f));
  if (!readmePath) return "";
  try {
    return fs.readFileSync(path.join(repoDir, readmePath), "utf8");
  } catch {
    return "";
  }
}

// Step 1 — read the AI rules/context file of the repository (first match wins).
// Covers Claude Code, Cursor, Windsurf, Copilot, Cline, Aider, Gemini, Codex, Devin, and generic formats.
const AI_RULES_PATTERNS = [
  // Claude Code
  /^claude\.md$/i, /^agents?\.md$/i, /^\.claude\/claude\.md$/i,
  // Cursor
  /^\.cursorrules$/i, /^\.cursor\/rules\/[^/]+\.mdc$/i,
  // Windsurf
  /^\.windsurfrules$/i, /^\.windsurf\/rules\/[^/]+\.md$/i,
  // GitHub Copilot
  /^\.github\/copilot-instructions\.md$/i, /^\.github\/instructions\/[^/]+\.instructions\.md$/i,
  // Cline
  /^\.clinerules$/i, /^\.cline\/rules\/[^/]+\.md$/i,
  // Aider
  /^\.aider\.conf\.ya?ml$/i, /^conventions\.md$/i,
  // Gemini CLI
  /^gemini\.md$/i,
  // OpenAI Codex
  /^codex\.md$/i, /^\.codex$/i,
  // Devin
  /^\.devin\/instructions\.md$/i,
  // Generic / custom
  /^ai_rules\.md$/i, /^\.rules$/i, /^project\.rules$/i,
];

function readAiRules(repoDir, files) {
  for (const pattern of AI_RULES_PATTERNS) {
    const match = files.find((f) => pattern.test(f));
    if (match) {
      try {
        return { path: match, content: fs.readFileSync(path.join(repoDir, match), "utf8") };
      } catch {
        // continue to next candidate
      }
    }
  }
  return { path: null, content: "" };
}

/* ---------------- file reader ---------------- */

// Una sola forma de leer archivos, tanto si el repo está clonado en disco
// (servidor local) como si llega como mapa ruta→contenido (función serverless).
function makeReader(repoDir, fileContents) {
  return (file, maxBytes = 300_000) => {
    if (fileContents && typeof fileContents[file] === "string") {
      return fileContents[file].length <= maxBytes ? fileContents[file] : null;
    }
    if (!repoDir) return null;
    try {
      const full = path.join(repoDir, file);
      if (fs.statSync(full).size > maxBytes) return null;
      return fs.readFileSync(full, "utf8");
    } catch {
      return null;
    }
  };
}

/* ---------------- workspace / monorepo detection ---------------- */
// Orden inspirado en monorepo-doctor (detección de workspaces):
// gestor de paquetes por lockfile → globs de workspaces → orquestadores → paquetes.

function detectPackageManager(fileSet) {
  if (fileSet.has("pnpm-lock.yaml") || fileSet.has("pnpm-workspace.yaml")) return "pnpm";
  if (fileSet.has("bun.lockb") || fileSet.has("bun.lock")) return "bun";
  if (fileSet.has("yarn.lock")) return "yarn";
  if (fileSet.has("package-lock.json")) return "npm";
  return "unknown";
}

function parsePnpmWorkspace(text) {
  if (!text) return [];
  const inline = /packages\s*:\s*\[([^\]]*)\]/m.exec(text);
  if (inline) return inline[1].split(",").map((s) => s.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
  const block = /packages\s*:\s*\n((?:\s*-\s*.+\n?)+)/m.exec(text);
  if (!block) return [];
  return block[1].split("\n").map((l) => l.replace(/^\s*-\s*/, "").trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
}

function globToRegExp(glob) {
  const clean = glob.replace(/^\.\//, "").replace(/\/$/, "");
  let re = "";
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (c === "*") {
      if (clean[i + 1] === "*") { re += ".*"; i++; if (clean[i + 1] === "/") i++; }
      else re += "[^/]*";
    } else if ("\\^$+?.()|{}[]".includes(c)) re += `\\${c}`;
    else re += c;
  }
  return new RegExp(`^${re}$`);
}

const DS_PACKAGE_NAME = /(^|[/@-])(design-system|ds|ui|components?|react|core|primitives?|kit|library)([/-]|$)/i;
const NON_DS_PACKAGE = /(docs?|site|website|examples?|playground|storybook|e2e|tests?|eslint|config|tsconfig|scripts?|codemods?|icons?|pictograms?|illustrations?|tokens?|themes?|utils?|cli|mcp|registry|shims?|types)(-|$)/i;
const DS_EXACT = /^(react|ui|components?|design-system|react-components|web-components|core|lib|library|kit)$/i;

function detectWorkspace(files, fileSet, read) {
  const packageManager = detectPackageManager(fileSet);
  let globs = parsePnpmWorkspace(read("pnpm-workspace.yaml"));
  let rootManifest = null;
  try { rootManifest = JSON.parse(read("package.json") || "null"); } catch { rootManifest = null; }
  if (!globs.length && rootManifest?.workspaces) {
    const ws = rootManifest.workspaces;
    globs = Array.isArray(ws) ? ws : Array.isArray(ws.packages) ? ws.packages : [];
  }
  if (!globs.length) {
    try { globs = JSON.parse(read("lerna.json") || "{}").packages || []; } catch { /* sin lerna */ }
  }

  const orchestrators = [];
  if (fileSet.has("nx.json")) orchestrators.push("Nx");
  if (fileSet.has("turbo.json")) orchestrators.push("Turborepo");
  if (fileSet.has("lerna.json")) orchestrators.push("Lerna");
  if (["MODULE.bazel", "WORKSPACE", "WORKSPACE.bazel"].some((f) => fileSet.has(f))) orchestrators.push("Bazel");

  const include = globs.filter((g) => !g.startsWith("!")).map(globToRegExp);
  const exclude = globs.filter((g) => g.startsWith("!")).map((g) => globToRegExp(g.slice(1)));
  const packages = [];
  if (include.length) {
    for (const file of files) {
      if (!file.endsWith("/package.json")) continue;
      if (/(^|\/)(node_modules|dist|build|coverage|\.turbo|\.nx)\//.test(file)) continue;
      const dir = file.slice(0, -"/package.json".length);
      if (!include.some((re) => re.test(dir)) || exclude.some((re) => re.test(dir))) continue;
      let manifest = {};
      try { manifest = JSON.parse(read(file) || "{}"); } catch { manifest = {}; }
      packages.push({
        dir,
        name: manifest.name || dir.split("/").pop(),
        private: Boolean(manifest.private),
        homepage: typeof manifest.homepage === "string" ? manifest.homepage : null,
        entries: [manifest.source, manifest.module, manifest.main, typeof manifest.exports === "string" ? manifest.exports : manifest.exports?.["."]?.import || manifest.exports?.["."]?.default || manifest.exports?.["."]]
          .filter((e) => typeof e === "string"),
      });
    }
  }

  // El paquete del design system: nombre típico de librería de UI (no docs, iconos ni tooling).
  // Gana el nombre exacto ("@x/react", "@x/components") y, a igualdad, el que tiene más archivos de UI.
  const uiFiles = (dir) => files.filter((f) => f.startsWith(`${dir}/`) && /\.(tsx|jsx|vue|svelte)$/.test(f) && !/\.(stories|test|spec)\./.test(f)).length;
  const dsCandidates = packages
    .filter((p) => !NON_DS_PACKAGE.test(p.name.split("/").pop()) && (DS_PACKAGE_NAME.test(p.name) || DS_PACKAGE_NAME.test(p.dir.split("/").pop())))
    .map((p) => {
      const last = p.name.split("/").pop().toLowerCase();
      const exact = DS_EXACT.test(last) || DS_EXACT.test(p.dir.split("/").pop());
      return { p, score: (exact ? 100_000 : 0) + uiFiles(p.dir) - (p.private ? 50_000 : 0) };
    })
    .sort((a, b) => b.score - a.score);

  return {
    packageManager,
    orchestrators,
    globs,
    packages,
    designSystemPackage: dsCandidates[0]?.p || null,
    rootManifest,
  };
}

/** Rutas de barrel (index) candidatas dentro de un paquete del workspace, de más a menos probable. */
function packageBarrels(pkg, fileSet) {
  const out = [];
  const add = (p) => { const n = path.posix.normalize(p); if (fileSet.has(n) && !out.includes(n)) out.push(n); };
  for (const entry of pkg.entries) {
    const rel = entry.replace(/^\.\//, "");
    // dist/index.js → src/index.ts (la fuente, no el compilado)
    const asSource = rel.replace(/^(dist|lib|build|esm|cjs)\//, "src/").replace(/\.(m?js|cjs|d\.ts)$/, "");
    for (const ext of [".ts", ".tsx", ".js", ".jsx"]) add(`${pkg.dir}/${asSource}${ext}`);
    add(`${pkg.dir}/${rel}`);
  }
  for (const ix of ["src/index.ts", "src/index.tsx", "src/index.js", "src/index.jsx", "index.ts", "index.tsx", "index.js"]) add(`${pkg.dir}/${ix}`);
  return out;
}

/* ---------------- shared analysis ---------------- */

const MAX_CATEGORY_NODES = 200;

function capList(list) {
  return { total: list.length, capped: list.length > MAX_CATEGORY_NODES, shown: list.slice(0, MAX_CATEGORY_NODES) };
}

function runAnalysis({ files, fileContents, read, readmeContent, aiRulesContent, repoName, repoUrl }) {
  const fileSet = new Set(files);
  const workspace = detectWorkspace(files, fileSet, read);

  const components = collectComponents(files, fileSet, read, workspace);
  // Contrato detect-tokens: un CSS que define custom properties en :root es fuente de tokens.
  const tokens = files.filter((f) => isTokenFile(f) || definesCssVariables(f, read));
  const stories = collectStories(files);
  const quality = collectQuality(files);
  const docs = collectDocs(files);
  const skills = collectSkills(files);

  const comp = capList(components);
  const tok = capList(tokens);
  const adrs = docs.filter(isAdrFile);
  const doc = capList(docs.filter((f) => !isRuleFile(f) && !isAdrFile(f)));

  const iconAnalysis = detectIcons(files, fileContents, readmeContent, aiRulesContent, workspace);

  const assetFolders = capList([...groupAssetsByFolder(collectAssets(files)).entries()]);

  const raw = [];
  for (const s of skills) raw.push(skillNode(s));
  const ruleFiles = files.filter(isRuleFile);
  if (ruleFiles.length > 0) raw.push(ruleNode(ruleFiles));
  if (adrs.length > 0) raw.push(adrNode(adrs));
  for (const d of doc.shown) raw.push(docNode(d));
  for (const t of tok.shown) raw.push(tokenNode(t));
  const assetTitles = assetFolderTitles(assetFolders.shown.map(([dir]) => dir));
  assetFolders.shown.forEach(([dir, assetFiles], i) => raw.push(assetFolderNode(dir, assetFiles, assetTitles[i])));
  for (const c of comp.shown) raw.push(componentNode(c));
  for (const s of stories) raw.push(storyNode(s, components));
  for (const group of quality) raw.push(qualityNode(group));

  // Regla 37: toda tarjeta debe estar respaldada por archivos reales del árbol.
  const listed = new Set(files.slice(0, MAX_FILES));
  const folders = new Set();
  for (const f of listed) {
    const parts = f.split("/");
    for (let i = 1; i < parts.length; i++) folders.add(parts.slice(0, i).join("/"));
  }
  const backed = raw
    .map((n) => ({ ...n, files: n.files.filter((f) => listed.has(f) || folders.has(f)) }))
    .filter((n) => n.files.length > 0);

  const nodes = assignIds(backed);
  const fileToNode = new Map();
  for (const n of nodes) for (const f of n.files) fileToNode.set(f, n);

  const edges = buildEdges(nodes, fileToNode, fileSet, read, readPathAliases(read));

  const usedLayerIds = new Set(nodes.map((n) => n.layer));
  const layers = LAYER_DEFS.filter((l) => usedLayerIds.has(l.id)).map((l) => {
    const [subEs, subEn] = LAYER_SUB[l.id];
    return { id: l.id, label: l.label, color: l.color, sub: subEs, sub_en: subEn };
  });

  const verbs = new Set(edges.map((e) => e.verb));

  return {
    repoName,
    repoUrl,
    files: files.slice(0, MAX_FILES),
    fileContents,
    layers,
    nodes,
    edges,
    componentTotal: comp.total,
    componentsCapped: comp.capped,
    tokenTotal: tok.total,
    tokensCapped: tok.capped,
    docTotal: doc.total + (adrs.length > 0 ? 1 : 0),
    docsCapped: doc.capped,
    iconAnalysis,
    assetTotal: assetFolders.total,
    assetsCapped: assetFolders.capped,
    workspace: {
      packageManager: workspace.packageManager,
      orchestrators: workspace.orchestrators,
      packages: workspace.packages.length,
      designSystemPackage: workspace.designSystemPackage?.name || null,
    },
    verbDefs: {
      es: Object.fromEntries([...verbs].map((v) => [v, VERB_DEFS_ES[v] || v])),
      en: Object.fromEntries([...verbs].map((v) => [v, VERB_DEFS_EN[v] || v])),
    },
  };
}

const MAX_FILES = 25000;

export function analyzeRepo(repoDir, repoName, repoUrl) {
  const files = [];
  walk(repoDir, files, "");

  // Paso 0: README.md — fuente principal de verdad
  const readmeContent = readReadme(repoDir, files);
  // Paso 1: archivo de reglas de IA (AGENTS.md, CLAUDE.md, .cursorrules…)
  const aiRules = readAiRules(repoDir, files);

  // Paso 2 en adelante: contratos heurísticos
  const fileContents = collectFileContents(repoDir, files);
  const readmePath = files.find((f) => /^readme\.mdx?$/i.test(f));
  if (readmePath && readmeContent && !fileContents[readmePath]) fileContents[readmePath] = readmeContent;
  if (aiRules.path && aiRules.content && !fileContents[aiRules.path]) fileContents[aiRules.path] = aiRules.content;

  return runAnalysis({
    files,
    fileContents,
    read: makeReader(repoDir, null),
    readmeContent,
    aiRulesContent: aiRules.content,
    repoName,
    repoUrl,
  });
}

// Variante serverless: recibe la lista de archivos y sus contenidos ya descargados.
export function analyzeFromData(files, fileContents, repoName, repoUrl) {
  const readmePath = files.find((f) => /^readme\.mdx?$/i.test(f));
  const aiRulesPath = AI_RULES_PATTERNS.reduce((found, pat) => found || files.find((f) => pat.test(f)), null);
  return runAnalysis({
    files,
    fileContents,
    read: makeReader(null, fileContents),
    readmeContent: readmePath ? fileContents[readmePath] || "" : "",
    aiRulesContent: aiRulesPath ? fileContents[aiRulesPath] || "" : "",
    repoName,
    repoUrl,
  });
}

const KNOWN_ICON_PACKAGES = [
  { name: "Octicons", pkg: "@primer/octicons-react", pattern: /@primer\/octicons-react|@primer\/octicons|octicons/i },
  { name: "Lucide", pkg: "lucide-react", pattern: /lucide-react|lucide-vue|lucide-svelte|lucide/i },
  { name: "Heroicons", pkg: "@heroicons/react", pattern: /@heroicons\/react|@heroicons\/vue|heroicons/i },
  { name: "Phosphor Icons", pkg: "@phosphor-icons/react", pattern: /@phosphor-icons\/react|@phosphor-icons\/vue|phosphor-icons/i },
  { name: "Radix Icons", pkg: "@radix-ui/react-icons", pattern: /@radix-ui\/react-icons|radix-icons/i },
  { name: "Feather Icons", pkg: "feather-icons", pattern: /feather-icons|react-feather/i },
  { name: "Remix Icon", pkg: "remixicon", pattern: /remixicon|remixicon-react|remix-icon/i },
  { name: "Tabler Icons", pkg: "@tabler/icons-react", pattern: /@tabler\/icons-react|tabler-icons/i },
  { name: "Bootstrap Icons", pkg: "bootstrap-icons", pattern: /bootstrap-icons|react-bootstrap-icons/i },
  { name: "Iconoir", pkg: "iconoir", pattern: /iconoir|iconoir-react/i },
  { name: "Carbon Icons", pkg: "@carbon/icons", pattern: /@carbon\/icons|@carbon\/icons-react/i },
  { name: "Fluent UI Icons", pkg: "@fluentui/react-icons", pattern: /@fluentui\/react-icons/i },
  { name: "Font Awesome", pkg: "@fortawesome/react-fontawesome", pattern: /@fortawesome\/react-fontawesome|fontawesome|font-awesome/i },
  { name: "Material Icons", pkg: "@mui/icons-material", pattern: /@mui\/icons-material|material-symbols|material-icons/i },
  { name: "Ant Design Icons", pkg: "@ant-design/icons", pattern: /@ant-design\/icons/i },
  { name: "Chakra UI Icons", pkg: "@chakra-ui/icons", pattern: /@chakra-ui\/icons/i },
];

const EXCLUDED_ASSET_PATTERN = /(?:logo|brand|partner|wordmark|illustration|marketing|artwork|banner|hero|photo|screenshot|empty-state|favicon|apple-touch-icon|app-icon|launcher)/i;

// Hosts that are package registries, CI services, or excluded domains — never documentation sites
const REJECTED_DOC_HOSTS = [
  "fast.design", "npmjs.com", "npmjs.org", "yarnpkg.com", "pkg.go.dev", "crates.io", "pypi.org", "rubygems.org",
  "pub.dev", "packagist.org", "shields.io", "badges.gitter.im",
  "coveralls.io", "travis-ci.org", "travis-ci.com", "github.com",
  "gitlab.com", "raw.githubusercontent.com",
];

function isRejectedDocUrl(u) {
  if (!u) return true;
  if (/\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(u)) return true;
  return REJECTED_DOC_HOSTS.some((host) => u.includes(host));
}

function extractDocAndIcons(content, evidenceLabel, externalDocUrl, externalLib) {
  if (!content) return { externalDocUrl, externalLib };
  if (!externalDocUrl) {
    const linkedBadge = content.match(/\[!\[[^\]]*\]\((https?:\/\/[^\s)>"'\]]+)\)\]\((https?:\/\/[^\s)>"'\]]+)\)/i);
    if (linkedBadge?.[2]) {
      const u = linkedBadge[2].replace(/[,.)]+$/, "");
      if (!isRejectedDocUrl(u)) externalDocUrl = u;
    }
  }
  if (!externalDocUrl) {
    const htmlLink = content.match(/<a\s+[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>[\s\S]*?<img/i);
    if (htmlLink?.[1]) {
      const u = htmlLink[1].replace(/[,.)]+$/, "");
      if (!isRejectedDocUrl(u)) externalDocUrl = u;
    }
  }
  if (!externalDocUrl) {
    const domainMatch = content.match(/https?:\/\/[^\s)>"'\]]*(?:atmeta\.com|primer\.style|zeroheight\.com|supernova\.io|knapsack\.cloud|[^\s)>"'\]]+\.design|[^\s)>"'\]]+\.style)[^\s)>"'\]]*/i);
    if (domainMatch && !isRejectedDocUrl(domainMatch[0])) {
      externalDocUrl = domainMatch[0].replace(/[,.)]+$/, "");
    }
  }
  if (!externalDocUrl) {
    const mdDoc = content.match(/\[(?:documentation|docs|getting\s+started|guide|website|official\s+site)[^\]]*\]\((https?:\/\/[^\s)>"'\]]+)\)/i);
    if (mdDoc?.[1] && !isRejectedDocUrl(mdDoc[1])) {
      externalDocUrl = mdDoc[1].replace(/[,.)]+$/, "");
    }
  }
  if (!externalDocUrl) {
    const docsPath = content.match(/https?:\/\/[^\s)>"'\]]+\/(?:docs|getting-started)(?:\/[^\s)>"'\]]*)?/i);
    if (docsPath && !isRejectedDocUrl(docsPath[0])) {
      externalDocUrl = docsPath[0].replace(/[,.)]+$/, "");
    }
  }
  if (!externalLib) {
    for (const item of KNOWN_ICON_PACKAGES) {
      const pat = new RegExp(`(?:icons?\\s+(?:from|by|using|with)|library|pack|set)?[\\s:]*${item.name}`, "i");
      if (pat.test(content) || item.pattern.test(content)) {
        externalLib = { name: item.name, pkg: item.pkg, evidenceFile: evidenceLabel };
        break;
      }
    }
  }
  return { externalDocUrl, externalLib };
}

export function detectIcons(files, fileContents, readmeContent = "", aiRulesContent = "", workspace = null) {
  let externalLib = null;
  let externalDocUrl = null;
  // package.json raíz (no el primero que aparezca en cualquier subcarpeta)
  const packageJsonFile = files.includes("package.json") ? "package.json" : files.filter((f) => f.endsWith("/package.json")).sort((a, b) => a.split("/").length - b.split("/").length)[0];

  // Step 0: README.md — primary source of truth
  ({ externalDocUrl, externalLib } = extractDocAndIcons(readmeContent, "README.md", externalDocUrl, externalLib));

  // Step 1: AI rules file (AGENTS.md, CLAUDE.md, .cursorrules, etc.) — secondary context
  ({ externalDocUrl, externalLib } = extractDocAndIcons(aiRulesContent, "AI rules file", externalDocUrl, externalLib));

  // Remaining readme-like files (contributing, architecture, etc.) — skip root README already read above
  const readmeFiles = files.filter((f) => /(^|\/)(readme|contributing|architecture|guidelines?)\.(md|mdx)$/i.test(f) && !/^readme\.mdx?$/i.test(f));

  // 1. Scan package.json for official package dependencies & documentation URL
  if (packageJsonFile && fileContents[packageJsonFile]) {
    const content = fileContents[packageJsonFile];
    try {
      const pkgObj = JSON.parse(content);
      const hp = pkgObj.homepage || pkgObj.documentation;
      if (hp && typeof hp === "string" && /^https?:\/\//i.test(hp) && !isRejectedDocUrl(hp)) {
        externalDocUrl = hp.replace(/[,.)]+$/, "");
      }
    } catch {}

    for (const item of KNOWN_ICON_PACKAGES) {
      if (item.pattern.test(content)) {
        externalLib = { name: item.name, pkg: item.pkg, evidenceFile: packageJsonFile };
        break;
      }
    }
  }

  // 1b. Monorepos: homepage del paquete del design system y del resto de paquetes del workspace
  if (!externalDocUrl && workspace?.packages?.length) {
    const ordered = [workspace.designSystemPackage, ...workspace.packages].filter(Boolean);
    const hp = ordered.map((p) => p.homepage).find((u) => u && /^https?:\/\//i.test(u) && !isRejectedDocUrl(u));
    if (hp) externalDocUrl = hp.replace(/[,.)]+$/, "");
  }

  // 2. Scan README / MD files for icon library mentions and external documentation links
  for (const readmeFile of readmeFiles) {
    const content = fileContents[readmeFile] || "";
    if (!content) continue;

    if (!externalDocUrl || isRejectedDocUrl(externalDocUrl)) {
      // 1. Check for linked badges: [![badge](IMAGE_URL)](DESTINATION_URL)
      const linkedBadgeMatch = content.match(/\[!\[[^\]]*\]\((https?:\/\/[^\s)>"'\]]+)\)\]\((https?:\/\/[^\s)>"'\]]+)\)/i);
      if (linkedBadgeMatch && linkedBadgeMatch[2]) {
        const destUrl = linkedBadgeMatch[2].replace(/[,.)]+$/, "");
        if (!isRejectedDocUrl(destUrl)) {
          externalDocUrl = destUrl;
        }
      }

      // 2. Check for HTML linked images: <a href="DESTINATION_URL"><img src="IMAGE_URL"></a>
      if (!externalDocUrl || isRejectedDocUrl(externalDocUrl)) {
        const htmlLinkMatch = content.match(/<a\s+[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>[\s\S]*?<img/i);
        if (htmlLinkMatch && htmlLinkMatch[1]) {
          const destUrl = htmlLinkMatch[1].replace(/[,.)]+$/, "");
          if (!isRejectedDocUrl(destUrl)) {
            externalDocUrl = destUrl;
          }
        }
      }

      // 3. Fallback: Look for dedicated company/DS domains (atmeta.com, primer.style, etc.) or explicit Markdown links
      if (!externalDocUrl || isRejectedDocUrl(externalDocUrl)) {
        const dedicatedDomainMatch = content.match(/https?:\/\/[^\s)>"'\]]*(?:atmeta\.com|primer\.style|zeroheight\.com|supernova\.io|knapsack\.cloud|[^\s)>"'\]]+\.design|[^\s)>"'\]]+\.style)[^\s)>"'\]]*/i);
        if (dedicatedDomainMatch && !isRejectedDocUrl(dedicatedDomainMatch[0])) {
          externalDocUrl = dedicatedDomainMatch[0].replace(/[,.)]+$/, "");
        } else {
          const mdDocMatch = content.match(/\[(?:documentation|docs|getting\s+started|guide|website|official\s+site)[^\]]*\]\((https?:\/\/[^\s)>"'\]]+)\)/i);
          if (mdDocMatch && !isRejectedDocUrl(mdDocMatch[1])) {
            externalDocUrl = mdDocMatch[1].replace(/[,.)]+$/, "");
          } else {
            const docsPathMatch = content.match(/https?:\/\/[^\s)>"'\]]+\/(?:docs|getting-started)(?:\/[^\s)>"'\]]*)?/i);
            if (docsPathMatch && !isRejectedDocUrl(docsPathMatch[0])) {
              externalDocUrl = docsPathMatch[0].replace(/[,.)]+$/, "");
            }
          }
        }
      }
    }

    // Scan README for icon library mentions if not found in package.json
    if (!externalLib) {
      for (const item of KNOWN_ICON_PACKAGES) {
        const readmePattern = new RegExp(`(?:icons?\\s+(?:from|by|using|with)|library|pack|set)?[\\s:]*${item.name}`, "i");
        if (readmePattern.test(content) || item.pattern.test(content)) {
          externalLib = { name: item.name, pkg: item.pkg, evidenceFile: readmeFile };
          break;
        }
      }
    }
  }

  // 3. Fallback scan across all repository files for official documentation links (e.g. atmeta.com, primer.style)
  if (!externalDocUrl || externalDocUrl.includes("shields.io")) {
    for (const [filePath, content] of Object.entries(fileContents || {})) {
      if (!content || typeof content !== "string") continue;
      const atmetaMatch = content.match(/https?:\/\/[^\s)>"'\]]*atmeta\.com[^\s)>"'\]]*/i);
      if (atmetaMatch) {
        externalDocUrl = atmetaMatch[0].replace(/[,.)]+$/, "");
        break;
      }
      const dedicatedMatch = content.match(/https?:\/\/[^\s)>"'\]]*(?:primer\.style|zeroheight\.com|supernova\.io|knapsack\.cloud|[^\s)>"'\]]+\.design|[^\s)>"'\]]+\.style)[^\s)>"'\]]*/i);
      if (dedicatedMatch && !dedicatedMatch[0].includes("shields.io")) {
        externalDocUrl = dedicatedMatch[0].replace(/[,.)]+$/, "");
        break;
      }
    }
  }

  // Final rejection pass — remove any package registry, badge, or image URL that slipped through
  if (externalDocUrl && isRejectedDocUrl(externalDocUrl)) {
    externalDocUrl = null;
  }

  // 3. Scan code file imports if external library still not found
  if (!externalLib) {
    for (const [filePath, content] of Object.entries(fileContents || {})) {
      for (const item of KNOWN_ICON_PACKAGES) {
        if (item.pattern.test(content)) {
          externalLib = { name: item.name, pkg: item.pkg, evidenceFile: filePath };
          break;
        }
      }
      if (externalLib) break;
    }
  }

  // 4. Scan internal SVG icon files — only .svg is a valid icon format
  const internalIconFiles = files.filter((f) => {
    const lower = f.toLowerCase();
    if (!lower.endsWith(".svg")) return false;           // tsx/jsx/ts/js are components, not icons
    if (/iconbutton/i.test(lower)) return false;         // IconButton is a UI component
    if (EXCLUDED_ASSET_PATTERN.test(lower)) return false; // logos, banners, illustrations, etc.
    if (lower.includes("logo") || lower.includes("banner")) return false;
    return true;
  });

  const hasInternal = internalIconFiles.length > 0;
  const hasExternal = Boolean(externalLib);

  let hasIcons = "No";
  let sourceModel = "Unknown";
  let confidence = "Low";
  let primaryEvidenceFile = "None";
  let iconSource = "None";
  let officialIconCount = "0";

  if (hasInternal && hasExternal) {
    hasIcons = "Yes";
    sourceModel = "Mixed";
    confidence = "High";
    primaryEvidenceFile = internalIconFiles.find((f) => /index\.(tsx?|jsx?|ts|js)/i.test(f)) || externalLib.evidenceFile || internalIconFiles[0];
    iconSource = `Internal (${internalIconFiles.length} files) + ${externalLib.name}`;
    officialIconCount = `At least ${internalIconFiles.length}`;
  } else if (hasInternal) {
    hasIcons = "Yes";
    sourceModel = "Internal";
    confidence = "High";
    primaryEvidenceFile = internalIconFiles.find((f) => /index\.(tsx?|jsx?|ts|js)/i.test(f)) || internalIconFiles[0];
    iconSource = internalIconFiles[0].includes("/") ? internalIconFiles[0].split("/").slice(0, -1).join("/") : "Local repository";
    officialIconCount = String(internalIconFiles.length);
  } else if (hasExternal) {
    hasIcons = "Yes";
    sourceModel = "External";
    confidence = "High";
    const wrapper = files.find((f) => /(?:^|\/)Icon\.(tsx?|jsx?|vue|svelte)$/i.test(f)) || files.find((f) => /icons?\.(tsx?|jsx?|ts|js)$/i.test(f));
    primaryEvidenceFile = wrapper || externalLib.evidenceFile;
    iconSource = `${externalLib.name} (${externalLib.pkg})`;
    officialIconCount = "Unknown";
  }

  return {
    hasIcons,
    sourceModel,
    confidence,
    primaryEvidenceFile,
    iconSource,
    officialIconCount,
    iconTotal: internalIconFiles.length,
    iconsCapped: internalIconFiles.length > 200,
    internalIconFiles: internalIconFiles.slice(0, 200),
    externalLibrary: externalLib ? externalLib.name : "None",
    externalPackage: externalLib ? externalLib.pkg : "None",
    externalDocUrl: externalDocUrl || null,
  };
}

/* ---------------- filesystem ---------------- */

function collectFileContents(repoDir, files) {
  const contents = {};
  let totalBytes = 0;
  const maxTotalBytes = 2_000_000;
  const maxFileBytes = 120_000;
  for (const file of files) {
    if (totalBytes >= maxTotalBytes) break;
    try {
      const fullPath = path.join(repoDir, file);
      const stat = fs.statSync(fullPath);
      if (stat.size > maxFileBytes) continue;
      const buffer = fs.readFileSync(fullPath);
      if (buffer.includes(0)) continue;
      const text = buffer.toString("utf8");
      contents[file] = text;
      totalBytes += Buffer.byteLength(text);
    } catch {
      // A file can disappear or be unreadable while a repository is scanned.
    }
  }
  return contents;
}

function walk(dir, out, rel) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walk(path.join(dir, e.name), out, rel ? `${rel}/${e.name}` : e.name);
    } else if (e.isFile()) {
      out.push(rel ? `${rel}/${e.name}` : e.name);
    }
  }
}

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function baseName(file) {
  return path.basename(file, path.extname(file));
}

function dirName(file) {
  const d = path.posix.dirname(file);
  return d === "." ? "root" : d;
}

function cap(arr, n) {
  return arr.length > n ? arr.slice(0, n) : arr;
}

/* ---------------- collection ---------------- */

/* ---- Barrel-based component inventory (Contract: detect-component-inventory.md) ---- */

function findBarrelCandidates(files) {
  return files
    .filter((f) => {
      const name = path.basename(f);
      if (!/^index\.[tj]sx?$/.test(name)) return false;
      if (/(^|\/)(__tests__|__mocks__|e2e|examples?|\.storybook)(\/|$)/i.test(f)) return false;
      if (UTILITY_DIRS.test(f)) return false;
      return true;
    })
    .sort((a, b) => {
      // Shallowest paths first (most likely to be public entry points)
      const diff = a.split("/").length - b.split("/").length;
      if (diff !== 0) return diff;
      // Prefer paths containing 'src'
      return (a.includes("/src/") ? 0 : 1) - (b.includes("/src/") ? 0 : 1);
    });
}

function resolveSourceFile(name, importPath, barrelDir, fileSet) {
  const clean = importPath.replace(/^\.\//, "");
  const base = barrelDir ? `${barrelDir}/${clean}` : clean;
  const normalized = path.posix.normalize(base);
  for (const ext of [".tsx", ".jsx", ".ts", ".js"]) {
    if (fileSet.has(`${normalized}/${name}${ext}`)) return `${normalized}/${name}${ext}`;
  }
  for (const ix of ["index.tsx", "index.ts", "index.jsx", "index.js"]) {
    if (fileSet.has(`${normalized}/${name}/${ix}`)) return `${normalized}/${name}/${ix}`;
    if (fileSet.has(`${normalized}/${ix}`)) return `${normalized}/${ix}`;
  }
  for (const ext of [".tsx", ".jsx", ".ts", ".js"]) {
    if (fileSet.has(`${normalized}${ext}`)) return `${normalized}${ext}`;
  }
  return null;
}

function parseComponentExports(content, barrelDir, fileSet, read, depth) {
  // Strip type-only export lines before parsing
  const stripped = content.replace(/^\s*export\s+type\s+\{[^}]*\}[^;\n]*[;\n]/gm, "");
  const components = new Map();

  // export { Button, Input } from './path'
  const namedRe = /export\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = namedRe.exec(stripped))) {
    const fromPath = m[2];
    if (!fromPath.startsWith(".")) continue; // re-exports de otros paquetes no son fuente propia
    const names = m[1]
      .split(",")
      .map((n) => n.trim().replace(/.*?\bas\s+/, "").trim())
      .filter((n) => /^[A-Z][a-zA-Z0-9]/.test(n) && !/(Props|Type|Types|Context|Provider|Error|Exception|Schema|Config|Options)$/.test(n));
    for (const name of names) {
      if (!components.has(name)) {
        const src = resolveSourceFile(name, fromPath, barrelDir, fileSet);
        // Solo cuenta como componente si su fuente es un archivo de UI o la carpeta del componente.
        if (src && (/\.(tsx|jsx|vue|svelte)$/.test(src) || /\/[A-Z][^/]*\/index\.[tj]sx?$/.test(src))) components.set(name, { name, files: [src] });
      }
    }
  }

  // export * from './path' — se sigue un nivel
  if (depth > 0) {
    const wildcardRe = /export\s+\*\s+from\s+['"]([^'"]+)['"]/g;
    while ((m = wildcardRe.exec(stripped))) {
      if (!m[1].startsWith(".")) continue;
      const clean = m[1].replace(/^\.\//, "");
      const normalized = path.posix.normalize(barrelDir ? `${barrelDir}/${clean}` : clean);
      const candidates = [
        `${normalized}/index.tsx`, `${normalized}/index.ts`, `${normalized}/index.jsx`, `${normalized}/index.js`,
        `${normalized}.tsx`, `${normalized}.ts`, `${normalized}.jsx`, `${normalized}.js`,
      ];
      const subFile = candidates.find((c) => fileSet.has(c));
      if (!subFile) continue;
      const subContent = read(subFile, 100_000);
      if (!subContent) continue;
      const subDir = subFile.split("/").slice(0, -1).join("/");
      const isLeaf = !/(^|\/)index\.[tj]sx?$/.test(subFile);
      if (isLeaf) {
        // export * from './Button' → el propio archivo es el componente
        const direct = /^export\s+(?:const|function|class)\s+([A-Z][a-zA-Z0-9]+)/m.exec(subContent);
        if (direct && !components.has(direct[1])) components.set(direct[1], { name: direct[1], files: [subFile] });
        continue;
      }
      for (const c of parseComponentExports(subContent, subDir, fileSet, read, 0)) {
        if (!components.has(c.name)) components.set(c.name, c);
      }
    }
  }

  return [...components.values()];
}

function collectFromBarrel(files, fileSet, read, workspace) {
  // En monorepos se mira primero el punto de entrada del paquete del design system.
  const dsBarrels = workspace?.designSystemPackage ? packageBarrels(workspace.designSystemPackage, fileSet) : [];
  const otherBarrels = (workspace?.packages || [])
    .filter((p) => p !== workspace.designSystemPackage)
    .flatMap((p) => packageBarrels(p, fileSet).slice(0, 1));
  const candidates = [...new Set([...dsBarrels, ...findBarrelCandidates(files).slice(0, 12), ...otherBarrels.slice(0, 12)])];

  let best = [];
  for (const barrelPath of candidates.slice(0, 30)) {
    const content = read(barrelPath, 300_000);
    if (!content) continue;
    const barrelDir = barrelPath.split("/").slice(0, -1).join("/");
    const result = parseComponentExports(content, barrelDir, fileSet, read, 1);
    if (result.length > best.length) best = result;
    // El barrel del paquete DS gana si ya expone un inventario razonable.
    if (dsBarrels.includes(barrelPath) && result.length >= 3) break;
  }
  return best.sort((a, b) => a.name.localeCompare(b.name));
}

/* ---- Directory-scan fallback ---- */

const COMPONENT_DIR = /(^|\/)(components?|ui|atoms|molecules|organisms|primitives|elements|widgets)\//i;
const ROUTE_FILE = /^(page|layout|route|loading|error|not-found|template|default|middleware|head|global-error)\./i;

function collectFromDirectories(files) {
  const cands = files.filter(
    (f) =>
      SOURCE_EXT.test(f) &&
      !/(^|\/)[._([][^/]*\//.test(f) && // carpetas ocultas, privadas (_x) o de rutas ((x), [x])
      !ROUTE_FILE.test(path.basename(f)) &&
      (COMPONENT_DIR.test(f) || /^[A-Z][A-Za-z0-9]+\.(tsx|jsx|vue|svelte)$/.test(path.basename(f))) &&
      !/\.(stories?|test|spec)\./.test(f) &&
      !/(^|\/)(__tests__|__mocks__|__testfixtures__|__fixtures__|e2e|examples?|transforms?)(\/|$)/i.test(f) &&
      !/(^|\/)\.storybook/i.test(f) &&
      !UTILITY_DIRS.test(f)
  );
  const groups = new Map();
  for (const f of cands) {
    const { key, name } = compRoot(f);
    if (!groups.has(key)) groups.set(key, { name, files: [] });
    groups.get(key).files.push(f);
  }
  return [...groups.values()]
    .filter((g) => !(TOP_LEVEL_BASENAMES.has(g.name.toLowerCase()) && g.files.length === 1))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function collectComponents(files, fileSet, read, workspace) {
  // Prioridad 1: inventario por barrel / entry point (contrato detect-component-inventory.md)
  const barrelResult = collectFromBarrel(files, fileSet, read, workspace);
  if (barrelResult.length >= 3) return barrelResult;
  // Prioridad 2: escaneo de carpetas (repos sin barrel claro)
  return collectFromDirectories(files);
}

function compRoot(relPath) {
  const parts = relPath.split("/");
  const file = parts[parts.length - 1];
  const base = baseName(file);
  const dirs = parts.slice(0, -1);
  if (dirs.length > 0 && !CONTAINER_DIRS.has(dirs[dirs.length - 1])) {
    return { key: dirs.join("/"), name: dirs[dirs.length - 1] };
  }
  return { key: "file:" + base, name: base };
}

// Regla 38: hojas de estilo globales del DS cuentan como tokens/estilos.
const GLOBAL_STYLE_FILE = /^(styles?|globals?|base|tokens?|variables?|theme|design-tokens)\.(css|scss|sass|less)$/i;
const TOKEN_BASENAME = /^(design-)?(tokens?|variables?|primitives?|semantic|foundations?|themes?|palette|colou?rs?|typography|spacing|shadows?|radii|radius|elevation|breakpoints?|sizes?|motion)([.-][\w.-]*)?$/i;
const TOKEN_DIR = /(^|\/)(design-)?tokens?\//; // en minúsculas: "Token/" es la carpeta de un componente

function definesCssVariables(f, read) {
  if (!/\.(css|scss|sass|less)$/i.test(f) || /\.module\./i.test(f)) return false;
  if (NOT_SOURCE_DIR.test(f)) return false;
  const content = read(f, 300_000);
  if (!content) return false;
  const root = /(?::root|\[data-theme[^\]]*\]|\.theme-[\w-]+)\s*\{([^}]*)\}/g;
  let count = 0;
  let m;
  while ((m = root.exec(content))) count += (m[1].match(/--[\w-]+\s*:/g) || []).length;
  return count >= 5;
}

const NOT_SOURCE_DIR = /(^|\/)(node_modules|dist|build|coverage|__tests__|__mocks__|__fixtures__|fixtures?|e2e|examples?|demos?|sandbox|playground|\.storybook)\//i;

function isTokenFile(f) {
  if (NOT_SOURCE_DIR.test(f)) return false;
  if (/\.(stories?|test|spec)\./i.test(f)) return false;
  const base = path.basename(f);
  if (/\.tokens\.json5?$/i.test(base)) return true;
  if (/^tailwind\.config\.(c|m)?[jt]s$/i.test(base)) return true;
  const stem = base.replace(/\.[^.]+$/, "");
  if (/^[A-Z]/.test(stem) && !TOKEN_DIR.test(f)) return false; // PascalCase = componente (Token.tsx, Theme.docs.json)
  if (/\.(css|scss|sass|less)$/i.test(base)) {
    if (/\.module\./i.test(base)) return false; // estilos de componente, no tokens
    return GLOBAL_STYLE_FILE.test(base) || TOKEN_BASENAME.test(stem) || TOKEN_DIR.test(f);
  }
  if (/\.(json|json5|ya?ml|[cm]?[jt]s)$/i.test(base)) {
    if (/^(package|tsconfig|jsconfig)/i.test(base)) return false;
    return TOKEN_BASENAME.test(stem) || (TOKEN_DIR.test(f) && !/\.(d\.ts)$/.test(base));
  }
  return false;
}

function collectStories(files) {
  return cap(
    files.filter((f) => /\.stories?\.(tsx?|jsx?|mdx)$/i.test(f)).sort((a, b) => a.localeCompare(b)),
    14
  );
}

/* ---------------- calidad y gobernanza ---------------- */
// Cómo se mantiene el sistema: checks de CI, evals, regresión visual,
// gobernanza, lints, tests y automatizaciones propias del design system.
// Cada archivo cae en el primer grupo que coincide (el orden importa).

const QUALITY_SKIP = /(^|\/)(node_modules|dist|build|coverage|__fixtures__|fixtures?|examples?)\//i;
const CODE_EXT = /\.[cm]?[jt]sx?$/i;

const QUALITY_GROUPS = [
  {
    id: "ci",
    title: "CI checks",
    match: (f, base) =>
      /^\.github\/workflows\/[^/]+\.ya?ml$/i.test(f) ||
      /^(\.gitlab-ci\.ya?ml|\.circleci\/config\.ya?ml|azure-pipelines\.ya?ml|bitbucket-pipelines\.ya?ml|Jenkinsfile)$/i.test(f),
    what: ["Checks automáticos que se ejecutan en cada cambio (integración continua).", "Automatic checks that run on every change (continuous integration)."],
    does: ["Impiden que entre un cambio que rompe la build, los tests o los lints del sistema.", "Stop changes that break the system's build, tests or lints from getting in."],
  },
  {
    id: "evals",
    title: "Evals",
    match: (f, base) => /(^|\/)evals?\//i.test(f) || /\.evals?\.([cm]?[jt]sx?|ya?ml|json)$/i.test(base) || /^promptfooconfig\.ya?ml$/i.test(base),
    what: ["Evaluaciones que miden la calidad de respuestas o resultados generados con IA.", "Evaluations measuring the quality of AI-generated answers or results."],
    does: ["Comprueban que los agentes y prompts del sistema siguen respondiendo bien tras cada cambio.", "Check that the system's agents and prompts keep answering well after every change."],
  },
  {
    id: "visual",
    title: "Visual & a11y checks",
    match: (f, base) =>
      /^(chromatic\.config\.json|\.percy\.ya?ml|backstop\.json|lostpixel\.config\.[cm]?[jt]s|\.loki(rc)?(\.[\w.]+)?|\.?lighthouserc(\.[\w.]+)?|\.pa11yci(\.[\w.]+)?)$/i.test(base) ||
      /(^|\/)\.storybook\/test-runner\.[cm]?[jt]s$/i.test(f) ||
      /\.(a11y|visual)\.(test|spec)\.[cm]?[jt]sx?$/i.test(base),
    what: ["Pruebas de regresión visual y accesibilidad de los componentes.", "Visual regression and accessibility tests for components."],
    does: ["Detectan cambios visuales no deseados y problemas de accesibilidad antes de publicar.", "Catch unwanted visual changes and accessibility issues before release."],
  },
  {
    id: "governance",
    title: "Governance",
    match: (f, base) =>
      /^CODEOWNERS$/.test(base) ||
      /^\.changeset\/config\.json$/i.test(f) ||
      /^\.github\/(pull_request_template\.md|PULL_REQUEST_TEMPLATE\/.+|ISSUE_TEMPLATE\/.+|dependabot\.ya?ml|renovate\.json5?)$/i.test(f) ||
      /^(renovate\.json5?|\.renovaterc(\.json)?|dangerfile\.[cm]?[jt]s|lefthook\.ya?ml|\.lintstagedrc(\.[\w.]+)?|lint-staged\.config\.[cm]?[jt]s|\.releaserc(\.[\w.]+)?|release-please-config\.json)$/i.test(base) ||
      /^\.husky\/[^/_][^/]*$/.test(f),
    what: ["Reglas de gobernanza: quién revisa qué, cómo se versiona y cómo se publican los cambios.", "Governance rules: who reviews what, how versions are bumped and how changes are released."],
    does: ["Asegura que cada cambio del sistema pasa por las personas y los pasos acordados.", "Ensures every change to the system goes through the agreed people and steps."],
  },
  {
    id: "lint",
    title: "Lints",
    match: (f, base) =>
      /^(\.?eslint(rc)?(\.[\w.]+)?|eslint\.config\.[cm]?[jt]s|\.?stylelint(rc)?(\.[\w.]+)?|stylelint\.config\.[cm]?[jt]s|\.prettierrc(\.[\w.]+)?|prettier\.config\.[cm]?[jt]s|biome\.jsonc?|\.?commitlint(rc)?(\.[\w.]+)?|commitlint\.config\.[cm]?[jt]s|\.markdownlint(-cli2)?(\.[\w.]+)?|\.?oxlintrc(\.json)?)$/i.test(base),
    what: ["Reglas automáticas de estilo y calidad para código, estilos, tokens y mensajes.", "Automatic style and quality rules for code, styles, tokens and messages."],
    does: ["Señalan errores y usos incorrectos del sistema mientras se escribe el código.", "Flag mistakes and incorrect uses of the system while code is written."],
  },
  {
    id: "tests",
    title: "Tests",
    match: (f, base) =>
      /^(vitest|jest|playwright|cypress|karma)\.config\.[cm]?[jt]s$|^(vitest\.workspace|jest\.config)\.(json|[cm]?[jt]s)$/i.test(base) ||
      (CODE_EXT.test(base) && (/\.(test|spec)\.[cm]?[jt]sx?$/i.test(base) || /(^|\/)(__tests__|e2e)\//i.test(f))),
    what: ["Tests automáticos que comprueban que los componentes y utilidades funcionan.", "Automated tests checking that components and utilities work."],
    does: ["Protegen el comportamiento del sistema: si algo se rompe, el test falla.", "Protect the system's behavior: if something breaks, the test fails."],
  },
  {
    id: "automation",
    title: "DS automations",
    match: (f, base) =>
      /^(style-dictionary|sd)\.config\.[\w.]+$/i.test(base) ||
      /^figma\.config\.json$/i.test(base) ||
      /\.figma\.[cm]?[jt]sx?$/i.test(base) ||
      (/(^|\/)(scripts|tools|generators|automation|bin|tasks)\//i.test(f) && /token|icon|svg|figma|theme|colou?r|font|sprite|style|palette/i.test(f)),
    what: ["Automatizaciones propias del design system: generación de tokens, iconos o sincronización con Figma.", "Design-system automations: token or icon generation, or Figma sync."],
    does: ["Mantienen sincronizados diseño y código sin pasos manuales.", "Keep design and code in sync without manual steps."],
  },
];

const MAX_QUALITY_FILES = 200;

function collectQuality(files) {
  const groups = new Map(QUALITY_GROUPS.map((g) => [g.id, []]));
  for (const f of files) {
    if (QUALITY_SKIP.test(f)) continue;
    const base = path.basename(f);
    const group = QUALITY_GROUPS.find((g) => g.match(f, base));
    if (group) groups.get(group.id).push(f);
  }
  return QUALITY_GROUPS
    .map((g) => ({ ...g, files: groups.get(g.id).sort((a, b) => a.localeCompare(b)) }))
    .filter((g) => g.files.length > 0);
}

function qualityNode(group) {
  const n = group.files.length;
  return {
    layer: "quality",
    title: group.title,
    sub: [`${n} ${n === 1 ? "archivo" : "archivos"}`, `${n} ${n === 1 ? "file" : "files"}`],
    tag: "quality",
    kind: group.id,
    files: group.files.slice(0, MAX_QUALITY_FILES),
    what: group.what[0],
    what_en: group.what[1],
    does: group.does[0],
    does_en: group.does[1],
  };
}

const DOC_NOISE = /(^|\/)(changelog|license|licence|code_of_conduct|security|notice|authors|history)(\.[\w-]+)?\.mdx?$|(^|\/)(\.changeset|\.github|node_modules|__tests__|__fixtures__|fixtures?)\//i;
const DOC_NAMES = /^(readme|discovery|contributing|architecture|guidelines?|design|principles|conventions)\.mdx?$/i;

function collectDocs(files) {
  return files.filter((f) => {
    if (!/\.mdx?$/i.test(f) || /\.claude\//.test(f) || DOC_NOISE.test(f)) return false;
    if (/\.stories\.mdx$/i.test(f)) return false;
    return /(^|\/)docs?\//i.test(f) || DOC_NAMES.test(path.basename(f)) || !f.includes("/");
  }).sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b));
}

/* Contexto: lo que una persona o un agente lee antes de tocar el sistema. */
const AI_RULE_FILE = /(^|\/)(agents?|claude|gemini|codex|ai_rules)\.md$|(^|\/)\.(cursorrules|windsurfrules|clinerules)$|(^|\/)\.github\/copilot-instructions\.md$|(^|\/)\.cursor\/rules\/[^/]+\.mdc$/i;
const ADR_DIR = /(^|\/)(adrs?|decisions|architecture-decisions)\//i;
const CONTEXT_DOC = /^(readme|contributing|conventions|guidelines?|principles|rules|glossary|glosario|prop-map|naming|accessibility|accesibilidad|a11y|audit|auditoria|auditoría)\.mdx?$/i;

export function isRuleFile(f) {
  return AI_RULE_FILE.test(f) && !/(^|\/)(node_modules|dist|build)\//.test(f);
}

export function isAdrFile(f) {
  return ADR_DIR.test(f) && /\.mdx?$/i.test(f) && !/(^|\/)(readme|index|template)\.mdx?$/i.test(f);
}

/** README raíz y documentos de reglas (prop-map, accesibilidad, auditoría…) van a Contexto; el resto, a Docs. */
export function isContextDoc(f) {
  const base = path.basename(f);
  if (!f.includes("/") && /^readme\.mdx?$/i.test(base)) return true;
  if (/^readme\.mdx?$/i.test(base)) return false;
  return CONTEXT_DOC.test(base);
}

function collectSkills(files) {
  return files.filter((f) => /\.claude\/skills\/[^/]+\/SKILL\.md$/.test(f)).sort();
}

/* ---------------- node builders ---------------- */

function assignIds(raw) {
  const taken = new Set();
  return raw.map((n) => {
    let id = slug(n.title) || "node";
    let k = 2;
    while (taken.has(id)) id = `${slug(n.title)}-${k++}`;
    taken.add(id);
    return { ...n, id };
  });
}

function skillNode(file) {
  const dir = path.posix.dirname(file).split("/");
  const name = dir[dir.length - 1];
  return {
    layer: "context",
    title: name,
    sub: ".claude/skills",
    tag: "skill",
    files: [file],
    what: "Skill de Claude con un workflow documentado para automatizar una parte del sistema.",
    what_en: "Claude skill with a documented workflow to automate part of the system.",
    does: "Impone pasos y reglas reproducibles que cualquier agente puede seguir paso a paso.",
    does_en: "Enforces reproducible steps and rules any agent can follow step by step.",
  };
}

function ruleNode(matchingFiles) {
  // Un título por tipo de archivo (AGENTS, CLAUDE, .CURSORRULES…), aunque haya uno por paquete.
  const titles = [...new Set(matchingFiles.map((f) => (baseName(f) || path.basename(f)).toUpperCase()))].join(" & ");
  return {
    layer: "context",
    title: titles,
    sub: "rules · source of truth",
    tag: "rule",
    files: matchingFiles,
    what: "Documento de instrucciones del proyecto que fusiona flujos de trabajo, fuentes de verdad y reglas globales.",
    what_en: "Project instruction document merging workflows, sources of truth and global rules.",
    does: "Es la lectura obligatoria para agentes: orquesta cómo se construye y mantiene el sistema.",
    does_en: "It is the mandatory reading for agents: it orchestrates how the system is built and maintained.",
  };
}

function adrNode(files) {
  const dir = dirName(files[0]);
  const n = files.length;
  return {
    layer: "context",
    title: "ADR",
    sub: [`${dir} · ${n} ${n === 1 ? "decisión" : "decisiones"}`, `${dir} · ${n} ${n === 1 ? "decision" : "decisions"}`],
    tag: "doc",
    files,
    what: "Registro de decisiones de arquitectura y producto: qué se decidió, por qué y qué se descartó.",
    what_en: "Architecture and product decision records: what was decided, why and what was ruled out.",
    does: "Da el porqué de las reglas: cualquier persona o agente lo consulta antes de cambiar algo de fondo.",
    does_en: "Gives the reason behind the rules: anyone, person or agent, checks it before changing anything fundamental.",
  };
}

function docNode(file) {
  const context = isContextDoc(file);
  return {
    layer: context ? "context" : "docs",
    title: baseName(file),
    sub: dirName(file),
    tag: "doc",
    files: [file],
    what: "Documentación del sistema que explica decisiones de diseño o arquitectura.",
    what_en: "System documentation explaining design or architecture decisions.",
    does: "Guía cómo aplicar o mantener el sistema de manera coherente.",
    does_en: "Guides how to apply or maintain the system coherently.",
  };
}

function tokenNode(file) {
  return {
    layer: "tokens",
    title: baseName(file),
    sub: dirName(file),
    tag: "token",
    files: [file],
    what: "Tokens del sistema con los valores de color, tipografía y spacing.",
    what_en: "System tokens with color, typography and spacing values.",
    does: "Define los valores que consumen los componentes: es el contrato de diseño.",
    does_en: "Defines the values consumed by components: it is the design contract.",
  };
}

// Assets del design system: iconos, logos, ilustraciones e imágenes de la
// librería (contracts/detect-assets.md). Quedan fuera las imágenes de contenido
// de webs (blog, landing), el material de tests, evals y stories, las apps de
// un monorepo y lo generado. IconButton es un componente, nunca un asset.
const ASSET_EXT = /\.(svg|png|jpe?g|gif|webp|avif)$/i;
// Código generado o de terceros.
const GENERATED_DIR = /^(node_modules|dist|build|out|coverage|storybook-static|\.github|\.next|\.turbo)$/i;
// Tests, evals, capturas de referencia y datos de prueba.
const TEST_DIR = /^(mocks?|__tests__|__mocks__|__fixtures__|__snapshots__|tests?|e2e|fixtures?|snapshots?|baselines?|visual-baselines?|vibe-tests|evals?|benchmarks?)$/i;
// Material de ejemplo: stories, demos, plantillas y sandboxes.
const SAMPLE_DIR = /^(_?stor(y|ies)([-_][\w-]+)?|\.storybook|examples?|demos?|samples?|sandbox|playground|showcase|templates?|template-assets)$/i;
// Material de agentes (skills): va al carril Contexto, no es de la librería.
const AGENT_DIR = /^(\.claude|\.agents?|\.cursor|skills)$/i;
// Contenido de webs: no es parte de la librería.
const CONTENT_DIR = /^(blog|posts?|news|landing|marketing|screenshots?|press|docs|thumbnails?|previews?)$/i;
// Raíz de aplicaciones y webs de documentación de un monorepo.
const APP_ROOT = /^(apps|docs|website|site|www)$/i;

export function isDesignSystemAsset(path) {
  if (!ASSET_EXT.test(path)) return false;
  const parts = path.split("/");
  const dirs = parts.slice(0, -1);
  if (APP_ROOT.test(dirs[0] || "")) return false;
  if (dirs.some((d) => GENERATED_DIR.test(d) || TEST_DIR.test(d) || SAMPLE_DIR.test(d) || CONTENT_DIR.test(d) || AGENT_DIR.test(d))) return false;
  const name = parts.at(-1).toLowerCase();
  if (/\.(stories?|test|spec)\./.test(name)) return false;
  if (/^(mock|fixture|placeholder|dummy)[-_.]/.test(name)) return false;
  if (/iconbutton/i.test(path)) return false;
  return true;
}

function collectAssets(files) {
  return files.filter(isDesignSystemAsset);
}

// Una tarjeta por carpeta. Las colecciones de iconos, logos e ilustraciones se
// agrupan en su carpeta raíz (icons/16 e icons/24 son un solo set); el resto,
// en la carpeta que contiene los archivos, no en el primer public/ o assets/.
const ASSET_SET_DIR = /^(icons?|iconography|glyphs?|svgs?|vectors?|logos?|brand|illustrations?|pictograms?|flags|emojis?)$/i;

export function groupAssetsByFolder(assetFiles) {
  const folderMap = new Map();
  for (const f of assetFiles) {
    const dirs = f.split("/").slice(0, -1);
    const anchor = dirs.findIndex((d) => ASSET_SET_DIR.test(d));
    const folderPath = anchor >= 0 ? dirs.slice(0, anchor + 1).join("/") : dirs.join("/") || ".";
    if (!folderMap.has(folderPath)) folderMap.set(folderPath, []);
    folderMap.get(folderPath).push(f);
  }
  return folderMap;
}

// Títulos únicos: el nombre de la carpeta y, si se repite, el paquete o la
// carpeta de arriba delante ("docsite · images"). Si aún se repite, la ruta.
const GENERIC_PARENT = /^(src|lib|public|static|assets?|media|images?|res|resources)$/i;
const MONOREPO_ROOT = /^(packages|libs|modules|apps)$/i;

function assetContext(folderPath) {
  const dirs = folderPath.split("/");
  if (MONOREPO_ROOT.test(dirs[0]) && dirs[1] && dirs.length > 2) return dirs[1];
  for (let i = dirs.length - 2; i >= 0; i--) if (!GENERIC_PARENT.test(dirs[i])) return dirs[i];
  return dirs.length > 1 ? dirs[dirs.length - 2] : "";
}

export function assetFolderTitles(folderPaths) {
  const base = (p) => (p === "." ? "assets" : p.split("/").pop());
  const count = (list) => list.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map());
  let titles = folderPaths.map(base);
  let seen = count(titles);
  titles = titles.map((t, i) => {
    if (seen.get(t) === 1) return t;
    const ctx = assetContext(folderPaths[i]);
    return ctx ? `${ctx} · ${t}` : t;
  });
  seen = count(titles);
  return titles.map((t, i) => (seen.get(t) === 1 ? t : folderPaths[i]));
}

function assetFolderNode(folderPath, assetFiles, title) {
  const svg = assetFiles.filter((f) => /\.svg$/i.test(f)).length;
  const images = assetFiles.length - svg;
  const partsEs = [svg && `${svg} SVG`, images && `${images} ${images === 1 ? "imagen" : "imágenes"}`].filter(Boolean).join(" y ");
  const partsEn = [svg && `${svg} SVG`, images && `${images} ${images === 1 ? "image" : "images"}`].filter(Boolean).join(" and ");
  const folderFiles = folderPath === "." ? [] : [folderPath];
  return {
    layer: "icons",
    title: title || folderPath.split("/").pop() || folderPath,
    sub: folderPath,
    tag: "asset",
    files: [...folderFiles, ...assetFiles],
    what: `Carpeta con ${partsEs} de la librería.`,
    what_en: `Folder with ${partsEn} from the library.`,
    does: "Contiene recursos visuales del sistema de diseño: iconos, logos, ilustraciones o imágenes.",
    does_en: "Contains the design system's visual resources: icons, logos, illustrations or images.",
  };
}

function describeComponent(name) {
  const key = name.toLowerCase();
  const descriptions = [
    [/chat|conversation|messagebox/, ["Panel donde la persona puede escribir preguntas y recibir respuestas sobre el producto.", "Mantiene la conversación visible y organiza cada mensaje en el orden en que se envía.", "Panel where a person can ask questions and receive answers about the product.", "Keeps the conversation visible and organizes messages in the order they are sent."]],
    [/guide|tour|onboarding/, ["Guía que acompaña a la persona mientras descubre el proyecto.", "Divide la explicación en pasos pequeños y ofrece ayuda cuando hace falta.", "Guide accompanying a person while they discover the project.", "Breaks the explanation into small steps and offers help when needed."]],
    [/repo.*tree|file.*tree|explorer/, ["Explorador que muestra las carpetas y archivos del repositorio.", "Permite abrir la estructura y elegir qué parte del código se quiere consultar.", "Explorer showing the repository's folders and files.", "Lets a person open the structure and choose which part of the code to inspect."]],
    [/edge|connector|connection|link/, ["Línea del diagrama que une dos partes relacionadas del proyecto.", "Hace visible qué elemento depende de otro o intercambia información con él.", "Diagram line joining two related parts of the project.", "Shows which element depends on another or exchanges information with it."]],
    [/^(?!.*lane).*(chip|node|item)/, ["Elemento compacto que representa una parte concreta del repositorio dentro del mapa.", "Resume su nombre y tipo para poder reconocerlo y seleccionarlo rápidamente.", "Compact element representing one specific repository part in the map.", "Summarizes its name and type so it can be recognized and selected quickly."]],
    [/lane|section|group/, ["Zona del mapa que reúne elementos que cumplen una función parecida.", "Separa visualmente las distintas áreas para que el diagrama sea más fácil de leer.", "Map area grouping elements with a similar purpose.", "Visually separates different areas so the diagram is easier to read."]],
    [/app|root|shell/, ["Contenedor principal que reúne las partes de la aplicación.", "Coordina qué pantalla se muestra y mantiene conectado el conjunto del producto.", "Main container bringing the application's parts together.", "Coordinates which screen is shown and keeps the product connected as a whole."]],
    [/search|finder|command/, ["Campo que permite escribir una consulta para encontrar o filtrar contenido.", "Recoge lo que busca la persona y muestra solo los resultados relacionados.", "Field for entering a query to find or filter content.", "Takes what the person is looking for and shows only related results."]],
    [/button|action|cta/, ["Control que una persona pulsa para iniciar una acción concreta.", "Convierte una decisión, como guardar o continuar, en una orden para la aplicación.", "Control a person presses to start a specific action.", "Turns a decision, such as save or continue, into an instruction for the application."]],
    [/card|tile/, ["Bloque visual que reúne la información principal de un elemento.", "Permite revisar y comparar contenido sin abrir una pantalla nueva.", "Visual block grouping the main information about an item.", "Lets people scan and compare content without opening a new screen."]],
    [/modal|dialog|drawer/, ["Panel temporal que aparece sobre la pantalla actual para centrar la atención.", "Permite confirmar, editar o consultar algo sin abandonar la tarea en curso.", "Temporary panel shown over the current screen to focus attention.", "Lets a person confirm, edit, or inspect something without leaving the current task."]],
    [/input|field|textarea/, ["Zona donde una persona puede escribir o modificar un dato.", "Recoge información para que la aplicación pueda guardarla o utilizarla.", "Area where a person can enter or change a value.", "Collects information so the application can save or use it."]],
    [/form/, ["Conjunto ordenado de campos para introducir información.", "Guía a la persona hasta completar y enviar todos los datos necesarios.", "Organized set of fields for entering information.", "Guides a person through completing and submitting the required data."]],
    [/nav|menu|sidebar|breadcrumb/, ["Elemento que muestra las rutas disponibles dentro del producto.", "Ayuda a moverse entre pantallas y a saber en qué parte se encuentra la persona.", "Element showing the routes available within the product.", "Helps people move between screens and understand where they are."]],
    [/table|grid|list/, ["Vista que organiza varios elementos para poder revisarlos en conjunto.", "Facilita comparar, ordenar y encontrar información dentro de una colección.", "View organizing multiple items so they can be reviewed together.", "Makes it easier to compare, sort, and find information in a collection."]],
    [/avatar|profile|user/, ["Representación visual de una persona o cuenta.", "Ayuda a reconocer rápidamente quién participa o a quién pertenece una acción.", "Visual representation of a person or account.", "Helps quickly identify who is involved or owns an action."]],
    [/badge|tag|status|pill/, ["Etiqueta breve que destaca una categoría o estado.", "Permite entender una situación de un vistazo sin leer una explicación larga.", "Short label highlighting a category or status.", "Communicates a situation at a glance without a long explanation."]],
    [/select|dropdown|combobox/, ["Control que presenta varias opciones y permite elegir una.", "Evita errores al limitar la elección a valores que la aplicación conoce.", "Control presenting several options and allowing one to be chosen.", "Prevents errors by limiting choices to values the application recognizes."]],
    [/tabs?/, ["Control que divide contenido relacionado en varias secciones.", "Permite cambiar de sección sin salir de la pantalla actual.", "Control dividing related content into several sections.", "Lets people switch sections without leaving the current screen."]],
    [/tooltip|popover/, ["Ayuda breve que aparece cerca de un elemento cuando se necesita contexto.", "Aclara la función de un control sin ocupar espacio permanente en la pantalla.", "Short help shown near an element when context is needed.", "Clarifies a control without taking permanent screen space."]],
    [/toast|alert|notice|message/, ["Mensaje que informa de un resultado, aviso o problema.", "Confirma lo ocurrido y explica si la persona debe hacer algo después.", "Message reporting a result, warning, or problem.", "Confirms what happened and explains whether the person needs to act next."]],
  ];
  const match = descriptions.find(([pattern]) => pattern.test(key));
  if (match) {
    const [, [what, does, whatEn, doesEn]] = match;
    return { what, does, what_en: whatEn, does_en: doesEn };
  }
  return {
    what: `${name} es una pieza de interfaz dedicada a una función concreta dentro del producto.`,
    what_en: `${name} is an interface piece dedicated to one specific function in the product.`,
    does: `Reúne el comportamiento de ${name} en un único lugar para usarlo de forma consistente.`,
    does_en: `Keeps ${name}'s behavior in one place so it can be used consistently.`,
  };
}

function componentNode(c) {
  const description = describeComponent(c.name);
  return {
    layer: "components",
    title: c.name,
    sub: dirName(c.files[0]),
    tag: "component",
    files: c.files,
    ...description,
  };
}

function storyNode(file, components) {
  const base = baseName(file).replace(/\.(stories?|story)$/i, "");
  const owner = components.find((c) => c.name === base);
  return {
    layer: "stories",
    title: owner ? `${base} · stories` : base,
    sub: dirName(file),
    tag: "story",
    files: [file],
    what: `Stories de Storybook para el componente ${base}.`,
    what_en: `Storybook stories for the ${base} component.`,
    does: "Muestran variantes y props visibles: definen el contrato que se replica en la UI.",
    does_en: "Show visible variants and props: they define the contract replicated in the UI.",
  };
}

/* ---------------- edges ---------------- */

// Alias de importación (tsconfig/jsconfig "paths"), p. ej. "@/*" → "src/*".
function readPathAliases(read) {
  const aliases = [];
  for (const file of ["tsconfig.json", "jsconfig.json", "tsconfig.base.json"]) {
    const text = read(file, 200_000);
    if (!text) continue;
    try {
      const json = JSON.parse(text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"));
      const base = (json.compilerOptions?.baseUrl || ".").replace(/^\.\/?/, "");
      for (const [key, targets] of Object.entries(json.compilerOptions?.paths || {})) {
        const target = Array.isArray(targets) ? targets[0] : null;
        if (!target || !key.endsWith("/*") || !target.endsWith("/*")) continue;
        aliases.push({ prefix: key.slice(0, -1), to: path.posix.join(base || ".", target.slice(0, -1)).replace(/^\.\//, "") });
      }
    } catch { /* tsconfig con sintaxis no estándar */ }
  }
  return aliases;
}

function buildEdges(nodes, fileToNode, fileSet, read, aliases = []) {
  const seen = new Set();
  const out = [];
  for (const n of nodes) {
    for (const targetFile of scanImports(n.files, fileSet, read, aliases)) {
      const tgt = fileToNode.get(targetFile);
      if (!tgt || tgt === n) continue;
      const key = `${n.id}|${tgt.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const verb = verbFor(n, tgt);
      out.push({ id: `e${out.length + 1}`, source: n.id, target: tgt.id, verb, color: VERB_COLORS[verb] || "#a78bfa" });
      if (out.length >= 60) return out;
    }
  }
  return out;
}

function scanImports(files, fileSet, read, aliases) {
  const out = new Set();
  const READABLE = /\.(tsx?|jsx?|mjs|js|vue|svelte|css|scss|sass)$/;
  for (const f of files) {
    if (!READABLE.test(f)) continue;
    const content = read(f, 524_288);
    if (!content) continue;
    const re = /(?:import\s+(?:[^'"]*?\s+from\s+)?|require\(\s*|@import\s+(?:url\()?)['"]([^'"]+)['"]/g;
    let m;
    while ((m = re.exec(content))) {
      let spec = m[1];
      const alias = aliases.find((a) => spec.startsWith(a.prefix));
      if (alias) spec = `/${alias.to}/${spec.slice(alias.prefix.length)}`.replace(/\/+/g, "/");
      const resolved = resolveImport(f, spec, fileSet);
      if (resolved) out.add(resolved);
    }
  }
  return out;
}

function resolveImport(fromFile, spec, fileSet) {
  let base;
  if (spec.startsWith("/")) base = path.posix.normalize(spec.slice(1)); // alias ya resuelto desde la raíz
  else if (spec.startsWith(".")) base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), spec));
  else return null;
  const EXTS = ["", ".tsx", ".ts", ".jsx", ".js", ".mjs", ".vue", ".svelte", ".css", ".scss", ".sass", ".json"];
  for (const ext of EXTS) {
    if (fileSet.has(base + ext)) return base + ext;
  }
  const INDEX = ["index.tsx", "index.ts", "index.jsx", "index.js", "index.mjs", "index.vue"];
  for (const ix of INDEX) {
    if (fileSet.has(path.posix.join(base, ix))) return path.posix.join(base, ix);
  }
  return null;
}

function verbFor(src, tgt) {
  if (src.layer === "stories" && tgt.layer === "components") return "defines";
  if (tgt.layer === "tokens") return "uses";
  if (src.layer === "components" && tgt.layer === "components") return "imports";
  if (src.layer === "quality") return "checks";
  if (src.layer === "context") return "orchestrates";
  if (src.layer === "docs") return "documents";
  return "imports";
}
