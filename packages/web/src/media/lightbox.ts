import type { AeHandle } from "@applied-entropy/core";
import {
  AE_LIGHTBOX_ERROR_MESSAGE,
  AE_LIGHTBOX_LOADING_MESSAGE,
  clampMediaIndex,
  formatLightboxCounter,
  resolveMediaNavKey,
  stepMediaIndex,
  type AeLightboxItem,
} from "@applied-entropy/core/media";

export interface AeLightboxOptions {
  items?: readonly AeLightboxItem[];
  container?: ParentNode;
  dialog?: HTMLDialogElement;
  label?: string;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  loadingMessage?: string;
  errorMessage?: string;
  wrap?: boolean;
  onIndexChange?: (index: number, item: AeLightboxItem | undefined) => void;
  onClose?: () => void;
}

export interface AeLightboxHandle extends AeHandle<AeLightboxOptions> {
  readonly dialog: HTMLDialogElement;
  open: (index?: number, opener?: HTMLElement | null) => void;
  close: () => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  isOpen: () => boolean;
  getIndex: () => number;
}

function createLightboxDialog(
  options: Required<Pick<AeLightboxOptions, "label" | "closeLabel" | "prevLabel" | "nextLabel">>,
): HTMLDialogElement {
  const dialog = document.createElement("dialog");
  dialog.className = "ae-lightbox";
  dialog.setAttribute("aria-label", options.label);

  const bar = document.createElement("div");
  bar.className = "ae-lightbox__bar";

  const count = document.createElement("span");
  count.className = "ae-lightbox__count";
  count.setAttribute("aria-live", "polite");

  const closeBtn = document.createElement("button");
  closeBtn.className = "ae-btn ae-btn--icon";
  closeBtn.type = "button";
  closeBtn.dataset.aeLightboxClose = "";
  closeBtn.setAttribute("aria-label", options.closeLabel);
  closeBtn.innerHTML = `<i class="ae-i ae-i-x" aria-hidden="true"></i>`;

  bar.append(count, closeBtn);

  const prevBtn = document.createElement("button");
  prevBtn.className = "ae-btn ae-btn--icon ae-lightbox__nav ae-lightbox__nav--prev";
  prevBtn.type = "button";
  prevBtn.dataset.aeLightboxPrev = "";
  prevBtn.setAttribute("aria-label", options.prevLabel);
  prevBtn.innerHTML = `<i class="ae-i ae-i-chevron-left" aria-hidden="true"></i>`;

  const stage = document.createElement("div");
  stage.className = "ae-lightbox__stage";

  const img = document.createElement("img");
  img.className = "ae-lightbox__img";
  img.alt = "";

  const status = document.createElement("p");
  status.className = "ae-lightbox__status";
  status.setAttribute("role", "status");

  stage.append(img, status);

  const nextBtn = document.createElement("button");
  nextBtn.className = "ae-btn ae-btn--icon ae-lightbox__nav ae-lightbox__nav--next";
  nextBtn.type = "button";
  nextBtn.dataset.aeLightboxNext = "";
  nextBtn.setAttribute("aria-label", options.nextLabel);
  nextBtn.innerHTML = `<i class="ae-i ae-i-chevron-right" aria-hidden="true"></i>`;

  const caption = document.createElement("p");
  caption.className = "ae-lightbox__caption";

  dialog.append(bar, prevBtn, stage, nextBtn, caption);
  return dialog;
}

