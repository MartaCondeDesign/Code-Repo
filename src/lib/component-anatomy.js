/**
 * Anatomía de un componente leída de su código fuente, sin ejecutarlo:
 * props, variantes (cva o uniones de texto) y su story de Storybook.
 * Todo es análisis de texto: el código del repositorio nunca se ejecuta
 * en el navegador (ADR-0002).
 */

const COMPONENT_EXT = /\.(jsx|tsx|vue|svelte)$/i;
const NOT_COMPONENT = /\.(stories|story|test|spec|d)\.[^/]+$/i;

/** ¿Este archivo parece la fuente de un componente de interfaz? */
export function isComponentSource(path, node) {
  if (!path || NOT_COMPONENT.test(path)) return false;
  if (node?.tag === "component" || node?.layer === "ui") return /\.(jsx?|tsx?|vue|svelte)$/i.test(path);
  return COMPONENT_EXT.test(path);
}

export function componentName(path) {
  const base = path.split("/").pop().replace(/\.[^.]+$/, "");
  const name = base === "index" ? path.split("/").slice(-2, -1)[0] || base : base;
  return name.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase());
}

/** Devuelve el contenido entre la llave de apertura en `start` y su cierre, saltando cadenas. */
function balanced(source, start, open = "{", close = "}") {
  let depth = 0;
  let quote = null;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return source.slice(start + 1, i);
    }
  }
  return null;
}

