# ADR-0011 · Carril Contexto separado de Docs

- **Estado:** Aceptada
- **Fecha:** 2026-12-05
- **Modifica:** el bloque "Reglas y documentación" de [ADR-0009](0009-solo-lo-que-afecta-al-design-system.md)

## Contexto

El carril "Rules & Docs" mezclaba dos cosas distintas: lo que hay que leer **antes** de tocar el sistema (README, reglas para agentes de IA, decisiones de arquitectura, reglas de props o de accesibilidad) y la documentación que el sistema **produce** para quien lo usa (páginas de componentes, guías de tokens). En repositorios grandes, las decenas de páginas de documentación tapaban las reglas.

La referencia es el mapa de arquitectura de Faro DS, que separa "Instrucciones y contexto" de "Documentación y salida".

## Decisión

1. **Carril Context** (el primero del mapa): `README.md` raíz, archivos de reglas de IA (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`, `.windsurfrules`, `.clinerules`, `.github/copilot-instructions.md`, `.cursor/rules/*.mdc`) fusionados en una tarjeta, los ADR en **una sola tarjeta** (`docs/adr/`, `adrs/`, `decisions/`), documentos de reglas (`prop-map`, `accesibilidad`/`accessibility`, `audit`, `conventions`, `guidelines`, `principles`, `contributing`, `glossary`) y skills de `.claude/skills/`.
2. **Carril Docs**: el resto de documentación (`docs/`, READMEs de paquetes y carpetas).
3. **Components** sustituye a "UI components" en el mapa de ejemplo, igual que en el análisis.
4. Conexiones: lo que sale de Contexto es **orchestrates**; lo que sale de Docs, **documents**.
5. La card **Documentación** de la guía sigue contando las tarjetas de los dos carriles.

## Consecuencias

- Las reglas y decisiones quedan arriba y visibles aunque el repositorio tenga cientos de páginas de documentación.
- Clasificación en `server/analyze.mjs` (`isRuleFile`, `isAdrFile`, `isContextDoc`), protegida por `server/analyze.test.mjs`.
