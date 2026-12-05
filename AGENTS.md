# AGENTS.md

## Descripción general del proyecto

Este repositorio contiene **Code Repo** (anteriormente *Design System Map*), una aplicación React interactiva que genera mapas visuales detallados de las capas, recursos y conexiones de sistemas de diseño o repositorios de código. Su propósito es explicar el código en lenguaje de diseño para que cualquier perfil (como diseñadores de producto) entienda cómo está construido el software.

### Estructura de archivos locales:
- `src/App.jsx`: Composición principal (cabecera, paneles redimensionables, guía, tour, diálogo de token).
- `src/index.css`: Tailwind v4 + tema shadcn mapeado a los tokens del proyecto (`--primary`, `--secondary-*`, `--meta-label-*`, ayudas de lectura).
- `src/components/ui/`: Componentes shadcn/ui (generados con la CLI de shadcn; estilo "new-york", JSX).
- `src/features/`: Una carpeta por zona de la interfaz: `header/`, `tree/`, `canvas/` (React Flow: `MapCanvas.jsx`, `nodes.jsx` con LaneNode/ChipNode/LabeledEdge, `layout.js`), `inspector/`, `guide/` (Project Guide), `onboarding/`, `token/`, `footer/`.
- `src/state/map-store.jsx`: Estado compartido de selección y categoría; mantiene sincronizados árbol, lienzo, inspector y guía.
- `src/lib/i18n.jsx`: Objeto `STRINGS` (es/en), `useI18n()` y el helper `tr(es, en)`.
- `src/lib/categories.js`: Fuente única de las categorías de métricas (Componentes, Tokens, Documentación, Assets); los conteos de la guía salen de aquí y coinciden con las tarjetas del lienzo.
- `src/lib/design-summary.js`: Sección Información de la guía (librerías, documentación oficial, Storybook, monorepo).
- `src/lib/map-data.js`, `src/lib/file-descriptions.js`, `src/lib/explanations.js`: Textos y descripciones bilingües (incluye lectura de título y primer párrafo de `.md`).
- `src/lib/demo-map.js`: Mapa de ejemplo mostrado antes de analizar un repositorio.
- `src/hooks/`: `useLocalStorage`, `useRepoAnalysis` (llamada a `/api/analyze`, token, búsquedas recientes) y `useRepoFile` (pide a GitHub, desde el navegador, un archivo que el análisis no trajo).
- `src/lib/component-anatomy.js`: anatomía de un componente (variantes, props) y su story de Storybook, leídas del código sin ejecutarlo.
- `server/`: Código backend en NodeJS encargado de clonar repositorios externos y ejecutar el mapeo estático de archivos.

---

## Tech stack

- **Frontend Core:** React 19, Vite 6, JavaScript ESM.
- **UI:** Tailwind CSS v4 (`@tailwindcss/vite`) y shadcn/ui (Radix UI, cmdk, lucide-react, react-resizable-panels). Usa siempre los componentes de `src/components/ui/` y las variables del tema antes de crear estilos nuevos.
- **Visualización de diagramas:** `@xyflow/react` (React Flow v12).
- **Tipografías:** `Inter` (interfaz estándar) y `@fontsource/opendyslexic` (para el lector inclusivo).
- **Backend Analyzer:** Node.js, `es-module-lexer` y utilidades nativas de análisis estático. `server/analyze.mjs` y `api/analyze.js` comparten `runAnalysis()`. Los monorepos se detectan en este orden: lockfile → gestor de paquetes; `pnpm-workspace.yaml` / `workspaces` de `package.json` / `lerna.json` → paquetes; `nx.json` / `turbo.json` → orquestadores. El paquete del design system se elige por nombre y número de archivos de UI, y su barrel file manda en el inventario de componentes.
- **Entorno de ejecución:** 
  - Cliente Vite: `http://localhost:4311/`
  - Servidor de análisis API: `http://localhost:4314/`

---

## Arquitectura

