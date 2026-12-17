import {
  DEFAULT_THEME_STORAGE_KEY,
  parseStoredTheme,
  prefersDarkColorScheme,
  readStoredTheme,
  removeStoredTheme,
  resolveTheme,
  writeStoredTheme,
  type AeTheme,
} from "@applied-entropy/core";
import {
  computed,
  getCurrentScope,
  onScopeDispose,
  readonly,
  ref,
  type ComputedRef,
  type Ref,
} from "vue";

export interface UseThemeOptions {
  storageKey?: string;
}

export interface UseThemeReturn {
  readonly theme: Readonly<Ref<AeTheme>>;
  readonly isDark: ComputedRef<boolean>;
  setTheme: (next: AeTheme) => AeTheme;
  toggleTheme: () => AeTheme;
  resetTheme: () => AeTheme;
}

function readCurrentTheme(storageKey: string): AeTheme {
  const stored = readStoredTheme(storageKey);
  if (stored) {
    return stored;
  }
  if (typeof document !== "undefined") {
    const attrTheme = parseStoredTheme(document.documentElement.dataset.theme);
    if (attrTheme) {
      return attrTheme;
    }
  }
  return resolveTheme(null, prefersDarkColorScheme());
}

export function useTheme(options: UseThemeOptions = {}): UseThemeReturn {
  const storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
  const themeRef = ref<AeTheme>(readCurrentTheme(storageKey));

  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = themeRef.value;
  }

  const setTheme = (next: AeTheme): AeTheme => {
    themeRef.value = next;
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = next;
    }
    writeStoredTheme(next, storageKey);
    return next;
  };

  const toggleTheme = (): AeTheme => setTheme(themeRef.value === "dark" ? "light" : "dark");

  const resetTheme = (): AeTheme => {
    removeStoredTheme(storageKey);
    const resolved = resolveTheme(null, prefersDarkColorScheme());
    themeRef.value = resolved;
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = resolved;
    }
    return resolved;
  };

  const cleanups: Array<() => void> = [];

  if (typeof window !== "undefined") {
    if (typeof window.matchMedia === "function") {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const onMediaChange = (): void => {
        if (readStoredTheme(storageKey)) {
          return;
        }
        const resolved = resolveTheme(null, media.matches);
        themeRef.value = resolved;
        if (typeof document !== "undefined") {
          document.documentElement.dataset.theme = resolved;
        }
      };
      media.addEventListener("change", onMediaChange);
      cleanups.push(() => media.removeEventListener("change", onMediaChange));
    }

    const onStorage = (event: StorageEvent): void => {
      if (event.key !== storageKey) {
        return;
      }
      const resolved = resolveTheme(event.newValue, prefersDarkColorScheme());
      themeRef.value = resolved;
      if (typeof document !== "undefined") {
        document.documentElement.dataset.theme = resolved;
      }
    };
    window.addEventListener("storage", onStorage);
    cleanups.push(() => window.removeEventListener("storage", onStorage));
  }

  if (typeof document !== "undefined" && typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver(() => {
      const attrTheme = parseStoredTheme(document.documentElement.dataset.theme);
      if (attrTheme && attrTheme !== themeRef.value) {
        themeRef.value = attrTheme;
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    cleanups.push(() => observer.disconnect());
  }

  if (getCurrentScope()) {
    onScopeDispose(() => {
      while (cleanups.length > 0) {
        cleanups.pop()?.();
      }
    });
  }

  return {
    theme: readonly(themeRef),
    isDark: computed(() => themeRef.value === "dark"),
    setTheme,
    toggleTheme,
    resetTheme,
  };
}
