import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = resolve(import.meta.dirname, "../..");

function walkFiles(dir: string, exts: readonly string[]): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = resolve(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...walkFiles(fullPath, exts));
    } else if (exts.some((ext) => entry.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

function stripFencedCodeBlocks(content: string): string {
  return content.replace(/```[\s\S]*?```/g, "");
}

const MARKDOWN_LINK_RE = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const HTML_LINK_ATTR_RE = /\b(?:href|src|srcset)=["']([^"']+)["']/gi;

function extractLocalLinks(filePath: string, content: string): string[] {
  const prose = filePath.endsWith(".md") ? stripFencedCodeBlocks(content) : content;
  const targets: string[] = [];

  for (const match of prose.matchAll(MARKDOWN_LINK_RE)) {
    const raw = match[1];
    if (raw) targets.push(raw);
  }

  for (const match of prose.matchAll(HTML_LINK_ATTR_RE)) {
    const raw = match[1];
    if (!raw) continue;
    for (const part of raw.split(",")) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate) targets.push(candidate);
    }
  }

  return targets.filter((target) => {
    if (
      target.startsWith("http://") ||
      target.startsWith("https://") ||
      target.startsWith("mailto:") ||
      target.startsWith("data:") ||
      target.startsWith("#") ||
      target.startsWith("/") ||
      target.includes("<") ||
      target.includes(">")
    ) {
      return false;
    }
    return true;
  });
}

describe("1.0 legacy root cleanup", () => {
  it("removes all legacy root web UI directories and HTML entrypoints", () => {
    const forbiddenLegacyPaths = [
      "css",
      "js",
      "components",
      "vue",
      "broadcast",
      "tools",
      "styleguide.html",
      "index.html",
      "guidelines.html",
    ];

    const remaining = forbiddenLegacyPaths.filter((relPath) =>
      existsSync(resolve(REPO_ROOT, relPath)),
    );

    expect(remaining).toEqual([]);
  });

  it("removes placeholder tracer-bullet files from packages and Showcase", () => {
    const forbiddenTracerPaths = [
      "packages/vue/src/AeTracer.vue",
      "packages/styles/src/components/tracer.css",
      "apps/showcase/src/pages/components/tracer.page.ts",
      "apps/showcase/src/pages/components/TracerDocPage.vue",
    ];

    const remaining = forbiddenTracerPaths.filter((relPath) =>
      existsSync(resolve(REPO_ROOT, relPath)),
    );

    expect(remaining).toEqual([]);
  });

  it("removes deleted legacy root directory ignores from lint and format configs", () => {
    const staleIgnoreTokens = [
      '"assets/**"',
      '"broadcast/**"',
      '"components/**"',
      '"css/**"',
      '"fonts/**"',
      '"js/**"',
      '"print/**"',
      '"tools/**"',
      '"vue/**"',
    ];

    const eslintConfig = readFileSync(resolve(REPO_ROOT, "eslint.config.mjs"), "utf8");
    const stylelintConfig = readFileSync(resolve(REPO_ROOT, "stylelint.config.mjs"), "utf8");
    const prettierIgnore = readFileSync(resolve(REPO_ROOT, ".prettierignore"), "utf8");

    for (const token of staleIgnoreTokens) {
      expect(eslintConfig).not.toContain(token);
      expect(stylelintConfig).not.toContain(token);
    }

    for (const legacyLine of [
      "/assets/",
      "/broadcast/",
      "/components/",
      "/css/",
      "/fonts/",
      "/js/",
      "/print/",
      "/tools/",
      "/vue/",
      "/index.html",
      "/guidelines.html",
      "/styleguide.html",
    ]) {
      expect(prettierIgnore).not.toContain(legacyLine);
    }
  });
});

