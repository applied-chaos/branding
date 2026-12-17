import { copyFile, mkdir, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(pkgRoot, "../..");
const distDir = join(pkgRoot, "dist");
const bundleAssetsDir = join(distDir, "bundle-assets");
const cssDir = join(bundleAssetsDir, "css");
const cssFontsDir = join(cssDir, "fonts");
const jsDir = join(bundleAssetsDir, "js");
const assetsDir = join(bundleAssetsDir, "assets");
const fontsDir = join(bundleAssetsDir, "fonts");

await Promise.all([
  mkdir(distDir, { recursive: true }),
  mkdir(cssFontsDir, { recursive: true }),
  mkdir(jsDir, { recursive: true }),
  mkdir(assetsDir, { recursive: true }),
  mkdir(fontsDir, { recursive: true }),
]);

// Copy package CSS to dist root for package export (`@applied-entropy/broadcast/styles.css`).
await copyFile(
  join(pkgRoot, "src/applied-entropy-broadcast.css"),
  join(distDir, "applied-entropy-broadcast.css"),
);

// Resolve workspace:* dependencies through their declared package exports (no parent-dir mounts).
const stylesAllPath = fileURLToPath(import.meta.resolve("@applied-entropy/styles/all.css"));
const stylesDist = dirname(stylesAllPath);
const tvStylesPath = fileURLToPath(import.meta.resolve("@applied-entropy/tv/styles.css"));
const tvBundlePath = fileURLToPath(import.meta.resolve("@applied-entropy/tv/bundle"));

for (const file of ["all.css", "applied-entropy.css", "fonts.css", "icons.css"]) {
  await copyFile(join(stylesDist, file), join(cssDir, file));
}

const styleFontsDir = join(stylesDist, "fonts");
const fontFiles = await readdir(styleFontsDir);
for (const fontFile of fontFiles) {
  await copyFile(join(styleFontsDir, fontFile), join(cssFontsDir, fontFile));
  await copyFile(join(styleFontsDir, fontFile), join(fontsDir, fontFile));
}

await copyFile(tvStylesPath, join(cssDir, "applied-entropy-tv.css"));
await copyFile(tvBundlePath, join(jsDir, "ae-tv.js"));

await copyFile(
  join(distDir, "applied-entropy-broadcast.css"),
  join(cssDir, "applied-entropy-broadcast.css"),
);
await copyFile(join(distDir, "ae-broadcast.iife.js"), join(jsDir, "ae-broadcast.js"));

const brandAssetsDir = join(repoRoot, "brand/assets");
for (const svg of ["mark-small-reversed.svg", "mark-reversed.svg", "lockup-stacked-dark.svg"]) {
  await copyFile(join(brandAssetsDir, svg), join(assetsDir, svg));
}
