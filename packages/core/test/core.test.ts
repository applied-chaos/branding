import { describe, expect, it } from "vitest";
import { AE_LAYERS, clamp, normalizeLocale } from "../src/index.js";

describe("@applied-entropy/core", () => {
  it("exports canonical CSS Cascade Layer order", () => {
    expect(AE_LAYERS).toEqual(["ae.tokens", "ae.base", "ae.components", "ae.utilities"]);
  });

  it("clamps numbers to inclusive bounds", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });

  it("normalises missing or bare English locales to en-GB", () => {
    expect(normalizeLocale()).toBe("en-GB");
    expect(normalizeLocale("")).toBe("en-GB");
    expect(normalizeLocale("  ")).toBe("en-GB");
    expect(normalizeLocale("en")).toBe("en-GB");
    expect(normalizeLocale("EN")).toBe("en-GB");
    expect(normalizeLocale("en-US")).toBe("en-US");
    expect(normalizeLocale("fr-FR")).toBe("fr-FR");
  });
});
