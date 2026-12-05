/**
 * Tokens numéricos que necesita JavaScript (React Flow y Radix trabajan con
 * números, no con variables CSS). Los tokens visuales están en src/index.css.
 * Los tests de src/lib/tokens.test.js protegen estos valores.
 */

export const CANVAS = Object.freeze({
  /** Los carriles quedan siempre por debajo de tarjetas y conexiones. */
  laneZIndex: -1,
  /** Espaciado vertical entre filas de tarjetas, para que no se solapen textos ni etiquetas. */
  rowGap: 96,
  /** Distancia de la primera etiqueta de conexión sobre el nodo de destino. */
  edgeLabelOffset: 14,
  /** Desplazamiento entre etiquetas que llegan al mismo destino. */
  edgeLabelStack: 18,
  /** Opacidad de las conexiones: siempre completa. */
  edgeOpacity: 1,
});

export const TOOLTIP = Object.freeze({
  /** Margen mínimo entre un tooltip y el borde de la ventana. */
  collisionPadding: 10,
});

/** Posición vertical de la etiqueta número `index` que llega a un mismo destino. */
export function edgeLabelOffsetY(index) {
  return -CANVAS.edgeLabelOffset - index * CANVAS.edgeLabelStack;
}
