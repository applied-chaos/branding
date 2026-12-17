import {
  addDays,
  addMonths,
  buildCalendarMonthGrid,
  endOfWeek,
  formatIsoDate,
  formatMonthTitle,
  getDefaultLocale,
  getTodayIso,
  getWeekdayLabels,
  isIsoDate,
  parseIsoDate,
  startOfWeek,
  type AeCalendarDay,
  type AeIsoDate,
  type AeWeekStart,
} from "./calendar.js";
import { normalizeLocale } from "./locale.js";
import { clamp } from "./math.js";
import type { AeTone } from "./types.js";

export type { AeIsoDate, AeWeekStart };

/* ---------- Categories (The Series Rule: --ae-cat-1 .. --ae-cat-8) ---------- */

export const AE_PLANNING_CATEGORIES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export type AePlanningCategoryIndex = (typeof AE_PLANNING_CATEGORIES)[number];

export interface AePlanningCategory {
  id: AePlanningCategoryIndex;
  label: string;
}

export function normalizeCategoryIndex(value?: number | string | null): AePlanningCategoryIndex {
  const numeric = typeof value === "string" ? Number(value) : value;
  if (typeof numeric !== "number" || !Number.isFinite(numeric)) {
    return 1;
  }
  return clamp(Math.round(numeric), 1, 8) as AePlanningCategoryIndex;
}

/* ---------- Calendar (Month & Week) ---------- */

export type AeCalendarView = "month" | "week";
export type AeCalendarNavDirection = "prev" | "next" | "today";

export interface AeCalendarEvent {
  id?: string;
  date: AeIsoDate;
  title: string;
  category?: AePlanningCategoryIndex;
  /** Optional legacy alias accepted when parsing declarative JSON event scripts. */
  cat?: AePlanningCategoryIndex;
  start?: string;
  end?: string;
}

export interface AeCalendarMonthCell extends AeCalendarDay {
  events: AeCalendarEvent[];
  visibleEvents: AeCalendarEvent[];
  overflowCount: number;
  ariaLabel: string;
  isFocused: boolean;
}

export interface AeCalendarMonthGridOptions {
  focusDate: AeIsoDate;
  today?: AeIsoDate;
  events?: readonly AeCalendarEvent[];
  weekStartsOn?: AeWeekStart;
  locale?: string | null;
  maxChipsPerDay?: number;
}

export interface AeCalendarMonthView {
  title: string;
  weekdays: string[];
  weeks: AeCalendarMonthCell[][];
}

export interface AeCalendarWeekBlock {
  event: AeCalendarEvent;
  category: AePlanningCategoryIndex;
  lane: number;
  laneCount: number;
  startMinutes: number;
  endMinutes: number;
  topPx: number;
  heightPx: number;
  leftCss: string;
  widthCss: string;
  showTimeRange: boolean;
  tooltip: string;
}

export interface AeCalendarWeekDay {
  date: AeIsoDate;
  day: number;
  weekdayShort: string;
  ariaLabel: string;
  isToday: boolean;
  isFocused: boolean;
  blocks: AeCalendarWeekBlock[];
}

export interface AeCalendarWeekGridOptions {
  focusDate: AeIsoDate;
  today?: AeIsoDate;
  events?: readonly AeCalendarEvent[];
  weekStartsOn?: AeWeekStart;
  locale?: string | null;
  startHour?: number;
  endHour?: number;
  hourPx?: number;
}

export interface AeCalendarWeekView {
  title: string;
  days: AeCalendarWeekDay[];
  hours: string[];
  startHour: number;
  endHour: number;
  hourPx: number;
}

const DEFAULT_MAX_CHIPS = 3;
const DEFAULT_DAY_START_HOUR = 8;
const DEFAULT_DAY_END_HOUR = 22;
const DEFAULT_HOUR_PX = 44;
const CLOCK_PATTERN = /^(\d{1,2}):(\d{2})$/;

