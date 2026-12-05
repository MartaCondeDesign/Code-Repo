# Design Repo — reglas de diseño

## Tipografía

- La interfaz utiliza Inter como tipografía principal.
- El código utiliza la familia monoespaciada definida en `--font-code`.
- Cuando la persona activa la ayuda de lectura, el contenido de interfaz utiliza OpenDyslexic; el código conserva su tipografía monoespaciada.
- El tamaño de lectura personalizado debe provocar wrap y crecimiento de los contenedores, nunca solapamiento ni texto oculto.

## Etiquetas grises pequeñas

Las etiquetas que nombran una capa, sección o tipo de contenido forman una sola categoría visual. Incluye, entre otras:

- `REPOSITORY`
- `VISUAL MAP`
- `FOUNDATIONS`
- `WHAT IT IS`
- `WHAT IT DOES`
- `CODE FILE`
- `RELATED TO`
- `PROJECT GUIDE`

Todas deben usar el estándar centralizado en `src/index.css` (utilidad Tailwind `meta-label`):

| Propiedad | Valor |
| --- | --- |
| Tamaño | `10px` |
| Peso | `800` |
| Interletrado | `1px` |
| Altura de línea | `1.25` |
| Color | `#6b7280` |
| Caja | Mayúsculas |

Los valores se almacenan en las variables `--meta-label-*`. No deben duplicarse ni alterarse de forma independiente en un componente.

## Botones

### Botón primario
El botón de acción principal (Mapear repositorio) usa fondo azul sólido `#2563eb` con texto blanco. Componente `Button` (variante por defecto) de `src/components/ui/button.jsx`.

### Botón secundario
Los botones secundarios de acción auxiliar (Guide, Explícamelo de otra manera) tienen:

| Propiedad | Valor |
| --- | --- |
| Fondo | `#fff` |
| Borde | `1px solid #bfdbfe` (azul claro) |
| Texto | `#1d4ed8` |
| Hover borde | `#2563eb` |
| Hover fondo | `#eaf2ff` |

Ambos botones deben ser visualmente idénticos. No usar borde azul saturado en botones secundarios. Componente `Button` con `variant="secondary"`.

## Paneles redimensionables

Los paneles del workspace (árbol de repositorio y panel inspector) son redimensionables. Las barras de redimensionado son funcionales pero **no muestran ningún indicador visual** en estado de reposo. Solo cambia el cursor a `col-resize` al posicionarse sobre ellas.

## Comportamiento responsive

- Todo texto de interfaz debe poder hacer wrap dentro de su contenedor.
- Una traducción más larga puede aumentar la altura de su contenedor, pero no cambiar la tipografía ni desplazar otros controles fuera de la pantalla.
- Los paneles deben mantener scroll vertical cuando el contenido supera la altura disponible.
- Los bloques de código usan `pre-wrap` y nunca generan scroll horizontal.

## Iconos

- Sin emojis en la interfaz: todos los iconos son vectoriales SVG (librería `lucide-react`).
- El icono de llave del buscador (SVG, nunca el emoji) solo aparece si hay un token guardado o el repositorio lo necesita. Ver [ADR-0002](docs/adr/0002-privacidad-analisis-efimero.md).

## Canvas (mapa visual)

| Elemento | Regla |
| --- | --- |
| Carriles (`lane`) | Siempre `zIndex: -1`, para que tarjetas y conexiones queden por encima. |
| Rejilla | Layout fijo con espaciado vertical amplio: `ROW_GAP = 96px` (`src/features/canvas/layout.js`). |
| Conexiones (`edges`) | Siempre al 100% de opacidad. Nunca se atenúan al interactuar; la conexión activa solo se engrosa y se anima. |
| Etiquetas de conexión | Fondo opaco y sólido `var(--edge-label-bg)` (`#ffffff`), para que la línea no cruce por detrás del texto. |
| Etiquetas al mismo destino | Se apilan verticalmente con un desplazamiento incremental de `18px` en `labelOffsetY`. Nunca se solapan. |
| Controles de zoom | Esquinas redondeadas (`--radius-lg`) y borde del tema. |

Implementación: `src/features/canvas/MapCanvas.jsx` y `src/features/canvas/nodes.jsx`.

## Pantalla de carga

Las dos líneas del texto de carga ("Leyendo la estructura…" y "dame unos segundos…") usan exactamente:

| Propiedad | Valor |
| --- | --- |
| Tamaño | `14px` |
| Peso | `400` (regular) |
| Color | `#000000` |

No se permiten negritas ni grises. Implementación: `LoadingOverlay` en `src/features/canvas/MapCanvas.jsx`.

## Tooltips

- Un tooltip nunca puede salirse ni quedar recortado por los bordes de la ventana.
- Se recolocan o invierten su orientación automáticamente cerca de esquinas y bordes (botón flotante de la guía, botones del inspector, controles de cabecera).
- Margen de seguridad mínimo con el borde: `10px` (`collisionPadding` por defecto en `src/components/ui/tooltip.jsx`).

## Panel inspector (derecha)

### Contenido
- Explicación de qué es y qué contiene el archivo, lenguaje, extensión y líneas de código.
- Los archivos Markdown (`.md`) muestran su título principal y su primer párrafo, leídos del propio archivo.
- Previsualización visual obligatoria para imágenes (`.png`, `.jpg`, `.gif`, `.webp`, `.ico`), SVG, PDF y componentes de interfaz (`.jsx`, `.tsx`, `.vue`, `.svelte`).
  - **Estado actual:** imágenes y SVG implementados (`VisualPreview` en `src/features/inspector/Inspector.jsx`). PDF y componentes, pendientes: hoy muestran solo el visor de código.

### Divisores y espaciado

| Situación | Espacio |
| --- | --- |
| Entre un divisor y el contenido adyacente | `24px` |
| Entre el texto descriptivo de una sección ("QUÉ ES") y sus bloques | `16px` |
| Entre bloques adyacentes (cuadrícula de detalles y visor de código) | `8px` |

Nunca puede haber dos divisores seguidos sin contenido entre ellos.

## Cabecera

- El desplegable de sistemas de diseño muestra 25 repositorios de código abierto populares, solo con su nombre.
- Las búsquedas que terminan bien se guardan como recientes en `localStorage`: máximo 4, de la más reciente a la más antigua, en la parte superior del desplegable.
