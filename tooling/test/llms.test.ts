import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_SHOWCASE_SITE_URL, generateLlmCorpus } from "../llms/generate-llms.js";

const REPO_ROOT = resolve(import.meta.dirname, "../..");
const SHOWCASE_DIST = resolve(REPO_ROOT, "apps/showcase/dist");

describe("Showcase llms.txt and LLM-friendly Markdown outputs", () => {
  it("emits llms.txt, llms-full.txt, and every linked Markdown file into apps/showcase/dist", () => {
    const llmsTxtPath = resolve(SHOWCASE_DIST, "llms.txt");
    const llmsFullPath = resolve(SHOWCASE_DIST, "llms-full.txt");

    expect(existsSync(llmsTxtPath)).toBe(true);
    expect(existsSync(llmsFullPath)).toBe(true);

    const llmsTxt = readFileSync(llmsTxtPath, "utf8");
    expect(llmsTxt.startsWith("# Applied Entropy Design System\n")).toBe(true);
    expect(llmsTxt).toContain("\n> ");
    expect(llmsTxt).toContain("## Start Here");
    expect(llmsTxt).toContain("## Packages");
    expect(llmsTxt).toContain("## Components (Tier 1");
    expect(llmsTxt).toContain("## Components (Tier 2");
    expect(llmsTxt).toContain("## Specialist");

    const linkRe = /\]\((https:\/\/applied-chaos\.github\.io\/branding\/([^)\s]+))\)/g;
    const links = [...llmsTxt.matchAll(linkRe)];
    expect(links.length).toBeGreaterThanOrEqual(40);

    for (const match of links) {
      const relPath = match[2]!;
      const absPath = resolve(SHOWCASE_DIST, relPath);
      expect(existsSync(absPath), `llms.txt link target missing in dist/: ${relPath}`).toBe(true);
      const body = readFileSync(absPath, "utf8");
      expect(body.trim().length, `Empty LLM doc file: ${relPath}`).toBeGreaterThan(100);
    }

    const llmsFull = readFileSync(llmsFullPath, "utf8");
    expect(llmsFull).toContain("@applied-entropy/styles");
    expect(llmsFull).toContain("@applied-entropy/vue");
    expect(llmsFull).toContain("AeButton");
    expect(llmsFull).toContain(".ae-btn");
  });

  it("generates complete Markdown pages for every registered Showcase component page", () => {
    const pageDir = resolve(REPO_ROOT, "apps/showcase/src/pages/components");
    const pageFiles = readdirSync(pageDir).filter((file) => file.endsWith(".page.ts"));

    for (const file of pageFiles) {
      const slug = file.replace(/\.page\.ts$/, "");
      const mdPath = resolve(SHOWCASE_DIST, "llms/components", `${slug}.md`);
      expect(existsSync(mdPath), `Missing LLM component doc for ${slug}`).toBe(true);

      const content = readFileSync(mdPath, "utf8");
      expect(content.startsWith("# ")).toBe(true);
      expect(content).toContain(`${DEFAULT_SHOWCASE_SITE_URL}#/components/${slug}`);

      if (slug !== "tv") {
        expect(content, `${slug}.md missing Native Helpers HTML example`).toContain("```html\n");
        expect(content, `${slug}.md missing Vue Components example`).toContain("```vue\n");
        expect(content, `${slug}.md missing API reference`).toContain("## API reference");
      }
    }
  });

  it("includes tokens, icons, package READMEs, Platform Kits, and HTML discovery link", () => {
    const foundations = readFileSync(resolve(SHOWCASE_DIST, "llms/foundations.md"), "utf8");
    expect(foundations).toContain("--ae-accent");
    expect(foundations).toContain("`layout-dashboard`");

    const platformKits = readFileSync(resolve(SHOWCASE_DIST, "llms/platform-kits.md"), "utf8");
    expect(platformKits).toContain("SwiftUI");
    expect(platformKits).toContain("platforms/swiftui/");

    for (const pkg of ["styles", "core", "web", "vue"]) {
      const pkgMd = readFileSync(resolve(SHOWCASE_DIST, `llms/packages/${pkg}.md`), "utf8");
      expect(pkgMd).toContain(`# @applied-entropy/${pkg}`);
    }

    const indexHtml = readFileSync(resolve(SHOWCASE_DIST, "index.html"), "utf8");
    expect(indexHtml).toContain('rel="alternate"');
    expect(indexHtml).toContain('href="./llms.txt"');
  });

  it("is deterministic and idempotent across repeated generations", () => {
    const first = generateLlmCorpus(REPO_ROOT);
    const second = generateLlmCorpus(REPO_ROOT);
    expect([...first.files.keys()]).toEqual([...second.files.keys()]);
    for (const [key, value] of first.files.entries()) {
      expect(second.files.get(key)).toBe(value);
    }
  });
});
