import type { AeTheme } from "@applied-entropy/core";

export const DEFAULT_THEME_STORAGE_KEY = "ae-theme";

export function getThemeInitSnippet(storageKey = DEFAULT_THEME_STORAGE_KEY): string {
  const key = JSON.stringify(storageKey);
  return `(()=>{var s,d=document.documentElement;try{s=localStorage.getItem(${key})}catch{}d.dataset.theme=s==="dark"||s==="light"?s:matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"})();`;
}

export const THEME_INIT_SNIPPET = getThemeInitSnippet();

export function applyInitialTheme(storageKey = DEFAULT_THEME_STORAGE_KEY): AeTheme {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return "light";
  }

  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(storageKey);
  } catch {
    // Restricted storage contexts fall back to prefers-color-scheme.
  }

  const theme: AeTheme =
    stored === "dark" || stored === "light"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";

  document.documentElement.dataset.theme = theme;
  return theme;
}
