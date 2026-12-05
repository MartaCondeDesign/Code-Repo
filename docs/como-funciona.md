# Cómo funciona Code Repo

Code Repo lee un repositorio de GitHub, separa lo que afecta al design system de todo lo demás y lo muestra como un mapa que se entiende sin leer código.

Este documento explica el recorrido completo, paso a paso: cómo se lee el repositorio, cómo se clasifica cada archivo en bloques y por qué solo se muestran algunos. Las decisiones de fondo están en [`docs/adr/`](adr/README.md) y las reglas de detección de cada bloque en [`contracts/`](../contracts/).

```mermaid
flowchart LR
  A[1. URL del repositorio] --> B[2. Acceso a GitHub]
  B --> C[3. Lista de archivos]
  C --> D[4. Orden de lectura<br/>README → reglas de IA → monorepo]
  D --> E[5. Clasificación en bloques<br/>contratos]
  E --> F[6. Filtro: solo lo útil<br/>y respaldado por archivos]
  F --> G[7. Conexiones entre bloques]
  G --> H[8. Mapa, árbol, inspector y guía]
```

---

## 1. La persona pega una URL

En la cabecera se pega la URL de un repositorio de GitHub (o se elige uno de los 25 design systems abiertos del desplegable) y se pulsa **Mapear repositorio**. Las 4 últimas búsquedas que terminaron bien aparecen arriba del desplegable.

## 2. Acceso a GitHub

1. Code Repo intenta leer el repositorio **sin autenticación**.
2. Si GitHub responde que es privado, o que se ha superado el límite de peticiones anónimas, se detiene la carga y se abre el diálogo del **token de acceso personal**.
3. El token solo se usa para esa llamada a GitHub y, si la persona lo decide, se guarda en su navegador. Nada se guarda en servidores ([ADR-0002](adr/0002-privacidad-analisis-efimero.md)).

## 3. Lista de archivos

Code Repo obtiene la lista completa de rutas del repositorio (hasta 25.000 archivos) y lee el contenido de los que necesita para clasificar.

- **En local** (`server/`): clona el repositorio en una carpeta temporal y lo lee del disco.
- **En la web** (`api/analyze.js`): pide el árbol a la API de GitHub y descarga como máximo 1.500 archivos, por orden de importancia: README, reglas de IA, manifiestos (`package.json`), barrel files de componentes, hojas de estilo…

Las dos variantes usan exactamente la misma lógica de clasificación (`runAnalysis()` en `server/analyze.mjs`).

## 4. Orden de lectura

Antes de aplicar ninguna heurística, Code Repo lee lo que el propio equipo ha escrito sobre su repositorio ([ADR-0004](adr/0004-deteccion-por-orden-de-lectura.md)):

1. **README.md raíz.** Propósito, estructura, librería de iconos, web de documentación, Storybook.
2. **Archivo de reglas de IA.** `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md`, `GEMINI.md`… Describe cómo está organizado el repositorio y sus convenciones.
3. **Estructura de monorepo.** Si el repositorio tiene varios paquetes, se detecta el gestor (pnpm, yarn, npm, bun), los paquetes del workspace y los orquestadores (Nx, Turborepo). Después se elige **el paquete del design system** por su nombre (`react`, `ui`, `components`, `design-system`…) y su número de archivos de interfaz.

Solo lo que no se resuelve en estos pasos pasa a los contratos heurísticos.

## 5. Clasificación en bloques

Cada archivo se compara con los contratos de `contracts/`. Un archivo puede acabar en uno de estos bloques, o en ninguno.

### Bloques que aparecen en el mapa

