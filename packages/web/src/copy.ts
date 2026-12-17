import {
  DEFAULT_COPY_FEEDBACK_MS,
  copyToClipboard,
  resolveCopySource,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { announce } from "./liveRegion.js";

export interface AeCopyButtonOptions {
  value?: string | (() => string);
  timeout?: number;
  copiedLabel?: string;
  announcement?: string;
  onCopy?: (text: string) => void;
  onError?: () => void;
}

export interface AeCopyButtonHandle extends AeHandle<AeCopyButtonOptions> {
  copy: () => Promise<boolean>;
}

interface CopyState {
  timer: ReturnType<typeof setTimeout> | null;
  originalAriaLabel: string | null;
  hadAriaLabel: boolean;
}

const copyStates = new WeakMap<HTMLElement, CopyState>();
const handledCopyClicks = new WeakSet<Event>();
const boundCopyRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function clearCopyFeedback(el: HTMLElement): void {
  const state = copyStates.get(el);
  if (!state) {
    return;
  }
  if (state.timer !== null) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  delete el.dataset.copied;
  if (state.hadAriaLabel && state.originalAriaLabel !== null) {
    el.setAttribute("aria-label", state.originalAriaLabel);
  }
  copyStates.delete(el);
}

async function performCopy(
  el: HTMLElement,
  resolveValue: () => string,
  options: {
    timeout: number;
    copiedLabel: string;
    announcement: string;
    onCopy?: (text: string) => void;
    onError?: () => void;
  },
): Promise<boolean> {
  if (
    (el instanceof HTMLButtonElement && el.disabled) ||
    el.getAttribute("aria-disabled") === "true"
  ) {
    return false;
  }

  const text = resolveValue();
  const ok = await copyToClipboard(text);
  el.dispatchEvent(new CustomEvent("ae:copy", { bubbles: true, detail: { text, ok } }));

  if (!ok) {
    options.onError?.();
    return false;
  }

  const existing = copyStates.get(el);
  const hadAriaLabel = existing ? existing.hadAriaLabel : el.hasAttribute("aria-label");
  const originalAriaLabel = existing ? existing.originalAriaLabel : el.getAttribute("aria-label");

  if (existing?.timer !== null && existing?.timer !== undefined) {
    clearTimeout(existing.timer);
  }

  el.dataset.copied = "";
  if (hadAriaLabel) {
    el.setAttribute("aria-label", options.copiedLabel);
  }
  announce(options.announcement, "polite");
  options.onCopy?.(text);

  const timer = setTimeout(() => {
    clearCopyFeedback(el);
  }, options.timeout);

  copyStates.set(el, { timer, originalAriaLabel, hadAriaLabel });
  return true;
}

export function createCopyButton(
  el: HTMLElement,
  options: AeCopyButtonOptions = {},
): AeCopyButtonHandle {
  let current: AeCopyButtonOptions = { ...options };
  const controller = new AbortController();

  const resolveValue = (): string => {
    if (typeof current.value === "function") {
      return current.value();
    }
    if (typeof current.value === "string") {
      return current.value;
    }
    return resolveCopySource(el.dataset.aeCopy ?? "");
  };

  const copy = (): Promise<boolean> => {
    const parsedTimeout = Number(el.dataset.aeCopyTimeout);
    const timeout =
      current.timeout ??
      (Number.isFinite(parsedTimeout) && parsedTimeout > 0
        ? parsedTimeout
        : DEFAULT_COPY_FEEDBACK_MS);
    return performCopy(el, resolveValue, {
      timeout,
      copiedLabel: current.copiedLabel ?? el.dataset.aeCopyLabel ?? "Copied",
      announcement: current.announcement ?? el.dataset.aeCopyAnnouncement ?? "Copied to clipboard",
      onCopy: current.onCopy,
      onError: current.onError,
    });
  };

  el.addEventListener(
    "click",
    (event) => {
      if (handledCopyClicks.has(event)) {
        return;
      }
      handledCopyClicks.add(event);
      void copy();
    },
    { signal: controller.signal },
  );

  return {
    copy,
    update(nextOptions?: Partial<AeCopyButtonOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      clearCopyFeedback(el);
    },
  };
}

export function initCopyButtons(root: ParentNode, _context: AeInitContext): () => void {
  const buttons = queryAllMatching<HTMLElement>(root, "[data-ae-copy]");
  for (const btn of buttons) {
    markInitialized(btn, "copy");
  }

  const target: EventTarget = root;
  const existing = boundCopyRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundCopyRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundCopyRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledCopyClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const button = rawTarget.closest<HTMLElement>("[data-ae-copy]");
      if (!button) {
        return;
      }
      handledCopyClicks.add(event);
      const parsedTimeout = Number(button.dataset.aeCopyTimeout);
      const timeout =
        Number.isFinite(parsedTimeout) && parsedTimeout > 0
          ? parsedTimeout
          : DEFAULT_COPY_FEEDBACK_MS;
      void performCopy(button, () => resolveCopySource(button.dataset.aeCopy ?? ""), {
        timeout,
        copiedLabel: button.dataset.aeCopyLabel ?? "Copied",
        announcement: button.dataset.aeCopyAnnouncement ?? "Copied to clipboard",
      });
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundCopyRoots.delete(target);
      for (const btn of queryAllMatching<HTMLElement>(root, "[data-ae-copy]")) {
        clearCopyFeedback(btn);
      }
    }
  };
}
