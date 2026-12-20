import {
  attachAnchorPositioning,
  getDefaultLocale,
  getHighlightSegments,
  type AeAnchorHandle,
  type AeHandle,
  type AePlacement,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeComboboxOptions {
  multiple?: boolean;
  name?: string;
  placement?: AePlacement;
  offset?: number;
  forceFallback?: boolean;
  onSelect?: (value: string | string[]) => void;
}

export interface AeComboboxHandle extends AeHandle<AeComboboxOptions> {
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
  getValue: () => string | string[];
  setValue: (value: string | readonly string[]) => void;
}

const activeComboboxes = new WeakMap<HTMLElement, AeComboboxHandle>();

function renderHighlightedText(target: HTMLElement, fullText: string, query: string): void {
  target.replaceChildren();
  for (const segment of getHighlightSegments(fullText, query)) {
    if (segment.match) {
      const mark = document.createElement("mark");
      mark.textContent = segment.text;
      target.append(mark);
    } else {
      target.append(document.createTextNode(segment.text));
    }
  }
}

export function createCombobox(
  root: HTMLElement,
  options: AeComboboxOptions = {},
): AeComboboxHandle {
  const existing = activeComboboxes.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const input = root.querySelector<HTMLInputElement>('[role="combobox"]');
  const list = root.querySelector<HTMLElement>('[role="listbox"]');
  const tagsBox = root.querySelector<HTMLElement>(".ae-combobox__tags");
  const anchorEl =
    tagsBox ??
    root.querySelector<HTMLElement>(".ae-input-group") ??
    (input as HTMLElement | null) ??
    root;

  const controller = new AbortController();
  let current: AeComboboxOptions = { ...options };
  let isMultiple = Boolean(
    current.multiple ??
    (root.hasAttribute("data-multiple") || list?.getAttribute("aria-multiselectable") === "true"),
  );
  let openState = false;
  let activeOption: HTMLElement | null = null;
  let singleValue = "";
  let selectedValues: string[] = [];
  let edited = false;

  if (list && !list.hasAttribute("popover")) {
    list.setAttribute("popover", "manual");
  }

  let anchorHandle: AeAnchorHandle | null = list
    ? attachAnchorPositioning(anchorEl, list, {
        placement: current.placement ?? "bottom-start",
        offset: current.offset ?? 4,
        forceFallback: current.forceFallback,
      })
    : null;

  const allOptions = (): HTMLElement[] =>
    list ? [...list.querySelectorAll<HTMLElement>('[role="option"]')] : [];

  const visibleOptions = (): HTMLElement[] =>
    allOptions().filter((opt) => !opt.hidden && opt.getAttribute("aria-disabled") !== "true");

  const getOptionLabel = (opt: HTMLElement): string => {
    const labelEl = opt.querySelector<HTMLElement>(".ae-combobox__label") ?? opt;
    labelEl.dataset.aeText ??= labelEl.textContent?.trim() ?? "";
    return labelEl.dataset.aeText;
  };

  const getOptionValue = (opt: HTMLElement): string => opt.dataset.value ?? getOptionLabel(opt);

  const ensureLiveRegion = (): HTMLElement => {
    let live = root.querySelector<HTMLElement>(".ae-combobox__status");
    if (!live) {
      live = document.createElement("span");
      live.className = "ae-visually-hidden ae-combobox__status";
      live.setAttribute("aria-live", "polite");
      root.append(live);
    }
    return live;
  };

  const formName = (): string | undefined => current.name ?? root.dataset.name;

  const syncFormValue = (): void => {
    const name = formName();
    if (!name) {
      return;
    }
    for (const el of root.querySelectorAll("input[data-ae-combobox-value]")) {
      el.remove();
    }
    const values = isMultiple ? selectedValues : singleValue ? [singleValue] : [];
    for (const value of values.length > 0 ? values : [""]) {
      if (isMultiple && !value) {
        continue;
      }
      const hidden = document.createElement("input");
      hidden.type = "hidden";
      hidden.name = name;
      hidden.value = value;
      hidden.dataset.aeComboboxValue = "";
      root.append(hidden);
    }
  };

  const syncSelectedState = (): void => {
    const set = new Set(selectedValues);
    for (const opt of allOptions()) {
      const val = getOptionValue(opt);
      if (isMultiple) {
        opt.setAttribute("aria-selected", String(set.has(val)));
      } else {
        opt.setAttribute("aria-selected", String(opt === activeOption || val === singleValue));
      }
    }
  };

  const renderTags = (): void => {
    if (!isMultiple || !tagsBox || !input) {
      return;
    }
    for (const chip of tagsBox.querySelectorAll(":scope > .ae-tag")) {
      chip.remove();
    }
    const labelByValue = new Map(
      allOptions().map((opt) => [getOptionValue(opt), getOptionLabel(opt)]),
    );
    for (const val of selectedValues) {
      const label = labelByValue.get(val) ?? val;
      const chip = document.createElement("span");
      chip.className = "ae-tag";
      chip.dataset.value = val;
      const text = document.createElement("span");
      text.className = "ae-tag__text";
      text.textContent = label;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ae-tag__remove";
      btn.setAttribute("aria-label", `Remove ${label}`);
      const icon = document.createElement("i");
      icon.className = "ae-i ae-i-x";
      icon.setAttribute("aria-hidden", "true");
      btn.append(icon);
      chip.append(text, btn);
      input.before(chip);
    }
  };

  const setActive = (opt: HTMLElement | null): void => {
    activeOption = opt;
    for (const candidate of allOptions()) {
      candidate.toggleAttribute("data-active", candidate === opt);
    }
    if (input) {
      if (opt) {
        input.setAttribute("aria-activedescendant", opt.id);
        opt.scrollIntoView({ block: "nearest" });
      } else {
        input.removeAttribute("aria-activedescendant");
      }
    }
    syncSelectedState();
  };

  const syncListWidth = (): void => {
    if (!list) {
      return;
    }
    const rect = anchorEl.getBoundingClientRect();
    if (rect.width > 0) {
      list.style.width = `${rect.width}px`;
    }
  };

  const open = (): void => {
    if (!list || !input || input.disabled) {
      return;
    }
    openState = true;
    list.hidden = false;
    syncListWidth();
    if (typeof list.showPopover === "function" && !list.matches(":popover-open")) {
      list.showPopover();
    }
    input.setAttribute("aria-expanded", "true");
    anchorHandle?.update({
      placement: current.placement ?? "bottom-start",
      offset: current.offset ?? 4,
    });
  };

  const close = (): void => {
    if (!list || !input) {
      return;
    }
    openState = false;
    if (typeof list.hidePopover === "function" && list.matches(":popover-open")) {
      list.hidePopover();
    }
    list.hidden = true;
    edited = false;
    input.setAttribute("aria-expanded", "false");
    setActive(null);
  };

  const filter = (): void => {
    if (!input || !list) {
      return;
    }
    const query = edited ? input.value.trim().toLowerCase() : "";
    let count = 0;
    for (const opt of allOptions()) {
      const labelEl = opt.querySelector<HTMLElement>(".ae-combobox__label") ?? opt;
      const fullLabel = getOptionLabel(opt);
      const groupLabel = opt.closest('[role="group"]')?.querySelector(".ae-combobox__heading");
      const haystack =
        `${fullLabel} ${groupLabel?.textContent ?? ""} ${opt.dataset.keywords ?? ""} ${opt.querySelector(".ae-combobox__meta")?.textContent ?? ""}`.toLowerCase();
      const matched = !query || haystack.includes(query);
      opt.hidden = !matched;
      if (matched) {
        count += 1;
      }
      if (labelEl !== opt) {
        renderHighlightedText(labelEl, fullLabel, query);
      }
    }
    for (const group of list.querySelectorAll<HTMLElement>(".ae-combobox__group")) {
      group.hidden = !group.querySelector('[role="option"]:not([hidden])');
    }
    const empty = list.querySelector<HTMLElement>(".ae-combobox__empty");
    if (empty) {
      empty.hidden = count > 0;
    }
    setActive(null);
    open();
    const locale = getDefaultLocale();
    ensureLiveRegion().textContent = count
      ? `${count.toLocaleString(locale)} ${count === 1 ? "result" : "results"}`
      : "No results";
  };

  const openAll = (fallback: "first" | "last" | null): void => {
    filter();
    const refreshed = visibleOptions();
    const selected = isMultiple
      ? undefined
      : refreshed.find((opt) => getOptionValue(opt) === singleValue);
    if (selected) {
      setActive(selected);
    } else if (fallback && refreshed.length > 0) {
      setActive(fallback === "first" ? refreshed[0]! : refreshed[refreshed.length - 1]!);
    }
  };

  const pickOption = (opt: HTMLElement): void => {
    if (!input || opt.getAttribute("aria-disabled") === "true") {
      return;
    }
    const val = getOptionValue(opt);
    if (isMultiple) {
      const set = new Set(selectedValues);
      if (set.has(val)) {
        set.delete(val);
      } else {
        set.add(val);
      }
      selectedValues = [...set];
      syncFormValue();
      input.value = "";
      renderTags();
      syncSelectedState();
      input.focus();
      const payload = [...selectedValues];
      current.onSelect?.(payload);
      root.dispatchEvent(
        new CustomEvent("ae:combobox-select", {
          bubbles: true,
          detail: { option: opt, value: payload },
        }),
      );
      root.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      singleValue = val;
      syncFormValue();
      input.value = getOptionLabel(opt);
      close();
      input.focus();
      current.onSelect?.(val);
      root.dispatchEvent(
        new CustomEvent("ae:combobox-select", {
          bubbles: true,
          detail: { option: opt, value: val },
        }),
      );
      root.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  if (input && list) {
    // Prevent blurring the combobox input before click lands on an option.
    list.addEventListener(
      "mousedown",
      (event) => {
        if ((event.target as HTMLElement | null)?.closest('[role="option"]')) {
          event.preventDefault();
        }
      },
      { signal: controller.signal },
    );

    list.addEventListener(
      "click",
      (event) => {
        const opt = (event.target as HTMLElement | null)?.closest<HTMLElement>('[role="option"]');
        if (opt) {
          pickOption(opt);
        }
      },
      { signal: controller.signal },
    );

    tagsBox?.addEventListener(
      "click",
      (event) => {
        const target = event.target as HTMLElement | null;
        const removeBtn = target?.closest<HTMLButtonElement>(".ae-tag__remove");
        if (removeBtn) {
          const chip = removeBtn.closest<HTMLElement>(".ae-tag");
          const val = chip?.dataset.value;
          if (val !== undefined) {
            selectedValues = selectedValues.filter((item) => item !== val);
            syncFormValue();
            renderTags();
            syncSelectedState();
            current.onSelect?.([...selectedValues]);
            root.dispatchEvent(new Event("change", { bubbles: true }));
            input.focus();
          }
          return;
        }
        if (target === tagsBox) {
          input.focus();
        }
      },
      { signal: controller.signal },
    );

    input.addEventListener(
      "pointerdown",
      () => {
        if (input.disabled) {
          return;
        }
        if (openState) {
          close();
        } else {
          openAll(null);
        }
      },
      { signal: controller.signal },
    );

    input.addEventListener(
      "input",
      () => {
        edited = true;
        if (!isMultiple && input.value === "" && singleValue !== "") {
          singleValue = "";
          syncFormValue();
        }
        filter();
      },
      { signal: controller.signal },
    );

    input.addEventListener(
      "keydown",
      (event) => {
        const opts = visibleOptions();
        const activeIdx = activeOption ? opts.indexOf(activeOption) : -1;

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!openState) {
            openAll(event.key === "ArrowDown" ? "first" : "last");
            return;
          }
          if (opts.length === 0) {
            return;
          }
          const nextIdx =
            event.key === "ArrowDown"
              ? (activeIdx + 1) % opts.length
              : activeIdx <= 0
                ? opts.length - 1
                : activeIdx - 1;
          setActive(opts[nextIdx]!);
        } else if ((event.key === "Home" || event.key === "End") && openState && opts.length > 0) {
          event.preventDefault();
          setActive(event.key === "Home" ? opts[0]! : opts[opts.length - 1]!);
        } else if (event.key === "Enter" && openState && activeOption) {
          event.preventDefault();
          pickOption(activeOption);
        } else if (event.key === "Escape" && openState) {
          event.preventDefault();
          event.stopPropagation();
          close();
        } else if (event.key === "Tab" && openState) {
          close();
        } else if (
          event.key === "Backspace" &&
          isMultiple &&
          !input.value &&
          selectedValues.length > 0
        ) {
          selectedValues = selectedValues.slice(0, -1);
          syncFormValue();
          renderTags();
          syncSelectedState();
          current.onSelect?.([...selectedValues]);
          root.dispatchEvent(new Event("change", { bubbles: true }));
        }
      },
      { signal: controller.signal },
    );

    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!openState) {
          return;
        }
        const target = event.target as Node | null;
        if (target && !root.contains(target) && !list.contains(target)) {
          close();
        }
      },
      { signal: controller.signal },
    );
  }

  const handle: AeComboboxHandle = {
    open,
    close,
    isOpen: () => openState,
    getValue() {
      return isMultiple ? [...selectedValues] : singleValue;
    },
    setValue(value: string | readonly string[]) {
      if (isMultiple) {
        selectedValues = Array.isArray(value) ? [...value] : value ? [String(value)] : [];
        renderTags();
        syncSelectedState();
        syncFormValue();
      } else {
        singleValue = Array.isArray(value) ? (value[0] ?? "") : String(value);
        const matched = allOptions().find((opt) => getOptionValue(opt) === singleValue);
        if (input) {
          input.value = matched ? getOptionLabel(matched) : singleValue;
        }
        syncSelectedState();
        syncFormValue();
      }
    },
    update(nextOptions?: Partial<AeComboboxOptions>) {
      if (!nextOptions) {
        anchorHandle?.update();
        return;
      }
      const forceChanged =
        nextOptions.forceFallback !== undefined &&
        nextOptions.forceFallback !== current.forceFallback;
      current = { ...current, ...nextOptions };
      if (nextOptions.name !== undefined) {
        syncFormValue();
      }
      if (nextOptions.multiple !== undefined) {
        isMultiple = nextOptions.multiple;
      }
      if (forceChanged && list) {
        anchorHandle?.destroy();
        anchorHandle = attachAnchorPositioning(anchorEl, list, {
          placement: current.placement ?? "bottom-start",
          offset: current.offset ?? 4,
          forceFallback: current.forceFallback,
        });
      }
    },
    destroy() {
      controller.abort();
      if (openState) {
        close();
      }
      anchorHandle?.destroy();
      activeComboboxes.delete(root);
    },
  };

  // Initial selection: [data-selected] options, root data-value, else legacy input text equal to an option value.
  if (input) {
    const preselected = allOptions().filter((opt) => opt.hasAttribute("data-selected"));
    const rootValue = root.dataset.value;
    if (preselected.length > 0 || rootValue !== undefined) {
      const values = preselected.length > 0 ? preselected.map(getOptionValue) : [rootValue ?? ""];
      handle.setValue(isMultiple ? values : (values[0] ?? ""));
    } else if (
      input.value &&
      !isMultiple &&
      allOptions().some((opt) => getOptionValue(opt) === input.value)
    ) {
      handle.setValue(input.value);
    } else {
      syncFormValue();
    }
  }

  activeComboboxes.set(root, handle);
  return handle;
}

export function initComboboxes(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeComboboxHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-combobox]")) {
    if (activeComboboxes.has(el)) {
      continue;
    }
    markInitialized(el, "combobox");
    handles.push(createCombobox(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
