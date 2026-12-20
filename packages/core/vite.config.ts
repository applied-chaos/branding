import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        charts: resolve(import.meta.dirname, "src/charts.ts"),
        content: resolve(import.meta.dirname, "src/content.ts"),
        diagram: resolve(import.meta.dirname, "src/diagram.ts"),
        logs: resolve(import.meta.dirname, "src/logs.ts"),
        media: resolve(import.meta.dirname, "src/media.ts"),
        planning: resolve(import.meta.dirname, "src/planning.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: [/^elkjs(\/.*)?$/],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
