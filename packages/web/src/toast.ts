import {
  DEFAULT_TOAST_TIMEOUT,
  MAX_TOASTS,
  createToastQueue,
  type AeHandle,
  type AeToastItem,
  type AeToastOptions,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeToastRegionOptions {
  container?: HTMLElement;
  max?: number;
  defaultTimeout?: number;
  exitDuration?: number;
}

export interface AeToastRegionHandle extends AeHandle<AeToastRegionOptions> {
  readonly element: HTMLElement;
  toast: (options: AeToastOptions) => () => void;
  dismiss: (id: number) => void;
  clear: () => void;
  promote: () => void;
}

function promotePopover(region: HTMLElement): void {
  if (typeof region.showPopover !== "function") {
    return;
  }
  // Hide and re-show so the toast region moves to the very top of the browser top layer above open <dialog> modals.
  if (region.matches(":popover-open")) {
    region.hidePopover();
  }
  region.showPopover();
}

function hidePopoverIfEmpty(region: HTMLElement): void {
  if (
    region.children.length === 0 &&
    typeof region.hidePopover === "function" &&
    region.matches(":popover-open")
  ) {
    region.hidePopover();
  }
}

function resolveExitDuration(explicit?: number): number {
  if (explicit !== undefined) {
    return Math.max(0, explicit);
  }
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return 0;
  }
  return 180;
}

export function createToastRegion(options: AeToastRegionOptions = {}): AeToastRegionHandle {
  let current: AeToastRegionOptions = { ...options };
  const doc = current.container?.ownerDocument ?? document;
  const host = current.container ?? doc.body;

  const region = doc.createElement("div");
  region.className = "ae-toasts";
  region.setAttribute("role", "status");
  region.setAttribute("aria-live", "polite");
  region.setAttribute("popover", "manual");
  host.append(region);

  const queue = createToastQueue({
    max: current.max ?? MAX_TOASTS,
    defaultTimeout: current.defaultTimeout ?? DEFAULT_TOAST_TIMEOUT,
  });

  const elements = new Map<number, HTMLElement>();
  const exitTimers = new Map<number, ReturnType<typeof setTimeout>>();

  const removeElementImmediately = (id: number): void => {
    const timer = exitTimers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      exitTimers.delete(id);
    }
    const el = elements.get(id);
    if (el) {
      el.remove();
      elements.delete(id);
    }
    hidePopoverIfEmpty(region);
  };

  const animateOut = (id: number): void => {
    const el = elements.get(id);
    if (!el || exitTimers.has(id)) {
      return;
    }
    const duration = resolveExitDuration(current.exitDuration);
    if (duration <= 0) {
      removeElementImmediately(id);
      return;
    }
    el.setAttribute("data-leaving", "");
    const timer = setTimeout(() => {
      removeElementImmediately(id);
    }, duration);
    exitTimers.set(id, timer);
  };

  const buildToastElement = (item: AeToastItem): HTMLElement => {
    const el = doc.createElement("div");
    el.className = `ae-toast ae-toast--${item.tone}`;
    el.dataset.aeToastId = String(item.id);

    const icon = doc.createElement("i");
    icon.className = `ae-i ae-i-${item.icon}`;
    icon.setAttribute("aria-hidden", "true");

    const body = doc.createElement("div");
    body.className = "ae-toast__body";
    const title = doc.createElement("strong");
    title.textContent = item.title;
    body.append(title);
    if (item.message) {
      const msg = doc.createElement("p");
      msg.textContent = item.message;
      body.append(msg);
    }

    const dismissBtn = doc.createElement("button");
    dismissBtn.className = "ae-btn ae-btn--icon ae-btn--sm ae-btn--quiet";
    dismissBtn.type = "button";
    dismissBtn.setAttribute("aria-label", "Dismiss");
    const closeIcon = doc.createElement("i");
    closeIcon.className = "ae-i ae-i-x";
    closeIcon.setAttribute("aria-hidden", "true");
    dismissBtn.append(closeIcon);
    dismissBtn.addEventListener("click", () => {
      queue.dismiss(item.id);
    });

    el.addEventListener("pointerenter", () => queue.pause(item.id));
    el.addEventListener("focusin", () => queue.pause(item.id));
    el.addEventListener("pointerleave", () => queue.resume(item.id));
    el.addEventListener("focusout", () => queue.resume(item.id));

    el.append(icon, body, dismissBtn);
    return el;
  };

  const unsubscribe = queue.subscribe((items) => {
    const activeIds = new Set(items.map((item) => item.id));
    let added = false;

    for (const item of items) {
      if (!elements.has(item.id)) {
        const el = buildToastElement(item);
        elements.set(item.id, el);
        region.append(el);
        added = true;
      }
    }

    for (const [id] of elements) {
      if (!activeIds.has(id)) {
        // Evict immediately when a new toast pushes an older one past the max cap.
        if (added) {
          removeElementImmediately(id);
        } else {
          animateOut(id);
        }
      }
    }

    if (added && items.length > 0) {
      promotePopover(region);
    }
  });

  return {
    element: region,
    toast(toastOptions: AeToastOptions) {
      const result = queue.push(toastOptions);
      return result.dismiss;
    },
    dismiss(id: number) {
      queue.dismiss(id);
    },
    clear() {
      queue.clear();
      for (const id of [...elements.keys()]) {
        removeElementImmediately(id);
      }
    },
    promote() {
      if (region.children.length > 0) {
        promotePopover(region);
      }
    },
    update(nextOptions?: Partial<AeToastRegionOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      unsubscribe();
      queue.clear();
      for (const id of [...elements.keys()]) {
        removeElementImmediately(id);
      }
      region.remove();
    },
  };
}

let defaultRegion: AeToastRegionHandle | null = null;

function ensureDefaultRegion(): AeToastRegionHandle {
  if (!defaultRegion || !defaultRegion.element.isConnected) {
    defaultRegion?.destroy();
    defaultRegion = createToastRegion();
  }
  return defaultRegion;
}

export function toast(options: AeToastOptions): () => void {
  return ensureDefaultRegion().toast(options);
}

export function dismissToast(id: number): void {
  defaultRegion?.dismiss(id);
}

export function clearToasts(): void {
  defaultRegion?.clear();
}

const boundToastRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();
const handledToastClicks = new WeakSet<Event>();

export function initToasts(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-toast]")) {
    markInitialized(el, "toast");
  }

  const target: EventTarget = root;
  const existing = boundToastRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundToastRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundToastRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledToastClicks.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element)) {
        return;
      }
      const trigger = raw.closest<HTMLElement>("[data-ae-toast]");
      if (!trigger) {
        return;
      }
      handledToastClicks.add(event);
      const payload = trigger.dataset.aeToast ?? "";
      try {
        const parsed = JSON.parse(payload) as AeToastOptions;
        if (parsed && typeof parsed === "object" && typeof parsed.title === "string") {
          toast(parsed);
        } else {
          toast({ title: payload });
        }
      } catch {
        toast({ title: payload });
      }
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundToastRoots.delete(target);
    }
  };
}
