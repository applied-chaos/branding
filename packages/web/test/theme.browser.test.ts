import "@applied-entropy/styles";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { getTheme, init, setTheme, toggleTheme } from "../src/index.js";
import {
  applyInitialTheme,
  DEFAULT_THEME_STORAGE_KEY,
  getThemeInitSnippet,
  THEME_INIT_SNIPPET,
} from "../src/theme-init.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/web theme-init & theme plumbing", () => {
  it("ships an anti-FOUC snippet under 300 bytes and applies stored or system theme", () => {
    const byteLength = new TextEncoder().encode(THEME_INIT_SNIPPET).byteLength;
    expect(byteLength).toBeGreaterThan(0);
    expect(byteLength).toBeLessThan(300);

    localStorage.setItem(DEFAULT_THEME_STORAGE_KEY, "dark");
    new Function(THEME_INIT_SNIPPET)();
    expect(document.documentElement.dataset.theme).toBe("dark");

    localStorage.clear();
    delete document.documentElement.dataset.theme;

    const customSnippet = getThemeInitSnippet("my-app-theme");
    expect(new TextEncoder().encode(customSnippet).byteLength).toBeLessThan(300);
    localStorage.setItem("my-app-theme", "light");
    new Function(customSnippet)();
    expect(document.documentElement.dataset.theme).toBe("light");

    // When storage is empty, snippet resolves from prefers-color-scheme.
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    const expected = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    new Function(THEME_INIT_SNIPPET)();
    expect(document.documentElement.dataset.theme).toBe(expected);
  });

  it("applies initial theme programmatically via applyInitialTheme", () => {
    localStorage.setItem("custom-theme", "dark");
    expect(applyInitialTheme("custom-theme")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("toggles theme declaratively via data-ae-theme-toggle without double-binding", async () => {
    setTheme("light");

    const fixture = mountFixture(`
      <main>
        <button id="plain" type="button" data-ae-theme-toggle>Switch theme</button>
        <div role="menu" aria-label="Theme actions">
          <button id="menu-action" type="button" role="menuitem" data-ae-theme-toggle>Dark mode</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle1 = init(fixture.root);
    const handle2 = init(fixture.root);
    cleanups.push(
      () => handle1.destroy(),
      () => handle2.destroy(),
    );

    const plain = fixture.root.querySelector<HTMLButtonElement>("#plain")!;
    const menuAction = fixture.root.querySelector<HTMLButtonElement>("#menu-action")!;

    expect(plain.getAttribute("aria-pressed")).toBe("false");
    expect(menuAction.hasAttribute("aria-pressed")).toBe(false);

    plain.click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(DEFAULT_THEME_STORAGE_KEY)).toBe("dark");
    expect(plain.getAttribute("aria-pressed")).toBe("true");
    expect(menuAction.hasAttribute("aria-pressed")).toBe(false);

    menuAction.click();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(DEFAULT_THEME_STORAGE_KEY)).toBe("light");
    expect(plain.getAttribute("aria-pressed")).toBe("false");

    await assertAccessible(fixture.root);
  });

  it("supports configurable storage keys for programmatic and declarative theme helpers", () => {
    setTheme("dark", { storageKey: "tenant-theme" });
    expect(getTheme({ storageKey: "tenant-theme" })).toBe("dark");
    expect(localStorage.getItem("tenant-theme")).toBe("dark");
    expect(localStorage.getItem(DEFAULT_THEME_STORAGE_KEY)).toBeNull();

    expect(toggleTheme({ storageKey: "tenant-theme" })).toBe("light");
    expect(localStorage.getItem("tenant-theme")).toBe("light");
  });
});
