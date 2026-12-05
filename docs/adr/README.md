# Architecture Decision Records (ADR)

Cada ADR recoge **una decisión** de Code Repo: el contexto, la opción elegida, las alternativas descartadas y sus consecuencias. Las reglas de detalle viven en otros sitios:

| Tipo de regla | Dónde vive |
|---|---|
| Decisiones de arquitectura y producto | `docs/adr/` (esta carpeta) |
| Reglas visuales | Tokens (`src/index.css`, `src/lib/tokens.js`) y componentes (`src/components/ui/`), protegidos por tests |
| Clasificación y detección de cada parte del design system | [`contracts/`](../../contracts/) |
| Cómo funciona el producto, paso a paso | [`docs/como-funciona.md`](../como-funciona.md) |
| Normas de trabajo para agentes | [`AGENTS.md`](../../AGENTS.md) |

## Índice

| ADR | Decisión | Estado |
|---|---|---|
| [0001](0001-stack-react-tailwind-shadcn.md) | Interfaz con React, Tailwind CSS y shadcn/ui | Aceptada |
| [0002](0002-privacidad-analisis-efimero.md) | Análisis en memoria y token solo en el navegador | Aceptada |
| [0003](0003-repositorio-fuente-de-verdad.md) | El repositorio es la fuente de verdad del mapa | Aceptada |
| [0004](0004-deteccion-por-orden-de-lectura.md) | Detección por orden de lectura: README → reglas de IA → contratos | Aceptada |
| [0005](0005-seleccion-compartida.md) | Selección compartida entre árbol, canvas, inspector y guía | Aceptada |
| [0006](0006-busqueda-literal.md) | Buscador del árbol literal, sin búsqueda semántica | Aceptada |
| [0007](0007-bilinguismo-es-en.md) | Interfaz solo en español e inglés | Aceptada |
| [0008](0008-reglas-visuales-en-tokens.md) | Las reglas visuales viven en tokens y componentes, no en documentos | Aceptada |
| [0009](0009-solo-lo-que-afecta-al-design-system.md) | El mapa solo muestra lo que afecta al design system | Aceptada |
| [0010](0010-vista-previa-sin-ejecutar-codigo.md) | Vista previa de PDF y componentes sin ejecutar código del repositorio | Aceptada |
| [0011](0011-carril-contexto.md) | Carril Contexto separado de Docs | Aceptada |
| [0012](0012-assets-solo-de-la-libreria.md) | Assets: solo los de la librería | Aceptada |

## Cómo añadir un ADR

1. Copia la estructura de cualquier ADR existente (formato [MADR](https://adr.github.io/madr/) simplificado).
2. Numera con el siguiente número libre y un nombre corto en minúsculas.
3. Añádelo a este índice y, si crea un invariante, enlázalo desde la sección "Invariantes" de `AGENTS.md`.
4. Un ADR no se borra: si una decisión cambia, se crea uno nuevo y el antiguo pasa a estado "Sustituida por ADR-XXXX".
