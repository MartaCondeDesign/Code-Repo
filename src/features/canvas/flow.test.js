import { describe, expect, it } from "vitest";
import { DEMO_MAP } from "@/lib/demo-map.js";
import { buildFlowEdges, buildFlowNodes } from "./flow.js";
import { buildLayout } from "./layout.js";

describe("canvas", () => {
  const { lanes, nodes: chips } = buildLayout(DEMO_MAP, "es");

  it("todos los carriles tienen zIndex -1", () => {
    const lanesOut = buildFlowNodes({ lanes, chips }).filter((n) => n.type === "lane");
    expect(lanesOut.length).toBeGreaterThan(0);
    for (const lane of lanesOut) expect(lane.zIndex).toBe(-1);
  });

  it("las conexiones están al 100% de opacidad, también al seleccionar", () => {
    const target = DEMO_MAP.edges[0].target;
    const edges = buildFlowEdges(DEMO_MAP.edges, { relatedIds: new Set([target]) });
    for (const e of edges) expect(e.style.opacity).toBe(1);
  });

  it("las etiquetas hacia el mismo destino no se solapan", () => {
    const edges = buildFlowEdges([
      { id: "a", source: "x", target: "t", verb: "uses" },
      { id: "b", source: "y", target: "t", verb: "imports" },
      { id: "c", source: "z", target: "t", verb: "defines" },
    ]);
    const offsets = edges.map((e) => e.data.labelOffsetY);
    expect(new Set(offsets).size).toBe(3);
  });

  it("los ids de los nodos son estables entre renders", () => {
    const a = buildFlowNodes({ lanes, chips }).map((n) => n.id);
    const b = buildFlowNodes({ lanes, chips }).map((n) => n.id);
    expect(a).toEqual(b);
  });
});
