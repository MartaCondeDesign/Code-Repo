# ADR-0004 · Detección por orden de lectura: README → reglas de IA → contratos

- **Estado:** Aceptada
- **Recoge las reglas:** 24, 28, 33, 36, 42 (numeración anterior de AGENTS.md)

## Contexto

Cada repositorio organiza su design system de forma distinta: monorepos con decenas de paquetes, librerías de un solo paquete, carpetas `docs/` o webs externas. Las heurísticas de nombres de archivo aciertan a menudo, pero fallan cuando el propio repositorio ya explica cómo está organizado. Lo que el equipo escribe sobre su repositorio es más fiable que cualquier deducción.

## Decisión

El analizador sigue siempre este orden para cada elemento (componentes, tokens, assets, iconos, documentación, Storybook, librerías):

1. **README.md raíz.** Propósito, estructura, enlaces, librería de iconos, web de documentación, Storybook.
2. **Archivo de reglas de IA** del repositorio (primera coincidencia): `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.windsurfrules`, `.github/copilot-instructions.md`, `.clinerules`, `GEMINI.md`, `CODEX.md`, `.devin/instructions.md`, `CONVENTIONS.md`, `AI_RULES.md`, `.rules`…
3. **Contratos heurísticos** de `contracts/detect-*.md`, solo para lo que no se haya resuelto en los pasos 1 y 2.

Además:

- **Monorepos primero.** Antes de los contratos se detecta la estructura del workspace (lockfile → gestor de paquetes; `pnpm-workspace.yaml` / `workspaces` / `lerna.json` → paquetes; `nx.json` / `turbo.json` → orquestadores) y se elige el paquete del design system por nombre y número de archivos de interfaz.
- **El inventario manda sobre los archivos.** El número de componentes sale del inventario oficial (barrel files, registries, `exports` de `package.json`) del contrato `detect-component-inventory.md`; después `detect-components.md` localiza dónde está construido cada uno.
- **Documentación oficial solo de fuentes válidas.** Nunca se aceptan registros de paquetes (`npmjs.com`, `yarnpkg.com`, `pypi.org`, `crates.io`, `rubygems.org`…) ni dominios excluidos (`fast.design`) como documentación oficial.

## Alternativas descartadas

- **Solo heurísticas:** fallaban en repositorios con estructura propia y producían falsos positivos (tests o configs contados como tokens).
- **Pedir a un modelo de IA que clasifique el repositorio:** más caro, no reproducible y obliga a enviar código a un servicio externo (en conflicto con ADR-0002).

## Consecuencias

- Los contratos de `contracts/` documentan la parte heurística; si un contrato cambia, hay que actualizar `server/analyze.mjs` y `api/analyze.js` (ambos usan `runAnalysis()`).
- Ver el recorrido completo en [`docs/como-funciona.md`](../como-funciona.md).
