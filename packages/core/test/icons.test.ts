import { describe, expect, it } from "vitest";
import { generateIconsCss, generateIconsTs, svgToDataUri } from "../../../tooling/icons/format.js";
import { AE_ICON_NAMES, isAeIconName, type AeIconName } from "../src/index.js";

describe("icon pipeline formatter", () => {
  it("normalises Tabler outline SVGs into CSS mask data URIs", () => {
    const raw = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  class="icon icon-tabler icons-tabler-outline icon-tabler-check"
>
  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
  <path d="M5 12l5 5l10 -10" />
</svg>`;

    const uri = svgToDataUri(raw);
    expect(uri.startsWith("data:image/svg+xml,")).toBe(true);
    expect(uri).not.toContain("icons-tabler-outline");
    expect(uri).not.toContain("M0 0h24v24H0z");
    expect(uri).not.toContain("currentColor");
    expect(uri).toContain("%23000");
    expect(uri).not.toContain('"');
  });

  it("emits layered CSS mask rules and typed TypeScript output", () => {
    const entries = [
      {
        name: "check",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor"><path d="M5 12l5 5l10 -10" /></svg>`,
      },
      {
        name: "activity",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor"><path d="M3 12h4" /></svg>`,
      },
    ];

    const css = generateIconsCss(entries);
    expect(css).toContain("@layer ae.components {");
    expect(css).toContain(".ae-i {");
    expect(css).toContain(".ae-i--sm {");
    expect(css).toContain(".ae-i--lg {");
    expect(css).toContain('--ae-icon-names: "activity check";');
    expect(css.indexOf(".ae-i-activity")).toBeLessThan(css.indexOf(".ae-i-check"));

    const ts = generateIconsTs(["check", "activity"]);
    expect(ts).toContain("export const AE_ICON_NAMES = [");
    expect(ts).toContain('"activity",');
    expect(ts).toContain('"check",');
    expect(ts).toContain("export type AeIconName = (typeof AE_ICON_NAMES)[number];");
  });
});

describe("@applied-entropy/core generated icons", () => {
  it("exports all 188 sorted Tabler icon names and a runtime type guard", () => {
    expect(AE_ICON_NAMES).toHaveLength(188);
    expect([...AE_ICON_NAMES].sort()).toEqual([...AE_ICON_NAMES]);
    expect(new Set(AE_ICON_NAMES).size).toBe(188);

    const sample: AeIconName = "flask";
    expect(isAeIconName(sample)).toBe(true);
    expect(isAeIconName("activity")).toBe(true);
    expect(isAeIconName("x")).toBe(true);
    expect(isAeIconName("definitely-missing-icon")).toBe(false);
  });
});
