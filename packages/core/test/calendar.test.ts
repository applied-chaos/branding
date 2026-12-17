import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  buildCalendarMonthGrid,
  clampIsoDate,
  compareIsoDates,
  endOfWeek,
  formatDateRangeText,
  formatDisplayDate,
  formatFullDateLabel,
  formatIsoDate,
  formatMonthTitle,
  getDefaultLocale,
  getMonthGrid,
  getNextCalendarDate,
  getTodayIso,
  getWeekdayLabels,
  isDateInBounds,
  isIsoDate,
  monthKey,
  normalizeDateRange,
  parseDateRangeText,
  parseDisplayDate,
  parseIsoDate,
  startOfWeek,
} from "../src/index.js";

describe("calendar & date maths", () => {
  it("validates and parses ISO dates strictly, rejecting impossible dates", () => {
    expect(isIsoDate("2026-12-18")).toBe(true);
    expect(isIsoDate("2024-02-29")).toBe(true); // leap year
    expect(isIsoDate("2026-02-29")).toBe(false); // non-leap year
    expect(isIsoDate("2026-13-01")).toBe(false);
    expect(isIsoDate("2026-04-31")).toBe(false);
    expect(isIsoDate("not-a-date")).toBe(false);

    const parsed = parseIsoDate("2026-12-18");
    expect(parsed).not.toBeNull();
    expect(parsed?.getUTCFullYear()).toBe(2026);
    expect(parsed?.getUTCMonth()).toBe(11);
    expect(parsed?.getUTCDate()).toBe(18);
    expect(formatIsoDate(parsed!)).toBe("2026-12-18");
    expect(parseIsoDate("2026-02-30")).toBeNull();
  });

  it("computes local today ISO string and default locale", () => {
    const sample = new Date(2026, 11, 18, 23, 30, 0);
    expect(getTodayIso(sample)).toBe("2026-12-18");
    expect(getDefaultLocale()).toBe("en-GB");
  });

  it("adds days and months in UTC with end-of-month clamping", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2024-01-31", 1)).toBe("2024-02-29");
    expect(addMonths("2026-12-18", 2)).toBe("2027-02-18");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(monthKey("2026-12-18")).toBe("2026-12");
  });

  it("computes week boundaries for Monday (en-GB) and configurable weekStartsOn", () => {
    // 2026-12-18 is a Friday
    expect(startOfWeek("2026-12-18")).toBe("2026-12-14");
    expect(endOfWeek("2026-12-18")).toBe("2026-12-20");
    // Sunday start
    expect(startOfWeek("2026-12-18", 0)).toBe("2026-12-13");
    expect(endOfWeek("2026-12-18", 0)).toBe("2026-12-19");
    // Sunday itself when Monday starts week
    expect(startOfWeek("2026-12-20", 1)).toBe("2026-12-14");
  });

  it("generates a 42-day month grid starting on Monday by default", () => {
    // December 2026 starts on Tuesday 1 Dec -> Monday 30 Nov is first cell
    const grid = getMonthGrid("2026-12-18");
    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe("2026-11-30");
    expect(grid[1]).toBe("2026-12-01");
    expect(grid[31]).toBe("2026-12-31");
    expect(grid[41]).toBe("2027-01-10");

    // Sunday start shifts first cell to Sunday 29 Nov
    const sundayGrid = getMonthGrid("2026-12-18", 0);
    expect(sundayGrid[0]).toBe("2026-11-29");
  });

  it("builds rich calendar grid cells with selection, range, today, and min/max bounds", () => {
    const cells = buildCalendarMonthGrid({
      focusDate: "2026-12-18",
      today: "2026-12-13",
      min: "2026-12-05",
      max: "2026-12-28",
      range: { start: "2026-12-18", end: "2026-12-20" },
    });

    expect(cells).toHaveLength(42);
    const nov30 = cells.find((c) => c.date === "2026-11-30")!;
    expect(nov30.inMonth).toBe(false);
    expect(nov30.isDisabled).toBe(true);

    const dec13 = cells.find((c) => c.date === "2026-12-13")!;
    expect(dec13.isToday).toBe(true);
    expect(dec13.inMonth).toBe(true);
    expect(dec13.isDisabled).toBe(false);

    const dec18 = cells.find((c) => c.date === "2026-12-18")!;
    expect(dec18.isSelected).toBe(true);
    expect(dec18.isInRange).toBe(true);
    expect(dec18.isRangeStart).toBe(true);
    expect(dec18.isRangeEnd).toBe(false);

    const dec19 = cells.find((c) => c.date === "2026-12-19")!;
    expect(dec19.isSelected).toBe(false);
    expect(dec19.isInRange).toBe(true);

    const dec20 = cells.find((c) => c.date === "2026-12-20")!;
    expect(dec20.isSelected).toBe(true);
    expect(dec20.isRangeEnd).toBe(true);

    const dec29 = cells.find((c) => c.date === "2026-12-29")!;
    expect(dec29.isDisabled).toBe(true);
  });

  it("normalises ranges and clamps dates against min/max", () => {
    expect(compareIsoDates("2026-12-18", "2026-12-20")).toBe(-1);
    expect(compareIsoDates("2026-12-20", "2026-12-20")).toBe(0);
    expect(compareIsoDates("2026-12-21", "2026-12-20")).toBe(1);

    expect(isDateInBounds("2026-12-18", "2026-12-01", "2026-12-31")).toBe(true);
    expect(isDateInBounds("2026-11-30", "2026-12-01", "2026-12-31")).toBe(false);

    expect(clampIsoDate("2026-11-01", "2026-12-01", "2026-12-31")).toBe("2026-12-01");
    expect(clampIsoDate("2027-01-05", "2026-12-01", "2026-12-31")).toBe("2026-12-31");

    expect(normalizeDateRange("2026-12-20", "2026-12-18")).toEqual({
      start: "2026-12-18",
      end: "2026-12-20",
    });
    expect(normalizeDateRange("2026-12-18", null)).toEqual({
      start: "2026-12-18",
      end: null,
    });
  });

  it("parses and formats single dates and date ranges in en-GB display format", () => {
    expect(parseDisplayDate("2026-12-18")).toBe("2026-12-18");
    expect(parseDisplayDate("18 Dec 2026")).toBe("2026-12-18");
    expect(parseDisplayDate("1 Jan 2027")).toBe("2027-01-01");
    expect(parseDisplayDate("31 Feb 2026")).toBeNull();
    expect(parseDisplayDate("")).toBeNull();

    expect(formatDisplayDate("2026-12-18", "en-GB")).toBe("18 Dec 2026");
    expect(formatDateRangeText({ start: "2026-12-18", end: "2026-12-20" }, "en-GB")).toBe(
      "18 Dec 2026 to 20 Dec 2026",
    );
    expect(formatDateRangeText({ start: null, end: null }, "en-GB")).toBe("");

    expect(parseDateRangeText("20 Dec 2026 to 18 Dec 2026")).toEqual({
      start: "2026-12-18",
      end: "2026-12-20",
    });
    expect(parseDateRangeText("2026-12-18 to 2026-12-20")).toEqual({
      start: "2026-12-18",
      end: "2026-12-20",
    });
    expect(parseDateRangeText("bad input")).toBeNull();
  });

  it("formats locale weekday headers, month titles, and accessible full date labels", () => {
    const weekdays = getWeekdayLabels("en-GB", 1, "short");
    expect(weekdays).toHaveLength(7);
    expect(weekdays[0]).toBe("Mon");
    expect(weekdays[6]).toBe("Sun");

    const sundayWeekdays = getWeekdayLabels("en-GB", 0, "short");
    expect(sundayWeekdays[0]).toBe("Sun");

    expect(formatMonthTitle("2026-12-18", "en-GB")).toBe("December 2026");
    expect(formatFullDateLabel("2026-12-18", "en-GB")).toContain("18 December 2026");
  });

  it("computes keyboard navigation targets and respects min/max clamping", () => {
    expect(getNextCalendarDate("2026-12-18", "ArrowLeft")).toBe("2026-12-17");
    expect(getNextCalendarDate("2026-12-18", "ArrowRight")).toBe("2026-12-19");
    expect(getNextCalendarDate("2026-12-18", "ArrowUp")).toBe("2026-12-11");
    expect(getNextCalendarDate("2026-12-18", "ArrowDown")).toBe("2026-12-25");
    expect(getNextCalendarDate("2026-12-18", "Home")).toBe("2026-12-14");
    expect(getNextCalendarDate("2026-12-18", "End")).toBe("2026-12-20");
    expect(getNextCalendarDate("2026-12-18", "PageUp")).toBe("2026-11-18");
    expect(getNextCalendarDate("2026-12-18", "PageDown")).toBe("2027-01-18");
    expect(getNextCalendarDate("2026-12-18", "Enter")).toBeNull();

    expect(
      getNextCalendarDate("2026-12-18", "PageUp", { min: "2026-12-01", max: "2026-12-31" }),
    ).toBe("2026-12-01");
  });
});
