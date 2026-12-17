import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(pkgRoot, "../..");

describe("@applied-entropy/broadcast workspace & NodeCG bundle contract", () => {
  it("stays private and excluded from Changesets public publishing with workspace:* deps", () => {
    const pkg = JSON.parse(readFileSync(join(pkgRoot, "package.json"), "utf8")) as {
      name: string;
      private: boolean;
      dependencies: Record<string, string>;
      nodecg: {
        mount: Array<{ directory: string; endpoint: string }>;
        graphics: Array<{ file: string; width: number; height: number }>;
        dashboardPanels: Array<{ name: string; file: string }>;
      };
    };
    const tvPkg = JSON.parse(readFileSync(join(repoRoot, "packages/tv/package.json"), "utf8")) as {
      name: string;
      private: boolean;
    };
    const changesetCfg = JSON.parse(
      readFileSync(join(repoRoot, ".changeset/config.json"), "utf8"),
    ) as { ignore: string[]; fixed: string[][] };

    expect(pkg.name).toBe("@applied-entropy/broadcast");
    expect(pkg.private).toBe(true);
    expect(tvPkg.private).toBe(true);
    expect(changesetCfg.ignore).toContain("@applied-entropy/broadcast");
    expect(changesetCfg.ignore).toContain("@applied-entropy/tv");
    expect(changesetCfg.fixed.flat()).not.toContain("@applied-entropy/broadcast");
    expect(changesetCfg.fixed.flat()).not.toContain("@applied-entropy/tv");

    expect(pkg.dependencies["@applied-entropy/styles"]).toBe("workspace:*");
    expect(pkg.dependencies["@applied-entropy/tv"]).toBe("workspace:*");

    // NodeCG mounts must never escape the package via relative parent directories.
    expect(pkg.nodecg.mount.length).toBeGreaterThanOrEqual(4);
    for (const mount of pkg.nodecg.mount) {
      expect(mount.directory).not.toContain("..");
      expect(existsSync(join(pkgRoot, mount.directory))).toBe(true);
    }
  });

  it("resolves every CSS, JS, font, and artwork reference in graphics and dashboard HTML from mounted bundle assets", () => {
    const pkg = JSON.parse(readFileSync(join(pkgRoot, "package.json"), "utf8")) as {
      nodecg: {
        mount: Array<{ directory: string; endpoint: string }>;
        graphics: Array<{ file: string }>;
        dashboardPanels: Array<{ file: string }>;
      };
    };

    const mountMap = new Map(pkg.nodecg.mount.map((m) => [m.endpoint, join(pkgRoot, m.directory)]));

    const checkHtmlAssets = (htmlPath: string): void => {
      expect(existsSync(htmlPath)).toBe(true);
      const html = readFileSync(htmlPath, "utf8");
      const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]!);
      expect(refs.length).toBeGreaterThan(0);

      for (const ref of refs) {
        if (ref.startsWith("../")) {
          const [endpoint, ...rest] = ref.slice(3).split("/");
          const mountDir = mountMap.get(endpoint ?? "");
          expect(
            mountDir,
            `Missing NodeCG mount for endpoint "${endpoint}" in ${htmlPath}`,
          ).toBeDefined();
          const target = join(mountDir!, ...rest);
          expect(
            existsSync(target),
            `Missing mounted asset ${target} referenced by ${htmlPath}`,
          ).toBe(true);
        } else {
          const target = join(dirname(htmlPath), ref);
          expect(existsSync(target), `Missing local file ${target} referenced by ${htmlPath}`).toBe(
            true,
          );
        }
      }
    };

    for (const g of pkg.nodecg.graphics) {
      checkHtmlAssets(join(pkgRoot, "graphics", g.file));
    }
    for (const panel of pkg.nodecg.dashboardPanels) {
      checkHtmlAssets(join(pkgRoot, "dashboard", panel.file));
    }

    // Required brand artwork SVGs and woff2 fonts are staged inside mounted directories.
    const assetsDir = mountMap.get("assets")!;
    for (const svg of ["mark-small-reversed.svg", "mark-reversed.svg", "lockup-stacked-dark.svg"]) {
      expect(existsSync(join(assetsDir, svg))).toBe(true);
    }

    const cssDir = mountMap.get("css")!;
    for (const font of [
      "RedHatDisplay[wght].woff2",
      "RedHatText[wght].woff2",
      "RedHatMono[wght].woff2",
    ]) {
      expect(existsSync(join(cssDir, "fonts", font))).toBe(true);
    }
  });

  it("loads extension/index.js cleanly and seeds event, lowerThird, layout, and rehearsal replicants", () => {
    const require = createRequire(import.meta.url);
    const registerExtension = require(join(pkgRoot, "extension/index.js")) as (
      nodecg: unknown,
    ) => void;

    const replicants = new Map<string, { value: unknown }>();
    const listeners = new Map<string, (data: unknown, ack?: (err: unknown) => void) => void>();

    const mockNodecg = {
      Replicant(name: string, opts?: { defaultValue?: unknown }) {
        const rep = { value: opts?.defaultValue };
        replicants.set(name, rep);
        return rep;
      },
      listenFor(name: string, cb: (data: unknown, ack?: (err: unknown) => void) => void) {
        listeners.set(name, cb);
      },
    };

    registerExtension(mockNodecg);

    expect(replicants.has("event")).toBe(true);
    expect(replicants.has("lowerThird")).toBe(true);
    expect(replicants.has("layout")).toBe(true);
    expect(replicants.has("rehearsal")).toBe(true);
    expect(listeners.has("resetEvent")).toBe(true);

    // Mutate event replicant and verify resetEvent restores from event.json.
    const eventRep = replicants.get("event")!;
    const originalTitle = (eventRep.value as { event: { title: string } }).event.title;
    eventRep.value = { event: { title: "Mutated" }, schedule: [] };

    let ackError: unknown = "uncalled";
    listeners.get("resetEvent")!(undefined, (err) => {
      ackError = err;
    });
    expect(ackError).toBeNull();
    expect((eventRep.value as { event: { title: string } }).event.title).toBe(originalTitle);
  });
});
