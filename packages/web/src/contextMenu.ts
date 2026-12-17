import {
  computeContextMenuPosition,
  resolveContextMenuPoint,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { createMenu, focusFirstEnabledMenuItem } from "./menu.js";

export interface AeContextMenuOptions {
  margin?: number;
  keyboardInset?: number;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: HTMLElement) => void;
}

export interface AeContextMenuHandle extends AeHandle<AeContextMenuOptions> {
  openAt: (x: number, y: number) => void;
  close: () => void;
  isOpen: () => boolean;
}

const activeContextMenus = new WeakMap<HTMLElement, AeContextMenuHandle>();

export function createContextMenu(
  target: HTMLElement,
  menu: HTMLElement,
  options: AeContextMenuOptions = {},
): AeContextMenuHandle {
  const existing = activeContextMenus.get(target);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeContextMenuOptions = {
    margin: 8,
    keyboardInset: 16,
    ...options,
  };

  menu.classList.add("ae-context-menu");
  const prevPopoverAttr = menu.getAttribute("popover");
  // Manual popover avoids instant light-dismiss when releasing the opening right-click.
  menu.setAttribute("popover", "manual");

  const menuHandle = createMenu(null, menu, {
    onSelect: (item) => {
      current.onSelect?.(item);
    },
  });

  const controller = new AbortController();
  let openController: AbortController | null = null;
  let lastFocus: HTMLElement | null = null;
  let openedByKeyTimestamp = 0;

  const isOpen = (): boolean => menu.matches(":popover-open");

  const teardownOpenListeners = (): void => {
    openController?.abort();
    openController = null;
  };

  const restoreFocus = (): void => {
    const recipient = lastFocus ?? target;
    lastFocus = null;
    if (
      recipient.isConnected &&
      (menu.contains(document.activeElement) ||
        document.activeElement === document.body ||
        document.activeElement === null)
    ) {
      recipient.focus();
    }
  };

  const close = (): void => {
    teardownOpenListeners();
    if (isOpen() && typeof menu.hidePopover === "function") {
      menu.hidePopover();
    }
    restoreFocus();
  };

  const positionMenu = (x: number, y: number): void => {
    const rect = menu.getBoundingClientRect();
    const width = menu.offsetWidth || rect.width;
    const height = menu.offsetHeight || rect.height;
    const pos = computeContextMenuPosition(
      { x, y },
      { width, height },
      { width: window.innerWidth, height: window.innerHeight },
      { margin: current.margin },
    );
    menu.style.left = `${pos.left}px`;
    menu.style.top = `${pos.top}px`;
  };

  const openAt = (x: number, y: number): void => {
    const active = document.activeElement;
    lastFocus =
      active instanceof HTMLElement &&
      active !== document.body &&
      active !== document.documentElement &&
      !menu.contains(active)
        ? active
        : target;
    teardownOpenListeners();

    if (isOpen()) {
      menu.hidePopover();
    }
    menu.showPopover();
    positionMenu(x, y);
    focusFirstEnabledMenuItem(menu);

    const dismissController = new AbortController();
    openController = dismissController;

    document.addEventListener(
      "pointerdown",
      (event) => {
        if (event.target instanceof Node && !menu.contains(event.target)) {
          close();
        }
      },
      { capture: true, signal: dismissController.signal },
    );

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      },
      { signal: dismissController.signal },
    );

    window.addEventListener(
      "scroll",
      () => {
        close();
      },
      { capture: true, passive: true, signal: dismissController.signal },
    );

    window.addEventListener(
      "resize",
      () => {
        close();
      },
      { passive: true, signal: dismissController.signal },
    );
  };

  menu.addEventListener(
    "toggle",
    (event) => {
      const nextOpen = "newState" in event ? (event as ToggleEvent).newState === "open" : isOpen();
      if (!nextOpen) {
        teardownOpenListeners();
        restoreFocus();
      }
      current.onOpenChange?.(nextOpen);
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "contextmenu",
    (event) => {
      event.preventDefault();
      // Avoid double-opening when Shift+F10 or ContextMenu keydown already fired in the same tick.
      if (Date.now() - openedByKeyTimestamp < 50 && event.clientX === 0 && event.clientY === 0) {
        return;
      }
      const point = resolveContextMenuPoint(
        { x: event.clientX, y: event.clientY },
        target.getBoundingClientRect(),
        current.keyboardInset,
      );
      openAt(point.x, point.y);
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "keydown",
    (event) => {
      const isContextKey = event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");
      if (!isContextKey) {
        return;
      }
      event.preventDefault();
      openedByKeyTimestamp = Date.now();
      const point = resolveContextMenuPoint(
        { x: 0, y: 0 },
        target.getBoundingClientRect(),
        current.keyboardInset,
      );
      openAt(point.x, point.y);
    },
    { signal: controller.signal },
  );

  const handle: AeContextMenuHandle = {
    openAt,
    close,
    isOpen,
    update(nextOptions?: Partial<AeContextMenuOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      teardownOpenListeners();
      if (isOpen()) {
        menu.hidePopover();
      }
      controller.abort();
      menuHandle.destroy();
      menu.style.removeProperty("left");
      menu.style.removeProperty("top");
      if (prevPopoverAttr === null) {
        menu.removeAttribute("popover");
      } else {
        menu.setAttribute("popover", prevPopoverAttr);
      }
      activeContextMenus.delete(target);
    },
  };

  activeContextMenus.set(target, handle);
  return handle;
}

export function initContextMenus(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeContextMenuHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);

  for (const area of queryAllMatching<HTMLElement>(root, "[data-ae-context-menu]")) {
    const menuId = area.dataset.aeContextMenu;
    if (!menuId) {
      continue;
    }
    const menu = doc.getElementById(menuId);
    if (!menu || activeContextMenus.has(area)) {
      continue;
    }
    markInitialized(area, "context-menu");
    markInitialized(menu, "context-menu");
    handles.push(createContextMenu(area, menu));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