| Bloque | Qué entra | Ejemplos | Contrato | Card en la guía |
|---|---|---|---|---|
| **Contexto** | Lo que una persona o un agente lee antes de tocar el sistema | `README.md` raíz, `AGENTS.md` + `CLAUDE.md` + `.cursorrules`… (fusionados en una sola tarjeta), `docs/adr/` (una tarjeta con todas las decisiones), `docs/prop-map.md`, `docs/accesibilidad.md`, `CONTRIBUTING.md`, skills de `.claude/skills/` | [`project-guide-information.md`](../contracts/project-guide-information.md) | Documentación |
| **Tokens** | Decisiones de diseño guardadas como datos: color, tipografía, espaciado, radios, sombras, movimiento | `tokens.json`, `*.tokens.json`, `colors.ts`, carpetas `tokens/`, `tokens.css`, `styles.css`, `globals.css`, un CSS con 5 o más variables en `:root`, `tailwind.config.js` | [`detect-tokens.md`](../contracts/detect-tokens.md) | Tokens |
| **Assets** | Iconos, logos, ilustraciones e imágenes de la librería, agrupados por carpeta. Sin imágenes de webs (blog, landing), apps, tests, evals ni stories ([ADR-0012](adr/0012-assets-solo-de-la-libreria.md)) | `packages/icons/`, `src/logos/`, `illustrations/`, `public/logo.svg` | [`detect-assets.md`](../contracts/detect-assets.md) | Assets |
| **Componentes** | Los componentes oficiales de la librería | Lo que exporta el barrel file (`index.ts`) del paquete del design system; si no hay, las carpetas `components/`, `ui/`, `atoms/`… | [`detect-component-inventory.md`](../contracts/detect-component-inventory.md), [`detect-components.md`](../contracts/detect-components.md) | Componentes |
| **Docs** | La documentación del sistema y lo que se publica | `docs/site/componentes/button.md`, `docs/tokens.md`, READMEs de paquetes y carpetas | [`project-guide-information.md`](../contracts/project-guide-information.md) | Documentación |
| **Stories** | Variantes y props documentadas de cada componente | `Button.stories.tsx` | [`detect-storybook.md`](../contracts/detect-storybook.md) | — |
| **Calidad y gobernanza** | Cómo se mantiene el sistema, agrupado en hasta 7 tarjetas: CI checks, Evals, Visual & a11y checks, Governance, Lints, Tests y DS automations | `.github/workflows/`, `evals/`, `chromatic.config.json`, `CODEOWNERS`, `.changeset/`, `eslint.config.js`, `.stylelintrc`, `*.test.tsx`, `style-dictionary.config.js`, `*.figma.tsx` | [`detect-quality.md`](../contracts/detect-quality.md) | Calidad y gobernanza |

### Información que no es un bloque del mapa

Las **librerías externas** se leen de `package.json` y se muestran en la sección **Información** de la guía, no como tarjetas, porque no son archivos del repositorio:

| Categoría | Ejemplos |
|---|---|
| Librería de componentes | Material UI, Chakra UI, Radix UI, Mantine, Ant Design, Headless UI, React Aria |
| Tokens | Tailwind CSS, Style Dictionary, Tokens Studio, Vanilla Extract, Panda CSS |
| Iconos | Lucide, Octicons, Heroicons, Tabler, Phosphor, Material Icons… |
| Animaciones, gráficos, tablas | Motion, GSAP, Recharts, D3, TanStack Table… |
| Frameworks | React, Vue, Angular, Svelte… |

También aparecen ahí la **web de documentación oficial**, el **Storybook publicado** y los datos del **monorepo**.

## 6. Filtro: solo lo útil

Code Repo descarta todo lo que no ayuda a entender el design system:

