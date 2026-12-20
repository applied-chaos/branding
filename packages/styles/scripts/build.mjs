import { build } from "esbuild";
import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(pkgRoot, "src");
const distDir = join(pkgRoot, "dist");

const entries = [
  "applied-entropy.css",
  "index.css",
  "all.css",
  "fonts.css",
  "icons.css",
  "charts.css",
  "diagram.css",
  "logs.css",
  "media.css",
  "planning.css",
  "content.css",
];

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

await build({
  entryPoints: entries.map((entry) => join(srcDir, entry)),
  outdir: distDir,
  bundle: true,
  assetNames: "fonts/[name]",
  loader: {
    ".woff2": "file",
    ".svg": "dataurl",
  },
  logLevel: "warning",
});

const fontsDist = join(distDir, "fonts");
await mkdir(fontsDist, { recursive: true });
await copyFile(join(srcDir, "fonts", "OFL.txt"), join(fontsDist, "OFL.txt"));

const componentsSrc = join(srcDir, "components");
const componentsDist = join(distDir, "components");
await mkdir(componentsDist, { recursive: true });

const componentFiles = await readdir(componentsSrc);
await Promise.all(
  componentFiles
    .filter((file) => file.endsWith(".css"))
    .map((file) => copyFile(join(componentsSrc, file), join(componentsDist, file))),
);
