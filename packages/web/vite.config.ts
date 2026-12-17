import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        "theme-init": resolve(import.meta.dirname, "src/theme-init.ts"),
        charts: resolve(import.meta.dirname, "src/charts.ts"),
        logs: resolve(import.meta.dirname, "src/logs.ts"),
        media: resolve(import.meta.dirname, "src/media.ts"),
        planning: resolve(import.meta.dirname, "src/planning.ts"),
        content: resolve(import.meta.dirname, "src/content.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: [/^@applied-entropy\/core(?:\/.*)?$/],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
