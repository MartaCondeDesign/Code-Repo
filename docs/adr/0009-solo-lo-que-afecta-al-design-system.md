# ADR-0009 · El mapa solo muestra lo que afecta al design system

- **Estado:** Aceptada
- **Fecha:** 2026-12-05

## Contexto

El mapa tenía dos carriles genéricos, "Scripts & Tooling" y "Config & Infra", que mostraban archivos como `package.json`, `tsconfig.json` o `vite.config.js`. No ayudan a entender un design system y ocupaban espacio. A la vez faltaba lo que sí importa para mantenerlo: los checks de CI, los tests de componentes, los lints de estilos y tokens, la regresión visual, los evals de IA y las reglas de gobernanza (quién revisa, cómo se versiona). Las imágenes (PNG, JPG…) tampoco aparecían en Assets.

## Decisión

1. **Bloques del mapa:** Reglas y documentación, Tokens, Assets, Componentes, Stories y **Calidad y gobernanza**. Desaparecen "Scripts & Tooling" y "Config & Infra".
2. **Calidad y gobernanza** agrupa los archivos en siete tarjetas como máximo: CI checks, Evals, Visual & a11y checks, Governance, Lints, Tests y DS automations (generación de tokens o iconos, Figma Code Connect). Detalle en [`contracts/detect-quality.md`](../../contracts/detect-quality.md).
3. **Assets** incluye SVG e imágenes (`.png`, `.jpg`, `.gif`, `.webp`, `.avif`), agrupados por carpeta. *Acotado por [ADR-0012](0012-assets-solo-de-la-libreria.md): solo los de la librería.*
4. La guía tiene una card más, **Calidad y gobernanza**, que cuenta esas tarjetas e ilumina sus archivos.

## Alternativas descartadas

- **Una tarjeta por archivo de test o de lint:** en repositorios grandes serían cientos de tarjetas; agrupar por tipo cuenta mejor la historia ("este sistema tiene CI, tests, lints y Chromatic").
- **Mantener la configuración genérica en un carril aparte:** sigue siendo información para quien programa, no para quien diseña.

## Consecuencias

- `package.json` sigue leyéndose (librerías, documentación oficial, monorepo), pero no se dibuja como tarjeta.
- Los tests de `server/analyze.test.mjs` protegen la clasificación.
