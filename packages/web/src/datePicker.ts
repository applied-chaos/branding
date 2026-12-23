import {
  addMonths,
  attachAnchorPositioning,
  buildCalendarMonthGrid,
  formatDateRangeText,
  formatDisplayDate,
  formatFullDateLabel,
  formatMonthTitle,
  getDefaultLocale,
  getNextCalendarDate,
  getTodayIso,
  getWeekdayLabels,
  isDateInBounds,
  isIsoDate,
  normalizeDateRange,
  parseDateRangeText,
  parseDisplayDate,
  type AeAnchorHandle,
  type AeDateRange,
  type AeHandle,
  type AeIsoDate,
  type AePlacement,
  type AeWeekStart,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export type AeDatePickerValue = AeIsoDate | AeDateRange | null;

export interface AeDatePickerOptions {
  range?: boolean;
  min?: AeIsoDate;
  max?: AeIsoDate;
  today?: AeIsoDate;
  weekStartsOn?: AeWeekStart;
  locale?: string;
  placement?: AePlacement;
  offset?: number;
  forceFallback?: boolean;
  onChange?: (value: AeDatePickerValue) => void;
}

export interface AeDatePickerHandle extends AeHandle<AeDatePickerOptions> {
  getValue: () => AeDatePickerValue;
  setValue: (value: AeDatePickerValue) => void;
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
}

const activeDatePickers = new WeakMap<HTMLElement, AeDatePickerHandle>();

function createNavButton(dir: "-1" | "1", iconName: string, label: string): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.className = "ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm";
  btn.type = "button";
  btn.dataset.dpNav = dir;
  btn.setAttribute("aria-label", label);
  const icon = document.createElement("i");
  icon.className = `ae-i ae-i-${iconName}`;
  icon.setAttribute("aria-hidden", "true");
  btn.append(icon);
  return btn;
}

