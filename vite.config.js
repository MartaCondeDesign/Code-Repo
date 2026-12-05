import path from "node:path";
import { spawn } from "node:child_process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function analyzerServer() {
  let proc = null;
  return {
    name: "analyzer-server",
    configureServer(server) {
      proc = spawn("node", ["server/index.mjs"], { stdio: "inherit", env: { ...process.env, PORT: "4314" } });
      server.httpServer?.on("close", () => proc?.kill());
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), analyzerServer()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  base: "/",
  build: { outDir: "dist" },
  server: {
    port: 4311,
    proxy: { "/api": "http://localhost:4314" },
  },
});
