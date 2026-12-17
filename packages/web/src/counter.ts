import { formatCharacterCount, type AeCharacterCount, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeCharacterCounterOptions {
  output?: HTMLElement;
  max?: number;
  locale?: string;
}

export interface AeCharacterCounterHandle extends AeHandle<AeCharacterCounterOptions> {
  sync: () => AeCharacterCount;
}

const boundCounterRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

function resolveCounterOutput(
  el: HTMLInputElement | HTMLTextAreaElement,
  explicit?: HTMLElement,
): HTMLElement | null {
  if (explicit) {
    return explicit;
  }
  const outId = el.dataset.aeCounter;
  if (!outId) {
    return null;
  }
  return (el.ownerDocument ?? document).getElementById(outId);
}

function resolveMax(
  el: HTMLInputElement | HTMLTextAreaElement,
  explicit?: number,
): number | undefined {
  if (explicit !== undefined) {
    return explicit;
  }
  if (el.dataset.max !== undefined) {
    const parsed = Number(el.dataset.max);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return el.maxLength > 0 ? el.maxLength : undefined;
}

function syncCounterElement(
  el: HTMLInputElement | HTMLTextAreaElement,
  output: HTMLElement | null,
  max?: number,
  locale?: string,
): AeCharacterCount {
  const docLang = locale ?? (el.ownerDocument ?? document).documentElement.lang;
  const result = formatCharacterCount(el.value, max, docLang);
  if (output) {
    output.textContent = result.label;
    output.toggleAttribute("data-over", result.over);
  }
  if (result.over) {
    el.setAttribute("aria-invalid", "true");
    el.dataset.aeCounterOver = "";
  } else if (el.dataset.aeCounterOver !== undefined) {
    el.setAttribute("aria-invalid", "false");
    delete el.dataset.aeCounterOver;
  }
  return result;
}

export function createCharacterCounter(
  el: HTMLInputElement | HTMLTextAreaElement,
  options: AeCharacterCounterOptions = {},
): AeCharacterCounterHandle {
  let current: AeCharacterCounterOptions = { ...options };
  const controller = new AbortController();

  const sync = (): AeCharacterCount =>
    syncCounterElement(
      el,
      resolveCounterOutput(el, current.output),
      resolveMax(el, current.max),
      current.locale,
    );

  el.addEventListener("input", sync, { signal: controller.signal });
  sync();

  return {
    sync,
    update(nextOptions?: Partial<AeCharacterCounterOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      sync();
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initCounters(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLInputElement | HTMLTextAreaElement>(
    root,
    "[data-ae-counter]",
  )) {
    markInitialized(el, "counter");
    syncCounterElement(el, resolveCounterOutput(el), resolveMax(el));
  }

  const target: EventTarget = root;
  const existing = boundCounterRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundCounterRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundCounterRoots.set(target, entry);

  target.addEventListener(
    "input",
    (event) => {
      const rawTarget = event.target;
      if (
        (rawTarget instanceof HTMLInputElement || rawTarget instanceof HTMLTextAreaElement) &&
        rawTarget.matches("[data-ae-counter]")
      ) {
        syncCounterElement(rawTarget, resolveCounterOutput(rawTarget), resolveMax(rawTarget));
      }
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundCounterRoots.delete(target);
    }
  };
}
