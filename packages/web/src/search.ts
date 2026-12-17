import type { AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeSearchOptions {
  input?: HTMLInputElement;
  clearButton?: HTMLElement;
  onClear?: () => void;
}

export interface AeSearchHandle extends AeHandle<AeSearchOptions> {
  clear: () => void;
  sync: () => void;
}

const handledClearClicks = new WeakSet<Event>();
const boundSearchRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function resolveSearchParts(
  containerOrButton: HTMLElement,
  options: AeSearchOptions = {},
): { input: HTMLInputElement | null; clearButton: HTMLElement | null } {
  const clearButton =
    options.clearButton ??
    (containerOrButton.matches("[data-ae-search-clear]")
      ? containerOrButton
      : containerOrButton.querySelector<HTMLElement>("[data-ae-search-clear], .ae-search__clear"));

  let input = options.input ?? null;
  if (!input && clearButton?.dataset.aeSearchClear) {
    const found = (clearButton.ownerDocument ?? document).getElementById(
      clearButton.dataset.aeSearchClear,
    );
    if (found instanceof HTMLInputElement) {
      input = found;
    }
  }
  if (!input) {
    const scope = containerOrButton.closest(".ae-search, .ae-input-group") ?? containerOrButton;
    input = scope.querySelector<HTMLInputElement>("input");
  }

  return { input, clearButton };
}

function syncSearchClear(input: HTMLInputElement, clearButton: HTMLElement | null): void {
  if (!clearButton) {
    return;
  }
  clearButton.hidden = input.value.length === 0 || input.disabled || input.readOnly;
}

function clearSearchInput(input: HTMLInputElement, clearButton: HTMLElement | null): void {
  if (input.disabled || input.readOnly) {
    return;
  }
  input.value = "";
  syncSearchClear(input, clearButton);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.dispatchEvent(new CustomEvent("ae:search-clear", { bubbles: true }));
  input.focus();
}

export function createSearch(element: HTMLElement, options: AeSearchOptions = {}): AeSearchHandle {
  let current: AeSearchOptions = { ...options };
  const controller = new AbortController();

  const sync = (): void => {
    const { input, clearButton } = resolveSearchParts(element, current);
    if (input) {
      syncSearchClear(input, clearButton);
    }
  };

  const clear = (): void => {
    const { input, clearButton } = resolveSearchParts(element, current);
    if (!input) {
      return;
    }
    clearSearchInput(input, clearButton);
    current.onClear?.();
  };

  const { input, clearButton } = resolveSearchParts(element, current);
  if (input) {
    input.addEventListener("input", sync, { signal: controller.signal });
    input.addEventListener("change", sync, { signal: controller.signal });
  }
  if (clearButton) {
    clearButton.addEventListener(
      "click",
      (event) => {
        if (handledClearClicks.has(event)) {
          return;
        }
        handledClearClicks.add(event);
        clear();
      },
      { signal: controller.signal },
    );
  }

  sync();

  return {
    clear,
    sync,
    update(nextOptions?: Partial<AeSearchOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      sync();
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initSearches(root: ParentNode, _context: AeInitContext): () => void {
  for (const btn of queryAllMatching<HTMLElement>(root, "[data-ae-search-clear]")) {
    markInitialized(btn, "search-clear");
    const { input, clearButton } = resolveSearchParts(btn);
    if (input) {
      syncSearchClear(input, clearButton);
    }
  }

  const target: EventTarget = root;
  const existing = boundSearchRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundSearchRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundSearchRoots.set(target, entry);

  const syncFromInput = (event: Event) => {
    const rawTarget = event.target;
    if (!(rawTarget instanceof HTMLInputElement)) {
      return;
    }
    const group = rawTarget.closest<HTMLElement>(".ae-search, .ae-input-group");
    if (!group) {
      return;
    }
    const clearButton = group.querySelector<HTMLElement>("[data-ae-search-clear]");
    if (clearButton) {
      syncSearchClear(rawTarget, clearButton);
    }
  };

  target.addEventListener("input", syncFromInput, { signal: controller.signal });
  target.addEventListener("change", syncFromInput, { signal: controller.signal });

  target.addEventListener(
    "click",
    (event) => {
      if (handledClearClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const button = rawTarget.closest<HTMLElement>("[data-ae-search-clear]");
      if (!button) {
        return;
      }
      const { input } = resolveSearchParts(button);
      if (!input) {
        return;
      }
      handledClearClicks.add(event);
      clearSearchInput(input, button);
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundSearchRoots.delete(target);
    }
  };
}
