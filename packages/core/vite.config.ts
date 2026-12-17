import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        content: resolve(import.meta.dirname, "src/content.ts"),
      },
      formats: ["es"],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
