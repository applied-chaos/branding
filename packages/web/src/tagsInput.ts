import {
  addTagValue,
  addTagsBatch,
  createUniqueId,
  splitTagPaste,
  type AeHandle,
  type AeTagsValidationOptions,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { announce } from "./liveRegion.js";

export interface AeTagsInputOptions extends AeTagsValidationOptions {
  name?: string;
  onChange?: (tags: string[]) => void;
  onError?: (error: string | null) => void;
}

export interface AeTagsInputHandle extends AeHandle<AeTagsInputOptions> {
  getTags: () => string[];
  setTags: (tags: readonly string[]) => void;
  addTag: (raw: string) => boolean;
  removeTag: (value: string) => void;
}

const activeTagsInputs = new WeakMap<HTMLElement, AeTagsInputHandle>();

function readPositiveInt(raw: string | undefined): number | undefined {
  if (!raw) {
    return undefined;
  }
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
}

export function createTagsInput(
  root: HTMLElement,
  options: AeTagsInputOptions = {},
): AeTagsInputHandle {
  const existing = activeTagsInputs.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const field = root.querySelector<HTMLInputElement>(".ae-tags-input__field");
  const controller = new AbortController();
  let current: AeTagsInputOptions = { ...options };
  let errorEl: HTMLParagraphElement | null = null;

  const getFieldName = (): string => current.name ?? root.dataset.aeTags ?? "";

  const getValidation = (): AeTagsValidationOptions => ({
    maxTags: current.maxTags ?? readPositiveInt(root.dataset.maxTags),
    maxLength: current.maxLength ?? readPositiveInt(root.dataset.maxLength),
    allowDuplicates: current.allowDuplicates,
  });

  const getTags = (): string[] =>
    [...root.querySelectorAll<HTMLElement>(":scope > .ae-tag")].map(
      (chip) =>
        chip.dataset.value ?? chip.querySelector(".ae-tag__text")?.textContent?.trim() ?? "",
    );

  const clearError = (): void => {
    if (!root.hasAttribute("data-invalid") && !errorEl) {
      return;
    }
    root.removeAttribute("data-invalid");
    const errId = errorEl?.id;
    errorEl?.remove();
    errorEl = null;
    if (field && errId) {
      const next = (field.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter((id) => id && id !== errId)
        .join(" ");
      if (next) {
        field.setAttribute("aria-describedby", next);
      } else {
        field.removeAttribute("aria-describedby");
      }
    }
    current.onError?.(null);
  };

  const showError = (message: string): void => {
    if (!errorEl) {
      const sibling = root.nextElementSibling;
      if (
        sibling instanceof HTMLParagraphElement &&
        sibling.classList.contains("ae-tags-input__error")
      ) {
        errorEl = sibling;
      } else {
        errorEl = document.createElement("p");
        errorEl.className = "ae-error ae-tags-input__error";
        errorEl.id = `${field?.id || createUniqueId("ae-tags")}-error`;
        errorEl.setAttribute("role", "alert");
        root.after(errorEl);
      }
      if (field) {
        const ids = new Set(
          (field.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean),
        );
        ids.add(errorEl.id);
        field.setAttribute("aria-describedby", [...ids].join(" "));
      }
    }
    errorEl.replaceChildren();
    const icon = document.createElement("i");
    icon.className = "ae-i ae-i-alert-circle";
    icon.setAttribute("aria-hidden", "true");
    errorEl.append(icon, document.createTextNode(message));
    root.setAttribute("data-invalid", "");
    current.onError?.(message);
  };

  const createChip = (value: string): HTMLSpanElement => {
    const chip = document.createElement("span");
    chip.className = "ae-tag";
    chip.dataset.value = value;
    chip.title = value;

    const text = document.createElement("span");
    text.className = "ae-tag__text";
    text.textContent = value;
    chip.append(text);

    const removeBtn = document.createElement("button");
    removeBtn.className = "ae-tag__remove";
    removeBtn.type = "button";
    removeBtn.setAttribute("aria-label", `Remove ${value}`);
    const icon = document.createElement("i");
    icon.className = "ae-i ae-i-x";
    icon.setAttribute("aria-hidden", "true");
    removeBtn.append(icon);
    chip.append(removeBtn);

    const fieldName = getFieldName();
    if (fieldName) {
      const hidden = document.createElement("input");
      hidden.type = "hidden";
      hidden.name = fieldName;
      hidden.value = value;
      chip.append(hidden);
    }

    return chip;
  };

  const emitChange = (): void => {
    const tags = getTags();
    root.dispatchEvent(new Event("change", { bubbles: true }));
    current.onChange?.(tags);
  };

  const insertChip = (value: string): void => {
    const chip = createChip(value);
    if (field) {
      field.before(chip);
    } else {
      root.append(chip);
    }
  };

  const addTag = (raw: string): boolean => {
    clearError();
    const result = addTagValue(getTags(), raw, getValidation());
    if (result.error) {
      showError(result.error);
      return false;
    }
    if (result.added.length === 0) {
      return false;
    }
    for (const tag of result.added) {
      insertChip(tag);
      announce(`${tag} added`);
    }
    emitChange();
    return true;
  };

  const removeChipElement = (chip: HTMLElement): void => {
    const value = chip.dataset.value ?? chip.textContent?.trim() ?? "";
    chip.remove();
    clearError();
    announce(`${value} removed`);
    field?.focus();
    emitChange();
  };

  const setTags = (nextTags: readonly string[]): void => {
    for (const chip of root.querySelectorAll(":scope > .ae-tag")) {
      chip.remove();
    }
    clearError();
    const result = addTagsBatch([], nextTags, getValidation());
    for (const tag of result.tags) {
      insertChip(tag);
    }
    if (result.error) {
      showError(result.error);
    }
  };

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target as HTMLElement | null;
      const removeBtn = target?.closest<HTMLButtonElement>(".ae-tag__remove");
      if (removeBtn && root.contains(removeBtn)) {
        const chip = removeBtn.closest<HTMLElement>(".ae-tag");
        if (chip && !field?.disabled) {
          removeChipElement(chip);
        }
        return;
      }
      if (target === root && field && !field.disabled) {
        field.focus();
      }
    },
    { signal: controller.signal },
  );

  field?.addEventListener(
    "keydown",
    (event) => {
      if (field.disabled) {
        return;
      }
      if (event.key === "Enter" || event.key === ",") {
        event.preventDefault();
        const added = addTag(field.value);
        if (added || !root.hasAttribute("data-invalid")) {
          field.value = "";
        }
      } else if (event.key === "Backspace" && !field.value) {
        const chips = root.querySelectorAll<HTMLElement>(":scope > .ae-tag");
        const last = chips[chips.length - 1];
        if (last) {
          removeChipElement(last);
        }
      }
    },
    { signal: controller.signal },
  );

  field?.addEventListener(
    "input",
    () => {
      clearError();
    },
    { signal: controller.signal },
  );

  field?.addEventListener(
    "paste",
    (event) => {
      if (field.disabled) {
        return;
      }
      const pasted = event.clipboardData?.getData("text") ?? "";
      if (!/[,\r\n]/.test(pasted)) {
        return;
      }
      event.preventDefault();
      clearError();
      const parts = splitTagPaste(pasted);
      const result = addTagsBatch(getTags(), parts, getValidation());
      for (const tag of result.added) {
        insertChip(tag);
      }
      if (result.added.length > 0) {
        announce(`${result.added.join(", ")} added`);
        emitChange();
      }
      if (result.error) {
        showError(result.error);
      }
    },
    { signal: controller.signal },
  );

  const handle: AeTagsInputHandle = {
    getTags,
    setTags,
    addTag,
    removeTag(value: string) {
      const target = [...root.querySelectorAll<HTMLElement>(":scope > .ae-tag")].find(
        (chip) => (chip.dataset.value ?? "").toLowerCase() === value.toLowerCase(),
      );
      if (target) {
        removeChipElement(target);
      }
    },
    update(nextOptions?: Partial<AeTagsInputOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
    },
    destroy() {
      controller.abort();
      clearError();
      activeTagsInputs.delete(root);
    },
  };

  activeTagsInputs.set(root, handle);
  return handle;
}

export function initTagsInputs(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeTagsInputHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-tags]")) {
    if (activeTagsInputs.has(el)) {
      continue;
    }
    markInitialized(el, "tags-input");
    handles.push(createTagsInput(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
