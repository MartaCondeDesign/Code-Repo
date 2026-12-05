# Sección Información de la guía del proyecto

## Objetivo

Definir qué aparece en la sección **Información** de la guía del proyecto (Project Guide) y cómo se evita mostrar datos inventados o duplicados. Implementación: `buildDesignSummary()` en `src/lib/design-summary.js`.

Reglas que vivían en AGENTS.md (antes 11, 15, 30 y 31).

---

## Reglas

1. **Categorías condicionales.** Las categorías de librerías (Componentes, Tokens, Iconos, Animaciones, Gráficos, Tablas/Filtros, Otros/Frameworks) solo se dibujan si se detectan dependencias reales de esa categoría en los archivos analizados (`package.json`, `README.md`, `discovery.md`, `Gemfile`…). Nunca se inventan valores genéricos.
2. **Sin duplicados.** Cada tecnología aparece en una sola categoría (Tailwind CSS no puede estar a la vez en Tokens y en Otros/Frameworks). Solo hay una entrada de documentación: `Documentación: Ver documentación` (ver [`detect-official-documentation.md`](detect-official-documentation.md)).
3. **Assets externos aquí, internos en la card.** Ver [`detect-assets.md`](detect-assets.md).
4. **Storybook nunca es framework.** Ver [`detect-storybook.md`](detect-storybook.md).
5. **Monorepo.** Si se detecta un workspace, se muestra el gestor de paquetes, los orquestadores y el paquete del design system.
6. **Reglas de IA unificadas.** Si en el repositorio analizado coexisten `AGENTS.md` (o `agent.md`) y `CLAUDE.md`, el analizador los agrupa en una única tarjeta de reglas en el canvas.
