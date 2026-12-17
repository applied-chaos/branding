import { DEFAULT_THEME_STORAGE_KEY, normalizeLocale, type AeHandle } from "@applied-entropy/core";
import {
  formatChatTimestamp,
  parseReactionCount,
  renderQrSvg,
  shouldSubmitChatKey,
  toggleReactionState,
  validateChatMessage,
  type AeChatSubmitMode,
  type AeQrErrorCorrection,
} from "@applied-entropy/core/content";
import {
  markInitialized,
  queryAllMatching,
  type AeInitHandle,
  type AeInitOptions,
} from "./lifecycle.js";

export interface AeContentInitHandle extends AeInitHandle, AeHandle {}

export interface AeChatSubmitDetail {
  text: string;
  time: string;
}

export interface AeChatComposerOptions {
  thread?: HTMLElement | string | null;
  locale?: string;
  submitMode?: AeChatSubmitMode;
  maxLength?: number;
  appendOutgoing?: boolean;
  formatTime?: (date: Date) => string;
  onSubmit?: (detail: AeChatSubmitDetail) => void;
}

export interface AeChatComposerHandle extends AeHandle<AeChatComposerOptions> {
  submit: () => boolean;
  clear: () => void;
}

export interface AeReactionToggleDetail {
  button: HTMLElement;
  id: string;
  pressed: boolean;
  count: number;
}

export interface AeReactionsOptions {
  onToggle?: (detail: AeReactionToggleDetail) => void;
}

export interface AeReactionsHandle extends AeHandle<AeReactionsOptions> {
  toggle: (button: HTMLElement) => AeReactionToggleDetail | null;
}

export interface AeInvoicePrintOptions {
  print?: () => void;
  onPrint?: () => void;
}

export interface AeInvoicePrintHandle extends AeHandle<AeInvoicePrintOptions> {
  triggerPrint: () => void;
}

export interface AeQrCodeMountOptions {
  value: string;
  size?: number;
  ecLevel?: AeQrErrorCorrection;
  quietZone?: number;
  label?: string;
  caption?: string;
  secret?: string;
}

export type AeQrCodeHandle = AeHandle<AeQrCodeMountOptions>;

const handledReactionClicks = new WeakSet<Event>();
const handledPrintClicks = new WeakSet<Event>();
const handledChatKeys = new WeakSet<Event>();
const handledChatSubmits = new WeakSet<Event>();
const boundContentRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

function isControlDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) {
    return true;
  }
  return el.getAttribute("aria-disabled") === "true" || el.getAttribute("aria-busy") === "true";
}

function resolveThreadElement(
  form: HTMLFormElement,
  threadOption?: HTMLElement | string | null,
): HTMLElement | null {
  if (threadOption instanceof HTMLElement) {
    return threadOption;
  }
  const id = typeof threadOption === "string" ? threadOption : form.dataset.aeChat;
  if (!id) {
    return null;
  }
  const root = form.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) {
    return root.getElementById(id);
  }
  return typeof document !== "undefined" ? document.getElementById(id) : null;
}

function appendOutgoingMessage(thread: HTMLElement, text: string, time: string): void {
  const li = document.createElement("li");
  const article = document.createElement("article");
  article.className = "ae-chat__msg ae-chat__msg--out";

  const bubble = document.createElement("p");
  bubble.className = "ae-chat__bubble";
  bubble.textContent = text;

  const stamp = document.createElement("span");
  stamp.className = "ae-chat__time";
  stamp.textContent = time;

  article.append(bubble, stamp);
  li.append(article);

  const typingItem = thread.querySelector(".ae-chat__typing")?.closest("li") ?? null;
  thread.insertBefore(li, typingItem);
  thread.scrollTop = thread.scrollHeight;
}

function submitChatForm(
  form: HTMLFormElement,
  options: AeChatComposerOptions,
): AeChatSubmitDetail | null {
  const input = form.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input");
  if (!input) {
    return null;
  }

  const result = validateChatMessage(input.value, { maxLength: options.maxLength });
  if (!result.valid) {
    return null;
  }

  const locale =
    options.locale ?? (typeof document !== "undefined" ? document.documentElement.lang : undefined);
  const time = options.formatTime
    ? options.formatTime(new Date())
    : formatChatTimestamp(new Date(), locale);
  const detail: AeChatSubmitDetail = { text: result.text, time };

  const submitEvent = new CustomEvent<AeChatSubmitDetail>("ae:chat-submit", {
    bubbles: true,
    cancelable: true,
    detail,
  });
  const allowed = form.dispatchEvent(submitEvent);
  if (!allowed) {
    return detail;
  }

  if (options.appendOutgoing !== false) {
    const thread = resolveThreadElement(form, options.thread);
    if (thread) {
      appendOutgoingMessage(thread, detail.text, detail.time);
    }
  }

  input.value = "";
  options.onSubmit?.(detail);
  return detail;
}

