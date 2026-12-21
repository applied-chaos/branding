import { DEFAULT_THEME_STORAGE_KEY, normalizeLocale } from "@applied-entropy/core";

export interface AeInitOptions {
  locale?: string;
  storageKey?: string;
}

export interface AeInitContext {
  readonly locale: string;
  readonly storageKey: string;
}

export type AeWidgetInitializer = (root: ParentNode, context: AeInitContext) => void | (() => void);

export interface AeInitHandle {
  readonly locale: string;
  readonly storageKey: string;
  destroy: () => void;
}

export interface AeObserveOptions extends AeInitOptions {
  /** Run init(root) immediately when observation begins. Defaults to true. */
  immediate?: boolean;
}

const DEFAULT_INIT_KEY = "default";
const initializedElements = new WeakMap<Element, Set<string>>();
const widgetRegistry = new Map<string, AeWidgetInitializer>();

export function markInitialized(el: Element, key = DEFAULT_INIT_KEY): boolean {
  let keys = initializedElements.get(el);
  if (!keys) {
    keys = new Set();
    initializedElements.set(el, keys);
  }
  if (keys.has(key)) {
    return false;
  }
  keys.add(key);
  if (el instanceof HTMLElement && !el.dataset.aeInit) {
    el.dataset.aeInit = "1";
  }
  return true;
}

export function isInitialized(el: Element, key = DEFAULT_INIT_KEY): boolean {
  return initializedElements.get(el)?.has(key) ?? false;
}

/** Elements rendered by `@applied-entropy/vue` carry this attribute and manage their own behaviour. */
export const VUE_OWNED_SELECTOR = "[data-ae-vue]";

export function queryAllMatching<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
): T[] {
  const results: T[] = [];
  if (root instanceof Element && root.matches(selector) && !root.matches(VUE_OWNED_SELECTOR)) {
    results.push(root as T);
  }
  for (const el of root.querySelectorAll<T>(selector)) {
    if (!el.matches(VUE_OWNED_SELECTOR)) {
      results.push(el);
    }
  }
  return results;
}

export function registerWidget(name: string, initializer: AeWidgetInitializer): void {
  widgetRegistry.set(name, initializer);
}

export function hasWidget(name: string): boolean {
  return widgetRegistry.has(name);
}

export function init(root: ParentNode = document, options: AeInitOptions = {}): AeInitHandle {
  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  const context: AeInitContext = {
    locale: normalizeLocale(options.locale ?? docLang),
    storageKey: options.storageKey ?? DEFAULT_THEME_STORAGE_KEY,
  };

  const cleanups: Array<() => void> = [];
  for (const initializer of widgetRegistry.values()) {
    const cleanup = initializer(root, context);
    if (typeof cleanup === "function") {
      cleanups.push(cleanup);
    }
  }

  let destroyed = false;
  return {
    locale: context.locale,
    storageKey: context.storageKey,
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      while (cleanups.length > 0) {
        cleanups.pop()?.();
      }
    },
  };
}

export function observe(
  root: Node = typeof document !== "undefined"
    ? (document.body ?? document.documentElement)
    : ({} as Node),
  options: AeObserveOptions = {},
): () => void {
  const { immediate = true, ...initOptions } = options;
  const handles: AeInitHandle[] = [];

  if (immediate && "querySelectorAll" in root) {
    handles.push(init(root as ParentNode, initOptions));
  }

  if (typeof MutationObserver === "undefined" || !(root instanceof Node)) {
    return () => {
      while (handles.length > 0) {
        handles.pop()?.destroy();
      }
    };
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof Element) {
          handles.push(init(node, initOptions));
        }
      }
    }
  });

  observer.observe(root, { childList: true, subtree: true });

  return () => {
    observer.disconnect();
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
