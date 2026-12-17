import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        logs: resolve(import.meta.dirname, "src/logs.ts"),
        media: resolve(import.meta.dirname, "src/media.ts"),
      },
      formats: ["es"],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
