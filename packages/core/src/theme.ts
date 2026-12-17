import type { AeTheme } from "./types.js";

export const DEFAULT_THEME_STORAGE_KEY = "ae-theme";

export function parseStoredTheme(value: string | null | undefined): AeTheme | null {
  if (value === "light" || value === "dark") {
    return value;
  }
  return null;
}

export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): AeTheme {
  return parseStoredTheme(stored) ?? (prefersDark ? "dark" : "light");
}

export function prefersDarkColorScheme(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function readStoredTheme(storageKey = DEFAULT_THEME_STORAGE_KEY): AeTheme | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return parseStoredTheme(window.localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

export function writeStoredTheme(theme: AeTheme, storageKey = DEFAULT_THEME_STORAGE_KEY): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(storageKey, theme);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function removeStoredTheme(storageKey = DEFAULT_THEME_STORAGE_KEY): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}
