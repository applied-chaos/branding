import {
  distributeOtpValue,
  handleOtpBackspace,
  sanitizeOtpInput,
  type AeHandle,
  type AeOtpMode,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeOtpInputOptions {
  mode?: AeOtpMode;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
}

export interface AeOtpInputHandle extends AeHandle<AeOtpInputOptions> {
  getValue: () => string;
  setValue: (code: string) => void;
  clear: () => void;
}

const activeOtpInputs = new WeakMap<HTMLElement, AeOtpInputHandle>();

export function createOtpInput(
  root: HTMLElement,
  options: AeOtpInputOptions = {},
): AeOtpInputHandle {
  const existing = activeOtpInputs.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const controller = new AbortController();
  let current: AeOtpInputOptions = { ...options };

  const getMode = (): AeOtpMode =>
    current.mode ?? (root.dataset.mode === "alphanumeric" ? "alphanumeric" : "numeric");

  const getDigits = (): HTMLInputElement[] => [
    ...root.querySelectorAll<HTMLInputElement>(".ae-otp__digit"),
  ];

  const readSlots = (): string[] => getDigits().map((input) => input.value);

  const syncDom = (slots: readonly string[], emit = true): void => {
    const digits = getDigits();
    digits.forEach((input, index) => {
      input.value = slots[index] ?? "";
    });
    const code = digits.map((input) => input.value).join("");
    const complete = digits.length > 0 && digits.every((input) => input.value.length === 1);
    root.toggleAttribute("data-complete", complete);
    root.dataset.value = code;
    if (emit) {
      root.dispatchEvent(new Event("change", { bubbles: true }));
      current.onChange?.(code);
      if (complete) {
        root.dispatchEvent(new CustomEvent("ae:otp-complete", { bubbles: true, detail: { code } }));
        current.onComplete?.(code);
      }
    }
  };

  const applyDistribution = (startIndex: number, raw: string, emit = true): void => {
    const digits = getDigits();
    if (digits.length === 0) {
      return;
    }
    const result = distributeOtpValue(readSlots(), digits.length, startIndex, raw, getMode());
    syncDom(result.slots, emit);
    digits[result.nextFocusIndex]?.focus();
  };

  root.addEventListener(
    "input",
    (event) => {
      const target = event.target as HTMLInputElement | null;
      if (!target || !target.classList.contains("ae-otp__digit")) {
        return;
      }
      const digits = getDigits();
      const index = digits.indexOf(target);
      if (index < 0) {
        return;
      }
      const sanitized = sanitizeOtpInput(target.value, getMode());
      target.value = "";
      if (sanitized) {
        applyDistribution(index, sanitized, true);
      } else {
        syncDom(readSlots(), true);
      }
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "keydown",
    (event) => {
      const target = event.target as HTMLInputElement | null;
      if (!target || !target.classList.contains("ae-otp__digit")) {
        return;
      }
      const digits = getDigits();
      const index = digits.indexOf(target);
      if (index < 0) {
        return;
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        const result = handleOtpBackspace(readSlots(), index);
        syncDom(result.slots, true);
        digits[result.nextFocusIndex]?.focus();
      } else if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        digits[index - 1]?.focus();
      } else if (event.key === "ArrowRight" && index < digits.length - 1) {
        event.preventDefault();
        digits[index + 1]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        digits[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        digits[digits.length - 1]?.focus();
      }
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "paste",
    (event) => {
      const target = event.target as HTMLInputElement | null;
      if (!target || !target.classList.contains("ae-otp__digit")) {
        return;
      }
      event.preventDefault();
      const raw = event.clipboardData?.getData("text") ?? "";
      applyDistribution(0, raw, true);
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "focusin",
    (event) => {
      const target = event.target as HTMLInputElement | null;
      if (target?.classList.contains("ae-otp__digit")) {
        target.select();
      }
    },
    { signal: controller.signal },
  );

  const handle: AeOtpInputHandle = {
    getValue() {
      return getDigits()
        .map((input) => input.value)
        .join("");
    },
    setValue(code: string) {
      const digits = getDigits();
      const result = distributeOtpValue(
        Array.from({ length: digits.length }, () => ""),
        digits.length,
        0,
        code,
        getMode(),
      );
      syncDom(result.slots, false);
    },
    clear() {
      const digits = getDigits();
      syncDom(
        Array.from({ length: digits.length }, () => ""),
        false,
      );
    },
    update(nextOptions?: Partial<AeOtpInputOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      activeOtpInputs.delete(root);
    },
  };

  activeOtpInputs.set(root, handle);
  return handle;
}

export function initOtpInputs(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeOtpInputHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-otp]")) {
    if (activeOtpInputs.has(el)) {
      continue;
    }
    markInitialized(el, "otp");
    handles.push(createOtpInput(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