export function createLightbox(options: AeLightboxOptions = {}): AeLightboxHandle {
  let currentOptions: AeLightboxOptions = { ...options };
  let items: AeLightboxItem[] = [...(options.items ?? [])];
  let index = items.length > 0 ? 0 : -1;
  let opener: HTMLElement | null = null;
  let loadToken = 0;
  let destroyed = false;

  const ownedDialog = !options.dialog;
  const dialog =
    options.dialog ??
    createLightboxDialog({
      label: options.label ?? "Image viewer",
      closeLabel: options.closeLabel ?? "Close",
      prevLabel: options.prevLabel ?? "Previous image",
      nextLabel: options.nextLabel ?? "Next image",
    });

  if (ownedDialog) {
    const container = options.container ?? document.body;
    container.append(dialog);
  }

  const controller = new AbortController();
  const { signal } = controller;

  const getElements = () => ({
    img: dialog.querySelector<HTMLImageElement>(".ae-lightbox__img"),
    status: dialog.querySelector<HTMLElement>(".ae-lightbox__status"),
    count: dialog.querySelector<HTMLElement>(".ae-lightbox__count"),
    caption: dialog.querySelector<HTMLElement>(".ae-lightbox__caption"),
    prevBtn: dialog.querySelector<HTMLButtonElement>("[data-ae-lightbox-prev]"),
    nextBtn: dialog.querySelector<HTMLButtonElement>("[data-ae-lightbox-next]"),
    closeBtn: dialog.querySelector<HTMLButtonElement>("[data-ae-lightbox-close]"),
  });

  function render(): void {
    const { img, status, count, caption, prevBtn, nextBtn, closeBtn } = getElements();
    if (currentOptions.label) {
      dialog.setAttribute("aria-label", currentOptions.label);
    }
    if (closeBtn && currentOptions.closeLabel) {
      closeBtn.setAttribute("aria-label", currentOptions.closeLabel);
    }
    if (prevBtn && currentOptions.prevLabel) {
      prevBtn.setAttribute("aria-label", currentOptions.prevLabel);
    }
    if (nextBtn && currentOptions.nextLabel) {
      nextBtn.setAttribute("aria-label", currentOptions.nextLabel);
    }

    dialog.toggleAttribute("data-single", items.length < 2);

    const item = index >= 0 ? items[index] : undefined;
    if (count) {
      count.textContent = formatLightboxCounter(index, items.length);
    }
    if (caption) {
      caption.textContent = item?.caption ?? "";
    }
    const wrap = Boolean(currentOptions.wrap);
    if (prevBtn) {
      prevBtn.disabled = items.length < 2 || (!wrap && index <= 0);
    }
    if (nextBtn) {
      nextBtn.disabled = items.length < 2 || (!wrap && index >= items.length - 1);
    }

    if (!img || !item) {
      return;
    }

    const token = ++loadToken;
    const loadingMsg = currentOptions.loadingMessage ?? AE_LIGHTBOX_LOADING_MESSAGE;
    const errorMsg = currentOptions.errorMessage ?? AE_LIGHTBOX_ERROR_MESSAGE;

    dialog.dataset.state = "loading";
    if (status) {
      status.textContent = loadingMsg;
    }

    img.onload = () => {
      if (token !== loadToken || destroyed) {
        return;
      }
      delete dialog.dataset.state;
      if (status) {
        status.textContent = "";
      }
    };

    img.onerror = () => {
      if (token !== loadToken || destroyed) {
        return;
      }
      dialog.dataset.state = "error";
      if (status) {
        status.textContent = errorMsg;
      }
    };

    img.alt = item.alt ?? "";
    img.src = item.src;

    if (img.complete && img.naturalWidth > 0) {
      delete dialog.dataset.state;
      if (status) {
        status.textContent = "";
      }
    }
  }

  function restoreOpener(): void {
    const target = opener;
    opener = null;
    if (target && target.isConnected) {
      target.focus();
    }
  }

  function goTo(nextIndex: number): void {
    if (items.length === 0) {
      index = -1;
      render();
      return;
    }
    const clamped = clampMediaIndex(nextIndex, items.length);
    index = clamped;
    render();
    currentOptions.onIndexChange?.(index, items[index]);
  }

  function step(delta: number): void {
    if (items.length === 0) {
      return;
    }
    const nextIndex = stepMediaIndex(index, delta, items.length, {
      wrap: currentOptions.wrap,
    });
    if (nextIndex !== index) {
      goTo(nextIndex);
    }
  }

  function open(startIndex = 0, explicitOpener?: HTMLElement | null): void {
    if (destroyed || items.length === 0) {
      return;
    }
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    opener = explicitOpener ?? (active && !dialog.contains(active) ? active : null);
    index = clampMediaIndex(startIndex, items.length);
    render();
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function close(): void {
    if (dialog.open) {
      dialog.close();
    }
  }

  dialog.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest("[data-ae-lightbox-close]")) {
        close();
        return;
      }
      if (target.closest("[data-ae-lightbox-prev]")) {
        step(-1);
        return;
      }
      if (target.closest("[data-ae-lightbox-next]")) {
        step(1);
        return;
      }
      if (target === dialog || target.classList.contains("ae-lightbox__stage")) {
        close();
      }
    },
    { signal },
  );

  dialog.addEventListener(
    "keydown",
    (event) => {
      const nextIndex = resolveMediaNavKey(event.key, index, items.length, {
        wrap: currentOptions.wrap,
      });
      if (nextIndex !== null) {
        event.preventDefault();
        if (nextIndex !== index) {
          goTo(nextIndex);
        }
      }
    },
    { signal },
  );

  let pointerStartX: number | null = null;
  dialog.addEventListener(
    "pointerdown",
    (event) => {
      pointerStartX = event.clientX;
    },
    { signal },
  );
  dialog.addEventListener(
    "pointerup",
    (event) => {
      if (pointerStartX !== null && Math.abs(event.clientX - pointerStartX) > 50) {
        step(event.clientX < pointerStartX ? 1 : -1);
      }
      pointerStartX = null;
    },
    { signal },
  );

  dialog.addEventListener(
    "close",
    () => {
      restoreOpener();
      currentOptions.onClose?.();
    },
    { signal },
  );

  return {
    dialog,
    open,
    close,
    next: () => step(1),
    prev: () => step(-1),
    goTo,
    isOpen: () => dialog.open,
    getIndex: () => index,
    update(nextOptions?: Partial<AeLightboxOptions>) {
      if (destroyed) {
        return;
      }
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
        if (nextOptions.items !== undefined) {
          items = [...nextOptions.items];
          index = items.length > 0 ? clampMediaIndex(index < 0 ? 0 : index, items.length) : -1;
        }
      }
      render();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      loadToken += 1;
      controller.abort();
      if (dialog.open) {
        dialog.close();
      }
      if (ownedDialog) {
        dialog.remove();
      }
      opener = null;
    },
  };
}

