import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [solid({ solid: { generate: "dom" } })],
  build: {
    outDir: "../dist-examples",
    emptyOutDir: true
  }
});