/** Divide un cuerpo de objeto o tipo en sus entradas de primer nivel. */
const NEW_ENTRY = /^\s*(?:readonly\s+)?["']?[\w$-]+["']?\??\s*[:=,(]|^\s*\.\.\./;

function topLevelEntries(raw) {
  // Sin comentarios: pueden contener apóstrofos que romperían el recorrido.
  const body = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");
  const entries = [];
  let depth = 0;
  let quote = null;
  let current = "";
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      current += ch;
      if (ch === "\\") current += body[++i] ?? "";
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    if ("{[(<".includes(ch)) depth++;
    if ("}])>".includes(ch) && !(ch === ">" && body[i - 1] === "=")) depth--;
    const lineBreak = ch === "\n" && NEW_ENTRY.test(body.slice(i + 1, body.indexOf("\n", i + 1) >>> 0 || undefined));
    if ((ch === "," || ch === ";" || lineBreak) && depth === 0) {
      if (current.trim()) entries.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) entries.push(current.trim());
  return entries.filter((e) => !e.startsWith("//") && !e.startsWith("/*") && !e.startsWith("*"));
}

const unquote = (s) => s.trim().replace(/^["'`]|["'`]$/g, "");

function literalUnion(type) {
  const parts = type.split("|").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2 || !parts.every((p) => /^["'][^"']*["']$/.test(p))) return null;
  return parts.map(unquote);
}

/** Variantes de class-variance-authority: `variants: { size: { sm: …, lg: … } }`. */
function cvaVariants(source) {
  const variants = [];
  const re = /\bvariants\s*:\s*\{/g;
  let match;
  while ((match = re.exec(source))) {
    const body = balanced(source, match.index + match[0].length - 1);
    if (!body) continue;
    for (const entry of topLevelEntries(body)) {
      const m = entry.match(/^["']?([\w-]+)["']?\s*:\s*\{/);
      if (!m) continue;
      const inner = balanced(entry, entry.indexOf("{"));
      if (inner == null) continue;
      const options = topLevelEntries(inner)
        .map((e) => e.match(/^["']?([\w-]+)["']?\s*:/)?.[1])
        .filter(Boolean);
      if (options.length && !variants.some((v) => v.name === m[1])) variants.push({ name: m[1], options });
    }
  }
  const defaults = source.match(/\bdefaultVariants\s*:\s*\{([^}]*)\}/);
  if (defaults) {
    for (const entry of topLevelEntries(defaults[1])) {
      const m = entry.match(/^["']?([\w-]+)["']?\s*:\s*(.+)$/);
      const variant = m && variants.find((v) => v.name === m[1]);
      if (variant) variant.defaultValue = unquote(m[2]);
    }
  }
  return variants;
}

/** Props declaradas en TypeScript: `interface ButtonProps { … }`, `type Props = { … }` o `defineProps<{ … }>`. */
function typedProps(source) {
  const props = [];
  const re = /(?:interface\s+\w*Props\w*(?:<[^>]*>)?(?:\s+extends\s+[^{]+)?|type\s+\w*Props\w*(?:<[^>]*>)?\s*=[^{;]*|defineProps\s*<)\s*\{/g;
  let match;
  while ((match = re.exec(source))) {
    const body = balanced(source, match.index + match[0].length - 1);
    if (!body) continue;
    for (const entry of topLevelEntries(body)) {
      const m = entry.match(/^(?:readonly\s+)?["']?([\w$-]+)["']?(\?)?\s*:\s*([\s\S]+)$/);
      if (!m || props.some((p) => p.name === m[1])) continue;
      props.push({ name: m[1], type: m[3].replace(/\s+/g, " ").trim(), optional: Boolean(m[2]) });
    }
  }
  return props;
}

/** Props desestructuradas en la firma: `function Button({ variant = "primary", children })`. */
function destructuredProps(source, name) {
  const patterns = [
    new RegExp(`function\\s+${name}\\s*(?:<[^>]*>)?\\s*\\(\\s*\\{`),
    new RegExp(`(?:const|let)\\s+${name}\\s*(?::[^=]+)?=\\s*(?:\\w+(?:\\.\\w+)?\\s*(?:<[^>]*>)?\\s*\\(\\s*)*(?:function\\s*\\w*)?\\s*\\(\\s*\\{`),
    /export\s+default\s+function\s*\w*\s*\(\s*\{/,
  ];
  for (const re of patterns) {
    const m = source.match(re);
    if (!m) continue;
    const body = balanced(source, m.index + m[0].length - 1);
    if (body == null) continue;
    return topLevelEntries(body)
      .filter((e) => !e.startsWith("..."))
      .map((e) => {
        const [, key, value] = e.match(/^([\w$]+)(?:\s*:\s*[\w$]+)?(?:\s*=\s*([\s\S]+))?$/) || [];
        return key ? { name: key, defaultValue: value ? unquote(value) : undefined } : null;
      })
      .filter(Boolean);
  }
  return [];
}

/**
 * Lee la anatomía de un componente. Devuelve `null` si el código no declara
 * props ni variantes reconocibles.
 */
export function parseComponentAnatomy(source, path) {
  if (typeof source !== "string" || !source.trim()) return null;
  const name = componentName(path);
  const variants = cvaVariants(source);
  const props = typedProps(source);

  for (const prop of destructuredProps(source, name)) {
    const existing = props.find((p) => p.name === prop.name);
    if (existing) {
      if (prop.defaultValue !== undefined) existing.defaultValue = prop.defaultValue;
    } else {
      props.push({ name: prop.name, type: null, optional: prop.defaultValue !== undefined, defaultValue: prop.defaultValue });
    }
  }

  // Uniones de texto ("primary" | "secondary") también son variantes.
  const alias = (type) => {
    if (!/^[A-Z]\w*$/.test(type || "")) return type;
    const m = source.match(new RegExp(`type\\s+${type}\\s*=\\s*([^;]+?)(?:;|\\n\\s*\\n|\\n(?=\\s*(?:export|type|interface|const|function)))`));
    return m ? m[1].replace(/\s+/g, " ").replace(/^\|\s*/, "") : type;
  };
  for (const prop of props) {
    const options = prop.type ? literalUnion(alias(prop.type)) : null;
    if (options && !variants.some((v) => v.name === prop.name)) {
      variants.push({ name: prop.name, options, defaultValue: prop.defaultValue });
    }
  }
  for (const variant of variants) {
    const prop = props.find((p) => p.name === variant.name);
    if (prop && variant.defaultValue === undefined) variant.defaultValue = prop.defaultValue;
  }

  const plainProps = props.filter((p) => !variants.some((v) => v.name === p.name));
  if (!plainProps.length && !variants.length) return null;
  return { name, variants, props: plainProps };
}

/* ---------------- Storybook ---------------- */

/** Busca el archivo de stories del componente: misma carpeta o mismo nombre. */
export function findStoryFile(path, files = []) {
  const name = componentName(path);
  const dir = path.split("/").slice(0, -1).join("/");
  const stories = files.filter((f) => /\.stories?\.(jsx?|tsx?|mdx|svelte|vue)$/i.test(f));
  const sameName = (f) => f.split("/").pop().split(".")[0].toLowerCase() === name.toLowerCase();
  return (
    stories.find((f) => f.startsWith(`${dir}/`) && sameName(f)) ||
    stories.find(sameName) ||
    null
  );
}

const sanitize = (s) =>
  s
    .toLowerCase()
    .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Nombre de story a partir del export, como hace Storybook (`WithIcon` → `With Icon`). */
function storyNameFromExport(key) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
    .replace(/[_-]+/g, " ");
}

/** Id de la primera story del archivo (`components-button--primary`), o null si no tiene título explícito. */
export function storybookStoryId(storySource) {
  if (typeof storySource !== "string") return null;
  const title = storySource.match(/\btitle\s*:\s*["'`]([^"'`]+)["'`]/)?.[1];
  if (!title) return null;
  const exportMatch = [...storySource.matchAll(/export\s+const\s+([A-Z]\w*)/g)].find((m) => m[1] !== "default");
  if (!exportMatch) return null;
  return `${sanitize(title)}--${sanitize(storyNameFromExport(exportMatch[1]))}`;
}

/** URL incrustable de una story en un Storybook publicado. */
export function storybookEmbedUrl(baseUrl, storyId) {
  if (!baseUrl || !storyId) return null;
  try {
    const url = new URL(baseUrl);
    url.search = "";
    url.hash = "";
    url.pathname = url.pathname.replace(/\/?(index\.html|iframe\.html)?$/, "/iframe.html");
    url.searchParams.set("id", storyId);
    url.searchParams.set("viewMode", "story");
    return url.toString();
  } catch {
    return null;
  }
}

/** Enlace a la story dentro de la interfaz completa de Storybook. */
export function storybookStoryUrl(baseUrl, storyId) {
  if (!baseUrl) return null;
  try {
    const url = new URL(baseUrl);
    url.search = "";
    url.hash = "";
    url.pathname = url.pathname.replace(/\/?(index\.html|iframe\.html)?$/, "/");
    if (storyId) url.searchParams.set("path", `/story/${storyId}`);
    return url.toString();
  } catch {
    return null;
  }
}
