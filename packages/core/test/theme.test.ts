import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME_STORAGE_KEY,
  parseStoredTheme,
  resolveTheme,
  type AeHandle,
  type AeSize,
  type AeTheme,
  type AeTone,
} from "../src/index.js";

describe("@applied-entropy/core theme helpers & shared types", () => {
  it("uses ae-theme as the default storage key", () => {
    expect(DEFAULT_THEME_STORAGE_KEY).toBe("ae-theme");
  });

  it("parses only valid stored themes", () => {
    expect(parseStoredTheme("dark")).toBe("dark");
    expect(parseStoredTheme("light")).toBe("light");
    expect(parseStoredTheme("system")).toBeNull();
    expect(parseStoredTheme("")).toBeNull();
    expect(parseStoredTheme(null)).toBeNull();
    expect(parseStoredTheme(undefined)).toBeNull();
  });

  it("resolves theme from stored preference before media preference", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme("invalid", true)).toBe("dark");
  });

  it("exports strongly typed shared domain contracts", () => {
    const size: AeSize = "md";
    const tone: AeTone = "info";
    const theme: AeTheme = "dark";
    const handle: AeHandle<{ open: boolean }> = {
      update() {},
      destroy() {},
    };
    expect([size, tone, theme, typeof handle.destroy]).toEqual(["md", "info", "dark", "function"]);
  });
});
