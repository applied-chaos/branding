import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        charts: resolve(import.meta.dirname, "src/charts.ts"),
      },
      formats: ["es"],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