export function createChatComposer(
  form: HTMLFormElement,
  options: AeChatComposerOptions = {},
): AeChatComposerHandle {
  let currentOptions: AeChatComposerOptions = { ...options };
  const controller = new AbortController();

  form.addEventListener(
    "keydown",
    (event) => {
      if (handledChatKeys.has(event) || !(event instanceof KeyboardEvent)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof HTMLTextAreaElement)) {
        return;
      }
      const mode =
        currentOptions.submitMode ??
        (form.dataset.aeChatSubmit === "mod-enter" ? "mod-enter" : "enter");
      if (!shouldSubmitChatKey(event, mode)) {
        return;
      }
      handledChatKeys.add(event);
      event.preventDefault();
      if (typeof form.requestSubmit === "function") {
        form.requestSubmit();
      } else {
        submitChatForm(form, currentOptions);
      }
    },
    { signal: controller.signal },
  );

  form.addEventListener(
    "submit",
    (event) => {
      if (handledChatSubmits.has(event)) {
        return;
      }
      handledChatSubmits.add(event);
      event.preventDefault();
      submitChatForm(form, currentOptions);
    },
    { signal: controller.signal },
  );

  return {
    submit() {
      return submitChatForm(form, currentOptions) !== null;
    },
    clear() {
      const input = form.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input");
      if (input) {
        input.value = "";
      }
    },
    update(nextOptions?: Partial<AeChatComposerOptions>) {
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

function toggleReactionButton(button: HTMLElement): AeReactionToggleDetail | null {
  if (isControlDisabled(button)) {
    return null;
  }
  const countEl = button.querySelector<HTMLElement>(".ae-reaction__n");
  const currentPressed = button.getAttribute("aria-pressed") === "true";
  const currentCount = parseReactionCount(countEl?.textContent);
  const next = toggleReactionState({ pressed: currentPressed, count: currentCount });

  button.setAttribute("aria-pressed", String(next.pressed));
  if (countEl) {
    countEl.textContent = String(next.count);
  }

  const detail: AeReactionToggleDetail = {
    button,
    id: button.dataset.aeReaction || button.getAttribute("aria-label") || "",
    pressed: next.pressed,
    count: next.count,
  };
  button.dispatchEvent(new CustomEvent("ae:reaction", { bubbles: true, detail }));
  return detail;
}

export function createReactions(
  container: HTMLElement,
  options: AeReactionsOptions = {},
): AeReactionsHandle {
  let currentOptions: AeReactionsOptions = { ...options };
  const controller = new AbortController();

  container.addEventListener(
    "click",
    (event) => {
      if (handledReactionClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const button = rawTarget.closest<HTMLElement>("[data-ae-reaction], .ae-reaction");
      if (!button || !container.contains(button) || isControlDisabled(button)) {
        return;
      }
      handledReactionClicks.add(event);
      const detail = toggleReactionButton(button);
      if (detail) {
        currentOptions.onToggle?.(detail);
      }
    },
    { signal: controller.signal },
  );

  return {
    toggle(button: HTMLElement) {
      const detail = toggleReactionButton(button);
      if (detail) {
        currentOptions.onToggle?.(detail);
      }
      return detail;
    },
    update(nextOptions?: Partial<AeReactionsOptions>) {
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function printInvoice(options: AeInvoicePrintOptions = {}): void {
  const invoke =
    options.print ?? (typeof window !== "undefined" ? () => window.print() : undefined);
  invoke?.();
  options.onPrint?.();
}

export function createInvoicePrint(
  trigger: HTMLElement,
  options: AeInvoicePrintOptions = {},
): AeInvoicePrintHandle {
  let currentOptions: AeInvoicePrintOptions = { ...options };
  const controller = new AbortController();

  const triggerPrint = (): void => {
    const event = new CustomEvent("ae:print", { bubbles: true, cancelable: true });
    if (!trigger.dispatchEvent(event)) {
      return;
    }
    printInvoice(currentOptions);
  };

  trigger.addEventListener(
    "click",
    (event) => {
      if (handledPrintClicks.has(event) || isControlDisabled(trigger)) {
        return;
      }
      handledPrintClicks.add(event);
      triggerPrint();
    },
    { signal: controller.signal },
  );

  return {
    triggerPrint,
    update(nextOptions?: Partial<AeInvoicePrintOptions>) {
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

function parseQrEcLevel(raw: string | undefined): AeQrErrorCorrection {
  if (raw === "L" || raw === "M" || raw === "Q" || raw === "H") {
    return raw;
  }
  return "M";
}

function renderQrInto(container: HTMLElement, options: AeQrCodeMountOptions): void {
  if (options.size !== undefined && Number.isFinite(options.size) && options.size > 0) {
    container.style.setProperty("--ae-qr-size", `${options.size}px`);
  }

  const svgMarkup = renderQrSvg(options.value, {
    ecLevel: options.ecLevel ?? "M",
    quietZone: options.quietZone ?? 4,
    title: options.label,
  });

  const template = document.createElement("template");
  template.innerHTML = svgMarkup;
  const svgEl = template.content.firstElementChild;

  const nodes: Node[] = [];
  if (svgEl) {
    nodes.push(svgEl);
  }
  if (options.caption) {
    const caption = document.createElement("figcaption");
    caption.className = "ae-qr__caption";
    caption.textContent = options.caption;
    nodes.push(caption);
  }
  if (options.secret) {
    const secret = document.createElement("code");
    secret.className = "ae-qr__secret";
    secret.textContent = options.secret;
    nodes.push(secret);
  }

  container.replaceChildren(...nodes);
}

export function mountQrCode(container: HTMLElement, options: AeQrCodeMountOptions): AeQrCodeHandle {
  let currentOptions: AeQrCodeMountOptions = { ...options };
  const hadSizeProp = container.style.getPropertyValue("--ae-qr-size");

  renderQrInto(container, currentOptions);

  return {
    update(nextOptions?: Partial<AeQrCodeMountOptions>) {
      if (!nextOptions) {
        return;
      }
      currentOptions = { ...currentOptions, ...nextOptions };
      renderQrInto(container, currentOptions);
    },
    destroy() {
      container.replaceChildren();
      if (hadSizeProp) {
        container.style.setProperty("--ae-qr-size", hadSizeProp);
      } else {
        container.style.removeProperty("--ae-qr-size");
      }
    },
  };
}

export function initContent(
  root: ParentNode = document,
  options: AeInitOptions = {},
): AeContentInitHandle {
  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  const locale = normalizeLocale(options.locale ?? docLang);
  const storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;

  const qrHandles: AeQrCodeHandle[] = [];

  function scan(): void {
    for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-qr]")) {
      if (!markInitialized(el, "content-qr")) {
        continue;
      }
      const value = el.dataset.aeQr ?? "";
      if (!value) {
        continue;
      }
      const parsedSize = el.dataset.aeQrSize ? Number(el.dataset.aeQrSize) : undefined;
      qrHandles.push(
        mountQrCode(el, {
          value,
          size: parsedSize && Number.isFinite(parsedSize) ? parsedSize : undefined,
          ecLevel: parseQrEcLevel(el.dataset.aeQrEc),
          label: el.dataset.aeQrLabel,
          caption: el.dataset.aeQrCaption,
          secret: el.dataset.aeQrSecret,
        }),
      );
    }

    for (const el of queryAllMatching<HTMLElement>(
      root,
      "[data-ae-print], [data-ae-reaction], form[data-ae-chat]",
    )) {
      markInitialized(el, "content");
    }
  }

  scan();

  const target: EventTarget = root;
  let entry = boundContentRoots.get(target);
  if (entry) {
    entry.count += 1;
  } else {
    const controller = new AbortController();
    entry = { count: 1, controller };
    boundContentRoots.set(target, entry);

    target.addEventListener(
      "click",
      (event) => {
        const rawTarget = event.target;
        if (!(rawTarget instanceof Element)) {
          return;
        }

        const printTrigger = rawTarget.closest<HTMLElement>("[data-ae-print]");
        if (printTrigger && !handledPrintClicks.has(event) && !isControlDisabled(printTrigger)) {
          handledPrintClicks.add(event);
          const printEvent = new CustomEvent("ae:print", { bubbles: true, cancelable: true });
          if (printTrigger.dispatchEvent(printEvent)) {
            printInvoice();
          }
          return;
        }

        const reaction = rawTarget.closest<HTMLElement>("[data-ae-reaction]");
        if (reaction && !handledReactionClicks.has(event) && !isControlDisabled(reaction)) {
          handledReactionClicks.add(event);
          toggleReactionButton(reaction);
        }
      },
      { signal: controller.signal },
    );

    target.addEventListener(
      "keydown",
      (event) => {
        if (handledChatKeys.has(event) || !(event instanceof KeyboardEvent)) {
          return;
        }
        const rawTarget = event.target;
        if (!(rawTarget instanceof HTMLTextAreaElement)) {
          return;
        }
        const form = rawTarget.closest<HTMLFormElement>("form[data-ae-chat]");
        if (!form) {
          return;
        }
        const mode = form.dataset.aeChatSubmit === "mod-enter" ? "mod-enter" : "enter";
        if (!shouldSubmitChatKey(event, mode)) {
          return;
        }
        handledChatKeys.add(event);
        event.preventDefault();
        if (typeof form.requestSubmit === "function") {
          form.requestSubmit();
        } else {
          submitChatForm(form, { locale });
        }
      },
      { signal: controller.signal },
    );

    target.addEventListener(
      "submit",
      (event) => {
        if (handledChatSubmits.has(event)) {
          return;
        }
        const rawTarget = event.target;
        if (!(rawTarget instanceof Element)) {
          return;
        }
        const form = rawTarget.closest<HTMLFormElement>("form[data-ae-chat]");
        if (!form) {
          return;
        }
        handledChatSubmits.add(event);
        event.preventDefault();
        submitChatForm(form, { locale });
      },
      { signal: controller.signal },
    );
  }

  let destroyed = false;
  return {
    locale,
    storageKey,
    update() {
      if (destroyed) {
        return;
      }
      scan();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      while (qrHandles.length > 0) {
        qrHandles.pop()?.destroy();
      }
      entry.count -= 1;
      if (entry.count <= 0) {
        entry.controller.abort();
        boundContentRoots.delete(target);
      }
    },
  };
}
