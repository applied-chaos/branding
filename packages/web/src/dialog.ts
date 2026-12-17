export interface DialogBindingOptions {
  lightDismiss?: boolean;
  persistent?: boolean;
  alert?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: (returnValue: string) => void;
}

export interface DialogBinding {
  open: () => void;
  close: (returnValue?: string) => void;
  isOpen: () => boolean;
  updateOptions: (next: Partial<DialogBindingOptions>) => void;
  destroy: () => void;
}

const dialogOpeners = new WeakMap<HTMLDialogElement, HTMLElement>();
const boundCommandRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();
const handledCommandClicks = new WeakSet<Event>();
const boundConfirmInputs = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

export function recordDialogOpener(dialog: HTMLDialogElement, opener?: HTMLElement | null): void {
  const el =
    opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
  if (el && !dialog.contains(el)) {
    dialogOpeners.set(dialog, el);
  }
}

export function restoreDialogOpener(dialog: HTMLDialogElement): void {
  const opener = dialogOpeners.get(dialog);
  dialogOpeners.delete(dialog);
  if (opener && opener.isConnected) {
    opener.focus();
  }
}

export function resetTypedConfirmation(dialog: HTMLDialogElement): void {
  for (const input of dialog.querySelectorAll<HTMLInputElement>("[data-ae-confirm]")) {
    input.value = "";
    const action = input
      .closest("dialog, form")
      ?.querySelector<HTMLButtonElement>("[data-ae-confirm-action]");
    if (action) {
      action.disabled = true;
    }
  }
}

export function bindDialog(
  dialog: HTMLDialogElement,
  options: DialogBindingOptions = {},
): DialogBinding {
  let current: DialogBindingOptions = { ...options };
  const controller = new AbortController();

  const isAlert = (): boolean =>
    current.alert !== undefined ? current.alert : dialog.getAttribute("role") === "alertdialog";

  const isPersistent = (): boolean =>
    current.persistent !== undefined
      ? current.persistent
      : dialog.hasAttribute("data-ae-persistent");

  const allowsLightDismiss = (): boolean => {
    if (isPersistent() || isAlert()) {
      return false;
    }
    if (current.lightDismiss !== undefined) {
      return current.lightDismiss;
    }
    return dialog.hasAttribute("data-ae-light-dismiss");
  };

  const syncRole = (): void => {
    if (current.alert === true) {
      dialog.setAttribute("role", "alertdialog");
    } else if (current.alert === false && dialog.getAttribute("role") === "alertdialog") {
      dialog.removeAttribute("role");
    }
  };
  syncRole();

  const open = (): void => {
    if (dialog.open) {
      return;
    }
    recordDialogOpener(dialog);
    dialog.showModal();
    current.onOpenChange?.(true);
  };

  const close = (returnValue?: string): void => {
    if (!dialog.open) {
      return;
    }
    dialog.close(returnValue);
    // HTMLDialogElement.close() queues the "close" event asynchronously; clean up immediately too.
    resetTypedConfirmation(dialog);
    restoreDialogOpener(dialog);
  };

  dialog.addEventListener(
    "click",
    (event) => {
      if (event.target === dialog && allowsLightDismiss()) {
        dialog.close("dismiss");
      }
    },
    { signal: controller.signal },
  );

  dialog.addEventListener(
    "cancel",
    (event) => {
      if (isPersistent()) {
        event.preventDefault();
      }
    },
    { signal: controller.signal },
  );

  dialog.addEventListener(
    "close",
    () => {
      resetTypedConfirmation(dialog);
      restoreDialogOpener(dialog);
      current.onOpenChange?.(false);
      current.onClose?.(dialog.returnValue);
    },
    { signal: controller.signal },
  );

  return {
    open,
    close,
    isOpen: () => dialog.open,
    updateOptions(next: Partial<DialogBindingOptions>) {
      current = { ...current, ...next };
      syncRole();
    },
    destroy() {
      controller.abort();
    },
  };
}

export function attachDialogDelegation(root: ParentNode): () => void {
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);
  const target: EventTarget = root;

  let cmdEntry = boundCommandRoots.get(target);
  if (cmdEntry) {
    cmdEntry.count += 1;
  } else {
    const controller = new AbortController();
    cmdEntry = { count: 1, controller };
    boundCommandRoots.set(target, cmdEntry);

    target.addEventListener(
      "click",
      (event) => {
        if (handledCommandClicks.has(event)) {
          return;
        }
        const raw = event.target;
        if (!(raw instanceof Element)) {
          return;
        }

        const cmdBtn = raw.closest<HTMLButtonElement>("button[commandfor][command]");
        if (cmdBtn) {
          const targetId = cmdBtn.getAttribute("commandfor");
          const command = cmdBtn.getAttribute("command");
          const dialog = targetId ? doc.getElementById(targetId) : null;
          if (dialog instanceof HTMLDialogElement) {
            handledCommandClicks.add(event);
            if (command === "show-modal") {
              recordDialogOpener(dialog, cmdBtn);
              if (!("command" in HTMLButtonElement.prototype) && !dialog.open) {
                dialog.showModal();
              }
            } else if (command === "close" || command === "request-close") {
              if (!("command" in HTMLButtonElement.prototype) && dialog.open) {
                dialog.close();
              }
            }
          }
          return;
        }

        const openTrigger = raw.closest<HTMLElement>("[data-ae-modal-open], [data-ae-drawer-open]");
        if (openTrigger) {
          const id = openTrigger.dataset.aeModalOpen ?? openTrigger.dataset.aeDrawerOpen;
          const dialog = id ? doc.getElementById(id) : null;
          if (dialog instanceof HTMLDialogElement && !dialog.open) {
            handledCommandClicks.add(event);
            recordDialogOpener(dialog, openTrigger);
            dialog.showModal();
          }
          return;
        }

        const closeTrigger = raw.closest<HTMLElement>(
          "[data-ae-modal-close], [data-ae-drawer-close]",
        );
        if (closeTrigger) {
          const id = closeTrigger.dataset.aeModalClose || closeTrigger.dataset.aeDrawerClose;
          const dialog = id
            ? doc.getElementById(id)
            : closeTrigger.closest<HTMLDialogElement>("dialog");
          if (dialog instanceof HTMLDialogElement && dialog.open) {
            handledCommandClicks.add(event);
            dialog.close();
          }
        }
      },
      { capture: true, signal: controller.signal },
    );
  }

  let confirmEntry = boundConfirmInputs.get(target);
  if (confirmEntry) {
    confirmEntry.count += 1;
  } else {
    const controller = new AbortController();
    confirmEntry = { count: 1, controller };
    boundConfirmInputs.set(target, confirmEntry);

    target.addEventListener(
      "input",
      (event) => {
        const raw = event.target;
        if (!(raw instanceof HTMLInputElement) || !raw.matches("[data-ae-confirm]")) {
          return;
        }
        const action = raw
          .closest("dialog, form")
          ?.querySelector<HTMLButtonElement>("[data-ae-confirm-action]");
        if (action) {
          action.disabled = raw.value !== raw.dataset.aeConfirm;
        }
      },
      { signal: controller.signal },
    );
  }

  return () => {
    const c = boundCommandRoots.get(target);
    if (c) {
      c.count -= 1;
      if (c.count <= 0) {
        c.controller.abort();
        boundCommandRoots.delete(target);
      }
    }
    const i = boundConfirmInputs.get(target);
    if (i) {
      i.count -= 1;
      if (i.count <= 0) {
        i.controller.abort();
        boundConfirmInputs.delete(target);
      }
    }
  };
}
