import {
  getNextRovingIndex,
  isRovingKey,
  type AeHandle,
  type AeRovingOrientation,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeToolbarOptions {
  orientation?: AeRovingOrientation;
  loop?: boolean;
}

const FOCUSABLE_ITEM_SELECTOR =
  'button:not(:disabled):not([aria-disabled="true"]), a[href]:not([aria-disabled="true"]), input:not(:disabled), select:not(:disabled)';

const activeToolbars = new WeakMap<HTMLElement, AeHandle<AeToolbarOptions>>();

function getToolbarItems(toolbar: HTMLElement): HTMLElement[] {
  return Array.from(toolbar.querySelectorAll<HTMLElement>(FOCUSABLE_ITEM_SELECTOR)).filter(
    (el) => !el.hidden && !el.closest("[hidden]"),
  );
}

function syncTabIndices(toolbar: HTMLElement, activeItem?: HTMLElement): void {
  const items = getToolbarItems(toolbar);
  if (items.length === 0) {
    return;
  }
  const current =
    (activeItem && items.includes(activeItem) ? activeItem : null) ??
    items.find((el) => el.tabIndex === 0) ??
    items[0]!;
  for (const item of items) {
    item.tabIndex = item === current ? 0 : -1;
  }
}

export function createToolbar(
  toolbar: HTMLElement,
  options: AeToolbarOptions = {},
): AeHandle<AeToolbarOptions> {
  let current: AeToolbarOptions = { ...options };
  const controller = new AbortController();

  if (!toolbar.hasAttribute("role")) {
    toolbar.setAttribute("role", "toolbar");
  }
  syncTabIndices(toolbar);

  const getOrientation = (): AeRovingOrientation =>
    current.orientation ??
    (toolbar.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal");

  toolbar.addEventListener(
    "keydown",
    (event) => {
      const orientation = getOrientation();
      if (!isRovingKey(event.key, orientation)) {
        return;
      }
      const items = getToolbarItems(toolbar);
      if (items.length === 0) {
        return;
      }
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const currentIndex = active ? items.indexOf(active) : -1;
      if (currentIndex === -1) {
        return;
      }
      const nextIndex = getNextRovingIndex(currentIndex, items.length, event.key, {
        orientation,
        loop: current.loop ?? true,
      });
      if (nextIndex === null) {
        return;
      }
      event.preventDefault();
      const nextItem = items[nextIndex]!;
      syncTabIndices(toolbar, nextItem);
      nextItem.focus();
    },
    { signal: controller.signal },
  );

  toolbar.addEventListener(
    "focusin",
    (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && getToolbarItems(toolbar).includes(target)) {
        syncTabIndices(toolbar, target);
      }
    },
    { signal: controller.signal },
  );

  return {
    update(nextOptions?: Partial<AeToolbarOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      syncTabIndices(toolbar);
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initToolbars(root: ParentNode, _context: AeInitContext): () => void {
  const handles: Array<{ el: HTMLElement; handle: AeHandle<AeToolbarOptions> }> = [];
  for (const el of queryAllMatching<HTMLElement>(
    root,
    '[data-ae-toolbar], .ae-toolbar[role="toolbar"]',
  )) {
    if (!markInitialized(el, "toolbar")) {
      continue;
    }
    const handle = createToolbar(el);
    activeToolbars.set(el, handle);
    handles.push({ el, handle });
  }

  return () => {
    for (const { el, handle } of handles) {
      handle.destroy();
      activeToolbars.delete(el);
    }
  };
}
