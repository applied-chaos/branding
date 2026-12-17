import {
  attachAnchorPositioning,
  type AeAnchorHandle,
  type AeHandle,
  type AePlacement,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AePopoverOptions {
  placement?: AePlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface AePopoverHandle extends AeHandle<AePopoverOptions> {
  readonly mode: "native" | "fallback";
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
}

const VALID_PLACEMENTS = new Set<AePlacement>([
  "bottom-start",
  "bottom-end",
  "top-start",
  "top-end",
]);

function inferPlacement(popover: HTMLElement, explicit?: AePlacement): AePlacement {
  if (explicit && VALID_PLACEMENTS.has(explicit)) {
    return explicit;
  }
  const attr = popover.dataset.aePlacement as AePlacement | undefined;
  if (attr && VALID_PLACEMENTS.has(attr)) {
    return attr;
  }
  const top = popover.classList.contains("ae-popover--top");
  const end =
    popover.classList.contains("ae-popover--end") || popover.classList.contains("ae-menu--end");
  if (top && end) {
    return "top-end";
  }
  if (top) {
    return "top-start";
  }
  if (end) {
    return "bottom-end";
  }
  return "bottom-start";
}

function applyPlacementClasses(popover: HTMLElement, placement: AePlacement): void {
  popover.classList.toggle("ae-popover--top", placement.startsWith("top"));
  popover.classList.toggle("ae-popover--end", placement.endsWith("end"));
}

const activePopovers = new WeakMap<HTMLElement, AePopoverHandle>();

export function createPopover(
  trigger: HTMLElement,
  popover: HTMLElement,
  options: AePopoverOptions = {},
): AePopoverHandle {
  const existing = activePopovers.get(popover);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AePopoverOptions = { ...options };
  let placement = inferPlacement(popover, current.placement);
  if (current.placement) {
    applyPlacementClasses(popover, placement);
  }

  const addedPopoverAttr = !popover.hasAttribute("popover");
  if (addedPopoverAttr) {
    popover.setAttribute("popover", "auto");
  }

  let anchorHandle: AeAnchorHandle = attachAnchorPositioning(trigger, popover, {
    placement,
    offset: current.offset,
    margin: current.margin,
    forceFallback: current.forceFallback,
  });

  const controller = new AbortController();
  const usesNativeInvoker = trigger.hasAttribute("popovertarget");
  let lastTrigger: HTMLElement | null = null;

  const isOpen = (): boolean => popover.matches(":popover-open");

  const open = (): void => {
    if (!isOpen() && typeof popover.showPopover === "function") {
      lastTrigger =
        document.activeElement instanceof HTMLElement ? document.activeElement : trigger;
      popover.showPopover();
      trigger.setAttribute("aria-expanded", "true");
      anchorHandle.update({
        placement,
        offset: current.offset,
        margin: current.margin,
      });
    }
  };

  const close = (): void => {
    if (isOpen() && typeof popover.hidePopover === "function") {
      popover.hidePopover();
      trigger.setAttribute("aria-expanded", "false");
    }
  };

  const toggle = (): void => {
    if (isOpen()) {
      close();
    } else {
      open();
    }
  };

  if (!usesNativeInvoker) {
    trigger.addEventListener(
      "click",
      () => {
        toggle();
      },
      { signal: controller.signal },
    );
  }

  popover.addEventListener(
    "beforetoggle",
    (event) => {
      if ("newState" in event) {
        const nextOpen = (event as ToggleEvent).newState === "open";
        trigger.setAttribute("aria-expanded", String(nextOpen));
      }
    },
    { signal: controller.signal },
  );

  popover.addEventListener(
    "toggle",
    (event) => {
      const nextOpen = "newState" in event ? (event as ToggleEvent).newState === "open" : isOpen();
      trigger.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) {
        anchorHandle.update({
          placement,
          offset: current.offset,
          margin: current.margin,
        });
        const autofocus = popover.querySelector<HTMLElement>("[autofocus]");
        autofocus?.focus();
      } else if (
        lastTrigger &&
        lastTrigger.isConnected &&
        (document.activeElement === document.body || document.activeElement === null)
      ) {
        lastTrigger.focus();
        lastTrigger = null;
      }
      current.onOpenChange?.(nextOpen);
    },
    { signal: controller.signal },
  );

  trigger.setAttribute("aria-expanded", String(isOpen()));

  const handle: AePopoverHandle = {
    get mode() {
      return anchorHandle.mode;
    },
    open,
    close,
    toggle,
    isOpen,
    update(nextOptions?: Partial<AePopoverOptions>) {
      if (!nextOptions) {
        anchorHandle.update();
        return;
      }
      const forceChanged =
        nextOptions.forceFallback !== undefined &&
        nextOptions.forceFallback !== current.forceFallback;
      current = { ...current, ...nextOptions };
      placement = inferPlacement(popover, current.placement);
      if (nextOptions.placement) {
        applyPlacementClasses(popover, placement);
      }
      if (forceChanged) {
        anchorHandle.destroy();
        anchorHandle = attachAnchorPositioning(trigger, popover, {
          placement,
          offset: current.offset,
          margin: current.margin,
          forceFallback: current.forceFallback,
        });
      } else {
        anchorHandle.update({
          placement,
          offset: current.offset,
          margin: current.margin,
        });
      }
    },
    destroy() {
      controller.abort();
      anchorHandle.destroy();
      if (addedPopoverAttr) {
        popover.removeAttribute("popover");
      }
      activePopovers.delete(popover);
    },
  };

  activePopovers.set(popover, handle);
  return handle;
}

export function initPopovers(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AePopoverHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);

  const wireTrigger = (trigger: HTMLElement): void => {
    const targetId = trigger.getAttribute("popovertarget");
    if (!targetId) {
      return;
    }
    const popover = doc.getElementById(targetId);
    if (
      !popover ||
      popover.matches(
        "dialog, .ae-toasts, .ae-context-menu, .ae-menu, .ae-notifications, .ae-filter-select__popover, .ae-date-picker__popover",
      ) ||
      activePopovers.has(popover)
    ) {
      return;
    }
    markInitialized(trigger, "popover");
    markInitialized(popover, "popover");
    handles.push(createPopover(trigger, popover));
  };

  for (const trigger of queryAllMatching<HTMLElement>(root, "[popovertarget]")) {
    wireTrigger(trigger);
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
