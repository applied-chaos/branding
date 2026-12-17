import {
  getDefaultLocale,
  getNextCalendarDate,
  getTodayIso,
  isIsoDate,
  type AeHandle,
  type AeIsoDate,
  type AeWeekStart,
} from "@applied-entropy/core";
import {
  buildPlanningMonthGrid,
  buildPlanningWeekGrid,
  normalizeCategoryIndex,
  sortCalendarEvents,
  stepCalendarFocus,
  type AeCalendarEvent,
  type AeCalendarNavDirection,
  type AeCalendarView,
} from "@applied-entropy/core/planning";

export interface AeCalendarOptions {
  focus?: AeIsoDate;
  today?: AeIsoDate;
  view?: AeCalendarView;
  events?: readonly AeCalendarEvent[];
  weekStartsOn?: AeWeekStart;
  locale?: string;
  maxChipsPerDay?: number;
  startHour?: number;
  endHour?: number;
  hourPx?: number;
  onChange?: (state: AeCalendarState) => void;
}

export interface AeCalendarState {
  focus: AeIsoDate;
  view: AeCalendarView;
  today: AeIsoDate;
}

export interface AeCalendarHandle extends AeHandle<AeCalendarOptions> {
  setView: (view: AeCalendarView) => void;
  setFocus: (date: AeIsoDate) => void;
  goToday: () => void;
  prev: () => void;
  next: () => void;
  getState: () => AeCalendarState;
}

const activeCalendars = new WeakMap<HTMLElement, AeCalendarHandle>();

function createElement<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  attrs?: Record<string, string>,
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = doc.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, value);
    }
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

function parseJsonEvents(root: HTMLElement): AeCalendarEvent[] {
  const script = root.querySelector<HTMLScriptElement>("script[type='application/json']");
  if (!script?.textContent) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(script.textContent);
    return Array.isArray(parsed) ? sortCalendarEvents(parsed as AeCalendarEvent[]) : [];
  } catch {
    return [];
  }
}

function parseWeekStart(raw: string | undefined, fallback: AeWeekStart = 1): AeWeekStart {
  if (raw === undefined) {
    return fallback;
  }
  const num = Number(raw);
  return (num >= 0 && num <= 6 ? Math.floor(num) : fallback) as AeWeekStart;
}

