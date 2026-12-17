import { normalizeLocale } from "./locale.js";

export type AeIsoDate = string;

export interface AeDateRange {
  start: AeIsoDate | null;
  end: AeIsoDate | null;
}

export type AeWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface AeCalendarDay {
  date: AeIsoDate;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  isDisabled: boolean;
  isSelected: boolean;
  isInRange: boolean;
  isRangeStart: boolean;
  isRangeEnd: boolean;
}

export interface AeCalendarGridOptions {
  focusDate: AeIsoDate;
  today?: AeIsoDate;
  weekStartsOn?: AeWeekStart;
  min?: AeIsoDate;
  max?: AeIsoDate;
  selected?: AeIsoDate | null;
  range?: AeDateRange | null;
}

export interface AeCalendarNavigationOptions {
  weekStartsOn?: AeWeekStart;
  min?: AeIsoDate;
  max?: AeIsoDate;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DISPLAY_MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;

// 2024-01-07 is a known Sunday in UTC; offsetting by weekStartsOn yields any weekday cleanly.
const REFERENCE_SUNDAY = "2024-01-07";

export function getDefaultLocale(): string {
  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  return normalizeLocale(docLang);
}

export function parseIsoDate(iso: string): Date | null {
  const match = ISO_DATE_PATTERN.exec(iso.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

export function formatIsoDate(date: Date): AeIsoDate {
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayIso(now: Date = new Date()): AeIsoDate {
  const y = String(now.getFullYear()).padStart(4, "0");
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function monthKey(iso: AeIsoDate): string {
  return iso.slice(0, 7);
}

export function addDays(iso: AeIsoDate, days: number): AeIsoDate {
  const date = parseIsoDate(iso);
  if (!date) {
    return iso;
  }
  date.setUTCDate(date.getUTCDate() + days);
  return formatIsoDate(date);
}

export function addMonths(iso: AeIsoDate, months: number): AeIsoDate {
  const date = parseIsoDate(iso);
  if (!date) {
    return iso;
  }
  const originalDay = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(originalDay, lastDay));
  return formatIsoDate(date);
}

export function startOfWeek(iso: AeIsoDate, weekStartsOn: AeWeekStart = 1): AeIsoDate {
  const date = parseIsoDate(iso);
  if (!date) {
    return iso;
  }
  const dow = date.getUTCDay();
  const offset = (dow - weekStartsOn + 7) % 7;
  return addDays(iso, -offset);
}

export function endOfWeek(iso: AeIsoDate, weekStartsOn: AeWeekStart = 1): AeIsoDate {
  return addDays(startOfWeek(iso, weekStartsOn), 6);
}

export function compareIsoDates(a: AeIsoDate, b: AeIsoDate): -1 | 0 | 1 {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

export function isDateInBounds(iso: AeIsoDate, min?: AeIsoDate, max?: AeIsoDate): boolean {
  if (min && isIsoDate(min) && iso < min) {
    return false;
  }
  if (max && isIsoDate(max) && iso > max) {
    return false;
  }
  return true;
}

export function clampIsoDate(iso: AeIsoDate, min?: AeIsoDate, max?: AeIsoDate): AeIsoDate {
  if (min && isIsoDate(min) && iso < min) {
    return min;
  }
  if (max && isIsoDate(max) && iso > max) {
    return max;
  }
  return iso;
}

export function normalizeDateRange(start: AeIsoDate | null, end: AeIsoDate | null): AeDateRange {
  const validStart = start && isIsoDate(start) ? start : null;
  const validEnd = end && isIsoDate(end) ? end : null;
  if (validStart && validEnd && validEnd < validStart) {
    return { start: validEnd, end: validStart };
  }
  return { start: validStart, end: validEnd };
}

export function getMonthGrid(focusDate: AeIsoDate, weekStartsOn: AeWeekStart = 1): AeIsoDate[] {
  const safeFocus = isIsoDate(focusDate) ? focusDate : getTodayIso();
  const firstOfMonth = `${monthKey(safeFocus)}-01`;
  const gridStart = startOfWeek(firstOfMonth, weekStartsOn);
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

export function buildCalendarMonthGrid(options: AeCalendarGridOptions): AeCalendarDay[] {
  const safeFocus = isIsoDate(options.focusDate) ? options.focusDate : getTodayIso();
  const focusMonth = monthKey(safeFocus);
  const weekStartsOn = options.weekStartsOn ?? 1;
  const today = options.today && isIsoDate(options.today) ? options.today : undefined;
  const min = options.min && isIsoDate(options.min) ? options.min : undefined;
  const max = options.max && isIsoDate(options.max) ? options.max : undefined;

  let rangeStart: AeIsoDate | null = null;
  let rangeEnd: AeIsoDate | null = null;
  if (options.range) {
    const normalized = normalizeDateRange(options.range.start, options.range.end);
    rangeStart = normalized.start;
    rangeEnd = normalized.end ?? normalized.start;
  } else if (options.selected && isIsoDate(options.selected)) {
    rangeStart = options.selected;
    rangeEnd = options.selected;
  }

  return getMonthGrid(safeFocus, weekStartsOn).map((date) => {
    const parsed = parseIsoDate(date);
    const inRange = Boolean(rangeStart && rangeEnd && date >= rangeStart && date <= rangeEnd);
    const isRangeStart = Boolean(rangeStart && date === rangeStart);
    const isRangeEnd = Boolean(rangeEnd && date === rangeEnd);
    const isSelected = options.range
      ? Boolean(
          (options.range.start && date === options.range.start) ||
          (options.range.end && date === options.range.end),
        )
      : Boolean(options.selected && date === options.selected);

    return {
      date,
      day: parsed ? parsed.getUTCDate() : Number(date.slice(8, 10)),
      inMonth: monthKey(date) === focusMonth,
      isToday: date === today,
      isDisabled: !isDateInBounds(date, min, max),
      isSelected,
      isInRange: inRange,
      isRangeStart,
      isRangeEnd,
    };
  });
}

export function parseDisplayDate(raw: string): AeIsoDate | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (isIsoDate(trimmed)) {
    return trimmed;
  }
  const match = /^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const monthIdx = DISPLAY_MONTHS.indexOf(
    match[2]!.slice(0, 3).toLowerCase() as (typeof DISPLAY_MONTHS)[number],
  );
  if (monthIdx < 0) {
    return null;
  }
  const candidate = `${match[3]}-${String(monthIdx + 1).padStart(2, "0")}-${match[1]!.padStart(2, "0")}`;
  return isIsoDate(candidate) ? candidate : null;
}

export function formatDisplayDate(iso: AeIsoDate, locale?: string | null): string {
  const date = parseIsoDate(iso);
  if (!date) {
    return "";
  }
  return date.toLocaleDateString(normalizeLocale(locale), {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateRangeText(
  range: AeDateRange,
  locale?: string | null,
  separator = " to ",
): string {
  const normalized = normalizeDateRange(range.start, range.end);
  if (!normalized.start) {
    return "";
  }
  const startText = formatDisplayDate(normalized.start, locale);
  if (!normalized.end) {
    return startText;
  }
  return `${startText}${separator}${formatDisplayDate(normalized.end, locale)}`;
}

export function parseDateRangeText(raw: string, separator = "to"): AeDateRange | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const escaped = separator.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = trimmed.split(new RegExp(`\\s+${escaped}\\s+`, "i"));
  if (parts.length !== 2) {
    return null;
  }
  const start = parseDisplayDate(parts[0]!);
  const end = parseDisplayDate(parts[1]!);
  if (!start || !end) {
    return null;
  }
  return normalizeDateRange(start, end);
}

export function getWeekdayLabels(
  locale?: string | null,
  weekStartsOn: AeWeekStart = 1,
  format: "narrow" | "short" | "long" = "short",
): string[] {
  const resolvedLocale = normalizeLocale(locale);
  const firstDay = addDays(REFERENCE_SUNDAY, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => {
    const d = parseIsoDate(addDays(firstDay, index))!;
    return d.toLocaleDateString(resolvedLocale, { timeZone: "UTC", weekday: format });
  });
}

export function formatMonthTitle(iso: AeIsoDate, locale?: string | null): string {
  const date = parseIsoDate(iso);
  if (!date) {
    return "";
  }
  return date.toLocaleDateString(normalizeLocale(locale), {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
}

export function formatFullDateLabel(iso: AeIsoDate, locale?: string | null): string {
  const date = parseIsoDate(iso);
  if (!date) {
    return iso;
  }
  return date.toLocaleDateString(normalizeLocale(locale), {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function getNextCalendarDate(
  current: AeIsoDate,
  key: string,
  options: AeCalendarNavigationOptions = {},
): AeIsoDate | null {
  if (!isIsoDate(current)) {
    return null;
  }
  const weekStartsOn = options.weekStartsOn ?? 1;
  let next: AeIsoDate;
  switch (key) {
    case "ArrowLeft":
      next = addDays(current, -1);
      break;
    case "ArrowRight":
      next = addDays(current, 1);
      break;
    case "ArrowUp":
      next = addDays(current, -7);
      break;
    case "ArrowDown":
      next = addDays(current, 7);
      break;
    case "Home":
      next = startOfWeek(current, weekStartsOn);
      break;
    case "End":
      next = endOfWeek(current, weekStartsOn);
      break;
    case "PageUp":
      next = addMonths(current, -1);
      break;
    case "PageDown":
      next = addMonths(current, 1);
      break;
    default:
      return null;
  }
  return clampIsoDate(next, options.min, options.max);
}