export function parseClockMinutes(time?: string): number | null {
  if (!time) {
    return null;
  }
  const match = CLOCK_PATTERN.exec(time.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59 || (hours === 24 && minutes > 0)) {
    return null;
  }
  return hours * 60 + minutes;
}

export function normalizeCalendarEvent(raw: AeCalendarEvent): AeCalendarEvent | null {
  if (!raw || !isIsoDate(raw.date)) {
    return null;
  }
  const category = normalizeCategoryIndex(raw.category ?? raw.cat ?? 1);
  return {
    id: raw.id,
    date: raw.date,
    title: String(raw.title ?? ""),
    category,
    start: raw.start,
    end: raw.end,
  };
}

export function sortCalendarEvents(events: readonly AeCalendarEvent[]): AeCalendarEvent[] {
  return events
    .map(normalizeCalendarEvent)
    .filter((event): event is AeCalendarEvent => event !== null)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return a.date < b.date ? -1 : 1;
      }
      const startCmp = (a.start ?? "").localeCompare(b.start ?? "");
      if (startCmp !== 0) {
        return startCmp;
      }
      return a.title.localeCompare(b.title);
    });
}

function formatDayAriaLabel(iso: AeIsoDate, locale: string, eventCount?: number): string {
  const parsed = parseIsoDate(iso);
  const base = parsed
    ? parsed.toLocaleDateString(locale, {
        timeZone: "UTC",
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : iso;
  if (!eventCount || eventCount <= 0) {
    return base;
  }
  return `${base}, ${eventCount} event${eventCount === 1 ? "" : "s"}`;
}

export function formatCalendarTitle(
  focusDate: AeIsoDate,
  view: AeCalendarView,
  locale?: string | null,
  weekStartsOn: AeWeekStart = 1,
): string {
  const safeFocus = isIsoDate(focusDate) ? focusDate : getTodayIso();
  const resolvedLocale = normalizeLocale(locale ?? getDefaultLocale());
  if (view === "month") {
    return formatMonthTitle(safeFocus, resolvedLocale);
  }
  const weekStart = parseIsoDate(startOfWeek(safeFocus, weekStartsOn))!;
  const weekEnd = parseIsoDate(endOfWeek(safeFocus, weekStartsOn))!;
  const startLabel = weekStart.toLocaleDateString(resolvedLocale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
  const endLabel = weekEnd.toLocaleDateString(resolvedLocale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${startLabel} to ${endLabel}`;
}

export function stepCalendarFocus(
  focusDate: AeIsoDate,
  view: AeCalendarView,
  direction: AeCalendarNavDirection,
  today: AeIsoDate = getTodayIso(),
): AeIsoDate {
  const safeFocus = isIsoDate(focusDate) ? focusDate : today;
  if (direction === "today") {
    return isIsoDate(today) ? today : getTodayIso();
  }
  const delta = direction === "next" ? 1 : -1;
  return view === "week" ? addDays(safeFocus, delta * 7) : addMonths(safeFocus, delta);
}

export function buildPlanningMonthGrid(options: AeCalendarMonthGridOptions): AeCalendarMonthView {
  const safeFocus = isIsoDate(options.focusDate) ? options.focusDate : getTodayIso();
  const weekStartsOn = options.weekStartsOn ?? 1;
  const resolvedLocale = normalizeLocale(options.locale ?? getDefaultLocale());
  const maxChips = Math.max(1, options.maxChipsPerDay ?? DEFAULT_MAX_CHIPS);
  const sortedEvents = sortCalendarEvents(options.events ?? []);

  const eventsByDate = new Map<AeIsoDate, AeCalendarEvent[]>();
  for (const event of sortedEvents) {
    const bucket = eventsByDate.get(event.date);
    if (bucket) {
      bucket.push(event);
    } else {
      eventsByDate.set(event.date, [event]);
    }
  }

  const baseDays = buildCalendarMonthGrid({
    focusDate: safeFocus,
    today: options.today,
    weekStartsOn,
    selected: safeFocus,
  });

  const cells: AeCalendarMonthCell[] = baseDays.map((day) => {
    const dayEvents = eventsByDate.get(day.date) ?? [];
    const visibleEvents = dayEvents.slice(0, maxChips);
    const overflowCount = Math.max(0, dayEvents.length - maxChips);
    return {
      ...day,
      events: dayEvents,
      visibleEvents,
      overflowCount,
      ariaLabel: formatDayAriaLabel(day.date, resolvedLocale, dayEvents.length),
      isFocused: day.date === safeFocus,
    };
  });

  const weeks: AeCalendarMonthCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return {
    title: formatCalendarTitle(safeFocus, "month", resolvedLocale, weekStartsOn),
    weekdays: getWeekdayLabels(resolvedLocale, weekStartsOn, "short"),
    weeks,
  };
}

export function buildPlanningWeekGrid(options: AeCalendarWeekGridOptions): AeCalendarWeekView {
  const safeFocus = isIsoDate(options.focusDate) ? options.focusDate : getTodayIso();
  const weekStartsOn = options.weekStartsOn ?? 1;
  const resolvedLocale = normalizeLocale(options.locale ?? getDefaultLocale());
  const startHour = clamp(Math.floor(options.startHour ?? DEFAULT_DAY_START_HOUR), 0, 23);
  const endHour = clamp(Math.floor(options.endHour ?? DEFAULT_DAY_END_HOUR), startHour + 1, 24);
  const hourPx = Math.max(20, options.hourPx ?? DEFAULT_HOUR_PX);
  const today = options.today && isIsoDate(options.today) ? options.today : undefined;
  const sortedEvents = sortCalendarEvents(options.events ?? []);

  const weekStart = startOfWeek(safeFocus, weekStartsOn);
  const dayDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from(
    { length: endHour - startHour },
    (_, i) => `${String(startHour + i).padStart(2, "0")}:00`,
  );

  const days: AeCalendarWeekDay[] = dayDates.map((date) => {
    const parsed = parseIsoDate(date)!;
    const dayEvents = sortedEvents.filter((event) => event.date === date);

    const timed = dayEvents.map((event) => {
      const startMinutes = parseClockMinutes(event.start) ?? 9 * 60;
      const rawEnd = parseClockMinutes(event.end) ?? startMinutes + 60;
      const endMinutes = Math.max(rawEnd, startMinutes + 15);
      return { event, startMinutes, endMinutes };
    });

    // Greedy interval lane assignment so overlapping events sit side by side cleanly.
    const laneEnds: number[] = [];
    const laneByItem = timed.map((item) => {
      let laneIndex = laneEnds.findIndex((endTime) => endTime <= item.startMinutes);
      if (laneIndex < 0) {
        laneIndex = laneEnds.length;
      }
      laneEnds[laneIndex] = item.endMinutes;
      return laneIndex;
    });

    const blocks: AeCalendarWeekBlock[] = timed.map((item, idx) => {
      let maxLane = laneByItem[idx]!;
      for (let other = 0; other < timed.length; other += 1) {
        const candidate = timed[other]!;
        if (candidate.startMinutes < item.endMinutes && candidate.endMinutes > item.startMinutes) {
          maxLane = Math.max(maxLane, laneByItem[other]!);
        }
      }
      const lane = laneByItem[idx]!;
      const laneCount = maxLane + 1;
      const clampedStart = clamp(item.startMinutes, startHour * 60, endHour * 60);
      const clampedEnd = clamp(item.endMinutes, clampedStart, endHour * 60);
      const topPx = ((clampedStart - startHour * 60) / 60) * hourPx;
      const heightPx = Math.max(((clampedEnd - clampedStart) / 60) * hourPx, 22);
      const showTimeRange =
        clampedEnd - clampedStart >= 60 && Boolean(item.event.start && item.event.end);
      const tooltip = item.event.start
        ? `${item.event.start}-${item.event.end ?? ""} ${item.event.title}`.trim()
        : item.event.title;

      return {
        event: item.event,
        category: normalizeCategoryIndex(item.event.category),
        lane,
        laneCount,
        startMinutes: clampedStart,
        endMinutes: clampedEnd,
        topPx,
        heightPx,
        leftCss: `calc(3px + ${lane} * (100% - 6px) / ${laneCount})`,
        widthCss: `calc((100% - 6px) / ${laneCount} - 2px)`,
        showTimeRange,
        tooltip,
      };
    });

    return {
      date,
      day: parsed.getUTCDate(),
      weekdayShort: parsed.toLocaleDateString(resolvedLocale, {
        timeZone: "UTC",
        weekday: "short",
      }),
      ariaLabel: formatDayAriaLabel(date, resolvedLocale),
      isToday: date === today,
      isFocused: date === safeFocus,
      blocks,
    };
  });

  return {
    title: formatCalendarTitle(safeFocus, "week", resolvedLocale, weekStartsOn),
    days,
    hours,
    startHour,
    endHour,
    hourPx,
  };
}

/* ---------- Kanban ---------- */

export interface AeKanbanCard {
  id: string;
  title: string;
  category?: AePlanningCategoryIndex;
  categoryLabel?: string;
  due?: string;
  late?: boolean;
  assignees?: string[];
  description?: string;
}

export interface AeKanbanColumn {
  id: string;
  title: string;
  cards: AeKanbanCard[];
}

export interface AeKanbanMoveResult {
  columns: AeKanbanColumn[];
  moved: boolean;
  card?: AeKanbanCard;
  fromColumnId?: string;
  toColumnId?: string;
  fromIndex?: number;
  toIndex?: number;
  announcement: string;
}

export interface AeKanbanKeyboardMoveTarget {
  targetColumnId: string;
  targetIndex: number;
}

export function formatKanbanAnnouncement(
  cardTitle: string,
  targetColumnTitle: string,
  positionInSameColumn?: number,
): string {
  if (typeof positionInSameColumn === "number") {
    return `Moved ${cardTitle} to position ${positionInSameColumn + 1} in ${targetColumnTitle}`;
  }
  return `Moved ${cardTitle} to ${targetColumnTitle}`;
}

export function getKanbanColumnCounts(columns: readonly AeKanbanColumn[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const col of columns) {
    counts[col.id] = col.cards.length;
  }
  return counts;
}

export function moveKanbanCard(
  columns: readonly AeKanbanColumn[],
  cardId: string,
  targetColumnId: string,
  targetIndex?: number,
): AeKanbanMoveResult {
  let fromColIdx = -1;
  let fromCardIdx = -1;
  let card: AeKanbanCard | undefined;

  for (let c = 0; c < columns.length; c += 1) {
    const idx = columns[c]!.cards.findIndex((item) => item.id === cardId);
    if (idx >= 0) {
      fromColIdx = c;
      fromCardIdx = idx;
      card = columns[c]!.cards[idx];
      break;
    }
  }

  const toColIdx = columns.findIndex((col) => col.id === targetColumnId);
  if (!card || fromColIdx < 0 || toColIdx < 0) {
    return {
      columns: columns.map((col) => ({ ...col, cards: [...col.cards] })),
      moved: false,
      announcement: "",
    };
  }

  const sourceCol = columns[fromColIdx]!;
  const targetCol = columns[toColIdx]!;
  const sameColumn = fromColIdx === toColIdx;
  const maxInsertIdx = sameColumn ? sourceCol.cards.length - 1 : targetCol.cards.length;
  const resolvedIndex =
    targetIndex === undefined ? maxInsertIdx : clamp(Math.floor(targetIndex), 0, maxInsertIdx);

  if (sameColumn && resolvedIndex === fromCardIdx) {
    return {
      columns: columns.map((col) => ({ ...col, cards: [...col.cards] })),
      moved: false,
      card,
      fromColumnId: sourceCol.id,
      toColumnId: targetCol.id,
      fromIndex: fromCardIdx,
      toIndex: resolvedIndex,
      announcement: "",
    };
  }

  const nextColumns: AeKanbanColumn[] = columns.map((col, idx) => {
    if (idx === fromColIdx && sameColumn) {
      const remaining = col.cards.filter((_, i) => i !== fromCardIdx);
      remaining.splice(resolvedIndex, 0, card!);
      return { ...col, cards: remaining };
    }
    if (idx === fromColIdx) {
      return { ...col, cards: col.cards.filter((_, i) => i !== fromCardIdx) };
    }
    if (idx === toColIdx) {
      const nextCards = [...col.cards];
      nextCards.splice(resolvedIndex, 0, card!);
      return { ...col, cards: nextCards };
    }
    return { ...col, cards: [...col.cards] };
  });

  return {
    columns: nextColumns,
    moved: true,
    card,
    fromColumnId: sourceCol.id,
    toColumnId: targetCol.id,
    fromIndex: fromCardIdx,
    toIndex: resolvedIndex,
    announcement: formatKanbanAnnouncement(
      card.title,
      targetCol.title,
      sameColumn ? resolvedIndex : undefined,
    ),
  };
}

export function resolveKanbanKeyboardMove(
  columns: readonly AeKanbanColumn[],
  cardId: string,
  key: string,
  altKey: boolean,
): AeKanbanKeyboardMoveTarget | null {
  if (!altKey) {
    return null;
  }

  let colIdx = -1;
  let cardIdx = -1;
  for (let c = 0; c < columns.length; c += 1) {
    const found = columns[c]!.cards.findIndex((card) => card.id === cardId);
    if (found >= 0) {
      colIdx = c;
      cardIdx = found;
      break;
    }
  }
  if (colIdx < 0) {
    return null;
  }

  const currentCol = columns[colIdx]!;

  if (key === "ArrowLeft") {
    const prevCol = columns[colIdx - 1];
    if (!prevCol) {
      return null;
    }
    return { targetColumnId: prevCol.id, targetIndex: prevCol.cards.length };
  }
  if (key === "ArrowRight") {
    const nextCol = columns[colIdx + 1];
    if (!nextCol) {
      return null;
    }
    return { targetColumnId: nextCol.id, targetIndex: nextCol.cards.length };
  }
  if (key === "ArrowUp") {
    if (cardIdx <= 0) {
      return null;
    }
    return { targetColumnId: currentCol.id, targetIndex: cardIdx - 1 };
  }
  if (key === "ArrowDown") {
    if (cardIdx >= currentCol.cards.length - 1) {
      return null;
    }
    return { targetColumnId: currentCol.id, targetIndex: cardIdx + 1 };
  }
  return null;
}

/* ---------- TaskList ---------- */

export const AE_TASK_PRIORITIES = ["low", "medium", "high"] as const;

export type AeTaskPriority = (typeof AE_TASK_PRIORITIES)[number];

export const AE_TASK_PRIORITY_LABELS: Record<AeTaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const AE_TASK_PRIORITY_TONES: Record<AeTaskPriority, AeTone> = {
  low: "neutral",
  medium: "warning",
  high: "danger",
};

export function isAeTaskPriority(value: unknown): value is AeTaskPriority {
  return typeof value === "string" && (AE_TASK_PRIORITIES as readonly string[]).includes(value);
}

export interface AeTaskItem {
  id: string;
  title: string;
  completed?: boolean;
  priority?: AeTaskPriority;
  due?: string;
  late?: boolean;
  assignee?: string;
  children?: AeTaskItem[];
}

export interface AeTaskGroup {
  id: string;
  title: string;
  items: AeTaskItem[];
}

export interface AeTaskProgress {
  total: number;
  completed: number;
  remaining: number;
  percent: number;
}

export interface AeTaskListSummary {
  overall: AeTaskProgress;
  byGroup: Record<string, AeTaskProgress>;
}

export function flattenTaskItems(items: readonly AeTaskItem[]): AeTaskItem[] {
  const flat: AeTaskItem[] = [];
  const visit = (list: readonly AeTaskItem[]): void => {
    for (const item of list) {
      flat.push(item);
      if (item.children && item.children.length > 0) {
        visit(item.children);
      }
    }
  };
  visit(items);
  return flat;
}

export function computeTaskProgress(items: readonly AeTaskItem[]): AeTaskProgress {
  const all = flattenTaskItems(items);
  const total = all.length;
  const completed = all.filter((item) => Boolean(item.completed)).length;
  const remaining = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, remaining, percent };
}

export function computeTaskListSummary(groups: readonly AeTaskGroup[]): AeTaskListSummary {
  const byGroup: Record<string, AeTaskProgress> = {};
  let total = 0;
  let completed = 0;
  for (const group of groups) {
    const progress = computeTaskProgress(group.items);
    byGroup[group.id] = progress;
    total += progress.total;
    completed += progress.completed;
  }
  const remaining = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return {
    overall: { total, completed, remaining, percent },
    byGroup,
  };
}

export function toggleTaskItem(
  items: readonly AeTaskItem[],
  taskId: string,
  completed?: boolean,
): AeTaskItem[] {
  return items.map((item) => {
    const nextChildren = item.children
      ? toggleTaskItem(item.children, taskId, completed)
      : undefined;
    if (item.id === taskId) {
      return {
        ...item,
        completed: completed ?? !item.completed,
        ...(nextChildren ? { children: nextChildren } : {}),
      };
    }
    return nextChildren ? { ...item, children: nextChildren } : { ...item };
  });
}

export function toggleTaskInGroups(
  groups: readonly AeTaskGroup[],
  taskId: string,
  completed?: boolean,
): AeTaskGroup[] {
  return groups.map((group) => ({
    ...group,
    items: toggleTaskItem(group.items, taskId, completed),
  }));
}

/* ---------- Gantt ---------- */

export interface AeGanttItem {
  id: string;
  label: string;
  start: string;
  end?: string;
  category?: AePlanningCategoryIndex;
  milestone?: boolean;
  summary?: string;
}

export interface AeGanttTick {
  label: string;
  date: AeIsoDate;
  leftPct: number;
  widthPct: number;
}

export interface AeGanttRowLayout {
  id: string;
  label: string;
  category: AePlanningCategoryIndex;
  milestone: boolean;
  leftPct: number;
  widthPct: number;
  summary: string;
  clamped: boolean;
}

export interface AeGanttLayoutOptions {
  items: readonly AeGanttItem[];
  rangeStart?: string;
  rangeEnd?: string;
  today?: string;
  locale?: string | null;
}

export interface AeGanttLayout {
  startMs: number;
  endMs: number;
  ticks: AeGanttTick[];
  rows: AeGanttRowLayout[];
  todayPct: number | null;
}

const DAY_MS = 86_400_000;
const ISO_DATETIME_PATTERN = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/;

export function parsePlanningTimestamp(raw: string, inclusiveEnd = false): number | null {
  const match = ISO_DATETIME_PATTERN.exec(raw.trim());
  if (!match) {
    return null;
  }
  const baseDate = parseIsoDate(match[1]!);
  if (!baseDate) {
    return null;
  }
  if (!match[2]) {
    return baseDate.getTime() + (inclusiveEnd ? DAY_MS : 0);
  }
  const hours = Number(match[2]);
  const minutes = Number(match[3]);
  const seconds = match[4] ? Number(match[4]) : 0;
  if (hours > 24 || minutes > 59 || seconds > 59) {
    return null;
  }
  return baseDate.getTime() + (hours * 3600 + minutes * 60 + seconds) * 1000;
}

function formatGanttTickLabel(iso: AeIsoDate, locale: string, totalDays: number): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) {
    return iso;
  }
  if (totalDays <= 14) {
    return parsed.toLocaleDateString(locale, {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
    });
  }
  return parsed.toLocaleDateString(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
}

function buildGanttTicks(startMs: number, endMs: number, locale: string): AeGanttTick[] {
  const spanMs = Math.max(DAY_MS, endMs - startMs);
  const totalDays = Math.max(1, Math.round(spanMs / DAY_MS));
  // Keep tick columns readable by grouping into 1, 2, 7, or ~ceil(totalDays/8) day steps.
  const stepDays =
    totalDays <= 8 ? 1 : totalDays <= 16 ? 2 : totalDays <= 42 ? 7 : Math.ceil(totalDays / 8);

  const ticks: AeGanttTick[] = [];
  const startIso = formatIsoDate(new Date(startMs));
  for (let offset = 0; offset < totalDays; offset += stepDays) {
    const tickStartMs = startMs + offset * DAY_MS;
    const tickEndMs = Math.min(endMs, tickStartMs + stepDays * DAY_MS);
    const date = addDays(startIso, offset);
    ticks.push({
      label: formatGanttTickLabel(date, locale, totalDays),
      date,
      leftPct: ((tickStartMs - startMs) / spanMs) * 100,
      widthPct: ((tickEndMs - tickStartMs) / spanMs) * 100,
    });
  }
  return ticks;
}

function formatGanttSummary(item: AeGanttItem): string {
  if (item.summary) {
    return item.summary;
  }
  if (item.milestone || !item.end) {
    return `${item.label}, milestone at ${item.start.replace("T", " ")}`;
  }
  return `${item.start.replace("T", " ")} to ${item.end.replace("T", " ")}`;
}

export function buildGanttLayout(options: AeGanttLayoutOptions): AeGanttLayout {
  const resolvedLocale = normalizeLocale(options.locale ?? getDefaultLocale());
  const parsedItems = options.items.map((item) => {
    const startMs = parsePlanningTimestamp(item.start, false);
    const isMilestone = Boolean(item.milestone || !item.end);
    const endMs = isMilestone ? startMs : parsePlanningTimestamp(item.end ?? item.start, true);
    return { item, startMs, endMs, isMilestone };
  });

  const validStarts = parsedItems
    .map((entry) => entry.startMs)
    .filter((value): value is number => value !== null);
  const validEnds = parsedItems
    .map((entry) => entry.endMs ?? entry.startMs)
    .filter((value): value is number => value !== null);

  const fallbackStart = parseIsoDate(getTodayIso())!.getTime();
  const explicitStart = options.rangeStart
    ? parsePlanningTimestamp(options.rangeStart, false)
    : null;
  const explicitEnd = options.rangeEnd ? parsePlanningTimestamp(options.rangeEnd, true) : null;

  const startMs =
    explicitStart ?? (validStarts.length > 0 ? Math.min(...validStarts) : fallbackStart);
  const rawEnd =
    explicitEnd ?? (validEnds.length > 0 ? Math.max(...validEnds) + DAY_MS : startMs + 4 * DAY_MS);
  const endMs = rawEnd > startMs ? rawEnd : startMs + DAY_MS;
  const spanMs = endMs - startMs;

  const rows: AeGanttRowLayout[] = parsedItems.map(
    ({ item, startMs: s, endMs: e, isMilestone }) => {
      const rawStart = s ?? startMs;
      const rawStop = e ?? rawStart;
      const clampedStart = clamp(rawStart, startMs, endMs);
      const clampedEnd = clamp(Math.max(rawStop, rawStart), startMs, endMs);
      const clamped = rawStart < startMs || rawStop > endMs;
      const leftPct = ((clampedStart - startMs) / spanMs) * 100;
      const widthPct = isMilestone ? 0 : Math.max(0, ((clampedEnd - clampedStart) / spanMs) * 100);

      return {
        id: item.id,
        label: item.label,
        category: normalizeCategoryIndex(item.category),
        milestone: isMilestone,
        leftPct,
        widthPct,
        summary: formatGanttSummary(item),
        clamped,
      };
    },
  );

  let todayPct: number | null = null;
  if (options.today) {
    const todayMs = parsePlanningTimestamp(options.today, false);
    if (todayMs !== null && todayMs >= startMs && todayMs <= endMs) {
      todayPct = ((todayMs - startMs) / spanMs) * 100;
    }
  }

  return {
    startMs,
    endMs,
    ticks: buildGanttTicks(startMs, endMs, resolvedLocale),
    rows,
    todayPct,
  };
}
