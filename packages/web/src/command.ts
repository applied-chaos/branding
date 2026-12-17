import {
  getCommandPaletteNextIndex,
  matchesCommandHotkey,
  matchesCommandQuery,
  type AeHandle,
} from "@applied-entropy/core";
import { attachDialogDelegation, bindDialog } from "./dialog.js";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeCommandPaletteOptions {
  hotkey?: string | false;
  lightDismiss?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (id: string, item: HTMLElement) => void;
}

export interface AeCommandPaletteHandle extends AeHandle<AeCommandPaletteOptions> {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  filter: (query: string) => number;
  reset: () => void;
}

function resolveHotkey(dialog: HTMLDialogElement, explicit?: string | false): string | false {
  if (explicit !== undefined) {
    return explicit;
  }
  const attr = dialog.dataset.aeHotkey;
  if (attr === "false" || attr === "none" || attr === "") {
    return false;
  }
  return attr ?? "k";
}

function isCommandItemDisabled(item: HTMLElement): boolean {
  return (
    item.getAttribute("aria-disabled") === "true" ||
    (item instanceof HTMLButtonElement && item.disabled)
  );
}

const activePalettes = new WeakMap<HTMLDialogElement, AeCommandPaletteHandle>();

export function createCommandPalette(
  dialog: HTMLDialogElement,
  options: AeCommandPaletteOptions = {},
): AeCommandPaletteHandle {
  const existing = activePalettes.get(dialog);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeCommandPaletteOptions = {
    lightDismiss: true,
    ...options,
  };

  const controller = new AbortController();

  const getInput = (): HTMLInputElement | null =>
    dialog.querySelector<HTMLInputElement>(".ae-command__input, [data-ae-filter]");

  const getListContainer = (): HTMLElement => {
    const input = getInput();
    const targetId = input?.dataset.aeFilter;
    if (targetId) {
      const byId = (dialog.ownerDocument ?? document).getElementById(targetId);
      if (byId) {
        return byId;
      }
    }
    return dialog.querySelector<HTMLElement>(".ae-command__list") ?? dialog;
  };

  const getAllItems = (): HTMLElement[] =>
    Array.from(
      getListContainer().querySelectorAll<HTMLElement>(".ae-command__item, [data-ae-filter-item]"),
    );

  const getVisibleItems = (): HTMLElement[] => getAllItems().filter((item) => !item.hidden);

  const filter = (query: string): number => {
    const list = getListContainer();
    const items = getAllItems();
    let shown = 0;

    for (const item of items) {
      const searchable = [item.textContent ?? "", item.dataset.aeKeywords ?? ""].join(" ");
      const hit = matchesCommandQuery(searchable, query);
      item.hidden = !hit;
      if (hit) {
        shown += 1;
      }
    }

    for (const group of list.querySelectorAll<HTMLElement>(".ae-command__group")) {
      const hasVisible = Boolean(
        group.querySelector(".ae-command__item:not([hidden]), [data-ae-filter-item]:not([hidden])"),
      );
      group.hidden = !hasVisible;
    }

    const empty = list.querySelector<HTMLElement>(".ae-command__empty, [data-ae-filter-empty]");
    if (empty) {
      empty.hidden = shown > 0;
    }

    return shown;
  };

  const reset = (): void => {
    const input = getInput();
    if (input) {
      input.value = "";
    }
    filter("");
  };

  const dialogBinding = bindDialog(dialog, {
    lightDismiss: current.lightDismiss,
    onOpenChange: (open) => {
      if (!open) {
        reset();
      }
      current.onOpenChange?.(open);
    },
  });

  const open = (): void => {
    dialogBinding.open();
    getInput()?.focus();
  };

  const close = (): void => {
    dialogBinding.close();
    reset();
  };

  const toggle = (): void => {
    if (dialogBinding.isOpen()) {
      close();
    } else {
      open();
    }
  };

  const selectItem = (item: HTMLElement): void => {
    if (isCommandItemDisabled(item)) {
      return;
    }
    const id = item.dataset.aeCommandId || item.id || item.textContent?.trim() || "";
    close();
    current.onSelect?.(id, item);
  };

  dialog.addEventListener(
    "input",
    (event) => {
      const raw = event.target;
      if (raw instanceof HTMLInputElement && raw.matches(".ae-command__input, [data-ae-filter]")) {
        filter(raw.value);
      }
    },
    { signal: controller.signal },
  );

  dialog.addEventListener(
    "click",
    (event) => {
      const raw = event.target;
      if (!(raw instanceof Element)) {
        return;
      }
      const item = raw.closest<HTMLElement>(".ae-command__item");
      if (!item || !dialog.contains(item)) {
        return;
      }
      if (isCommandItemDisabled(item)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      selectItem(item);
    },
    { signal: controller.signal },
  );

  dialog.addEventListener(
    "keydown",
    (event) => {
      const input = getInput();
      const visible = getVisibleItems();
      const activeEl = document.activeElement;
      const inInput = input !== null && activeEl === input;

      if (event.key === "Enter" && inInput) {
        const firstEnabled = visible.find((item) => !isCommandItemDisabled(item));
        if (firstEnabled) {
          event.preventDefault();
          selectItem(firstEnabled);
        }
        return;
      }

      const activeIndex = inInput
        ? -1
        : activeEl instanceof HTMLElement
          ? visible.indexOf(activeEl)
          : -1;

      const next = getCommandPaletteNextIndex(
        visible.map((item) => ({ disabled: isCommandItemDisabled(item) })),
        activeIndex,
        event.key,
      );

      if (next === null) {
        return;
      }

      event.preventDefault();
      if (next === "input") {
        input?.focus();
      } else {
        visible[next]?.focus();
      }
    },
    { signal: controller.signal },
  );

  const doc = dialog.ownerDocument ?? document;
  doc.addEventListener(
    "keydown",
    (event) => {
      const hotkey = resolveHotkey(dialog, current.hotkey);
      if (hotkey === false || !matchesCommandHotkey(event, hotkey)) {
        return;
      }
      event.preventDefault();
      toggle();
    },
    { signal: controller.signal },
  );

  const handle: AeCommandPaletteHandle = {
    open,
    close,
    toggle,
    isOpen: () => dialogBinding.isOpen(),
    filter,
    reset,
    update(nextOptions?: Partial<AeCommandPaletteOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
      dialogBinding.updateOptions({
        lightDismiss: current.lightDismiss,
      });
    },
    destroy() {
      controller.abort();
      dialogBinding.destroy();
      activePalettes.delete(dialog);
    },
  };

  activePalettes.set(dialog, handle);
  return handle;
}

export function initCommandPalettes(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeCommandPaletteHandle[] = [];
  const detachDelegation = attachDialogDelegation(root);

  for (const dialog of queryAllMatching<HTMLDialogElement>(
    root,
    "dialog.ae-command, dialog[data-ae-command]",
  )) {
    if (activePalettes.has(dialog)) {
      continue;
    }
    markInitialized(dialog, "command");
    handles.push(createCommandPalette(dialog));
  }

  return () => {
    detachDelegation();
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
