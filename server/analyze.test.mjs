import { describe, expect, it } from "vitest";
import { analyzeFromData } from "./analyze.mjs";

function analyze(files, contents = {}) {
  return analyzeFromData(files, contents, "demo", "https://github.com/acme/demo");
}

const byTitle = (r, title) => r.nodes.find((n) => n.title === title);
const layerOf = (r, file) => r.nodes.find((n) => n.files.includes(file))?.layer;

describe("analizador", () => {
  it("toda tarjeta está respaldada por archivos reales del repositorio", () => {
    const files = ["README.md", "src/components/Button.tsx", "src/styles/tokens.css", "icons/a.svg", ".github/workflows/ci.yml"];
    const r = analyze(files);
    const known = new Set(files.flatMap((f) => f.split("/").map((_, i, p) => p.slice(0, i + 1).join("/"))));
    for (const n of r.nodes) {
      expect(n.files.length).toBeGreaterThan(0);
      for (const f of n.files) expect(known.has(f)).toBe(true);
    }
  });

  it("las hojas de estilo globales son tokens y los .module.css no", () => {
    const r = analyze(["src/styles.css", "src/Button.module.css", "src/components/Button.tsx"]);
    expect(layerOf(r, "src/styles.css")).toBe("tokens");
    expect(layerOf(r, "src/Button.module.css")).toBeUndefined();
  });

  it("IconButton es un componente, nunca un asset", () => {
    const r = analyze(["src/components/IconButton/IconButton.tsx", "src/components/IconButton/iconbutton.svg"]);
    expect(r.nodes.some((n) => n.layer === "icons" && n.files.some((f) => /iconbutton/i.test(f)))).toBe(false);
  });

  it("Assets incluye SVG e imágenes, pero no los de tests", () => {
    const r = analyze(["assets/logo.svg", "assets/hero.png", "src/__tests__/fixture.svg"]);
    const assets = r.nodes.filter((n) => n.layer === "icons");
    const files = assets.flatMap((n) => n.files);
    expect(files).toContain("assets/logo.svg");
    expect(files).toContain("assets/hero.png");
    expect(files).not.toContain("src/__tests__/fixture.svg");
  });

  it("Assets: solo los de la librería, no blog, landing, apps, tests ni stories (caso facebook/astryx)", () => {
    const r = analyze([
      "apps/docsite/public/blog/astryx-v0-7-0/cover.png",
      "apps/docsite/public/landing/hero/hero.webp",
      "apps/docsite/public/images/butter/1.png",
      "apps/storybook/stories/assets/samples/photo.jpg",
      "internal/vibe-tests/ideals/button.png",
      "internal/vibe-tests/fixtures/assets/a.svg",
      ".github/visual-baseline/shots/button.png",
      "packages/native/apple/Tests/AstryxTests/Resources/icon.png",
      "packages/cli/assets/templates/logo.svg",
      "packages/react/src/stories/assets/sample.png",
      "packages/react/src/icons/16/arrow.svg",
      "packages/react/src/icons/24/arrow.svg",
      "packages/react/src/logos/astryx.svg",
      "packages/react/src/illustrations/empty.svg",
    ]);
    const assets = r.nodes.filter((n) => n.layer === "icons");
    expect(assets.map((n) => n.sub).sort()).toEqual([
      "packages/react/src/icons",
      "packages/react/src/illustrations",
      "packages/react/src/logos",
    ]);
    expect(assets.find((n) => n.sub === "packages/react/src/icons").files).toHaveLength(3);
  });

  it("Assets: agrupa por la carpeta que contiene los archivos, no por el primer public/", () => {
    const r = analyze(["public/images/butter/1.png", "public/images/stone/1.png", "public/favicon.svg"]);
    const subs = r.nodes.filter((n) => n.layer === "icons").map((n) => n.sub).sort();
    expect(subs).toEqual(["public", "public/images/butter", "public/images/stone"]);
  });

  it("Assets: títulos únicos con contexto cuando el nombre de carpeta se repite", () => {
    const r = analyze(["packages/react/assets/a.svg", "packages/vue/assets/b.svg", "packages/react/src/icons/x.svg"]);
    const titles = r.nodes.filter((n) => n.layer === "icons").map((n) => n.title).sort();
    expect(titles).toEqual(["icons", "react · assets", "vue · assets"]);
  });

  it("agrupa calidad y gobernanza en bloques", () => {
    const r = analyze([
      ".github/workflows/ci.yml",
      ".github/CODEOWNERS",
      ".changeset/config.json",
      "eslint.config.js",
      ".stylelintrc.json",
      "vitest.config.js",
      "src/Button.test.tsx",
      "evals/answers.eval.ts",
      "chromatic.config.json",
      "scripts/build-tokens.js",
    ]);
    const groups = Object.fromEntries(r.nodes.filter((n) => n.layer === "quality").map((n) => [n.kind, n.files]));
    expect(groups.ci).toEqual([".github/workflows/ci.yml"]);
    expect(groups.governance).toEqual([".changeset/config.json", ".github/CODEOWNERS"]);
    expect(groups.lint).toEqual([".stylelintrc.json", "eslint.config.js"]);
    expect(groups.tests).toEqual(["src/Button.test.tsx", "vitest.config.js"]);
    expect(groups.evals).toEqual(["evals/answers.eval.ts"]);
    expect(groups.visual).toEqual(["chromatic.config.json"]);
    expect(groups.automation).toEqual(["scripts/build-tokens.js"]);
  });

  it("no muestra configuración genérica que no afecta al design system", () => {
    const r = analyze(["package.json", "tsconfig.json", "vite.config.js", "src/components/Button.tsx"]);
    for (const f of ["package.json", "tsconfig.json", "vite.config.js"]) expect(layerOf(r, f)).toBeUndefined();
  });

  it("Contexto: README raíz, reglas de IA, ADR agrupados y documentos de reglas; el resto va a Docs", () => {
    const files = [
      "README.md", "AGENTS.md", "packages/ui/AGENTS.md", ".cursorrules",
      "docs/adr/001-alcance.md", "docs/adr/002-tokens.md", "docs/adr/README.md",
      "docs/prop-map.md", "docs/accesibilidad.md", "docs/site/componentes/button.md", "docs/tokens.md",
    ];
    const r = analyze(files);
    for (const f of ["README.md", "AGENTS.md", ".cursorrules", "docs/adr/001-alcance.md", "docs/prop-map.md", "docs/accesibilidad.md"]) {
      expect(layerOf(r, f), f).toBe("context");
    }
    for (const f of ["docs/site/componentes/button.md", "docs/tokens.md", "docs/adr/README.md"]) expect(layerOf(r, f), f).toBe("docs");
    expect(byTitle(r, "ADR").files).toEqual(["docs/adr/001-alcance.md", "docs/adr/002-tokens.md"]);
    expect(r.nodes.find((n) => n.tag === "rule").title).toBe("AGENTS & .CURSORRULES");
    expect(r.layers.map((l) => l.label)).toEqual(["Context", "Docs"]);
  });

  it("fusiona AGENTS.md y CLAUDE.md en una sola tarjeta de reglas", () => {
    const r = analyze(["AGENTS.md", "CLAUDE.md"]);
    const rules = r.nodes.filter((n) => n.tag === "rule");
    expect(rules).toHaveLength(1);
    expect(rules[0].files).toEqual(["AGENTS.md", "CLAUDE.md"]);
  });

  it("nunca acepta un registro de paquetes como documentación oficial", () => {
    const pkg = JSON.stringify({ name: "@acme/ui", homepage: "https://www.npmjs.com/package/@acme/ui" });
    const r = analyze(["package.json"], { "package.json": pkg });
    expect(JSON.stringify(r.iconAnalysis)).not.toMatch(/npmjs/);
  });

  it("los ids de los nodos son estables", () => {
    const files = ["src/components/Button.tsx", "src/components/Card.tsx", "tokens.json"];
    expect(analyze(files).nodes.map((n) => n.id)).toEqual(analyze(files).nodes.map((n) => n.id));
  });
});
