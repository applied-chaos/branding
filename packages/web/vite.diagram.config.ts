import { resolve } from "node:path";
import { defineConfig } from "vite";

// Self-contained ES module (core + elkjs inlined) so static pages need no import map.
export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/diagram.ts"),
      formats: ["es"],
      fileName: () => "diagram.js",
    },
    // Vite skips whitespace minification for ES libs; force it on the output.
    rolldownOptions: { output: { minify: true } },
    sourcemap: true,
    emptyOutDir: false,
  },
});
