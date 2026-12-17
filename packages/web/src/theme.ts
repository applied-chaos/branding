import {
  DEFAULT_THEME_STORAGE_KEY,
  parseStoredTheme,
  prefersDarkColorScheme,
  readStoredTheme,
  resolveTheme,
  writeStoredTheme,
  type AeTheme,
} from "@applied-entropy/core";
import { queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeThemeOptions {
  storageKey?: string;
}

const PLAIN_THEME_TOGGLE_SELECTOR = "button[data-ae-theme-toggle]:not([role], .ae-command__item)";

const handledClickEvents = new WeakSet<Event>();
const boundRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

export function getTheme(options: AeThemeOptions = {}): AeTheme {
  if (typeof document !== "undefined") {
    const attrTheme = parseStoredTheme(document.documentElement.dataset.theme);
    if (attrTheme) {
      return attrTheme;
    }
  }
  const storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
  return resolveTheme(readStoredTheme(storageKey), prefersDarkColorScheme());
}

export function syncThemeToggles(root: ParentNode = document, options: AeThemeOptions = {}): void {
  if (typeof document === "undefined") {
    return;
  }
  const isDark = getTheme(options) === "dark";
  for (const button of queryAllMatching<HTMLButtonElement>(root, PLAIN_THEME_TOGGLE_SELECTOR)) {
    button.setAttribute("aria-pressed", String(isDark));
  }
}

export function setTheme(theme: AeTheme, options: AeThemeOptions = {}): AeTheme {
  const storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme;
  }
  writeStoredTheme(theme, storageKey);
  if (typeof document !== "undefined") {
    syncThemeToggles(document, { storageKey });
  }
  return theme;
}

export function toggleTheme(options: AeThemeOptions = {}): AeTheme {
  const next: AeTheme = getTheme(options) === "dark" ? "light" : "dark";
  return setTheme(next, options);
}

export function initThemeToggles(root: ParentNode, context: AeInitContext): () => void {
  const { storageKey } = context;
  syncThemeToggles(root, { storageKey });

  const target: EventTarget = root;
  const existing = boundRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event: Event) => {
      if (handledClickEvents.has(event)) {
        return;
      }
      const eventTarget = event.target;
      if (!(eventTarget instanceof Element)) {
        return;
      }
      const trigger = eventTarget.closest<HTMLElement>("[data-ae-theme-toggle]");
      if (!trigger) {
        return;
      }
      handledClickEvents.add(event);
      const effectiveKey = trigger.dataset.aeThemeKey || storageKey;
      toggleTheme({ storageKey: effectiveKey });
      syncThemeToggles(root, { storageKey: effectiveKey });
    },
    { signal: controller.signal },
  );

  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener(
      "change",
      () => {
        if (!readStoredTheme(storageKey) && typeof document !== "undefined") {
          delete document.documentElement.dataset.theme;
        }
        syncThemeToggles(root, { storageKey });
      },
      { signal: controller.signal },
    );
  }

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundRoots.delete(target);
    }
  };
}
