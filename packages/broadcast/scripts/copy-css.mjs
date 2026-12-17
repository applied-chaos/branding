import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
await mkdir(join(pkgRoot, "dist"), { recursive: true });
await copyFile(
  join(pkgRoot, "src/applied-entropy-broadcast.css"),
  join(pkgRoot, "dist/applied-entropy-broadcast.css"),
);
