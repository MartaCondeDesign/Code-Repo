# ADR-0007 · Interfaz solo en español e inglés

- **Estado:** Aceptada
- **Recoge las reglas:** 2, 9 (numeración anterior de AGENTS.md)

## Contexto

Code Repo llegó a ofrecer un selector con unos 70 idiomas, pero los textos solo existían en español e inglés: al elegir cualquier otro idioma la aplicación se rompía.

## Decisión

- La interfaz es **estrictamente bilingüe: español e inglés**.
- Todo texto visible se registra en ambos idiomas, en `STRINGS` de `src/lib/i18n.jsx` o con `tr(es, en)` de `useI18n()`.
- Todos los archivos y carpetas del árbol tienen una explicación en ambos idiomas en el inspector (`src/lib/file-descriptions.js`, `src/lib/explanations.js`).
- El analizador devuelve los textos de nodos y capas en los dos idiomas (`what` / `what_en`, `sub` / `sub_en`…).

## Alternativas descartadas

- **Traducción automática a más idiomas:** calidad irregular y textos de diseño difíciles de revisar.

## Consecuencias

- Los contenedores deben admitir textos largos sin desbordar (los textos en español suelen ser más largos).
- Añadir un tercer idioma requiere un ADR nuevo.
