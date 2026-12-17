import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/bundle.ts"),
      name: "AEBC",
      formats: ["iife"],
      fileName: () => "ae-broadcast.iife.js",
    },
    sourcemap: true,
    emptyOutDir: false,
  },
});
