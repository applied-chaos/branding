import {
  DEFAULT_FILTER_SEARCH_THRESHOLD,
  attachAnchorPositioning,
  computeGroupSelectionState,
  createUniqueId,
  filterSelectableOptions,
  formatFilterSelectSummary,
  groupSelectableOptions,
  shouldShowFilterSearch,
  toggleFilterGroupSelection,
  toggleFilterSelection,
  type AeAnchorHandle,
  type AeHandle,
  type AePlacement,
  type AeSelectableOption,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export type AeFilterSelectOption = AeSelectableOption<string>;

export interface AeFilterSelectOptions {
  label: string;
  options: readonly AeFilterSelectOption[];
  value?: readonly string[];
  searchable?: boolean;
  searchThreshold?: number;
  anyLabel?: string;
  emptyText?: string;
  clearLabel?: string;
  disabled?: boolean;
  placement?: AePlacement;
  offset?: number;
  forceFallback?: boolean;
  onChange?: (value: string[]) => void;
}

export interface AeFilterSelectHandle extends AeHandle<AeFilterSelectOptions> {
  getValue: () => string[];
  setValue: (value: readonly string[]) => void;
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
}

const activeFilterSelects = new WeakMap<HTMLElement, AeFilterSelectHandle>();

function createIcon(name: string, extraClass = ""): HTMLElement {
  const icon = document.createElement("i");
  icon.className = extraClass ? `ae-i ae-i-${name} ${extraClass}` : `ae-i ae-i-${name}`;
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function parseDeclarativeOptions(root: HTMLElement): AeFilterSelectOptions {
  const label =
    root.dataset.label ??
    root.querySelector(".ae-filter-select__label")?.textContent?.trim() ??
    "Filter";
  const anyLabel = root.dataset.anyLabel ?? "Any";
  const searchThreshold = root.dataset.searchThreshold
    ? Number(root.dataset.searchThreshold)
    : DEFAULT_FILTER_SEARCH_THRESHOLD;
  const searchableAttr = root.dataset.searchable;
  const searchable =
    searchableAttr === "true" ? true : searchableAttr === "false" ? false : undefined;

  const jsonScript = root.querySelector<HTMLScriptElement>('script[type="application/json"]');
  let options: AeFilterSelectOption[] = [];
  let value: string[] = [];

  if (jsonScript?.textContent) {
    try {
      const parsed = JSON.parse(jsonScript.textContent) as
        AeFilterSelectOption[] | { options?: AeFilterSelectOption[]; value?: string[] };
      if (Array.isArray(parsed)) {
        options = parsed;
      } else {
        options = parsed.options ?? [];
        value = parsed.value ?? [];
      }
    } catch {
      options = [];
    }
  } else {
    for (const groupEl of root.querySelectorAll<HTMLElement>(".ae-filter-select__group")) {
      const groupName =
        groupEl.getAttribute("aria-label") ??
        groupEl.querySelector(".ae-filter-select__heading span")?.textContent?.trim() ??
        undefined;
      for (const optLabel of groupEl.querySelectorAll<HTMLElement>(".ae-filter-select__option")) {
        const checkbox = optLabel.querySelector<HTMLInputElement>('input[type="checkbox"]');
        if (!checkbox) {
          continue;
        }
        const optValue = checkbox.value;
        const optText =
          optLabel.querySelector(".ae-truncate")?.textContent?.trim() ??
          optLabel.textContent?.trim() ??
          optValue;
        const meta = optLabel.querySelector(".ae-filter-select__meta")?.textContent?.trim();
        options.push({
          value: optValue,
          label: optText,
          group: groupName || undefined,
          meta: meta || undefined,
          disabled: checkbox.disabled || undefined,
        });
        if (checkbox.checked) {
          value.push(optValue);
        }
      }
    }
  }

  return {
    label,
    options,
    value,
    searchable,
    searchThreshold: Number.isFinite(searchThreshold)
      ? searchThreshold
      : DEFAULT_FILTER_SEARCH_THRESHOLD,
    anyLabel,
  };
}

export function mountFilterSelect(
  container: HTMLElement,
  options: AeFilterSelectOptions,
): AeFilterSelectHandle {
  const existing = activeFilterSelects.get(container);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const uid = createUniqueId("ae-fs");
  const controller = new AbortController();
  let current: AeFilterSelectOptions = { ...options };
  let selected: string[] = [...(options.value ?? [])];
  let query = "";
  let syncBoxes: Array<(chosen: ReadonlySet<string>) => void> = [];

  const wrapper = container.classList.contains("ae-filter-select")
    ? container
    : document.createElement("div");
  const ownsWrapper = wrapper !== container;
  if (ownsWrapper) {
    wrapper.className = "ae-filter-select";
    container.replaceChildren(wrapper);
  } else {
    wrapper.replaceChildren();
  }

  const trigger = document.createElement("button");
  trigger.className = "ae-btn ae-btn--ghost ae-filter-select__trigger";
  trigger.type = "button";
  trigger.setAttribute("popovertarget", uid);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");

  const labelSpan = document.createElement("span");
  labelSpan.className = "ae-filter-select__label";
  const valueSpan = document.createElement("span");
  valueSpan.className = "ae-filter-select__value";
  const countBadge = document.createElement("span");
  countBadge.className = "ae-badge ae-badge--count ae-badge--accent";
  const countSr = document.createElement("span");
  countSr.className = "ae-visually-hidden";
  countSr.textContent = " selected";
  const chevron = createIcon("chevron-down");
  trigger.append(labelSpan, valueSpan, countBadge, countSr, chevron);

  const popover = document.createElement("div");
  popover.id = uid;
  popover.className = "ae-popover ae-filter-select__popover";
  popover.setAttribute("popover", "auto");
  popover.setAttribute("role", "dialog");

  const searchWrap = document.createElement("div");
  searchWrap.className = "ae-input-group ae-filter-select__search";
  const searchIcon = createIcon("search", "ae-input-group__icon");
  const searchInput = document.createElement("input");
  searchInput.className = "ae-input";
  searchInput.type = "search";
  searchInput.placeholder = "Search";
  searchInput.autocomplete = "off";
  searchWrap.append(searchIcon, searchInput);

  const listEl = document.createElement("div");
  listEl.className = "ae-filter-select__list";

  const footer = document.createElement("div");
  footer.className = "ae-filter-select__footer";
  const footerCount = document.createElement("span");
  footerCount.className = "ae-filter-select__count";
  footerCount.setAttribute("aria-live", "polite");
  const clearBtn = document.createElement("button");
  clearBtn.className = "ae-btn ae-btn--quiet ae-btn--sm ae-filter-select__clear";
  clearBtn.type = "button";
  footer.append(footerCount, clearBtn);

  popover.append(searchWrap, listEl, footer);
  wrapper.append(trigger, popover);

  let anchorHandle: AeAnchorHandle = attachAnchorPositioning(trigger, popover, {
    placement: current.placement ?? "bottom-start",
    offset: current.offset ?? 6,
    forceFallback: current.forceFallback,
  });

  const applyPlacementClasses = (): void => {
    const placement = current.placement ?? "bottom-start";
    popover.classList.toggle("ae-popover--top", placement.startsWith("top"));
    popover.classList.toggle("ae-popover--end", placement.endsWith("end"));
  };

  const emitChange = (next: string[]): void => {
    selected = next;
    syncSelection();
    current.onChange?.([...selected]);
    wrapper.dispatchEvent(
      new CustomEvent("ae:filter-select-change", {
        bubbles: true,
        detail: { value: [...selected] },
      }),
    );
    wrapper.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const syncSelection = (): void => {
    const summary = formatFilterSelectSummary(current.options, selected, current.anyLabel ?? "Any");
    if (summary.showBadge) {
      valueSpan.hidden = true;
      valueSpan.textContent = "";
      countBadge.hidden = false;
      countBadge.textContent = String(summary.count);
      countSr.hidden = false;
      countSr.textContent = " selected";
    } else {
      valueSpan.hidden = false;
      valueSpan.textContent = summary.text;
      countBadge.hidden = true;
      countBadge.textContent = "";
      countSr.hidden = true;
      countSr.textContent = "";
    }

    const chosen = new Set(selected);
    for (const sync of syncBoxes) {
      sync(chosen);
    }
    footerCount.textContent = `${selected.length} selected`;
    clearBtn.disabled = selected.length === 0;
  };

  const renderLabels = (): void => {
    applyPlacementClasses();
    labelSpan.textContent = current.label;
    trigger.disabled = Boolean(current.disabled);
    popover.setAttribute("aria-label", `Filter by ${current.label.toLowerCase()}`);
    searchInput.setAttribute("aria-label", `Search ${current.label.toLowerCase()}`);
    clearBtn.textContent = current.clearLabel ?? "Clear";
    searchWrap.hidden = !shouldShowFilterSearch(
      current.options.length,
      current.searchable,
      current.searchThreshold,
    );
  };

  // Rebuilding the list drops keyboard focus, so selection changes only call syncSelection.
  const renderList = (): void => {
    const filtered = filterSelectableOptions(current.options, query);
    const groups = groupSelectableOptions(filtered);

    syncBoxes = [];
    listEl.replaceChildren();
    if (groups.length === 0) {
      const empty = document.createElement("p");
      empty.className = "ae-filter-select__empty";
      empty.textContent = current.emptyText ?? "No matches";
      listEl.append(empty);
    } else {
      for (const group of groups) {
        const groupEl = document.createElement("div");
        groupEl.className = "ae-filter-select__group";
        groupEl.setAttribute("role", "group");
        if (group.name) {
          groupEl.setAttribute("aria-label", group.name);
          const heading = document.createElement("label");
          heading.className = "ae-check ae-filter-select__heading";
          if (group.options.length > 1) {
            const allBox = document.createElement("input");
            allBox.className = "ae-filter-select__all";
            allBox.type = "checkbox";
            allBox.setAttribute("aria-label", `All ${group.name}`);
            syncBoxes.push((chosen) => {
              const state = computeGroupSelectionState(group.options, chosen);
              allBox.checked = state.checked;
              allBox.indeterminate = state.indeterminate;
            });
            allBox.addEventListener("change", () => {
              emitChange(
                toggleFilterGroupSelection(
                  current.options,
                  selected,
                  group.options,
                  allBox.checked,
                ),
              );
            });
            heading.append(allBox);
          }
          const nameSpan = document.createElement("span");
          nameSpan.textContent = group.name;
          heading.append(nameSpan);
          groupEl.append(heading);
        }

        for (const opt of group.options) {
          const optLabel = document.createElement("label");
          optLabel.className = group.name
            ? "ae-check ae-filter-select__option ae-filter-select__option--grouped"
            : "ae-check ae-filter-select__option";
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.value = opt.value;
          syncBoxes.push((chosen) => {
            checkbox.checked = chosen.has(opt.value);
          });
          checkbox.disabled = Boolean(opt.disabled);
          checkbox.addEventListener("change", () => {
            emitChange(
              toggleFilterSelection(current.options, selected, opt.value, checkbox.checked),
            );
          });
          const text = document.createElement("span");
          text.className = "ae-truncate";
          text.title = opt.label;
          text.textContent = opt.label;
          optLabel.append(checkbox, text);
          if (opt.meta) {
            const meta = document.createElement("span");
            meta.className = "ae-filter-select__meta";
            meta.textContent = opt.meta;
            optLabel.append(meta);
          }
          groupEl.append(optLabel);
        }

        listEl.append(groupEl);
      }
    }
    syncSelection();
  };

  const render = (): void => {
    renderLabels();
    renderList();
  };

  const focusFirst = (): void => {
    const target = searchWrap.hidden
      ? listEl.querySelector<HTMLElement>("input:not(:disabled)")
      : searchInput;
    target?.focus();
  };

  searchInput.addEventListener(
    "input",
    () => {
      query = searchInput.value;
      renderList();
    },
    { signal: controller.signal },
  );

  clearBtn.addEventListener(
    "click",
    () => {
      if (selected.length > 0) {
        emitChange([]);
        focusFirst();
      }
    },
    { signal: controller.signal },
  );

  popover.addEventListener(
    "toggle",
    (event) => {
      const nextOpen =
        "newState" in event
          ? (event as ToggleEvent).newState === "open"
          : popover.matches(":popover-open");
      trigger.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) {
        anchorHandle.update({
          placement: current.placement ?? "bottom-start",
          offset: current.offset ?? 6,
        });
        focusFirst();
      } else {
        if (query) {
          query = "";
          searchInput.value = "";
          renderList();
        }
      }
    },
    { signal: controller.signal },
  );

  render();

  const isOpen = (): boolean => popover.matches(":popover-open");

  const handle: AeFilterSelectHandle = {
    getValue() {
      return [...selected];
    },
    setValue(next: readonly string[]) {
      selected = [...next];
      syncSelection();
    },
    open() {
      if (!isOpen() && typeof popover.showPopover === "function") {
        popover.showPopover();
      }
    },
    close() {
      if (isOpen() && typeof popover.hidePopover === "function") {
        popover.hidePopover();
      }
    },
    isOpen,
    update(nextOptions?: Partial<AeFilterSelectOptions>) {
      if (!nextOptions) {
        render();
        return;
      }
      const forceChanged =
        nextOptions.forceFallback !== undefined &&
        nextOptions.forceFallback !== current.forceFallback;
      current = { ...current, ...nextOptions };
      if (nextOptions.value !== undefined) {
        selected = [...nextOptions.value];
      }
      if (forceChanged) {
        anchorHandle.destroy();
        anchorHandle = attachAnchorPositioning(trigger, popover, {
          placement: current.placement ?? "bottom-start",
          offset: current.offset ?? 6,
          forceFallback: current.forceFallback,
        });
      }
      renderLabels();
      if (nextOptions.options !== undefined || nextOptions.emptyText !== undefined) {
        renderList();
      } else {
        syncSelection();
      }
    },
    destroy() {
      controller.abort();
      if (isOpen() && typeof popover.hidePopover === "function") {
        popover.hidePopover();
      }
      anchorHandle.destroy();
      if (ownsWrapper) {
        wrapper.remove();
      } else {
        wrapper.replaceChildren();
      }
      activeFilterSelects.delete(container);
    },
  };

  activeFilterSelects.set(container, handle);
  return handle;
}

export function createFilterSelect(
  el: HTMLElement,
  options: Partial<AeFilterSelectOptions> = {},
): AeFilterSelectHandle {
  const parsed = parseDeclarativeOptions(el);
  return mountFilterSelect(el, { ...parsed, ...options });
}

export function initFilterSelects(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeFilterSelectHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-filter-select]")) {
    if (activeFilterSelects.has(el)) {
      continue;
    }
    markInitialized(el, "filter-select");
    handles.push(createFilterSelect(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
