import { createTypeAheadMatcher, findNextEnabledIndex } from "@applied-entropy/core";
import type { Ref } from "vue";
import type { AeMenuItemEntry } from "../AeMenu.vue";

export type AeMenuItemRole = "menuitem" | "menuitemcheckbox" | "menuitemradio";

export function resolveMenuItemRole(item: AeMenuItemEntry): AeMenuItemRole {
  if (item.role) {
    return item.role;
  }
  if (item.checked !== undefined) {
    return item.group !== undefined ? "menuitemradio" : "menuitemcheckbox";
  }
  return "menuitem";
}

export interface UseMenuItemsOptions {
  menuRef: Ref<HTMLElement | null>;
  onSelect: (id: string) => void;
  onToggleItem: (id: string, checked: boolean) => void;
  onClose: () => void;
}

export interface UseMenuItemsReturn {
  resolveItemRole: (item: AeMenuItemEntry) => AeMenuItemRole;
  focusFirstEnabled: () => void;
  resetTypeAhead: () => void;
  handleKeydown: (event: KeyboardEvent) => void;
  handleItemClick: (item: AeMenuItemEntry, event: MouseEvent) => void;
}

function isElementDisabled(el: HTMLElement): boolean {
  return (
    el.getAttribute("aria-disabled") === "true" || (el instanceof HTMLButtonElement && el.disabled)
  );
}

export function useMenuItems(options: UseMenuItemsOptions): UseMenuItemsReturn {
  const typeAhead = createTypeAheadMatcher();

  function getMenuItems(): HTMLElement[] {
    const menu = options.menuRef.value;
    if (!menu) {
      return [];
    }
    return Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([hidden])'));
  }

  function focusFirstEnabled(): void {
    const first = getMenuItems().find((el) => !isElementDisabled(el));
    first?.focus();
  }

  function resetTypeAhead(): void {
    typeAhead.reset();
  }

  function handleKeydown(event: KeyboardEvent): void {
    const items = getMenuItems();
    if (items.length === 0) {
      return;
    }
    const activeIndex =
      document.activeElement instanceof HTMLElement ? items.indexOf(document.activeElement) : -1;

    const nextIndex = findNextEnabledIndex(
      items.map((el) => ({ disabled: isElementDisabled(el) })),
      activeIndex,
      event.key,
    );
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
      const hit = typeAhead.match(
        items.map((el) => ({ label: el.textContent ?? "", disabled: isElementDisabled(el) })),
        event.key,
        activeIndex,
      );
      if (hit >= 0) {
        event.preventDefault();
        items[hit]?.focus();
      }
    }
  }

  function handleItemClick(item: AeMenuItemEntry, event: MouseEvent): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    const role = resolveMenuItemRole(item);
    if (role === "menuitemcheckbox") {
      options.onToggleItem(item.id, !(item.checked ?? false));
      options.onSelect(item.id);
      return;
    }
    if (role === "menuitemradio") {
      options.onToggleItem(item.id, true);
      options.onSelect(item.id);
      return;
    }
    options.onClose();
    options.onSelect(item.id);
  }

  return {
    resolveItemRole: resolveMenuItemRole,
    focusFirstEnabled,
    resetTypeAhead,
    handleKeydown,
    handleItemClick,
  };
}
