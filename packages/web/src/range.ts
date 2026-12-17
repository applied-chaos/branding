import { computeRangePercent, formatRangeValue, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeRangeOptions {
  output?: HTMLElement;
  unit?: string;
  format?: (value: number) => string;
}

export interface AeRangeHandle extends AeHandle<AeRangeOptions> {
  sync: () => void;
}

const boundRangeRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function resolveRangeOutput(input: HTMLInputElement, explicit?: HTMLElement): HTMLElement | null {
  if (explicit) {
    return explicit;
  }
  if (!input.id) {
    return null;
  }
  const doc = input.ownerDocument ?? document;
  return doc.querySelector<HTMLElement>(`output[for="${CSS.escape(input.id)}"]`);
}

export function syncRangeElement(input: HTMLInputElement, options: AeRangeOptions = {}): void {
  const min = input.min !== "" ? Number(input.min) : 0;
  const max = input.max !== "" ? Number(input.max) : 100;
  const value = Number(input.value);
  const percent = computeRangePercent(value, min, max);
  input.style.setProperty("--ae-range-pos", `${percent}%`);

  const output = resolveRangeOutput(input, options.output);
  if (output) {
    const unit = options.unit ?? input.dataset.unit;
    output.textContent = options.format ? options.format(value) : formatRangeValue(value, unit);
  }
}

export function createRange(input: HTMLInputElement, options: AeRangeOptions = {}): AeRangeHandle {
  let current: AeRangeOptions = { ...options };
  const controller = new AbortController();

  const sync = (): void => {
    syncRangeElement(input, current);
  };

  input.addEventListener("input", sync, { signal: controller.signal });
  input.addEventListener("change", sync, { signal: controller.signal });
  sync();

  return {
    sync,
    update(nextOptions?: Partial<AeRangeOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      sync();
    },
    destroy() {
      controller.abort();
      input.style.removeProperty("--ae-range-pos");
    },
  };
}

export function initRanges(root: ParentNode, _context: AeInitContext): () => void {
  for (const input of queryAllMatching<HTMLInputElement>(root, 'input[type="range"].ae-range')) {
    markInitialized(input, "range");
    syncRangeElement(input);
  }

  const target: EventTarget = root;
  const existing = boundRangeRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundRangeRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundRangeRoots.set(target, entry);

  const onRange = (event: Event) => {
    const rawTarget = event.target;
    if (
      rawTarget instanceof HTMLInputElement &&
      rawTarget.type === "range" &&
      rawTarget.classList.contains("ae-range")
    ) {
      syncRangeElement(rawTarget);
    }
  };

  target.addEventListener("input", onRange, { signal: controller.signal });
  target.addEventListener("change", onRange, { signal: controller.signal });

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundRangeRoots.delete(target);
    }
  };
}