La aplicación organiza la información en tres capas principales:
1. **Lienzo Gráfico (React Flow):** Renderiza los carriles (`lanes`) con orden de apilamiento `zIndex: -1` y las tarjetas de archivo (`chips`). Las conexiones (`edges`) enlazan visualmente el flujo de importaciones, consumo de tokens y dependencias de la UI de forma persistente.
2. **Explorador del repositorio (Árbol de directorios):** Situado a la izquierda, permite navegar de forma jerárquica por todo el árbol del repositorio importado o buscar por términos/conceptos relacionados.
3. **Inspector lateral:** Situado a la derecha, muestra descripciones detalladas de "Qué es" y "Para qué sirve" del archivo, carpeta o nodo seleccionado en el lienzo.

---

## Repository discovery

Do not assume a fixed folder structure.

**Reading priority — always follow this order before running any detection contract:**

**Step 0 — `README.md`:** Read the official root README.md first. It is the primary source of truth: repo purpose, structure, external links, tech stack, framework, icon library, Storybook URL, documentation site. If it already provides the needed information, use it directly and skip the heuristic contract for that element.

**Step 1 — AI rules file:** After the README, read whichever AI rules/context file exists in the repository (first match wins):

| Program | File(s) |
|---|---|
| Claude Code | `CLAUDE.md`, `claude.md`, `.claude/CLAUDE.md` |
| Claude Code (agents) | `AGENTS.md`, `agents.md`, `agent.md` |
| Cursor | `.cursorrules`, `.cursor/rules/*.mdc` |
| Windsurf | `.windsurfrules`, `.windsurf/rules/*.md` |
| GitHub Copilot | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` |
| Cline | `.clinerules`, `.cline/rules/*.md` |
| Aider | `.aider.conf.yml`, `CONVENTIONS.md` (if Aider-style) |
| Gemini CLI | `GEMINI.md`, `gemini.md` |
| OpenAI Codex | `CODEX.md`, `.codex` |
| Devin | `.devin/instructions.md` |
| Generic / custom | `AI_RULES.md`, `ai_rules.md`, `.rules`, `project.rules`, `CONTRIBUTING.md` |

The AI rules file describes how the repo is structured, its conventions, what tools it uses and how it organizes each layer (tokens, components, docs, icons…). This context improves every subsequent detection contract.

**Step 2 — Detection contracts:** Only after steps 0 and 1, run the heuristic contracts in `/contracts/detect-*.md` for each element not already resolved.

Before making UI changes, inspect the repository and identify where these resources live:

- Design tokens
- Global styles and themes
- Icons
- Illustrations
- UI components
- Design patterns
- Product pages or features
- Documentation

Search using:

- Folder names
- File names
- Imports
- `package.json`
- Lockfiles
- Theme configuration
- CSS variables
- Existing component usage

Common locations may include:

- `src/components/`
- `src/ui/`
- `src/design-system/`
- `src/styles/`
- `src/tokens/`
- `src/assets/`
- `shared/`
- `packages/`
- `apps/`
- `docs/`

These are examples only. Do not assume they exist.

If a resource is not found in the expected location, search the whole repository by name, import path, or usage before concluding that it does not exist.

Always follow the repository's existing structure and conventions.

---

## Design System

Las reglas visuales no viven en documentos: viven en **tokens** y **componentes**, y los tests las protegen.

| Qué | Dónde |
|---|---|
| Tokens visuales: color, tipografía (Inter / OpenDyslexic / código), etiquetas meta (`meta-label`), escalas `text-micro` / `text-caption` / `text-card-title`, espaciado del inspector (`my-divider`, `gap-section`, `gap-block`), texto de carga (`loading-text`), fondo de etiquetas de conexión | `src/index.css` |
| Tokens numéricos del canvas y los tooltips: `zIndex` de carriles, `rowGap`, apilado de etiquetas, opacidad de conexiones, margen de tooltips | `src/lib/tokens.js` |
| Componentes con las reglas incorporadas: botón primario y secundario, divisor de paneles sin línea en reposo, tooltips que no se salen de la ventana | `src/components/ui/` (shadcn) |
| Tests que protegen tokens, canvas, conteos y clasificación | `src/**/*.test.js`, `server/analyze.test.mjs` (`npm test`) |

Reglas de uso:

- No escribas valores sueltos (`text-[11px]`, `#2563eb`, `my-6`…): usa un token. Si falta, créalo en `src/index.css` o `src/lib/tokens.js` y regístralo en `cn()` (`src/lib/utils.js`).
- Antes de crear un componente, busca uno en `src/components/ui/` o añádelo con la CLI de shadcn.

