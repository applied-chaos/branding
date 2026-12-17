import { normalizeHexColor, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeColorInputOptions {
  value?: string;
  onChange?: (hex: string) => void;
}

export interface AeColorInputHandle extends AeHandle<AeColorInputOptions> {
  getValue: () => string;
  setValue: (hex: string) => void;
}

const activeColorInputs = new WeakMap<HTMLElement, AeColorInputHandle>();

export function createColorInput(
  root: HTMLElement,
  options: AeColorInputOptions = {},
): AeColorInputHandle {
  const existing = activeColorInputs.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const swatch = root.querySelector<HTMLInputElement>('input[type="color"]');
  const text = root.querySelector<HTMLInputElement>('input:not([type="color"])');
  const controller = new AbortController();
  let current: AeColorInputOptions = { ...options };

  const syncFromText = (normalizeDisplay: boolean): void => {
    if (!text) {
      return;
    }
    const raw = text.value.trim();
    if (!raw) {
      text.removeAttribute("aria-invalid");
      return;
    }
    const normalized = normalizeHexColor(raw);
    if (normalized) {
      text.removeAttribute("aria-invalid");
      if (swatch) {
        swatch.value = normalized.toLowerCase();
      }
      if (normalizeDisplay) {
        text.value = normalized;
      }
      current.onChange?.(normalized);
      root.dispatchEvent(
        new CustomEvent("ae:color-change", { bubbles: true, detail: { value: normalized } }),
      );
    } else {
      text.setAttribute("aria-invalid", "true");
    }
  };

  const setValue = (hex: string): void => {
    const normalized = normalizeHexColor(hex);
    if (text) {
      text.value = normalized ?? hex;
      if (normalized || hex.trim() === "") {
        text.removeAttribute("aria-invalid");
      } else {
        text.setAttribute("aria-invalid", "true");
      }
    }
    if (swatch && normalized) {
      swatch.value = normalized.toLowerCase();
    }
  };

  if (current.value !== undefined) {
    setValue(current.value);
  }

  swatch?.addEventListener(
    "input",
    () => {
      const normalized = normalizeHexColor(swatch.value) ?? swatch.value.toUpperCase();
      if (text) {
        text.value = normalized;
        text.removeAttribute("aria-invalid");
        text.dispatchEvent(new Event("input", { bubbles: true }));
      }
      current.onChange?.(normalized);
      root.dispatchEvent(
        new CustomEvent("ae:color-change", { bubbles: true, detail: { value: normalized } }),
      );
    },
    { signal: controller.signal },
  );

  text?.addEventListener(
    "input",
    () => {
      syncFromText(false);
    },
    { signal: controller.signal },
  );

  text?.addEventListener(
    "change",
    () => {
      syncFromText(true);
    },
    { signal: controller.signal },
  );

  const handle: AeColorInputHandle = {
    getValue() {
      const raw = text?.value ?? swatch?.value ?? "";
      return normalizeHexColor(raw) ?? raw;
    },
    setValue,
    update(nextOptions?: Partial<AeColorInputOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
      if (nextOptions.value !== undefined) {
        setValue(nextOptions.value);
      }
    },
    destroy() {
      controller.abort();
      activeColorInputs.delete(root);
    },
  };

  activeColorInputs.set(root, handle);
  return handle;
}

export function initColorInputs(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeColorInputHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(
    root,
    "[data-ae-color-input], [data-ae-color], .ae-color-input",
  )) {
    if (activeColorInputs.has(el)) {
      continue;
    }
    markInitialized(el, "color-input");
    handles.push(createColorInput(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
