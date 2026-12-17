import type { AeDrawerSide, AeDrawerSize, AeHandle } from "@applied-entropy/core";
import { attachDialogDelegation, bindDialog, type DialogBindingOptions } from "./dialog.js";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeDrawerOptions extends Omit<DialogBindingOptions, "alert"> {
  side?: AeDrawerSide;
  size?: AeDrawerSize;
}

export interface AeDrawerHandle extends AeHandle<AeDrawerOptions> {
  open: () => void;
  close: (returnValue?: string) => void;
  isOpen: () => boolean;
}

function applyDrawerModifiers(
  dialog: HTMLDialogElement,
  side?: AeDrawerSide,
  size?: AeDrawerSize,
): void {
  if (side) {
    dialog.classList.toggle("ae-drawer--left", side === "left");
  }
  if (size) {
    dialog.classList.toggle("ae-drawer--sm", size === "sm");
    dialog.classList.toggle("ae-drawer--lg", size === "lg");
  }
}

const activeDrawers = new WeakMap<HTMLDialogElement, AeDrawerHandle>();

export function createDrawer(
  dialog: HTMLDialogElement,
  options: AeDrawerOptions = {},
): AeDrawerHandle {
  const existing = activeDrawers.get(dialog);
  if (existing) {
    existing.update(options);
    return existing;
  }

  applyDrawerModifiers(dialog, options.side, options.size);
  const binding = bindDialog(dialog, options);

  const handle: AeDrawerHandle = {
    open: binding.open,
    close: binding.close,
    isOpen: binding.isOpen,
    update(nextOptions?: Partial<AeDrawerOptions>) {
      if (!nextOptions) {
        return;
      }
      applyDrawerModifiers(dialog, nextOptions.side, nextOptions.size);
      binding.updateOptions(nextOptions);
    },
    destroy() {
      binding.destroy();
      activeDrawers.delete(dialog);
    },
  };

  activeDrawers.set(dialog, handle);
  return handle;
}

export function initDrawers(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeDrawerHandle[] = [];
  const detachDelegation = attachDialogDelegation(root);

  for (const dialog of queryAllMatching<HTMLDialogElement>(
    root,
    "dialog.ae-drawer, dialog[data-ae-drawer]",
  )) {
    if (!activeDrawers.has(dialog)) {
      markInitialized(dialog, "drawer");
      handles.push(createDrawer(dialog));
    }
  }

  return () => {
    detachDelegation();
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