---

## Guía de voz y tono

- **Concisión:** Las respuestas del chat de asistencia y los widgets deben ser sumamente breves y directas al grano, evitando explicaciones redundantes o repetición de datos.
- **Bilingüismo:** La aplicación es estrictamente bilingüe (Español / Inglés). Al añadir cualquier cadena de texto visible en UI, recuerda registrar tanto su traducción en `es` como en `en` dentro del objeto `STRINGS` de `src/lib/i18n.jsx` (o usando `tr(es, en)` de `useI18n()`).

---

## Testeo / Quality bar

- **Diseño Responsive:** Los contenedores e inputs deben permitir el wrap de textos sin desbordar ni provocar solapamientos ante traducciones extensas de idiomas.
- **Scroll vertical:** Mantén scroll activo en los paneles laterales para que todo el contenido sea accesible cuando el espacio en pantalla sea limitado.
- **Estabilidad de IDs:** Todos los nodos y elementos gráficos del lienzo deben poseer IDs estables y predecibles.

---

## Reglas

Las reglas del producto están repartidas según su tipo. Antes de cambiar algo, lee el documento que corresponde:

| Tipo | Dónde |
|---|---|
| Cómo funciona el producto, paso a paso | [`docs/como-funciona.md`](docs/como-funciona.md) |
| Decisiones de arquitectura y producto | [`docs/adr/`](docs/adr/README.md) |
| Reglas visuales | Tokens y componentes: ver "Design System" más arriba |
| Detección y clasificación de cada parte del design system | [`contracts/`](contracts/) |

### Normas de trabajo

1. Edita únicamente los archivos de origen de `src/`; no alteres la compilación estática de `dist/` a mano.
2. Todo texto visible se añade en español y en inglés ([ADR-0007](docs/adr/0007-bilinguismo-es-en.md)).
3. Usa los componentes de `src/components/ui/` y las variables del tema antes de crear estilos nuevos ([ADR-0001](docs/adr/0001-stack-react-tailwind-shadcn.md)).
4. Sin emojis en la interfaz: solo iconos SVG.
5. No publiques en Vercel. El trabajo llega a `main` mediante rama y PR; el despliegue lo hace la persona responsable a mano.

### Invariantes (no se pueden romper)

| Invariante | Fuente |
|---|---|
| No se guarda código, datos de repositorios ni tokens en servidores; el token solo vive en el navegador. | [ADR-0002](docs/adr/0002-privacidad-analisis-efimero.md) |
| El código del repositorio analizado nunca se ejecuta: los componentes se previsualizan con su Storybook publicado y su anatomía. | [ADR-0010](docs/adr/0010-vista-previa-sin-ejecutar-codigo.md) |
| Toda tarjeta del canvas está respaldada por archivos reales; cada card de la guía cuenta exactamente las tarjetas de su categoría; máximo 200 por categoría. | [ADR-0003](docs/adr/0003-repositorio-fuente-de-verdad.md) |
| La detección lee primero el README, después el archivo de reglas de IA y solo después los contratos. | [ADR-0004](docs/adr/0004-deteccion-por-orden-de-lectura.md) |
| Árbol, canvas, inspector y guía comparten una única selección (`useMap()`). | [ADR-0005](docs/adr/0005-seleccion-compartida.md) |
| El buscador del árbol es literal; máximo 100 resultados; carpetas contraídas a partir de 150 archivos. | [ADR-0006](docs/adr/0006-busqueda-literal.md) |
| Carriles con `zIndex: -1`, conexiones siempre al 100% de opacidad, etiquetas opacas y apiladas cada 18px. | `src/lib/tokens.js` + `src/features/canvas/flow.test.js` |

