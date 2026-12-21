import {
  attachAnchorPositioning,
  createTypeAheadMatcher,
  findNextEnabledIndex,
  type AeAnchorHandle,
  type AeHandle,
  type AePlacement,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeMenuOptions {
  placement?: AePlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  closeOnSelect?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: HTMLElement) => void;
}

export interface AeMenuHandle extends AeHandle<AeMenuOptions> {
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

function inferMenuPlacement(menu: HTMLElement, explicit?: AePlacement): AePlacement {
  if (explicit && VALID_PLACEMENTS.has(explicit)) {
    return explicit;
  }
  const attr = menu.dataset.aePlacement as AePlacement | undefined;
  if (attr && VALID_PLACEMENTS.has(attr)) {
    return attr;
  }
  const top = menu.classList.contains("ae-menu--top") || menu.classList.contains("ae-popover--top");
  const end = menu.classList.contains("ae-menu--end") || menu.classList.contains("ae-popover--end");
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

function applyMenuPlacementClasses(menu: HTMLElement, placement: AePlacement): void {
  menu.classList.toggle("ae-menu--top", placement.startsWith("top"));
  menu.classList.toggle("ae-menu--end", placement.endsWith("end"));
}

function isItemDisabled(item: HTMLElement): boolean {
  return (
    item.getAttribute("aria-disabled") === "true" ||
    (item instanceof HTMLButtonElement && item.disabled)
  );
}

// An aria-disabled item with a description (disabled reason tooltip) stays reachable so keyboard users can read it
function isItemSkipped(item: HTMLElement): boolean {
  return isItemDisabled(item) && !item.hasAttribute("aria-describedby");
}

export function getMenuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([hidden])'));
}

export function focusFirstEnabledMenuItem(menu: HTMLElement): boolean {
  const items = getMenuItems(menu);
  const first = items.find((item) => !isItemDisabled(item));
  if (first) {
    first.focus();
    return true;
  }
  return false;
}

const activeMenus = new WeakMap<HTMLElement, AeMenuHandle>();

export function hasActiveMenu(menu: HTMLElement): boolean {
  return activeMenus.has(menu);
}

export function createMenu(
  trigger: HTMLElement | null,
  menu: HTMLElement,
  options: AeMenuOptions = {},
): AeMenuHandle {
  const existing = activeMenus.get(menu);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeMenuOptions = { ...options };
  let placement = inferMenuPlacement(menu, current.placement);
  if (current.placement) {
    applyMenuPlacementClasses(menu, placement);
  }

  const addedPopoverAttr = !menu.hasAttribute("popover");
  if (addedPopoverAttr) {
    menu.setAttribute("popover", "auto");
  }

  let anchorHandle: AeAnchorHandle | null = trigger
    ? attachAnchorPositioning(trigger, menu, {
        placement,
        offset: current.offset,
        margin: current.margin,
        forceFallback: current.forceFallback,
      })
    : null;

  const controller = new AbortController();
  const typeAhead = createTypeAheadMatcher();
  const usesNativeInvoker = Boolean(trigger?.hasAttribute("popovertarget"));
  let lastTrigger: HTMLElement | null = null;

  const isOpen = (): boolean => menu.matches(":popover-open");

  const open = (): void => {
    if (!isOpen() && typeof menu.showPopover === "function") {
      const active = document.activeElement;
      lastTrigger =
        active instanceof HTMLElement &&
        active !== document.body &&
        active !== document.documentElement &&
        !menu.contains(active)
          ? active
          : trigger;
      menu.showPopover();
      trigger?.setAttribute("aria-expanded", "true");
      anchorHandle?.update({
        placement,
        offset: current.offset,
        margin: current.margin,
      });
      focusFirstEnabledMenuItem(menu);
    }
  };

  const close = (): void => {
    if (isOpen() && typeof menu.hidePopover === "function") {
      menu.hidePopover();
      trigger?.setAttribute("aria-expanded", "false");
    }
  };

  const toggle = (): void => {
    if (isOpen()) {
      close();
    } else {
      open();
    }
  };

  if (trigger && !usesNativeInvoker) {
    trigger.addEventListener(
      "click",
      () => {
        toggle();
      },
      { signal: controller.signal },
    );
  }

  menu.addEventListener(
    "beforetoggle",
    (event) => {
      if ("newState" in event) {
        const nextOpen = (event as ToggleEvent).newState === "open";
        if (nextOpen && !lastTrigger && trigger) {
          lastTrigger =
            document.activeElement instanceof HTMLElement && !menu.contains(document.activeElement)
              ? document.activeElement
              : trigger;
        }
        trigger?.setAttribute("aria-expanded", String(nextOpen));
      }
    },
    { signal: controller.signal },
  );

  menu.addEventListener(
    "toggle",
    (event) => {
      const nextOpen = "newState" in event ? (event as ToggleEvent).newState === "open" : isOpen();
      trigger?.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) {
        typeAhead.reset();
        anchorHandle?.update({
          placement,
          offset: current.offset,
          margin: current.margin,
        });
        if (!menu.contains(document.activeElement)) {
          focusFirstEnabledMenuItem(menu);
        }
      } else {
        typeAhead.reset();
        if (
          lastTrigger &&
          lastTrigger.isConnected &&
          (document.activeElement === document.body || document.activeElement === null)
        ) {
          lastTrigger.focus();
        }
        lastTrigger = null;
      }
      current.onOpenChange?.(nextOpen);
    },
    { signal: controller.signal },
  );

