# Contrato: Detección de Assets (`detect-assets.md`)

## Objetivo

Mostrar en el carril **Assets** los recursos visuales **de la librería**: iconos, logos, ilustraciones e imágenes que forman parte del design system. Decisión de fondo: [ADR-0012](../docs/adr/0012-assets-solo-de-la-libreria.md).

---

## Reglas críticas

```text
ASSET = ARCHIVO VISUAL DE LA LIBRERÍA (.svg .png .jpg .jpeg .gif .webp .avif)
CÓDIGO (.ts .tsx .js .jsx .vue .svelte) ≠ ASSET, aunque dibuje un icono
CONTENIDO DE WEBS, APPS, TESTS, EVALS Y STORIES ≠ ASSET
CARPETA = 1 TARJETA EN EL CANVAS, CON TÍTULO ÚNICO
ASSETS TIENEN SU PROPIO CARRIL: nunca dentro de Tokens ni Components
```

---

## 1. Qué es un asset

| Archivo | Clasificación |
|---|---|
| `packages/icons/src/svg/16/arrow.svg` | ASSET ✓ (icono) |
| `src/logos/brand.svg` | ASSET ✓ (logo) |
| `illustrations/empty-state.svg` | ASSET ✓ (ilustración) |
| `public/favicon.svg` | ASSET ✓ |
| `ArrowIcon.tsx`, `icons/index.ts` | Código ✗ |
| `IconButton/iconbutton.svg` | ✗ — `IconButton` es un componente |

---

## 2. Exclusiones

Un archivo **no** es asset si alguna carpeta de su ruta es:

| Grupo | Carpetas |
|---|---|
| Apps y webs de un monorepo (solo en la raíz) | `apps/`, `docs/`, `website/`, `site/`, `www/` |
| Contenido de webs | `blog`, `posts`, `news`, `landing`, `marketing`, `screenshots`, `press`, `docs`, `thumbnails`, `previews` |
| Tests y evals | `tests`, `test`, `__tests__`, `mocks`, `__mocks__`, `fixtures`, `__fixtures__`, `snapshots`, `__snapshots__`, `baselines`, `visual-baseline`, `vibe-tests`, `evals`, `benchmarks`, `e2e` |
| Material de ejemplo | `stories`, `_story-assets`, `.storybook`, `examples`, `demos`, `samples`, `sandbox`, `playground`, `showcase`, `templates`, `template-assets` |
| Material de agentes (va a Contexto) | `.claude`, `.agents`, `.cursor`, `skills` |
| Generado | `node_modules`, `dist`, `build`, `out`, `coverage`, `storybook-static`, `.github`, `.next`, `.turbo` |

Tampoco son assets los archivos `*.stories.*`, `*.test.*`, `*.spec.*` ni los que empiezan por `mock-`, `fixture-`, `placeholder-` o `dummy-`.

---

## 3. Agrupación: una tarjeta por carpeta

1. **Colecciones.** Si la ruta tiene una carpeta `icons`, `icon`, `iconography`, `glyphs`, `svg`, `vectors`, `logos`, `brand`, `illustrations`, `pictograms`, `flags` o `emojis`, todos los archivos de debajo forman **una** tarjeta en esa carpeta (`icons/16` e `icons/24` son el mismo set).
2. **Resto.** La tarjeta es la carpeta que contiene los archivos. Nunca se agrupa en el primer `public/` o `assets/` del camino.

```
packages/icons/src/svg/16/arrow.svg  ┐
packages/icons/src/svg/24/arrow.svg  ┘── 1 tarjeta: "icons"

public/images/butter/1.png  ── tarjeta "butter"
public/images/stone/1.png   ── tarjeta "stone"
public/favicon.svg          ── tarjeta "public"
```

La tarjeta tiene `tag: "asset"`, `layer: "icons"`, `files[0]` = la carpeta (para seleccionarla en el árbol) y `files[1..n]` = los archivos.

---

## 4. Títulos únicos

1. El título es el nombre de la carpeta.
2. Si se repite, se antepone el paquete (`packages/react/…` → `react`) o la carpeta de arriba que no sea genérica (`src`, `public`, `assets`…): `react · assets`, `vue · assets`.
3. Si aún se repite, se usa la ruta completa.

---

## 5. Card de la guía

- La card **Assets** cuenta exactamente las tarjetas del carril ([ADR-0003](../docs/adr/0003-repositorio-fuente-de-verdad.md)), como máximo 200.
- Al pulsarla se iluminan esas tarjetas en el canvas y sus carpetas en el árbol.

---

## 6. Iconos externos frente a assets propios

| Origen | Dónde aparece |
|---|---|
| Librería externa (Lucide, Octicons, Heroicons, Tabler, Material Icons…), detectada en `package.json` o imports | Sección **Información** de la guía. No crea tarjetas. |
| Archivos propios de la librería | Carril **Assets** y su card. No se repite en Información. |

Un repositorio sin assets propios no tiene carril Assets.

---

## 7. Casos de prueba

En `server/analyze.test.mjs`:

- **Caso `facebook/astryx`:** el blog, la landing, las apps, los evals, las capturas de `.github`, las stories y las plantillas quedan fuera; solo cuentan `icons`, `logos` e `illustrations` del paquete.
- **Agrupación:** se hace por la carpeta que contiene los archivos, no por el primer `public/`.
- **Títulos:** cuando una carpeta se repite, el título lleva contexto.
- **Tests:** los SVG de tests no cuentan.
- **`IconButton`:** nunca es un asset.
