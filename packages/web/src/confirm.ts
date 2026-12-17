import {
  createConfirmQueue,
  type AeConfirmOptions,
  type AeConfirmRequest,
} from "@applied-entropy/core";

const confirmQueue = createConfirmQueue();
let activeDialog: HTMLDialogElement | null = null;
let previousFocus: HTMLElement | null = null;
let confirmSeq = 0;

function cleanupDialog(): void {
  const dialog = activeDialog;
  activeDialog = null;
  if (dialog) {
    if (dialog.open) {
      dialog.close();
    }
    dialog.remove();
  }
  const restoreTarget = previousFocus;
  previousFocus = null;
  if (restoreTarget && restoreTarget.isConnected) {
    restoreTarget.focus();
  }
}

function mountConfirmDialog(request: AeConfirmRequest): void {
  const { options } = request;
  const uid = `ae-confirm-${++confirmSeq}`;

  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const dialog = document.createElement("dialog");
  dialog.className = "ae-modal ae-modal--sm";
  dialog.setAttribute("role", "alertdialog");
  dialog.setAttribute("aria-labelledby", `${uid}-t`);
  if (options.message) {
    dialog.setAttribute("aria-describedby", `${uid}-d`);
  }
  dialog.dataset.aeConfirmDialog = "";

  const header = document.createElement("div");
  header.className = "ae-modal__header";

  if (options.icon) {
    const iconTile = document.createElement("span");
    iconTile.className = `ae-modal__icon ae-modal__icon--${options.tone}`;
    const iconEl = document.createElement("i");
    iconEl.className = `ae-i ae-i-${options.icon}`;
    iconEl.setAttribute("aria-hidden", "true");
    iconTile.append(iconEl);
    header.append(iconTile);
  }

  const heading = document.createElement("div");
  heading.className = "ae-modal__heading";
  const title = document.createElement("h2");
  title.id = `${uid}-t`;
  title.className = "ae-modal__title";
  title.textContent = options.title;
  heading.append(title);

  if (options.message) {
    const desc = document.createElement("p");
    desc.id = `${uid}-d`;
    desc.className = "ae-modal__desc";
    desc.textContent = options.message;
    heading.append(desc);
  }
  header.append(heading);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm";
  closeBtn.setAttribute("aria-label", "Close");
  const closeIcon = document.createElement("i");
  closeIcon.className = "ae-i ae-i-x";
  closeIcon.setAttribute("aria-hidden", "true");
  closeBtn.append(closeIcon);
  header.append(closeBtn);

  const footer = document.createElement("div");
  footer.className = "ae-modal__footer";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "ae-btn ae-btn--ghost";
  cancelBtn.dataset.aeConfirmCancel = "";
  cancelBtn.textContent = options.cancelLabel;
  if (options.tone === "danger") {
    cancelBtn.autofocus = true;
  }

  const confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.className =
    options.tone === "danger" ? "ae-btn ae-btn--danger" : "ae-btn ae-btn--primary";
  confirmBtn.dataset.aeConfirmAccept = "";
  confirmBtn.textContent = options.confirmLabel;

  footer.append(cancelBtn, confirmBtn);
  dialog.append(header, footer);

  let settled = false;
  const finish = (confirmed: boolean): void => {
    if (settled) {
      return;
    }
    settled = true;
    cleanupDialog();
    confirmQueue.resolveCurrent(confirmed);
  };

  confirmBtn.addEventListener("click", () => finish(true));
  cancelBtn.addEventListener("click", () => finish(false));
  closeBtn.addEventListener("click", () => finish(false));
  dialog.addEventListener("click", (event) => {
    if (options.lightDismiss && event.target === dialog) {
      finish(false);
    }
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    finish(false);
  });
  dialog.addEventListener("close", () => finish(false));

  activeDialog = dialog;
  document.body.append(dialog);
  dialog.showModal();
}

confirmQueue.subscribe((active) => {
  if (!active) {
    cleanupDialog();
    return;
  }
  mountConfirmDialog(active);
});

export function confirm(options: AeConfirmOptions): Promise<boolean> {
  return confirmQueue.request(options);
}