  menu.addEventListener(
    "keydown",
    (event) => {
      const items = getMenuItems(menu);
      if (items.length === 0) {
        return;
      }
      const activeIndex =
        document.activeElement instanceof HTMLElement ? items.indexOf(document.activeElement) : -1;

      const navEntries = items.map((item) => ({ disabled: isItemSkipped(item) }));
      const nextIndex = findNextEnabledIndex(navEntries, activeIndex, event.key);
      if (nextIndex !== null) {
        event.preventDefault();
        items[nextIndex]?.focus();
        return;
      }

      if (
        event.key.length === 1 &&
        /\S/.test(event.key) &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const typeEntries = items.map((item) => ({
          label: item.textContent ?? "",
          disabled: isItemDisabled(item),
        }));
        const hit = typeAhead.match(typeEntries, event.key, activeIndex);
        if (hit >= 0) {
          event.preventDefault();
          items[hit]?.focus();
        }
      }
    },
    { signal: controller.signal },
  );

  menu.addEventListener(
    "click",
    (event) => {
      const raw = event.target;
      if (!(raw instanceof Element)) {
        return;
      }
      const item = raw.closest<HTMLElement>('[role^="menuitem"]');
      if (!item || !menu.contains(item)) {
        return;
      }
      if (isItemDisabled(item)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const role = item.getAttribute("role");
      if (role === "menuitemcheckbox") {
        const nextChecked = item.getAttribute("aria-checked") !== "true";
        item.setAttribute("aria-checked", String(nextChecked));
        current.onSelect?.(item);
        if (current.closeOnSelect === true) {
          close();
        }
        return;
      }

      if (role === "menuitemradio") {
        const group = item.closest('[role="group"]') ?? menu;
        for (const radio of group.querySelectorAll<HTMLElement>('[role="menuitemradio"]')) {
          radio.setAttribute("aria-checked", String(radio === item));
        }
        current.onSelect?.(item);
        if (current.closeOnSelect === true) {
          close();
        }
        return;
      }

      current.onSelect?.(item);
      if (current.closeOnSelect !== false) {
        close();
      }
    },
    { signal: controller.signal },
  );

  trigger?.setAttribute("aria-expanded", String(isOpen()));

  const handle: AeMenuHandle = {
    get mode() {
      return anchorHandle?.mode ?? "fallback";
    },
    open,
    close,
    toggle,
    isOpen,
    update(nextOptions?: Partial<AeMenuOptions>) {
      if (!nextOptions) {
        anchorHandle?.update();
        return;
      }
      const forceChanged =
        nextOptions.forceFallback !== undefined &&
        nextOptions.forceFallback !== current.forceFallback;
      current = { ...current, ...nextOptions };
      placement = inferMenuPlacement(menu, current.placement);
      if (nextOptions.placement) {
        applyMenuPlacementClasses(menu, placement);
      }
      if (trigger) {
        if (forceChanged) {
          anchorHandle?.destroy();
          anchorHandle = attachAnchorPositioning(trigger, menu, {
            placement,
            offset: current.offset,
            margin: current.margin,
            forceFallback: current.forceFallback,
          });
        } else {
          anchorHandle?.update({
            placement,
            offset: current.offset,
            margin: current.margin,
          });
        }
      }
    },
    destroy() {
      controller.abort();
      anchorHandle?.destroy();
      anchorHandle = null;
      if (addedPopoverAttr) {
        menu.removeAttribute("popover");
      }
      activeMenus.delete(menu);
    },
  };

  activeMenus.set(menu, handle);
  return handle;
}

export function initMenus(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeMenuHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);

  for (const trigger of queryAllMatching<HTMLElement>(root, "[popovertarget]")) {
    const targetId = trigger.getAttribute("popovertarget");
    if (!targetId) {
      continue;
    }
    const menu = doc.getElementById(targetId);
    if (
      !menu ||
      !menu.matches(".ae-menu") ||
      menu.matches(".ae-context-menu") ||
      activeMenus.has(menu)
    ) {
      continue;
    }
    markInitialized(trigger, "menu");
    markInitialized(menu, "menu");
    handles.push(createMenu(trigger, menu));
  }

  for (const menu of queryAllMatching<HTMLElement>(root, ".ae-menu:not(.ae-context-menu)")) {
    if (activeMenus.has(menu)) {
      continue;
    }
    markInitialized(menu, "menu");
    handles.push(createMenu(null, menu));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