export function attachLightboxDelegation(root: ParentNode): () => void {
  const controller = new AbortController();
  let handle: AeLightboxHandle | null = null;

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const trigger = target.closest<HTMLElement>("[data-ae-lightbox]");
      if (!trigger) {
        return;
      }
      event.preventDefault();
      const group = trigger.dataset.aeLightbox ?? "";
      const selector = `[data-ae-lightbox="${CSS.escape(group)}"]`;
      const triggers = Array.from(root.querySelectorAll<HTMLElement>(selector));
      const items: AeLightboxItem[] = triggers.map((el) => {
        const img = el.querySelector("img");
        const href = el.getAttribute("href");
        const src = href || img?.getAttribute("src") || "";
        const alt = img?.alt ?? "";
        const caption =
          el.dataset.caption ??
          el.closest(".ae-picture")?.querySelector(".ae-picture__caption")?.textContent?.trim() ??
          "";
        return { src, alt, caption };
      });
      const startIndex = Math.max(0, triggers.indexOf(trigger));

      if (!handle) {
        handle = createLightbox({ items });
      } else {
        handle.update({ items });
      }
      handle.open(startIndex, trigger);
    },
    { signal: controller.signal },
  );

  return () => {
    controller.abort();
    handle?.destroy();
    handle = null;
  };
}
