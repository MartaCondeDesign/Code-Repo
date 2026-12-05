# ADR-0003 · El repositorio es la fuente de verdad del mapa

- **Estado:** Aceptada
- **Recoge las reglas:** 29, 31, 38 (numeración anterior de AGENTS.md)

## Contexto

En versiones anteriores el mapa mostraba tarjetas con rutas inventadas (por ejemplo, componentes deducidos de un barrel file que no existían como archivo) y las cards de métricas de la guía contaban archivos con criterios distintos a los del canvas. Para un diseñador, ver un "12 componentes" en la guía y 9 tarjetas en el mapa destruye la confianza en la herramienta.

## Decisión

1. **Toda tarjeta está respaldada por archivos reales.** Cada nodo del canvas tiene un campo `files[]` con al menos un archivo o carpeta que existe en el árbol del repositorio. El analizador descarta cualquier nodo sin respaldo antes de devolver el mapa.
2. **La card cuenta lo que se ve.** El número de cada card de métricas de la guía (Componentes, Tokens, Documentación, Assets) es exactamente el número de tarjetas de esa categoría en el canvas. Ambas cosas salen de una única definición: `src/lib/categories.js`.
3. **Límite de 200 por categoría.** Si una categoría supera 200 elementos, el canvas muestra los primeros 200 y la card indica el total con `+` (por ejemplo, `221+`) y un tooltip que lo explica.

## Alternativas descartadas

- **Contar archivos con un escaneo genérico de `/src`:** daba números que no coincidían con lo que se ve.
- **Mostrar todos los elementos sin límite:** repositorios como Carbon o shadcn generan miles de nodos y el canvas deja de ser usable.

## Consecuencias

- Al hacer clic en una tarjeta siempre hay un archivo o carpeta que seleccionar en el árbol (ver ADR-0005).
- Cualquier nueva categoría se añade en `src/lib/categories.js`, no con contadores locales.
- Código implicado: `runAnalysis()` en `server/analyze.mjs`, `src/lib/categories.js`, `src/features/guide/ProjectGuide.jsx`.
