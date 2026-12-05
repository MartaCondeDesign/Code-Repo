# ADR-0012 · Assets: solo los de la librería

- **Estado:** Aceptada
- **Fecha:** 2026-12-05
- **Modifica:** el punto 3 (Assets) de [ADR-0009](0009-solo-lo-que-afecta-al-design-system.md)

## Contexto

ADR-0009 metía en Assets **todos** los SVG e imágenes del repositorio. En monorepos grandes el carril se llenaba de ruido: en `facebook/astryx` salían 10 tarjetas, ninguna del design system (imágenes del blog y la landing de la web de documentación, capturas de evals, material de stories y de tests). Además se agrupaba por el primer `public/` o `assets/` del camino, así que una sola tarjeta "public" juntaba 310 imágenes sin relación, y varias tarjetas se llamaban igual.

## Decisión

1. **Assets = iconos, logos, ilustraciones e imágenes de la librería.** Formatos: `.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.avif`.
2. **Fuera:**
   - Apps y webs de un monorepo: todo lo que cuelga de `apps/`, `docs/`, `website/`, `site/` o `www/` en la raíz.
   - Contenido de webs: carpetas `blog`, `posts`, `news`, `landing`, `marketing`, `screenshots`, `press`, `docs`, `thumbnails`, `previews`.
   - Tests y evals: `tests`, `__tests__`, `mocks`, `fixtures`, `snapshots`, `baselines`, `visual-baseline`, `vibe-tests`, `evals`, `benchmarks`, `e2e`; y archivos `mock-*`, `placeholder-*`, `fixture-*`, `dummy-*`.
   - Material de ejemplo: `stories`, `_story-assets`, `examples`, `demos`, `samples`, `sandbox`, `playground`, `showcase`, `templates`.
   - Material de agentes (`.claude`, `.agents`, `skills`), que va al carril Contexto.
   - Lo generado: `node_modules`, `dist`, `build`, `out`, `coverage`, `storybook-static`, `.github`.
   - `IconButton`, que es un componente.
3. **Agrupación:** las colecciones (`icons`, `logos`, `illustrations`, `pictograms`, `glyphs`, `svg`, `flags`…) forman una tarjeta en su carpeta raíz (`icons/16` e `icons/24` son un mismo set). El resto se agrupa en la carpeta que contiene los archivos, nunca en el primer `public/` o `assets/`.
4. **Títulos únicos:** el nombre de la carpeta; si se repite, con el paquete o la carpeta de arriba delante (`react · assets`); si aún se repite, la ruta completa.
5. Un repositorio sin assets propios (porque usa una librería externa de iconos) no tiene carril Assets; la librería aparece en la sección Información de la guía.

## Consecuencias

- `facebook/astryx` pasa de 10 tarjetas de ruido a ninguna; `carbon-design-system/carbon` muestra solo `icons` y `pictograms`.
- Lógica en `isDesignSystemAsset`, `groupAssetsByFolder` y `assetFolderTitles` de `server/analyze.mjs`, protegida por `server/analyze.test.mjs`.
