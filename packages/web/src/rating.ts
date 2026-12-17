import { clampRating, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeRatingOptions {
  allowClear?: boolean;
  onChange?: (value: number) => void;
}

export interface AeRatingHandle extends AeHandle<AeRatingOptions> {
  getValue: () => number;
  setValue: (value: number) => void;
}

const activeRatings = new WeakMap<HTMLElement, AeRatingHandle>();

export function createRating(root: HTMLElement, options: AeRatingOptions = {}): AeRatingHandle {
  const existing = activeRatings.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const controller = new AbortController();
  let current: AeRatingOptions = { ...options };

  const getRadios = (): HTMLInputElement[] => [
    ...root.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
  ];

  const getValue = (): number => {
    const checked = getRadios().find((r) => r.checked);
    return checked ? Number(checked.value) || 0 : 0;
  };

  const setValue = (value: number, emit = false): void => {
    const radios = getRadios();
    const clamped = clampRating(value, radios.length || 5);
    for (const radio of radios) {
      radio.checked = Number(radio.value) === clamped;
    }
    if (emit) {
      current.onChange?.(clamped);
    }
  };

  root.addEventListener(
    "change",
    () => {
      current.onChange?.(getValue());
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "keydown",
    (event) => {
      const radios = getRadios().filter((r) => !r.disabled);
      if (radios.length === 0) {
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        const first = radios[0]!;
        first.checked = true;
        first.focus();
        first.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (event.key === "End") {
        event.preventDefault();
        const last = radios[radios.length - 1]!;
        last.checked = true;
        last.focus();
        last.dispatchEvent(new Event("change", { bubbles: true }));
      }
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "click",
    (event) => {
      if (!current.allowClear) {
        return;
      }
      const radio = (event.target as HTMLElement | null)?.closest<HTMLInputElement>(
        'input[type="radio"]',
      );
      if (radio && radio.dataset.aeWasChecked === "1") {
        radio.checked = false;
        delete radio.dataset.aeWasChecked;
        current.onChange?.(0);
      }
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "pointerdown",
    (event) => {
      if (!current.allowClear) {
        return;
      }
      const label = (event.target as HTMLElement | null)?.closest("label");
      const radio = label?.querySelector<HTMLInputElement>('input[type="radio"]');
      if (radio) {
        radio.dataset.aeWasChecked = radio.checked ? "1" : "0";
      }
    },
    { signal: controller.signal },
  );

  const handle: AeRatingHandle = {
    getValue,
    setValue(next: number) {
      setValue(next, false);
    },
    update(nextOptions?: Partial<AeRatingOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      activeRatings.delete(root);
    },
  };

  activeRatings.set(root, handle);
  return handle;
}

export function initRatings(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeRatingHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-rating], .ae-rating")) {
    if (activeRatings.has(el)) {
      continue;
    }
    markInitialized(el, "rating");
    handles.push(createRating(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
