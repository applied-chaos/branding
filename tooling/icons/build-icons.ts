import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { generateIconsCss, generateIconsTs, type IconSvgEntry } from "./format.ts";

interface IconManifest {
  icons: string[];
}

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const manifestPath = join(here, "manifest.json");
const tablerOutlineDir = join(repoRoot, "node_modules/@tabler/icons/icons/outline");
const cssOutPath = join(repoRoot, "packages/styles/src/icons.css");
const tsOutPath = join(repoRoot, "packages/core/src/icons.generated.ts");

async function main(): Promise<void> {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as IconManifest;
  const uniqueNames = [...new Set(manifest.icons)].sort((a, b) => a.localeCompare(b));

  const entries: IconSvgEntry[] = await Promise.all(
    uniqueNames.map(async (name) => {
      const svgPath = join(tablerOutlineDir, `${name}.svg`);
      const svg = await readFile(svgPath, "utf8");
      return { name, svg };
    }),
  );

  await Promise.all([
    writeFile(cssOutPath, generateIconsCss(entries), "utf8"),
    writeFile(tsOutPath, generateIconsTs(uniqueNames), "utf8"),
  ]);

  console.log(
    `Generated ${uniqueNames.length} icons -> packages/styles/src/icons.css & packages/core/src/icons.generated.ts`,
  );
}

await main();
