# ADR-0001 · Interfaz con React, Tailwind CSS y shadcn/ui

- **Estado:** Aceptada
- **Fecha:** 2026-12-05

## Contexto

La primera versión de Code Repo tenía toda la interfaz en un `App.jsx` muy grande y una única hoja `map.css` con estilos locales. Eso provocaba estilos duplicados, estados que se desincronizaban (árbol, canvas e inspector) y fallos al añadir funciones. Los colores y tamaños de AGENTS.md (botón primario, secundario, etiquetas meta) estaban repetidos a mano en muchos selectores.

## Decisión

- **React 19 + Vite** como base.
- **Tailwind CSS v4** para estilos, con los tokens del proyecto declarados una sola vez en `src/index.css` y expuestos como variables del tema (`--primary`, `--secondary-*`, `--meta-label-*`, `--edge-label-bg`…).
- **shadcn/ui** (estilo "new-york", JSX) para los componentes de interfaz: botones, diálogos, popovers, pestañas, tooltips, paneles redimensionables. Viven en `src/components/ui/` y se pueden editar como código propio.
- La interfaz se organiza por zonas en `src/features/` (header, tree, canvas, inspector, guide, onboarding, token, footer).

## Alternativas descartadas

- **Mantener CSS propio:** ya había demostrado ser difícil de mantener y no daba accesibilidad de serie.
- **Librería cerrada (MUI, Chakra…):** imponen su propio lenguaje visual y cuesta más adaptarlas a los tokens del proyecto.

## Consecuencias

- Antes de crear un estilo nuevo hay que usar un componente de `src/components/ui/` y las variables del tema.
- Los componentes shadcn traen accesibilidad (teclado, foco, ARIA) gracias a Radix.
- Las utilidades propias de Tailwind (`text-reading`, `meta-label`) deben registrarse en `cn()` (`src/lib/utils.js`) para que no se pierdan al combinar clases.
- `@vitejs/plugin-react` se mantiene en v4 mientras el proyecto use Vite 6.
