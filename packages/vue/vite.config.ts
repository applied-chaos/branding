import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        charts: resolve(import.meta.dirname, "src/charts.ts"),
        logs: resolve(import.meta.dirname, "src/logs.ts"),
        media: resolve(import.meta.dirname, "src/media.ts"),
        planning: resolve(import.meta.dirname, "src/planning.ts"),
        content: resolve(import.meta.dirname, "src/content.ts"),
        diagram: resolve(import.meta.dirname, "src/diagram.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: ["vue", /^@applied-entropy\/core(\/.*)?$/],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
