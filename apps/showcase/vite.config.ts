import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

// Emit dist/404.html so static GitHub Pages deep links fall back cleanly to the SPA shell.
function githubPagesFallbackPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "ae-github-pages-fallback",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtml = resolve(outDir, "index.html");
      const notFoundHtml = resolve(outDir, "404.html");
      if (existsSync(indexHtml)) {
        copyFileSync(indexHtml, notFoundHtml);
      }
    },
  };
}

export default defineConfig({
  plugins: [vue(), githubPagesFallbackPlugin()],
  base: "./",
  server: {
    fs: {
      allow: ["../.."],
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // Keep brand SVG assets as standalone files so Brand Board download links serve real SVGs.
    assetsInlineLimit: 0,
  },
});
