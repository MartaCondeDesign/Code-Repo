import { describe, expect, it } from "vitest";
import { CANVAS, TOOLTIP, edgeLabelOffsetY } from "./tokens.js";

describe("tokens del canvas", () => {
  it("los carriles quedan por debajo de tarjetas y conexiones", () => {
    expect(CANVAS.laneZIndex).toBe(-1);
  });

  it("las filas usan un espaciado vertical amplio", () => {
    expect(CANVAS.rowGap).toBe(96);
  });

  it("las conexiones se ven siempre al 100%", () => {
    expect(CANVAS.edgeOpacity).toBe(1);
  });

  it("las etiquetas que llegan al mismo destino se apilan cada 18px", () => {
    expect(edgeLabelOffsetY(1) - edgeLabelOffsetY(0)).toBe(-18);
    expect(edgeLabelOffsetY(2) - edgeLabelOffsetY(1)).toBe(-18);
  });
});

describe("tokens de tooltips", () => {
  it("mantienen al menos 10px con el borde de la ventana", () => {
    expect(TOOLTIP.collisionPadding).toBeGreaterThanOrEqual(10);
  });
});
