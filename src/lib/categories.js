/**
 * Fuente única para las categorías del Design System.
 * La misma regla decide: qué tarjetas se iluminan en el canvas, qué filas del
 * árbol se marcan y qué número muestra cada card de métricas de la guía.
 * Así el número de la card coincide siempre con las tarjetas del canvas.
 */
export const CATEGORIES = [
  {
    id: "components",
    label: { es: "Componentes", en: "Components" },
    hint: { es: "Piezas reutilizables de UI", en: "Reusable UI pieces" },
    totalKey: "componentTotal",
    cappedKey: "componentsCapped",
    matches: (node) => node.tag === "component" || node.layer === "components" || node.layer === "ui",
  },
  {
    id: "tokens",
    label: { es: "Tokens", en: "Tokens" },
    hint: { es: "Color, tipografía y espacio", en: "Color, type and spacing" },
    totalKey: "tokenTotal",
    cappedKey: "tokensCapped",
    matches: (node) => ["token", "tokens"].includes(node.tag) || node.layer === "tokens" || node.layer === "foundation",
  },
  {
    id: "documentation",
    label: { es: "Documentación", en: "Documentation" },
    hint: { es: "Guías de uso del sistema", en: "System usage guides" },
    totalKey: "docTotal",
    cappedKey: "docsCapped",
    matches: (node) => ["rule", "skill", "doc", "documentation"].includes(node.tag) || node.layer === "docs",
  },
  {
    id: "assets",
    label: { es: "Assets", en: "Assets" },
    hint: { es: "Carpetas con SVG e imágenes", en: "Folders with SVG files and images" },
    totalKey: "assetTotal",
    cappedKey: "assetsCapped",
    matches: (node) => node.tag === "asset" || node.tag === "icon" || node.layer === "icons",
  },
  {
    id: "quality",
    label: { es: "Calidad y gobernanza", en: "Quality & governance" },
    hint: {
      es: "Grupos de checks de CI, tests, lints, evals, regresión visual, gobernanza y automatizaciones del sistema",
      en: "Groups of CI checks, tests, lints, evals, visual regression, governance and system automations",
    },
    totalKey: null,
    cappedKey: null,
    matches: (node) => node.tag === "quality" || node.layer === "quality",
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

/** Nodos y rutas (archivos y sus carpetas) que pertenecen a una categoría. */
export function resolveCategory(nodes = [], categoryId) {
  const category = CATEGORY_BY_ID[categoryId];
  const nodeIds = new Set();
  const paths = new Set();
  if (!category) return { nodeIds, paths };
  for (const node of nodes) {
    if (!category.matches(node)) continue;
    nodeIds.add(node.id);
    for (const file of node.files || []) paths.add(file);
  }
  return { nodeIds, paths };
}

/** Número que muestra cada card: siempre igual al número de tarjetas del canvas. */
export function countCategories(data) {
  const nodes = data?.nodes || [];
  return CATEGORIES.map((category) => {
    const count = nodes.filter(category.matches).length;
    const capped = Boolean(data?.[category.cappedKey]);
    return { ...category, count, capped };
  });
}
