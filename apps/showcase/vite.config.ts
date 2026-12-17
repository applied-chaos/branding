import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";
import { generateLlmCorpus, writeLlmCorpusToDir } from "../../tooling/llms/generate-llms.js";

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

function llmsDocsPlugin(): Plugin {
  const repoRoot = resolve(import.meta.dirname, "../..");
  let outDir = "dist";
  return {
    name: "ae-llms-docs",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? "/").split("?")[0]?.replace(/^\/+/, "") ?? "";
        if (
          pathname !== "llms.txt" &&
          pathname !== "llms-full.txt" &&
          !pathname.startsWith("llms/")
        ) {
          next();
          return;
        }
        const corpus = generateLlmCorpus(repoRoot);
        const content = corpus.files.get(pathname);
        if (!content) {
          next();
          return;
        }
        res.setHeader(
          "Content-Type",
          pathname.endsWith(".md") ? "text/markdown; charset=utf-8" : "text/plain; charset=utf-8",
        );
        res.end(content);
      });
    },
    closeBundle() {
      writeLlmCorpusToDir(repoRoot, outDir);
    },
  };
}

export default defineConfig({
  plugins: [vue(), githubPagesFallbackPlugin(), llmsDocsPlugin()],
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
