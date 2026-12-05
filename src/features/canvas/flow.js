import { MarkerType } from "@xyflow/react";
import { CANVAS, edgeLabelOffsetY } from "@/lib/tokens.js";

const FALLBACK_COLOR = "#a78bfa";

/** Nodos de React Flow: carriles por debajo (zIndex -1) y tarjetas encima. */
export function buildFlowNodes({ lanes, chips, relatedIds = new Set(), categoryNodeIds = new Set() }) {
  const laneColor = Object.fromEntries(lanes.map((l) => [l.id, l.color]));
  const hasFocus = relatedIds.size > 0 || categoryNodeIds.size > 0;
  return [
    ...lanes.map((lane) => ({
      id: `lane-${lane.id}`,
      type: "lane",
      position: { x: 0, y: lane.top },
      width: lane.width,
      height: lane.height,
      data: lane,
      selectable: false,
      draggable: false,
      focusable: false,
      zIndex: CANVAS.laneZIndex,
    })),
    ...chips.map((node) => {
      const selected = relatedIds.has(node.id) || categoryNodeIds.has(node.id);
      return {
        ...node,
        draggable: false,
        data: { ...node.data, color: laneColor[node.data.layer] || FALLBACK_COLOR, selected, dimmed: hasFocus && !selected },
      };
    }),
  ];
}

/**
 * Conexiones de React Flow. Siempre al 100% de opacidad; las activas solo
 * engordan y se animan. Las etiquetas que llegan a un mismo destino se apilan.
 */
export function buildFlowEdges(edges = [], { relatedIds = new Set(), categoryNodeIds = new Set() } = {}) {
  const perTarget = {};
  const seenLabel = new Set();
  return edges.map((edge) => {
    const active = relatedIds.has(edge.source) || relatedIds.has(edge.target) || categoryNodeIds.has(edge.source) || categoryNodeIds.has(edge.target);
    const index = (perTarget[edge.target] = (perTarget[edge.target] ?? -1) + 1);
    const labelKey = `${edge.target}|${edge.verb}`;
    const hideLabel = seenLabel.has(labelKey);
    seenLabel.add(labelKey);
    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: "labeled",
      animated: active,
      data: { color: edge.color, verb: edge.verb, labelOffsetY: edgeLabelOffsetY(index), hideLabel },
      markerEnd: { type: MarkerType.ArrowClosed, color: edge.color, width: 16, height: 16 },
      style: { stroke: edge.color, strokeWidth: active ? 2.8 : 1.5, opacity: CANVAS.edgeOpacity },
    };
  });
}
