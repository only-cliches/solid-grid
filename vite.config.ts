import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid({ solid: { generate: "dom" } })],
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        core: "src/core-entry.ts"
      },
      name: "SolidSnap",
      formats: ["es", "cjs"],
      fileName: (format, entryName) => {
        const extension = format === "es" ? "js" : "cjs";
        return entryName === "index" ? `solid-snap.${extension}` : `${entryName}.${extension}`;
      }
    },
    rollupOptions: {
      external: ["solid-js", "solid-js/web", "interactjs"]
    }
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    globals: true
  }
});
