import { writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { THEME_INIT_SNIPPET } = await import(join(pkgRoot, "dist/theme-init.js"));

const byteLength = Buffer.byteLength(THEME_INIT_SNIPPET, "utf8");
if (byteLength >= 300) {
  throw new Error(`theme-init snippet exceeded 300-byte budget (${byteLength} bytes).`);
}

await writeFile(join(pkgRoot, "dist/theme-init.min.js"), `${THEME_INIT_SNIPPET}\n`, "utf8");
console.log(`Emitted dist/theme-init.min.js (${byteLength} bytes)`);
