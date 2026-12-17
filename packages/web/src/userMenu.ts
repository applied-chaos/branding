import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { createMenu, hasActiveMenu, type AeMenuHandle, type AeMenuOptions } from "./menu.js";

export interface AeUserMenuOptions extends AeMenuOptions {
  compact?: boolean;
}

export interface AeUserMenuHandle extends AeMenuHandle {
  setCompact: (compact: boolean) => void;
}

export function createUserMenu(
  trigger: HTMLElement,
  menu: HTMLElement,
  options: AeUserMenuOptions = {},
): AeUserMenuHandle {
  if (options.compact !== undefined) {
    trigger.classList.toggle("ae-usermenu--compact", options.compact);
  }

  const menuHandle = createMenu(trigger, menu, {
    placement: options.placement ?? "bottom-end",
    offset: options.offset,
    margin: options.margin,
    forceFallback: options.forceFallback,
    closeOnSelect: options.closeOnSelect,
    onOpenChange: options.onOpenChange,
    onSelect: options.onSelect,
  });

  return {
    get mode() {
      return menuHandle.mode;
    },
    open: () => menuHandle.open(),
    close: () => menuHandle.close(),
    toggle: () => menuHandle.toggle(),
    isOpen: () => menuHandle.isOpen(),
    setCompact(compact: boolean) {
      trigger.classList.toggle("ae-usermenu--compact", compact);
    },
    update(nextOptions?: Partial<AeUserMenuOptions>) {
      if (nextOptions?.compact !== undefined) {
        trigger.classList.toggle("ae-usermenu--compact", nextOptions.compact);
      }
      menuHandle.update(nextOptions);
    },
    destroy() {
      menuHandle.destroy();
    },
  };
}

export function initUserMenus(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeUserMenuHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);

  for (const trigger of queryAllMatching<HTMLElement>(root, ".ae-usermenu[popovertarget]")) {
    const targetId = trigger.getAttribute("popovertarget");
    if (!targetId) {
      continue;
    }
    const menu = doc.getElementById(targetId);
    if (!menu || hasActiveMenu(menu)) {
      continue;
    }
    markInitialized(trigger, "user-menu");
    markInitialized(menu, "user-menu");
    handles.push(createUserMenu(trigger, menu));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
