# ADR-0006 · Buscador del árbol literal, sin búsqueda semántica

- **Estado:** Aceptada
- **Recoge las reglas:** 14, 23 (numeración anterior de AGENTS.md)

## Contexto

Se valoró expandir la búsqueda con sinónimos y conceptos ("botón" encontraría `Button`, `CTA`, `Link`…). Con esa expansión los resultados son difíciles de entender: aparecen archivos que no contienen lo escrito y no queda claro por qué.

## Decisión

- El buscador del árbol devuelve solo los archivos cuya **ruta normalizada contiene exactamente** el texto escrito. Sin sinónimos, sin expansión conceptual, sin búsqueda semántica.
- Se muestran como máximo **100 resultados**.
- En repositorios grandes (más de **150 archivos**) el árbol arranca con las carpetas contraídas, y el ordenamiento está memoizado.

## Alternativas descartadas

- **Búsqueda semántica o difusa:** resultados impredecibles y más coste de cálculo en repositorios grandes.

## Consecuencias

- Para encontrar todo lo relacionado con un concepto, la herramienta adecuada son las cards de métricas de la guía (ADR-0005), no el buscador.
- Constantes en `src/lib/constants.js` (`MAX_TREE_RESULTS`, `TREE_COLLAPSE_THRESHOLD`).
