import { describe, expect, it } from "vitest";
import { CATEGORIES, countCategories, resolveCategory } from "./categories.js";
import { DEMO_MAP } from "./demo-map.js";

const node = (id, layer, tag, files = [`${id}.js`]) => ({ id, layer, tag, files });

describe("cards de métricas", () => {
  it("cada card cuenta exactamente las tarjetas de su categoría en el canvas", () => {
    const data = {
      nodes: [
        node("button", "components", "component"),
        node("card", "components", "component"),
        node("colors", "tokens", "token"),
        node("icons", "icons", "asset", ["icons", "icons/a.svg"]),
        node("ci", "quality", "quality", [".github/workflows/ci.yml"]),
        node("readme", "context", "doc"),
      ],
    };
    const counts = Object.fromEntries(countCategories(data).map((c) => [c.id, c.count]));
    expect(counts).toEqual({ components: 2, tokens: 1, documentation: 1, assets: 1, quality: 1 });
  });

  it("el número de la card coincide con los nodos que ilumina", () => {
    for (const c of countCategories(DEMO_MAP)) {
      expect(resolveCategory(DEMO_MAP.nodes, c.id).nodeIds.size).toBe(c.count);
    }
  });

  it("una tarjeta pertenece como mucho a una categoría", () => {
    for (const n of DEMO_MAP.nodes) {
      expect(CATEGORIES.filter((c) => c.matches(n)).length).toBeLessThanOrEqual(1);
    }
  });

  it("marca el total con + cuando el repositorio supera el límite", () => {
    const [components] = countCategories({ nodes: [], componentsCapped: true });
    expect(components.capped).toBe(true);
  });
});
