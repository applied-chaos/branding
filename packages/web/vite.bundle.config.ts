import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/bundle.ts"),
      name: "AE",
      formats: ["iife"],
      fileName: () => "ae.iife.js",
    },
    sourcemap: true,
    emptyOutDir: false,
  },
});