- **Ruido técnico:** `node_modules`, `dist`, `build`, `coverage`, tests (`__tests__`, `__mocks__`, `e2e`, fixtures), ejemplos y demos.
- **Documentación que no explica el sistema:** `CHANGELOG`, `LICENSE`, `CODE_OF_CONDUCT`, `.changeset/`, `.github/`.
- **Configuración genérica:** `package.json`, `tsconfig.json`, `vite.config.js` o scripts que no tratan tokens, iconos, estilos o Figma. Se leen para entender el repositorio, pero no se dibujan ([ADR-0009](adr/0009-solo-lo-que-afecta-al-design-system.md)).
- **Falsos positivos conocidos:** `IconButton` es un componente, no un icono; un `.module.css` son estilos de un componente, no tokens; `package.json` y `tsconfig` no son tokens; registros de paquetes como `npmjs.com` no son documentación.
- **Tarjetas sin archivos reales:** si un nodo no apunta a un archivo o carpeta que exista, no se dibuja ([ADR-0003](adr/0003-repositorio-fuente-de-verdad.md)).
- **Bloques vacíos:** un carril sin tarjetas no se dibuja, y una categoría de librerías sin dependencias reales no aparece en Información.
- **Límite de 200:** cada categoría muestra como máximo 200 tarjetas; la card indica el total con `+`.

## 7. Conexiones entre bloques

Code Repo lee los `import` de cada archivo (también `@import` de CSS y los alias de `tsconfig`) y dibuja una flecha cuando un bloque usa a otro. Cada flecha lleva un verbo:

| Verbo | Significa |
|---|---|
| **uses** | Un componente usa estos tokens |
| **imports** | Un componente importa otro componente |
| **defines** | Las stories definen las variantes y props de un componente |
| **checks** | Un test, lint o check comprueba esa parte del sistema |
| **orchestrates** | Una pieza de Contexto (reglas, ADR, skills) orquesta cómo se construye el sistema |
| **documents** | La documentación explica cómo usar esa parte del sistema |

Se dibujan como máximo 60 conexiones, para que el mapa siga siendo legible.

## 8. Cómo se muestra

- **Mapa (centro):** un carril por bloque, con una tarjeta por archivo o carpeta.
- **Árbol (izquierda):** todos los archivos del repositorio, con buscador literal y filtros por tipo ([ADR-0006](adr/0006-busqueda-literal.md)).
- **Inspector (derecha):** qué es y para qué sirve el elemento seleccionado, lenguaje y líneas de código, previsualización de imágenes, SVG y PDF, y el código. De un componente muestra su story de Storybook, si el repositorio tiene uno publicado, y su anatomía: variantes (con la de por defecto resaltada) y props, leídas del código sin ejecutarlo. De los archivos Markdown muestra su título y su primer párrafo.
- **Guía del proyecto (botón flotante):** resumen en lenguaje de diseño, cards de métricas (Componentes, Tokens, Documentación, Assets, Calidad y gobernanza), sección Información y estructura principal. Pulsar una card ilumina sus tarjetas en el mapa y sus archivos en el árbol.

Las cuatro zonas comparten la misma selección: lo que se elige en una se refleja en las demás ([ADR-0005](adr/0005-seleccion-compartida.md)).

---

## Estado frente al objetivo

El objetivo es que el mapa muestre **solo lo que afecta al design system**. Así está hoy cada bloque:

| Bloque objetivo | Estado | Detalle |
|---|---|---|
| Tokens (JSON y CSS) | Hecho | Archivos de tokens estructurados, hojas globales y CSS con variables en `:root`. |
| Assets: iconos SVG e imágenes | Hecho | SVG, PNG, JPG, GIF, WebP y AVIF de la librería, agrupados por carpeta, con títulos únicos ([ADR-0012](adr/0012-assets-solo-de-la-libreria.md)). |
| Componentes y librería de componentes | Hecho | Inventario del paquete del design system; librerías externas en Información. |
| Calidad y gobernanza: tests, lints, checks, evals | Hecho | Bloque propio con hasta 7 tarjetas y su card en la guía. |
| Quitar lo que no afecta al DS | Hecho | `package.json`, `tsconfig.json`, `vite.config.js` y scripts genéricos ya no se dibujan. |
| Previsualizar PDF y componentes en el inspector | Hecho | PDF con el visor del navegador; componentes con su story de Storybook (si está publicado) y su anatomía: variantes y props leídas del código ([ADR-0010](adr/0010-vista-previa-sin-ejecutar-codigo.md)). |
