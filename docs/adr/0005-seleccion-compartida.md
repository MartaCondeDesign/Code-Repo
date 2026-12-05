# ADR-0005 · Selección compartida entre árbol, canvas, inspector y guía

- **Estado:** Aceptada
- **Recoge las reglas:** 3, 16, 17, 22 (numeración anterior de AGENTS.md)

## Contexto

Code Repo muestra la misma información en cuatro sitios: el árbol de archivos (izquierda), el canvas (centro), el inspector (derecha) y la guía del proyecto. Cuando cada zona guardaba su propia selección, era fácil acabar con el canvas señalando un archivo y el árbol otro.

## Decisión

Una única fuente de estado, `src/state/map-store.jsx` (`MapProvider` / `useMap()`), guarda la **selección** (nodo, ruta, carpeta o archivo) y la **categoría activa**. Todas las zonas leen y escriben ahí:

1. **Clic en una tarjeta del canvas:** selecciona su archivo en el árbol (expandiendo las carpetas necesarias y haciendo scroll hasta él) y abre el inspector con sus detalles.
2. **Clic en un archivo o carpeta del árbol:** lo ilumina en el canvas si pertenece a una tarjeta y abre el inspector.
3. **Clic en un resultado de búsqueda del árbol:** limpia el buscador, vuelve a la vista de árbol y posiciona e ilumina el archivo en el árbol y en el canvas.
4. **Clic en una card de métricas de la guía:** activa la categoría; se iluminan sus tarjetas en el canvas y sus archivos en el árbol con un borde lateral azul. Un segundo clic la desactiva.

## Alternativas descartadas

- **Estado local en cada zona con eventos entre ellas:** fue la causa de las desincronizaciones.
- **Librería de estado externa (Redux, Zustand):** innecesaria para este tamaño; `useReducer` + contexto basta.

## Consecuencias

- Una zona nueva que muestre archivos o nodos debe usar `useMap()` y no guardar su propia selección.
- Los filtros laterales, los nodos visibles y las conexiones del grafo se derivan del mismo estado y no pueden divergir.