---

## Contratos de detección del Design System

Cada parte del Design System que aparece como card de métrica en la guía del proyecto tiene un contrato de detección en la carpeta `/contracts/`. Los contratos definen qué es cada parte, cómo detectarla en el código fuente y cómo clasificar los resultados.

### Contratos disponibles

| Parte DS | Contrato | Card en guía |
|---|---|---|
| Assets (iconos, logos, ilustraciones e imágenes de la librería) | [`contracts/detect-assets.md`](contracts/detect-assets.md) | Assets |
| Quality & Governance | [`contracts/detect-quality.md`](contracts/detect-quality.md) | Calidad y gobernanza |
| Component Inventory | [`contracts/detect-component-inventory.md`](contracts/detect-component-inventory.md) | Componentes (número) |
| Component Source | [`contracts/detect-components.md`](contracts/detect-components.md) | Componentes (archivos) |
| Design Tokens | [`contracts/detect-tokens.md`](contracts/detect-tokens.md) | Tokens |
| Styles | [`contracts/detect-styles.md`](contracts/detect-styles.md) | — |
| Storybook | [`contracts/detect-storybook.md`](contracts/detect-storybook.md) | — (link only) |
| Official Documentation | [`contracts/detect-official-documentation.md`](contracts/detect-official-documentation.md) | Información (link) |
| Project Guide Information | [`contracts/project-guide-information.md`](contracts/project-guide-information.md) | Información |

### Reglas generales de detección

0. **Orden de lectura obligatorio antes de cualquier contrato:** (1) `README.md` raíz → (2) archivo de reglas de IA del repositorio (AGENTS.md, CLAUDE.md, .cursorrules, copilot-instructions.md, etc. — ver tabla completa en "Repository discovery") → (3) contratos `contracts/detect-*.md`. Si los pasos 0 o 1 ya resuelven la información buscada, el contrato correspondiente no se ejecuta.
1. **Los conteos de las cards** usan archivos pertenecientes a **nodos del mapa DS** (node-based), no escaneo genérico de `/src`. La detección genérica solo sirve para `hasDesignSystem`.
2. **Tokens vs Styles:** Un archivo `.css` que solo define Custom Properties en `:root` es un token, no un style. Un archivo `.module.css` con selectores de componente es un style.
3. **Archivos generados:** No contar como fuente de verdad archivos en `dist/`, `build/`, `output/` o con comentario `do not edit`.
4. **Documentación:** La card de Documentación cuenta **todos** los archivos de docs (file-scan + nodos), no solo los de nodos DS.

### Cómo añadir un nuevo contrato

1. Crear `contracts/detect-{nombre}.md` siguiendo la estructura: definición, señales de archivo, señales de contenido, tags de nodo, clasificación y confianza.
2. Actualizar esta tabla en AGENTS.md.
3. Actualizar `src/lib/categories.js` (y `src/lib/design-summary.js` si afecta a la sección Información).
4. Si la regla es una decisión de fondo, crear un ADR en `docs/adr/`; si es de detalle, dejarla en el propio contrato.

---

## Comandos

```bash
# Instalar dependencias
npm install

# Iniciar servidor local de desarrollo (Vite)
npm run dev

# Ejecutar los tests
npm test

# Compilar activos de producción
npm run build

# Previsualizar compilación local
npm run preview
```

---

## Flujo de trabajo

1. **Investigar primero:** Antes de realizar cambios, verifica el comportamiento actual, lee los ADRs y los contratos afectados, y ejecuta `npm test`.
2. **Bypass Sandbox:** Las operaciones de compilación que requieran acceso a dependencias externas o validación de red del sistema de PostCSS de Vite, así como comandos CLI externos (como `git push` o `npx vercel`), deben ejecutarse con la opción `BypassSandbox: true` para evitar restricciones de puerto y lectura de ficheros.
3. **Subida:** trabaja en una rama, sube los cambios y abre una PR hacia `main`. No ejecutes `npx vercel deploy`: el despliegue en Vercel se hace a mano.
