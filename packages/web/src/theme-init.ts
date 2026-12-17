export const DEFAULT_THEME_STORAGE_KEY = "ae-theme";

export function applyInitialTheme(storageKey = DEFAULT_THEME_STORAGE_KEY): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}
