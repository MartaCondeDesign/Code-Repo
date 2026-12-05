# Detect Quality & Governance

## Objetivo

Encontrar **cómo se mantiene** el design system: qué comprueba cada cambio, quién lo revisa y qué se automatiza. Responde a la pregunta:

**¿Qué protege a este design system de romperse o de desviarse?**

Implementación: `collectQuality()` y `qualityNode()` en `server/analyze.mjs`. En el canvas es el carril `quality` ("Quality & Governance") y en la guía la card "Calidad y gobernanza".

---

## Grupos

Cada archivo entra en el **primer** grupo que coincide, en este orden. Cada grupo es una sola tarjeta en el canvas con todos sus archivos (máximo 200 por tarjeta).

| Orden | Grupo | Señales de archivo |
|---|---|---|
| 1 | **CI checks** | `.github/workflows/*.yml`, `.gitlab-ci.yml`, `.circleci/config.yml`, `azure-pipelines.yml`, `bitbucket-pipelines.yml`, `Jenkinsfile` |
| 2 | **Evals** | carpetas `eval/` o `evals/`, `*.eval.ts`, `*.evals.yml`, `promptfooconfig.yaml` |
| 3 | **Visual & a11y checks** | `chromatic.config.json`, `.percy.yml`, `backstop.json`, `lostpixel.config.*`, `.loki*`, `.lighthouserc*`, `.pa11yci*`, `.storybook/test-runner.*`, `*.a11y.test.*`, `*.visual.test.*` |
| 4 | **Governance** | `CODEOWNERS`, `.changeset/config.json`, plantillas de PR e issues en `.github/`, `dependabot.yml`, `renovate.json`, `dangerfile.*`, `.husky/*`, `lefthook.yml`, `lint-staged`, `.releaserc*`, `release-please-config.json` |
| 5 | **Lints** | ESLint, Stylelint, Prettier, Biome, Commitlint, Markdownlint, Oxlint (archivos de configuración) |
| 6 | **Tests** | `vitest.config.*`, `jest.config.*`, `playwright.config.*`, `cypress.config.*`, `karma.config.*` y archivos `*.test.*`, `*.spec.*` o dentro de `__tests__/` y `e2e/` |
| 7 | **DS automations** | configuración de Style Dictionary (`style-dictionary.config.*`, `sd.config.*`), Figma Code Connect (`figma.config.json`, `*.figma.tsx`) y scripts en `scripts/`, `tools/`, `generators/`, `tasks/`… cuya ruta habla de tokens, iconos, SVG, Figma, temas, color, fuentes o estilos |

## Exclusiones

- `node_modules/`, `dist/`, `build/`, `coverage/`, fixtures y ejemplos.
- Configuración genérica que no afecta al design system: `package.json`, `tsconfig.json`, `vite.config.*` y scripts que no tratan tokens, iconos, estilos o Figma. No aparecen en el canvas.

## Conexiones

Si un archivo de este bloque importa una pieza del sistema (por ejemplo, un test que importa `Button`), el canvas dibuja una conexión con el verbo **checks**.

## Reglas de producto

1. Un grupo sin archivos no se dibuja.
2. La card "Calidad y gobernanza" cuenta grupos (tarjetas), igual que el resto de cards cuentan tarjetas ([ADR-0003](../docs/adr/0003-repositorio-fuente-de-verdad.md)).
3. Los tests de `server/analyze.test.mjs` protegen esta clasificación.
