import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/bundle.ts"),
      name: "AETV",
      formats: ["iife"],
      fileName: () => "ae-tv.iife.js",
    },
    sourcemap: true,
    emptyOutDir: false,
  },
});