export function createCalendar(
  element: HTMLElement,
  options: AeCalendarOptions = {},
): AeCalendarHandle {
  const existing = activeCalendars.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeCalendarOptions = { ...options };
  const controller = new AbortController();
  let destroyed = false;

  const getToday = (): AeIsoDate => {
    const candidate = current.today ?? element.dataset.today;
    return candidate && isIsoDate(candidate) ? candidate : getTodayIso();
  };
  const getLocale = (): string => current.locale ?? element.dataset.locale ?? getDefaultLocale();
  const getWeekStart = (): AeWeekStart =>
    current.weekStartsOn ?? parseWeekStart(element.dataset.weekStartsOn, 1);

  const initialFocus = current.focus ?? element.dataset.focus ?? getToday();
  let focus: AeIsoDate = isIsoDate(initialFocus) ? initialFocus : getToday();
  let view: AeCalendarView = current.view ?? (element.dataset.view === "week" ? "week" : "month");
  let events: AeCalendarEvent[] = current.events
    ? sortCalendarEvents(current.events)
    : parseJsonEvents(element);

  const emitChange = (): void => {
    const state: AeCalendarState = { focus, view, today: getToday() };
    current.onChange?.(state);
    element.dispatchEvent(new CustomEvent("ae-calendar:change", { bubbles: true, detail: state }));
  };

  const syncControls = (titleText: string): void => {
    element.dataset.focus = focus;
    element.dataset.view = view;
    const titleEl = element.querySelector<HTMLElement>(".ae-calendar__title");
    if (titleEl) {
      titleEl.textContent = titleText;
    }
    const radios = element.querySelectorAll<HTMLInputElement>(
      "input[data-cal-view], input[name$='-view']",
    );
    for (const radio of radios) {
      radio.checked = radio.value === view;
    }
  };

  const renderMonth = (body: HTMLElement): string => {
    const doc = body.ownerDocument;
    const month = buildPlanningMonthGrid({
      focusDate: focus,
      today: getToday(),
      events,
      weekStartsOn: getWeekStart(),
      locale: getLocale(),
      maxChipsPerDay: current.maxChipsPerDay,
    });

    const grid = createElement(doc, "div", "ae-calendar__month", {
      role: "grid",
      "aria-label": month.title,
    });
    const headRow = createElement(doc, "div", "ae-calendar__row ae-calendar__row--head", {
      role: "row",
    });
    for (const label of month.weekdays) {
      headRow.append(
        createElement(doc, "div", "ae-calendar__dow", { role: "columnheader" }, label),
      );
    }
    grid.append(headRow);

    for (const week of month.weeks) {
      const row = createElement(doc, "div", "ae-calendar__row", { role: "row" });
      for (const cell of week) {
        const cellEl = createElement(doc, "div", "ae-calendar__day", { role: "gridcell" });
        if (!cell.inMonth) {
          cellEl.dataset.outside = "";
        }
        if (cell.isFocused) {
          cellEl.setAttribute("aria-selected", "true");
        }

        const numAttrs: Record<string, string> = {
          type: "button",
          "data-date": cell.date,
          tabindex: cell.isFocused ? "0" : "-1",
          "aria-label": cell.ariaLabel,
        };
        if (cell.isToday) {
          numAttrs["aria-current"] = "date";
        }
        cellEl.append(createElement(doc, "button", "ae-calendar__num", numAttrs, String(cell.day)));

        const eventList = createElement(doc, "div", "ae-calendar__events");
        for (const ev of cell.visibleEvents) {
          const text = ev.start ? `${ev.start} ${ev.title}` : ev.title;
          const chip = createElement(doc, "span", "ae-calendar__chip", {
            "data-cat": String(normalizeCategoryIndex(ev.category)),
            title: text,
          });
          chip.append(createElement(doc, "span", "ae-calendar__chip-text", undefined, text));
          eventList.append(chip);
        }
        if (cell.overflowCount > 0) {
          eventList.append(
            createElement(
              doc,
              "button",
              "ae-calendar__more",
              { type: "button", "data-more": cell.date },
              `+${cell.overflowCount} more`,
            ),
          );
        }
        cellEl.append(eventList);
        row.append(cellEl);
      }
      grid.append(row);
    }

    body.replaceChildren(grid);
    return month.title;
  };

  const renderWeek = (body: HTMLElement): string => {
    const doc = body.ownerDocument;
    const week = buildPlanningWeekGrid({
      focusDate: focus,
      today: getToday(),
      events,
      weekStartsOn: getWeekStart(),
      locale: getLocale(),
      startHour: current.startHour,
      endHour: current.endHour,
      hourPx: current.hourPx,
    });

    const wrap = createElement(doc, "div", "ae-calendar__week", {
      role: "grid",
      "aria-label": week.title,
    });
    const headRow = createElement(doc, "div", "ae-calendar__wrow ae-calendar__wrow--head", {
      role: "row",
    });
    headRow.append(createElement(doc, "div", "ae-calendar__gutter"));

    for (const day of week.days) {
      const attrs: Record<string, string> = { role: "columnheader" };
      if (day.isToday) {
        attrs["aria-current"] = "date";
      }
      const headCell = createElement(doc, "div", "ae-calendar__whead", attrs);
      headCell.append(
        createElement(doc, "span", undefined, undefined, day.weekdayShort),
        createElement(
          doc,
          "b",
          "ae-calendar__num ae-calendar__num--static",
          undefined,
          String(day.day),
        ),
      );
      headRow.append(headCell);
    }
    wrap.append(headRow);

    const bodyRow = createElement(doc, "div", "ae-calendar__wrow ae-calendar__wrow--body", {
      role: "row",
    });
    bodyRow.style.setProperty("--ae-calendar-hours", String(week.endHour - week.startHour));
    bodyRow.style.setProperty("--ae-calendar-hour-px", `${week.hourPx}px`);

    const gutter = createElement(doc, "div", "ae-calendar__gutter");
    for (const hour of week.hours) {
      gutter.append(createElement(doc, "span", "ae-calendar__hour", undefined, hour));
    }
    bodyRow.append(gutter);

    for (const day of week.days) {
      const col = createElement(doc, "div", "ae-calendar__col", {
        role: "gridcell",
      });
      for (const block of day.blocks) {
        const blockEl = createElement(doc, "div", "ae-calendar__block", {
          "data-cat": String(block.category),
          tabindex: "0",
          title: block.tooltip,
        });
        blockEl.style.left = block.leftCss;
        blockEl.style.width = block.widthCss;
        blockEl.style.top = `${block.topPx}px`;
        blockEl.style.height = `${block.heightPx}px`;
        blockEl.append(createElement(doc, "b", undefined, undefined, block.event.title));
        if (block.showTimeRange && block.event.start && block.event.end) {
          blockEl.append(
            createElement(
              doc,
              "span",
              undefined,
              undefined,
              `${block.event.start} to ${block.event.end}`,
            ),
          );
        }
        col.append(blockEl);
      }
      bodyRow.append(col);
    }

    wrap.append(bodyRow);
    body.replaceChildren(wrap);
    return week.title;
  };

  const render = (): void => {
    const body = element.querySelector<HTMLElement>(".ae-calendar__body");
    if (!body) {
      return;
    }
    const titleText = view === "week" ? renderWeek(body) : renderMonth(body);
    syncControls(titleText);
  };

  const navigate = (direction: AeCalendarNavDirection): void => {
    focus = stepCalendarFocus(focus, view, direction, getToday());
    render();
    emitChange();
  };

  const moveDayFocus = (nextDate: AeIsoDate): void => {
    focus = nextDate;
    render();
    element.querySelector<HTMLButtonElement>(`.ae-calendar__num[data-date="${nextDate}"]`)?.focus();
    emitChange();
  };

  element.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const navBtn = target.closest<HTMLElement>("[data-cal-nav]");
      if (navBtn && element.contains(navBtn)) {
        const dir = navBtn.dataset.calNav;
        if (dir === "prev" || dir === "next" || dir === "today") {
          navigate(dir);
        }
        return;
      }
      const dayBtn = target.closest<HTMLButtonElement>(".ae-calendar__num[data-date]");
      if (dayBtn && element.contains(dayBtn) && dayBtn.dataset.date) {
        moveDayFocus(dayBtn.dataset.date);
        return;
      }
      const moreBtn = target.closest<HTMLButtonElement>("[data-more]");
      if (moreBtn && element.contains(moreBtn) && moreBtn.dataset.more) {
        focus = moreBtn.dataset.more;
        view = "week";
        render();
        emitChange();
      }
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "change",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) {
        return;
      }
      if (!target.matches("input[data-cal-view], input[name$='-view']")) {
        return;
      }
      if (target.value === "month" || target.value === "week") {
        view = target.value;
        render();
        emitChange();
      }
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "keydown",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const dayBtn = target.closest<HTMLButtonElement>(".ae-calendar__num[data-date]");
      if (!dayBtn || !dayBtn.dataset.date) {
        return;
      }
      const nextDate = getNextCalendarDate(dayBtn.dataset.date, event.key, {
        weekStartsOn: getWeekStart(),
      });
      if (!nextDate) {
        return;
      }
      event.preventDefault();
      moveDayFocus(nextDate);
    },
    { signal: controller.signal },
  );

  render();

  const handle: AeCalendarHandle = {
    setView(nextView: AeCalendarView) {
      view = nextView;
      render();
      emitChange();
    },
    setFocus(nextDate: AeIsoDate) {
      if (isIsoDate(nextDate)) {
        focus = nextDate;
        render();
        emitChange();
      }
    },
    goToday() {
      navigate("today");
    },
    prev() {
      navigate("prev");
    },
    next() {
      navigate("next");
    },
    getState() {
      return { focus, view, today: getToday() };
    },
    update(nextOptions?: Partial<AeCalendarOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
        if (nextOptions.focus && isIsoDate(nextOptions.focus)) {
          focus = nextOptions.focus;
        }
        if (nextOptions.view) {
          view = nextOptions.view;
        }
        if (nextOptions.events) {
          events = sortCalendarEvents(nextOptions.events);
        }
      }
      render();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      controller.abort();
      activeCalendars.delete(element);
    },
  };

  activeCalendars.set(element, handle);
  return handle;
}
