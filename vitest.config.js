import path from "node:path";
import { defineConfig } from "vitest/config";

// Config propia para tests: sin el plugin que arranca el servidor de análisis.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: { include: ["src/**/*.test.{js,jsx}", "server/**/*.test.mjs"] },
});
