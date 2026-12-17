import {
  clampStepperValue,
  getStepperKeyValue,
  stepValue,
  type AeHandle,
  type AeStepperClampOptions,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeStepperOptions extends AeStepperClampOptions {
  value?: number;
  disabled?: boolean;
  onChange?: (value: number) => void;
}

export interface AeStepperHandle extends AeHandle<AeStepperOptions> {
  getValue: () => number;
  setValue: (next: number) => void;
  stepUp: () => void;
  stepDown: () => void;
}

const activeSteppers = new WeakMap<HTMLElement, AeStepperHandle>();

function readNumericAttr(
  input: HTMLInputElement,
  attr: "min" | "max" | "step",
): number | undefined {
  const raw = input.getAttribute(attr);
  if (raw === null || raw.trim() === "") {
    return undefined;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function createStepper(root: HTMLElement, options: AeStepperOptions = {}): AeStepperHandle {
  const existing = activeSteppers.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const input = root.querySelector<HTMLInputElement>("input");
  const downBtn = root.querySelector<HTMLButtonElement>('[data-ae-step="down"]');
  const upBtn = root.querySelector<HTMLButtonElement>('[data-ae-step="up"]');
  const controller = new AbortController();

  let current: AeStepperOptions = { ...options };

  const getBounds = (): AeStepperClampOptions => ({
    min: current.min ?? (input ? readNumericAttr(input, "min") : undefined),
    max: current.max ?? (input ? readNumericAttr(input, "max") : undefined),
    step: current.step ?? (input ? readNumericAttr(input, "step") : undefined) ?? 1,
  });

  const getValue = (): number => {
    if (!input) {
      return current.value ?? 0;
    }
    const parsed = input.valueAsNumber;
    if (Number.isFinite(parsed)) {
      return parsed;
    }
    const bounds = getBounds();
    return bounds.min ?? 0;
  };

  const syncButtons = (): void => {
    if (!input) {
      return;
    }
    const bounds = getBounds();
    const val = getValue();
    const disabled = Boolean(current.disabled ?? input.disabled);
    if (downBtn) {
      downBtn.disabled = disabled || (bounds.min !== undefined && val <= bounds.min);
    }
    if (upBtn) {
      upBtn.disabled = disabled || (bounds.max !== undefined && val >= bounds.max);
    }
  };

  const applyValue = (next: number, emit = true): void => {
    if (!input) {
      return;
    }
    const clamped = clampStepperValue(next, getBounds());
    input.value = String(clamped);
    syncButtons();
    if (emit) {
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      current.onChange?.(clamped);
    }
  };

  const stepDir = (direction: 1 | -1): void => {
    if (!input || input.disabled) {
      return;
    }
    applyValue(stepValue(getValue(), direction, getBounds()));
  };

  if (input) {
    if (current.min !== undefined) {
      input.min = String(current.min);
    }
    if (current.max !== undefined) {
      input.max = String(current.max);
    }
    if (current.step !== undefined) {
      input.step = String(current.step);
    }
    if (current.disabled !== undefined) {
      input.disabled = current.disabled;
    }
    if (current.value !== undefined) {
      applyValue(current.value, false);
    }

    downBtn?.addEventListener("click", () => stepDir(-1), { signal: controller.signal });
    upBtn?.addEventListener("click", () => stepDir(1), { signal: controller.signal });

    input.addEventListener(
      "keydown",
      (event) => {
        if (input.disabled || input.readOnly) {
          return;
        }
        const next = getStepperKeyValue(getValue(), event.key, getBounds());
        if (next !== null) {
          event.preventDefault();
          applyValue(next);
        }
      },
      { signal: controller.signal },
    );

    input.addEventListener(
      "input",
      () => {
        syncButtons();
      },
      { signal: controller.signal },
    );

    input.addEventListener(
      "change",
      () => {
        const clamped = clampStepperValue(getValue(), getBounds());
        if (String(clamped) !== input.value) {
          input.value = String(clamped);
        }
        syncButtons();
        current.onChange?.(clamped);
      },
      { signal: controller.signal },
    );
  }

  syncButtons();

  const handle: AeStepperHandle = {
    getValue,
    setValue(next: number) {
      applyValue(next, false);
    },
    stepUp() {
      stepDir(1);
    },
    stepDown() {
      stepDir(-1);
    },
    update(nextOptions?: Partial<AeStepperOptions>) {
      if (!nextOptions) {
        syncButtons();
        return;
      }
      current = { ...current, ...nextOptions };
      if (input) {
        if (nextOptions.min !== undefined) {
          input.min = String(nextOptions.min);
        }
        if (nextOptions.max !== undefined) {
          input.max = String(nextOptions.max);
        }
        if (nextOptions.step !== undefined) {
          input.step = String(nextOptions.step);
        }
        if (nextOptions.disabled !== undefined) {
          input.disabled = nextOptions.disabled;
        }
        if (nextOptions.value !== undefined) {
          applyValue(nextOptions.value, false);
        }
      }
      syncButtons();
    },
    destroy() {
      controller.abort();
      activeSteppers.delete(root);
    },
  };

  activeSteppers.set(root, handle);
  return handle;
}

export function initSteppers(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeStepperHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-stepper], .ae-stepper")) {
    if (activeSteppers.has(el)) {
      continue;
    }
    markInitialized(el, "stepper");
    handles.push(createStepper(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