export function createDatePicker(
  root: HTMLElement,
  options: AeDatePickerOptions = {},
): AeDatePickerHandle {
  const existing = activeDatePickers.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const input = root.querySelector<HTMLInputElement>("input");
  const trigger = root.querySelector<HTMLElement>("[popovertarget], .ae-date-picker__trigger");
  const popover = root.querySelector<HTMLElement>("[popover]");
  if (popover && !popover.hasAttribute("role")) {
    popover.setAttribute("role", "dialog");
  }
  const panelHost = root.querySelector<HTMLElement>(".ae-date-picker__panel, .ae-dp");
  const controller = new AbortController();

  let current: AeDatePickerOptions = { ...options };
  let rangeMode = Boolean(current.range ?? root.hasAttribute("data-range"));
  let startDate: AeIsoDate | null = null;
  let endDate: AeIsoDate | null = null;
  let pickingEnd = false;

  const getLocale = (): string => current.locale ?? root.dataset.locale ?? getDefaultLocale();
  const getToday = (): AeIsoDate => current.today ?? root.dataset.today ?? getTodayIso();
  const getMin = (): AeIsoDate | undefined => current.min ?? root.dataset.min ?? undefined;
  const getMax = (): AeIsoDate | undefined => current.max ?? root.dataset.max ?? undefined;
  const getWeekStart = (): AeWeekStart => {
    const raw =
      current.weekStartsOn ?? (root.dataset.weekStartsOn ? Number(root.dataset.weekStartsOn) : 1);
    return (raw >= 0 && raw <= 6 ? raw : 1) as AeWeekStart;
  };

  let focusDate: AeIsoDate = getToday();

  let anchorHandle: AeAnchorHandle | null =
    popover && (trigger || input)
      ? attachAnchorPositioning((trigger ?? input)!, popover, {
          placement: current.placement ?? "bottom-start",
          offset: current.offset ?? 6,
          forceFallback: current.forceFallback,
        })
      : null;

  const formatCurrentText = (): string => {
    const locale = getLocale();
    if (rangeMode) {
      return formatDateRangeText({ start: startDate, end: endDate }, locale);
    }
    return startDate ? formatDisplayDate(startDate, locale) : "";
  };

  const getValue = (): AeDatePickerValue => {
    if (rangeMode) {
      return { start: startDate, end: endDate };
    }
    return startDate;
  };

  const parseFromInput = (): boolean => {
    if (!input) {
      return true;
    }
    const raw = input.value.trim();
    if (!raw) {
      startDate = null;
      endDate = null;
      input.removeAttribute("aria-invalid");
      return true;
    }
    const min = getMin();
    const max = getMax();
    if (rangeMode) {
      const parsed = parseDateRangeText(raw);
      if (
        !parsed ||
        !parsed.start ||
        !parsed.end ||
        !isDateInBounds(parsed.start, min, max) ||
        !isDateInBounds(parsed.end, min, max)
      ) {
        input.setAttribute("aria-invalid", "true");
        return false;
      }
      startDate = parsed.start;
      endDate = parsed.end;
      focusDate = parsed.start;
      input.removeAttribute("aria-invalid");
      return true;
    }
    const parsed = parseDisplayDate(raw);
    if (!parsed || !isDateInBounds(parsed, min, max)) {
      input.setAttribute("aria-invalid", "true");
      return false;
    }
    startDate = parsed;
    endDate = null;
    focusDate = parsed;
    input.removeAttribute("aria-invalid");
    return true;
  };

  const draw = (): void => {
    if (!panelHost) {
      return;
    }
    const locale = getLocale();
    const weekStartsOn = getWeekStart();
    const titleText = formatMonthTitle(focusDate, locale);
    panelHost.replaceChildren();

    const bar = document.createElement("div");
    bar.className = "ae-date-picker__bar";
    const prevBtn = createNavButton("-1", "chevron-left", "Previous month");
    const titleEl = document.createElement("b");
    titleEl.className = "ae-date-picker__title";
    titleEl.setAttribute("aria-live", "polite");
    titleEl.textContent = titleText;
    const nextBtn = createNavButton("1", "chevron-right", "Next month");
    bar.append(prevBtn, titleEl, nextBtn);

    const grid = document.createElement("div");
    grid.className = "ae-date-picker__grid";
    grid.setAttribute("role", "grid");
    grid.setAttribute("aria-label", titleText);

    const headRow = document.createElement("div");
    headRow.className = "ae-date-picker__row";
    headRow.setAttribute("role", "row");
    const weekdays = getWeekdayLabels(locale, weekStartsOn, "short");
    for (const label of weekdays) {
      const dow = document.createElement("span");
      dow.className = "ae-date-picker__dow";
      dow.setAttribute("role", "columnheader");
      dow.textContent = [...label].slice(0, 2).join("");
      headRow.append(dow);
    }
    grid.append(headRow);

    const days = buildCalendarMonthGrid({
      focusDate,
      today: getToday(),
      weekStartsOn,
      min: getMin(),
      max: getMax(),
      selected: rangeMode ? null : startDate,
      range: rangeMode ? { start: startDate, end: endDate } : null,
    });

    for (let week = 0; week < 6; week += 1) {
      const row = document.createElement("div");
      row.className = "ae-date-picker__row";
      row.setAttribute("role", "row");
      for (const cell of days.slice(week * 7, week * 7 + 7)) {
        const btn = document.createElement("button");
        btn.className = "ae-date-picker__day";
        btn.type = "button";
        btn.setAttribute("role", "gridcell");
        btn.dataset.date = cell.date;
        btn.tabIndex = cell.date === focusDate ? 0 : -1;
        btn.disabled = cell.isDisabled;
        btn.setAttribute("aria-label", formatFullDateLabel(cell.date, locale));
        btn.textContent = String(cell.day);

        if (!cell.inMonth) {
          btn.setAttribute("data-outside", "");
        }
        if (cell.isToday) {
          btn.setAttribute("aria-current", "date");
        }
        if (cell.isInRange) {
          btn.setAttribute("data-in-range", "");
        }
        if (cell.isRangeStart) {
          btn.setAttribute("data-start", "");
        }
        if (cell.isRangeEnd) {
          btn.setAttribute("data-end", "");
        }
        if (cell.isSelected) {
          btn.setAttribute("aria-selected", "true");
        }
        row.append(btn);
      }
      grid.append(row);
    }

    panelHost.append(bar, grid);
    if (rangeMode) {
      const hint = document.createElement("p");
      hint.className = "ae-date-picker__hint";
      hint.textContent = pickingEnd ? "Choose the end date" : "Choose the start date";
      panelHost.append(hint);
    }
  };

  const focusActiveDay = (): void => {
    panelHost?.querySelector<HTMLButtonElement>('.ae-date-picker__day[tabindex="0"]')?.focus();
  };

  const emitValue = (): void => {
    const val = getValue();
    if (input) {
      input.value = formatCurrentText();
      input.removeAttribute("aria-invalid");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    current.onChange?.(val);
    root.dispatchEvent(
      new CustomEvent("ae:date-picker-change", { bubbles: true, detail: { value: val } }),
    );
  };

  const pickDay = (iso: AeIsoDate): void => {
    if (!isDateInBounds(iso, getMin(), getMax())) {
      return;
    }
    focusDate = iso;
    if (rangeMode) {
      if (!pickingEnd) {
        startDate = iso;
        endDate = null;
        pickingEnd = true;
        draw();
        focusActiveDay();
        return;
      }
      const normalized = normalizeDateRange(startDate, iso);
      startDate = normalized.start;
      endDate = normalized.end;
      pickingEnd = false;
    } else {
      startDate = iso;
      endDate = null;
    }
    emitValue();
    draw();
    if (popover && typeof popover.hidePopover === "function" && popover.matches(":popover-open")) {
      popover.hidePopover();
      input?.focus();
    } else {
      focusActiveDay();
    }
  };

  const isOpen = (): boolean => Boolean(popover?.matches(":popover-open"));

  const open = (): void => {
    if (popover && typeof popover.showPopover === "function" && !isOpen()) {
      popover.showPopover();
    }
  };

  const close = (): void => {
    if (popover && typeof popover.hidePopover === "function" && isOpen()) {
      popover.hidePopover();
    }
  };

  input?.addEventListener(
    "change",
    () => {
      if (parseFromInput()) {
        input.value = formatCurrentText();
        draw();
        current.onChange?.(getValue());
        root.dispatchEvent(
          new CustomEvent("ae:date-picker-change", {
            bubbles: true,
            detail: { value: getValue() },
          }),
        );
      }
    },
    { signal: controller.signal },
  );

  panelHost?.addEventListener(
    "click",
    (event) => {
      const target = event.target as HTMLElement | null;
      const nav = target?.closest<HTMLButtonElement>("[data-dp-nav]");
      if (nav) {
        const delta = Number(nav.dataset.dpNav);
        focusDate = addMonths(focusDate, delta);
        draw();
        panelHost.querySelector<HTMLButtonElement>(`[data-dp-nav="${nav.dataset.dpNav}"]`)?.focus();
        return;
      }
      const dayBtn = target?.closest<HTMLButtonElement>(".ae-date-picker__day");
      if (dayBtn?.dataset.date && !dayBtn.disabled) {
        pickDay(dayBtn.dataset.date);
      }
    },
    { signal: controller.signal },
  );

  panelHost?.addEventListener(
    "keydown",
    (event) => {
      const dayBtn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>(
        ".ae-date-picker__day",
      );
      if (event.key === "Escape" && popover && isOpen()) {
        event.preventDefault();
        close();
        (trigger ?? input)?.focus();
        return;
      }
      if (!dayBtn?.dataset.date) {
        return;
      }
      const next = getNextCalendarDate(dayBtn.dataset.date, event.key, {
        weekStartsOn: getWeekStart(),
        min: getMin(),
        max: getMax(),
      });
      if (!next) {
        return;
      }
      event.preventDefault();
      focusDate = next;
      draw();
      focusActiveDay();
    },
    { signal: controller.signal },
  );

  popover?.addEventListener(
    "toggle",
    (event) => {
      const nextOpen =
        "newState" in event
          ? (event as ToggleEvent).newState === "open"
          : popover.matches(":popover-open");
      trigger?.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) {
        pickingEnd = false;
        anchorHandle?.update({
          placement: current.placement ?? "bottom-start",
          offset: current.offset ?? 6,
        });
        draw();
        focusActiveDay();
      }
    },
    { signal: controller.signal },
  );

  parseFromInput();
  if (input && startDate) {
    input.value = formatCurrentText();
  }
  draw();

  const handle: AeDatePickerHandle = {
    getValue,
    setValue(next: AeDatePickerValue) {
      if (rangeMode) {
        if (next && typeof next === "object") {
          const normalized = normalizeDateRange(next.start, next.end);
          startDate = normalized.start;
          endDate = normalized.end;
          focusDate = normalized.start ?? getToday();
        } else {
          startDate = null;
          endDate = null;
        }
      } else {
        startDate = typeof next === "string" && isIsoDate(next) ? next : null;
        endDate = null;
        focusDate = startDate ?? getToday();
      }
      pickingEnd = false;
      if (input) {
        input.value = formatCurrentText();
        input.removeAttribute("aria-invalid");
      }
      draw();
    },
    open,
    close,
    isOpen,
    update(nextOptions?: Partial<AeDatePickerOptions>) {
      if (!nextOptions) {
        draw();
        return;
      }
      const forceChanged =
        nextOptions.forceFallback !== undefined &&
        nextOptions.forceFallback !== current.forceFallback;
      current = { ...current, ...nextOptions };
      if (nextOptions.range !== undefined) {
        rangeMode = nextOptions.range;
      }
      if (forceChanged && popover && (trigger || input)) {
        anchorHandle?.destroy();
        anchorHandle = attachAnchorPositioning((trigger ?? input)!, popover, {
          placement: current.placement ?? "bottom-start",
          offset: current.offset ?? 6,
          forceFallback: current.forceFallback,
        });
      }
      draw();
    },
    destroy() {
      controller.abort();
      if (isOpen()) {
        close();
      }
      anchorHandle?.destroy();
      activeDatePickers.delete(root);
    },
  };

  activeDatePickers.set(root, handle);
  return handle;
}

export function initDatePickers(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeDatePickerHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(
    root,
    "[data-ae-date-picker], [data-ae-datepicker]",
  )) {
    if (activeDatePickers.has(el)) {
      continue;
    }
    markInitialized(el, "date-picker");
    handles.push(createDatePicker(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