describe("1.0 documentation, migration guide, and Platform Kits", () => {
  it("resolves every local markdown and HTML path link in README, DESIGN, migration guide, and platforms/", () => {
    const filesToCheck = [
      resolve(REPO_ROOT, "README.md"),
      resolve(REPO_ROOT, "DESIGN.md"),
      resolve(REPO_ROOT, "docs/migration-1.0.md"),
      ...walkFiles(resolve(REPO_ROOT, "platforms"), [".md", ".html"]),
    ];

    const broken: string[] = [];

    for (const filePath of filesToCheck) {
      expect(existsSync(filePath), `Missing doc file: ${relative(REPO_ROOT, filePath)}`).toBe(true);
      const content = readFileSync(filePath, "utf8");
      const baseDir = dirname(filePath);

      for (const rawTarget of extractLocalLinks(filePath, content)) {
        const cleanTarget = rawTarget.split(/[?#]/)[0] ?? "";
        if (!cleanTarget) continue;
        const resolvedTarget = resolve(baseDir, cleanTarget);
        if (!existsSync(resolvedTarget)) {
          broken.push(`${relative(REPO_ROOT, filePath)} -> ${rawTarget}`);
        }
      }
    }

    expect(broken).toEqual([]);
  });

  it("replaces legacy root asset, CSS, JS, and tool paths across README, DESIGN, and platforms/", () => {
    const filesToCheck = [
      resolve(REPO_ROOT, "README.md"),
      resolve(REPO_ROOT, "DESIGN.md"),
      ...walkFiles(resolve(REPO_ROOT, "platforms"), [".md", ".html", ".kt"]),
    ];

    const forbiddenPatterns: ReadonlyArray<{ label: string; regex: RegExp }> = [
      { label: "css/applied-entropy*", regex: /\bcss\/applied-entropy/ },
      { label: "js/ae*.js", regex: /\bjs\/ae(?:-[a-z]+)?\.js\b/ },
      { label: "legacy styleguide.html", regex: /\bstyleguide\.html\b/ },
      { label: "legacy guidelines.html", regex: /\bguidelines\.html\b/ },
      { label: "legacy components/*.html", regex: /\bcomponents\/(?:examples\/|[a-z-]+\.html)/ },
      {
        label: "legacy tools/build_* or hero-tuner",
        regex: /(?<!brand\/)\btools\/(?:build_|hero-tuner)/,
      },
      {
        label: "legacy root assets/ path",
        regex: /(?<!brand\/)(?<!\.\.\/)\bassets\/(?:[a-z0-9_-]+\.(?:svg|png)|png\/)/,
      },
      { label: "legacy root fonts/ path", regex: /(?<!brand\/)(?<!\/share\/)\bfonts\// },
      {
        label: "legacy root broadcast/ path",
        regex: /(?<!packages\/)\bbroadcast\/(?:demo\.sh|README\.md|\))/,
      },
    ];

    const violations: string[] = [];

    for (const filePath of filesToCheck) {
      const content = readFileSync(filePath, "utf8");
      for (const { label, regex } of forbiddenPatterns) {
        if (regex.test(content)) {
          violations.push(`${relative(REPO_ROOT, filePath)} matched ${label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("documents 1.0 breaking changes and consumer paths in docs/migration-1.0.md linked from README.md", () => {
    const readme = readFileSync(resolve(REPO_ROOT, "README.md"), "utf8");
    const design = readFileSync(resolve(REPO_ROOT, "DESIGN.md"), "utf8");
    const migrationPath = resolve(REPO_ROOT, "docs/migration-1.0.md");

    expect(existsSync(migrationPath)).toBe(true);
    expect(readme).toContain("docs/migration-1.0.md");

    const migration = readFileSync(migrationPath, "utf8");

    expect(readme).not.toContain("\u2014");
    expect(design).not.toContain("\u2014");
    expect(migration).not.toContain("\u2014");

    for (const term of [
      "Core Styles",
      "Headless Core",
      "Native Helpers",
      "Vue Components",
      "Showcase",
    ]) {
      expect(readme).toContain(term);
      expect(design).toContain(term);
    }

    const requiredTopics = [
      "@applied-entropy/styles",
      "@applied-entropy/core",
      "@applied-entropy/web",
      "@applied-entropy/vue",
      "/charts",
      "/logs",
      "/media",
      "/planning",
      "/content",
      "fonts.css",
      "icons.css",
      "all.css",
      "@layer ae.tokens, ae.base, ae.components, ae.utilities",
      ".ae-file-input",
      ".ae-attachment",
      ".ae-attachments",
      "AeStepper",
      "AeChart",
      "No data available",
      "locale",
      "timeZone",
      "en-GB",
      "mountChart",
      "AeCommand",
      "AeToasts",
      "showPopover",
      "AeField",
      "confirm",
      "useConfirm",
      "@applied-entropy/web/theme-init",
      "@applied-entropy/web/theme-init.min.js",
      "@applied-entropy/web/bundle",
    ];

    for (const topic of requiredTopics) {
      expect(migration, `Migration guide missing: ${topic}`).toContain(topic);
    }
  });
});

interface PackageManifest {
  name: string;
  version: string;
  private?: boolean;
  license?: string;
  sideEffects?: boolean | string[];
  files?: string[];
  repository?: { type: string; url: string; directory: string };
  publishConfig?: { access: string; provenance?: boolean };
  exports?: Record<string, string | { types?: string; import?: string }>;
}

function readJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(REPO_ROOT, relPath), "utf8")) as T;
}

describe("1.0 package release contract and CI/Changesets readiness", () => {
  const publicPackages = [
    { dir: "packages/styles", name: "@applied-entropy/styles", isStyles: true },
    { dir: "packages/core", name: "@applied-entropy/core", isStyles: false },
    { dir: "packages/web", name: "@applied-entropy/web", isStyles: false },
    { dir: "packages/vue", name: "@applied-entropy/vue", isStyles: false },
  ] as const;

  const tier2Subpaths = ["./charts", "./logs", "./media", "./planning", "./content"] as const;

  it("validates public package metadata, exports, .d.ts files, and Tier 2 subpaths", () => {
    for (const pkg of publicPackages) {
      const manifest = readJson<PackageManifest>(`${pkg.dir}/package.json`);
      expect(manifest.name).toBe(pkg.name);
      expect(manifest.private).not.toBe(true);
      expect(manifest.license).toBe("MIT");
      expect(manifest.publishConfig?.access).toBe("public");
      expect(manifest.publishConfig?.provenance).toBe(true);
      expect(
        existsSync(resolve(REPO_ROOT, pkg.dir, "README.md")),
        `${pkg.name} must ship a README.md`,
      ).toBe(true);
      const pkgLicense = readFileSync(resolve(REPO_ROOT, pkg.dir, "LICENSE"), "utf8");
      expect(pkgLicense, `${pkg.name} must ship an MIT LICENSE`).toContain("MIT License");
      expect(manifest.files).toEqual(["dist"]);
      expect(manifest.repository?.directory).toBe(pkg.dir);

      if (pkg.isStyles) {
        expect(manifest.sideEffects).toEqual(["**/*.css"]);
      } else if (pkg.name === "@applied-entropy/web") {
        expect(manifest.sideEffects).toEqual(["./dist/ae.iife.js"]);
      } else {
        expect(manifest.sideEffects).toBe(false);
      }

      expect(manifest.exports).toBeDefined();
      const exportsMap = manifest.exports ?? {};

      for (const subpath of tier2Subpaths) {
        expect(exportsMap[subpath], `${pkg.name} missing subpath ${subpath}`).toBeDefined();
      }

      for (const [subpath, target] of Object.entries(exportsMap)) {
        if (subpath.includes("*")) continue;
        if (typeof target === "string") {
          expect(
            existsSync(resolve(REPO_ROOT, pkg.dir, target)),
            `${pkg.name} export ${subpath} -> ${target} missing in dist/`,
          ).toBe(true);
        } else {
          expect(target.import, `${pkg.name} ${subpath} missing import`).toBeTruthy();
          expect(target.types, `${pkg.name} ${subpath} missing types`).toBeTruthy();
          expect(
            existsSync(resolve(REPO_ROOT, pkg.dir, target.import!)),
            `${pkg.name} ${subpath} import missing`,
          ).toBe(true);
          expect(
            existsSync(resolve(REPO_ROOT, pkg.dir, target.types!)),
            `${pkg.name} ${subpath} types missing`,
          ).toBe(true);
        }
      }

      const distFiles = walkFiles(resolve(REPO_ROOT, pkg.dir, "dist"), [".js", ".css", ".d.ts"]);
      for (const distFile of distFiles) {
        expect(distFile.toLowerCase()).not.toContain("tracer");
        const content = readFileSync(distFile, "utf8");
        expect(content, `Stale tracer symbol in ${relative(REPO_ROOT, distFile)}`).not.toMatch(
          /\bAeTracer\b|\.ae-tracer\b|data-ae-tracer/,
        );
      }
    }
  });

  it("ships layered Core Styles CSS and .woff2 fonts with zero .ttf files in @applied-entropy/styles", () => {
    const stylesDist = resolve(REPO_ROOT, "packages/styles/dist");
    const stylesManifest = readJson<PackageManifest>("packages/styles/package.json");
    expect(stylesManifest.exports?.["./fonts/*"]).toBe("./dist/fonts/*");

    for (const cssFile of [
      "applied-entropy.css",
      "index.css",
      "all.css",
      "icons.css",
      "charts.css",
      "logs.css",
      "media.css",
      "planning.css",
      "content.css",
    ]) {
      const css = readFileSync(resolve(stylesDist, cssFile), "utf8");
      const layerOrderIdx = css.indexOf("@layer ae.tokens, ae.base, ae.components, ae.utilities;");
      expect(layerOrderIdx, `${cssFile} missing Cascade Layer order`).toBeGreaterThanOrEqual(0);
      const componentsLayerIdx = css.indexOf("@layer ae.components");
      if (componentsLayerIdx >= 0) {
        expect(
          layerOrderIdx,
          `${cssFile} layer order must precede @layer ae.components`,
        ).toBeLessThan(componentsLayerIdx);
      }
    }

    const allDistFiles = walkFiles(stylesDist, [""]);
    const ttfFiles = allDistFiles.filter((file) => file.endsWith(".ttf"));
    const woff2Files = allDistFiles
      .filter((file) => file.endsWith(".woff2"))
      .map((file) => relative(stylesDist, file))
      .sort();

    expect(ttfFiles).toEqual([]);
    expect(woff2Files).toEqual([
      "fonts/RedHatDisplay[wght].woff2",
      "fonts/RedHatMono[wght].woff2",
      "fonts/RedHatText[wght].woff2",
    ]);
    expect(existsSync(resolve(stylesDist, "fonts/OFL.txt"))).toBe(true);
  });

  it("keeps tv, broadcast, and showcase private and configures Changesets 1.0.0 lockstep + GitHub workflows", () => {
    const privateDirs = ["packages/tv", "packages/broadcast", "apps/showcase"] as const;
    const privateNames: string[] = [];

    for (const dir of privateDirs) {
      const manifest = readJson<PackageManifest>(`${dir}/package.json`);
      expect(manifest.private, `${manifest.name} must be private`).toBe(true);
      privateNames.push(manifest.name);
    }

    const changesetConfig = readJson<{
      fixed: string[][];
      access: string;
      baseBranch: string;
      ignore: string[];
    }>(".changeset/config.json");

    expect(changesetConfig.access).toBe("public");
    expect(changesetConfig.baseBranch).toBe("main");
    expect(changesetConfig.fixed).toEqual([
      [
        "@applied-entropy/styles",
        "@applied-entropy/core",
        "@applied-entropy/web",
        "@applied-entropy/vue",
      ],
    ]);
    for (const name of privateNames) {
      expect(changesetConfig.ignore).toContain(name);
    }

    const publicVersions = publicPackages.map(
      (pkg) => readJson<PackageManifest>(`${pkg.dir}/package.json`).version,
    );
    const lockstepVersion = publicVersions[0];
    expect(lockstepVersion).toBeTruthy();
    for (const version of publicVersions) {
      expect(version).toBe(lockstepVersion);
    }

    if (lockstepVersion === "0.0.0") {
      const changesetFiles = readdirSync(resolve(REPO_ROOT, ".changeset")).filter(
        (file) => file.endsWith(".md") && file !== "README.md",
      );
      expect(changesetFiles.length).toBeGreaterThanOrEqual(1);
      const changesetBody = changesetFiles
        .map((file) => readFileSync(resolve(REPO_ROOT, ".changeset", file), "utf8"))
        .join("\n");
      expect(changesetBody).toMatch(/"@applied-entropy\/styles":\s*major/);
    } else {
      expect(lockstepVersion).toMatch(/^[1-9]\d*\.\d+\.\d+/);
    }

    expect(existsSync(resolve(REPO_ROOT, "apps/showcase/dist/index.html"))).toBe(true);
    expect(existsSync(resolve(REPO_ROOT, "apps/showcase/dist/404.html"))).toBe(true);

    const ciYml = readFileSync(resolve(REPO_ROOT, ".github/workflows/ci.yml"), "utf8");
    expect(ciYml).toContain("- develop");
    expect(ciYml).toContain("pnpm build");
    expect(ciYml).toContain("pnpm lint");
    expect(ciYml).toContain("pnpm format:check");
    expect(ciYml).toContain("pnpm typecheck");
    expect(ciYml).toContain("pnpm test");

    const rootLicense = readFileSync(resolve(REPO_ROOT, "LICENSE"), "utf8");
    expect(rootLicense).toContain("MIT License");

    const releaseYml = readFileSync(resolve(REPO_ROOT, ".github/workflows/release.yml"), "utf8");
    expect(releaseYml).toContain("- main");
    expect(releaseYml).toContain("id-token: write");
    expect(releaseYml).toContain("npm install -g npm@latest");
    expect(releaseYml).not.toContain("NODE_AUTH_TOKEN");
    expect(releaseYml).not.toContain("NPM_TOKEN");
    expect(releaseYml).not.toContain("registry-url:");
    expect(releaseYml).toContain("changesets/action@v1");
    expect(releaseYml).toContain("publish: pnpm release");
    expect(releaseYml).toContain("version: pnpm version-packages");
    expect(releaseYml).toContain('NPM_CONFIG_PROVENANCE: "true"');
    expect(releaseYml).toContain("path: apps/showcase/dist");
    expect(releaseYml).toContain("actions/deploy-pages@v4");
  });
});
