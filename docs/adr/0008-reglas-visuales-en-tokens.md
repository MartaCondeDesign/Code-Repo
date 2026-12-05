# ADR-0008 · Las reglas visuales viven en tokens y componentes, no en documentos

- **Estado:** Aceptada
- **Fecha:** 2026-12-05
- **Sustituye a:** `design.md` y las reglas visuales de AGENTS.md (antes 4–8, 13, 25, 34, 40–42)

## Contexto

Las reglas visuales estaban escritas en prosa (`design.md` y AGENTS.md): "las etiquetas de conexión se apilan cada 18px", "el texto de carga es de 14px, regular y negro", "los tooltips nunca a menos de 10px del borde"… La prosa se desincronizaba del código: tras la reescritura, varias reglas citaban clases que ya no existían (`.loading-overlay`, `var(--paper)`) y otras se habían roto sin que nadie lo notara, como la opacidad de las conexiones.

## Decisión

Una regla visual se expresa como:

1. **Un token** en `src/index.css` (valores de estilo: color, tipografía, espaciado, texto de carga) o en `src/lib/tokens.js` (valores numéricos que necesitan React Flow o Radix: `zIndex` de carriles, `rowGap`, apilado de etiquetas, opacidad de conexiones, margen de tooltips).
2. **Un componente** de `src/components/ui/` (shadcn) que ya incorpora la regla: botones primario y secundario, divisor de paneles sin línea en reposo, tooltips que se recolocan.
3. **Un test** que la protege cuando la regla es un invariante (`src/lib/tokens.test.js`, `src/features/canvas/flow.test.js`).

No se escriben valores sueltos en las pantallas (`text-[11px]`, `#2563eb`, `my-6`): se usa el token o se crea uno.

## Alternativas descartadas

- **Mantener `design.md`:** documentación que nadie ejecuta y que se queda desactualizada.
- **Solo tokens, sin tests:** los tokens evitan valores sueltos, pero no impiden que alguien cambie un token clave (por ejemplo, la opacidad de las conexiones).

## Consecuencias

- Un token nuevo de Tailwind (`text-*`, espaciado) debe registrarse en `cn()` (`src/lib/utils.js`) para que no se pierda al combinar clases.
- El comentario junto a cada token explica la regla; ese es su sitio de documentación.
- `npm test` forma parte del flujo de trabajo (AGENTS.md).
