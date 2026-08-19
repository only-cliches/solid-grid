import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { fileURLToPath } from "node:url";

const base = process.env.PAGES_BASE ?? "/";

export default defineConfig({
  base,
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [solid({ solid: { generate: "dom" } })],
  build: {
    outDir: "../dist-landing",
    emptyOutDir: true
  }
});
