import type { AeHandle, AeModalSize } from "@applied-entropy/core";
import { attachDialogDelegation, bindDialog, type DialogBindingOptions } from "./dialog.js";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeModalOptions extends DialogBindingOptions {
  size?: AeModalSize;
}

export interface AeModalHandle extends AeHandle<AeModalOptions> {
  open: () => void;
  close: (returnValue?: string) => void;
  isOpen: () => boolean;
}

function applyModalSize(dialog: HTMLDialogElement, size?: AeModalSize): void {
  if (!size) {
    return;
  }
  dialog.classList.toggle("ae-modal--sm", size === "sm");
  dialog.classList.toggle("ae-modal--lg", size === "lg");
  dialog.classList.toggle("ae-modal--xl", size === "xl");
}

const activeModals = new WeakMap<HTMLDialogElement, AeModalHandle>();

export function createModal(
  dialog: HTMLDialogElement,
  options: AeModalOptions = {},
): AeModalHandle {
  const existing = activeModals.get(dialog);
  if (existing) {
    existing.update(options);
    return existing;
  }

  applyModalSize(dialog, options.size);
  const binding = bindDialog(dialog, options);

  const handle: AeModalHandle = {
    open: binding.open,
    close: binding.close,
    isOpen: binding.isOpen,
    update(nextOptions?: Partial<AeModalOptions>) {
      if (!nextOptions) {
        return;
      }
      if (nextOptions.size) {
        applyModalSize(dialog, nextOptions.size);
      }
      binding.updateOptions(nextOptions);
    },
    destroy() {
      binding.destroy();
      activeModals.delete(dialog);
    },
  };

  activeModals.set(dialog, handle);
  return handle;
}

export function initModals(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeModalHandle[] = [];
  const detachDelegation = attachDialogDelegation(root);

  for (const dialog of queryAllMatching<HTMLDialogElement>(
    root,
    "dialog.ae-modal, dialog[data-ae-modal]",
  )) {
    if (!activeModals.has(dialog)) {
      markInitialized(dialog, "modal");
      handles.push(createModal(dialog));
    }
  }

  return () => {
    detachDelegation();
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
