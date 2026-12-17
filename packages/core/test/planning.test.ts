import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as coreRoot from "../src/index.js";
import {
  AE_PLANNING_CATEGORIES,
  AE_TASK_PRIORITIES,
  AE_TASK_PRIORITY_LABELS,
  AE_TASK_PRIORITY_TONES,
  buildGanttLayout,
  buildPlanningMonthGrid,
  buildPlanningWeekGrid,
  computeTaskListSummary,
  computeTaskProgress,
  formatCalendarTitle,
  formatKanbanAnnouncement,
  getKanbanColumnCounts,
  moveKanbanCard,
  normalizeCategoryIndex,
  parseClockMinutes,
  resolveKanbanKeyboardMove,
  stepCalendarFocus,
  toggleTaskInGroups,
  toggleTaskItem,
  type AeCalendarEvent,
  type AeGanttItem,
  type AeKanbanColumn,
  type AeTaskGroup,
  type AeTaskItem,
} from "../src/planning.js";

const SAMPLE_EVENTS: AeCalendarEvent[] = [
  { date: "2026-12-17", title: "Network build", category: 1, start: "12:00", end: "20:00" },
  { date: "2026-12-17", title: "Load-in", category: 3, start: "08:00", end: "12:00" },
  { date: "2026-12-17", title: "Seat numbering", category: 3, start: "15:00", end: "17:00" },
  { date: "2026-12-17", title: "lancache prefill", category: 2, start: "18:00", end: "22:00" },
  { date: "2026-12-18", title: "Doors open", category: 4, start: "16:00", end: "17:00" },
];

describe("@applied-entropy/core/planning", () => {
  describe("categories", () => {
    it("exports canonical category indices 1..8 and normalizes invalid values", () => {
      expect(AE_PLANNING_CATEGORIES).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(normalizeCategoryIndex(3)).toBe(3);
      expect(normalizeCategoryIndex(0)).toBe(1);
      expect(normalizeCategoryIndex(99)).toBe(8);
      expect(normalizeCategoryIndex(undefined)).toBe(1);
      expect(normalizeCategoryIndex(Number.NaN)).toBe(1);
    });
  });

  describe("calendar grids and navigation", () => {
    it("builds a 6x7 month grid with sorted events, overflow counts, and today/focus flags", () => {
      const grid = buildPlanningMonthGrid({
        focusDate: "2026-12-18",
        today: "2026-12-13",
        events: SAMPLE_EVENTS,
        locale: "en-GB",
      });

      expect(grid.title).toBe("December 2026");
      expect(grid.weekdays).toHaveLength(7);
      expect(grid.weekdays[0]).toBe("Mon");
      expect(grid.weeks).toHaveLength(6);
      expect(grid.weeks.every((week) => week.length === 7)).toBe(true);

      const allCells = grid.weeks.flat();
      const dec17 = allCells.find((cell) => cell.date === "2026-12-17")!;
      expect(dec17.inMonth).toBe(true);
      expect(dec17.events.map((e) => e.title)).toEqual([
        "Load-in",
        "Network build",
        "Seat numbering",
        "lancache prefill",
      ]);
      expect(dec17.visibleEvents).toHaveLength(3);
      expect(dec17.overflowCount).toBe(1);
      expect(dec17.ariaLabel).toContain("4 events");

      const dec13 = allCells.find((cell) => cell.date === "2026-12-13")!;
      expect(dec13.isToday).toBe(true);

      const dec18 = allCells.find((cell) => cell.date === "2026-12-18")!;
      expect(dec18.isFocused).toBe(true);
      expect(dec18.ariaLabel).toContain("1 event");
    });

    it("builds a 7-day week grid with lane-packed overlapping event blocks", () => {
      expect(parseClockMinutes("08:30")).toBe(510);
      expect(parseClockMinutes("invalid")).toBeNull();

      const week = buildPlanningWeekGrid({
        focusDate: "2026-12-18",
        today: "2026-12-13",
        events: SAMPLE_EVENTS,
        locale: "en-GB",
      });

      expect(week.days).toHaveLength(7);
      expect(week.days[0]?.date).toBe("2026-12-14");
      expect(week.days[6]?.date).toBe("2026-12-20");
      expect(week.hours).toHaveLength(14);
      expect(week.hours[0]).toBe("08:00");
      expect(week.hours[13]).toBe("21:00");
      expect(week.title).toContain("14 Dec");
      expect(week.title).toContain("20 Dec 2026");

      const thu = week.days.find((day) => day.date === "2026-12-17")!;
      expect(thu.blocks).toHaveLength(4);
      // Load-in (08:00-12:00) does not overlap Network build (12:00-20:00).
      const loadIn = thu.blocks.find((b) => b.event.title === "Load-in")!;
      expect(loadIn.lane).toBe(0);
      expect(loadIn.laneCount).toBe(1);
      expect(loadIn.topPx).toBe(0);
      expect(loadIn.heightPx).toBe(4 * 44);
      expect(loadIn.showTimeRange).toBe(true);

      // Network build (12:00-20:00) overlaps Seat numbering (15:00-17:00) and lancache prefill (18:00-22:00).
      const network = thu.blocks.find((b) => b.event.title === "Network build")!;
      const seating = thu.blocks.find((b) => b.event.title === "Seat numbering")!;
      const prefill = thu.blocks.find((b) => b.event.title === "lancache prefill")!;
      expect(network.lane).toBe(0);
      expect(seating.lane).toBe(1);
      expect(prefill.lane).toBe(1);
      expect(network.laneCount).toBe(2);
      expect(seating.laneCount).toBe(2);
      expect(prefill.laneCount).toBe(2);
    });

    it("steps focus cleanly across month/week views and formats titles", () => {
      expect(stepCalendarFocus("2026-12-18", "month", "prev", "2026-12-13")).toBe("2026-11-18");
      expect(stepCalendarFocus("2026-12-18", "month", "next", "2026-12-13")).toBe("2027-01-18");
      expect(stepCalendarFocus("2026-12-18", "week", "prev", "2026-12-13")).toBe("2026-12-11");
      expect(stepCalendarFocus("2026-12-18", "week", "next", "2026-12-13")).toBe("2026-12-25");
      expect(stepCalendarFocus("2026-12-18", "month", "today", "2026-12-13")).toBe("2026-12-13");

      expect(formatCalendarTitle("2026-12-18", "month", "en-GB")).toBe("December 2026");
      expect(formatCalendarTitle("2026-12-18", "week", "en-GB")).toBe("14 Dec to 20 Dec 2026");
    });
  });

  describe("kanban moves and keyboard resolution", () => {
    const columns: AeKanbanColumn[] = [
      {
        id: "todo",
        title: "To do",
        cards: [
          { id: "c1", title: "Confirm catering numbers", category: 4, categoryLabel: "Event" },
          { id: "c2", title: "Print seat labels", category: 3, categoryLabel: "Logistics" },
        ],
      },
      {
        id: "doing",
        title: "In progress",
        cards: [{ id: "c3", title: "Build core stack", category: 1, categoryLabel: "Network" }],
      },
      {
        id: "done",
        title: "Done",
        cards: [],
      },
    ];

    it("moves cards across columns immutably and returns announcement and counts", () => {
      const result = moveKanbanCard(columns, "c1", "doing");
      expect(result.moved).toBe(true);
      expect(result.fromColumnId).toBe("todo");
      expect(result.toColumnId).toBe("doing");
      expect(result.announcement).toBe("Moved Confirm catering numbers to In progress");
      expect(getKanbanColumnCounts(result.columns)).toEqual({ todo: 1, doing: 2, done: 0 });
      // Original columns remain untouched.
      expect(columns[0]?.cards).toHaveLength(2);
      expect(columns[1]?.cards).toHaveLength(1);
    });

    it("reorders cards within the same column and handles no-op moves", () => {
      const reordered = moveKanbanCard(columns, "c1", "todo", 1);
      expect(reordered.moved).toBe(true);
      expect(reordered.columns[0]?.cards.map((c) => c.id)).toEqual(["c2", "c1"]);
      expect(reordered.announcement).toBe("Moved Confirm catering numbers to position 2 in To do");

      const noop = moveKanbanCard(columns, "c1", "todo", 0);
      expect(noop.moved).toBe(false);
      expect(formatKanbanAnnouncement("Task A", "Done")).toBe("Moved Task A to Done");
    });

    it("resolves Alt+ArrowLeft/Right/Up/Down keyboard moves cleanly", () => {
      expect(resolveKanbanKeyboardMove(columns, "c1", "ArrowRight", false)).toBeNull();
      expect(resolveKanbanKeyboardMove(columns, "c1", "ArrowLeft", true)).toBeNull();
      expect(resolveKanbanKeyboardMove(columns, "c1", "ArrowRight", true)).toEqual({
        targetColumnId: "doing",
        targetIndex: 1,
      });
      expect(resolveKanbanKeyboardMove(columns, "c3", "ArrowLeft", true)).toEqual({
        targetColumnId: "todo",
        targetIndex: 2,
      });
      expect(resolveKanbanKeyboardMove(columns, "c1", "ArrowDown", true)).toEqual({
        targetColumnId: "todo",
        targetIndex: 1,
      });
      expect(resolveKanbanKeyboardMove(columns, "c2", "ArrowUp", true)).toEqual({
        targetColumnId: "todo",
        targetIndex: 0,
      });
      expect(resolveKanbanKeyboardMove(columns, "c1", "ArrowUp", true)).toBeNull();
    });
  });

  describe("task list hierarchy and progress", () => {
    const groups: AeTaskGroup[] = [
      {
        id: "pre-event",
        title: "Pre-event",
        items: [
          {
            id: "t1",
            title: "Network bench test",
            completed: false,
            priority: "high",
            children: [
              { id: "t1-1", title: "Flash edge switch", completed: true },
              { id: "t1-2", title: "Verify VLAN trunking", completed: false },
            ],
          },
          { id: "t2", title: "Print seat labels", completed: true, priority: "medium" },
        ],
      },
      {
        id: "venue",
        title: "Venue",
        items: [{ id: "t3", title: "Power survey", completed: true, priority: "low" }],
      },
    ];

    it("provides priority constants and computes hierarchical progress", () => {
      expect(AE_TASK_PRIORITIES).toEqual(["low", "medium", "high"]);
      expect(AE_TASK_PRIORITY_LABELS.high).toBe("High");
      expect(AE_TASK_PRIORITY_TONES).toEqual({
        low: "neutral",
        medium: "warning",
        high: "danger",
      });

      const progress = computeTaskProgress(groups[0]!.items);
      expect(progress).toEqual({ total: 4, completed: 2, remaining: 2, percent: 50 });

      const summary = computeTaskListSummary(groups);
      expect(summary.overall).toEqual({ total: 5, completed: 3, remaining: 2, percent: 60 });
      expect(summary.byGroup["pre-event"]).toEqual({
        total: 4,
        completed: 2,
        remaining: 2,
        percent: 50,
      });
      expect(summary.byGroup.venue).toEqual({
        total: 1,
        completed: 1,
        remaining: 0,
        percent: 100,
      });
    });

    it("toggles nested tasks immutably across lists and groups", () => {
      const updatedItems: AeTaskItem[] = toggleTaskItem(groups[0]!.items, "t1-2");
      expect(updatedItems[0]?.children?.[1]?.completed).toBe(true);
      expect(groups[0]?.items[0]?.children?.[1]?.completed).toBe(false);

      const updatedGroups = toggleTaskInGroups(groups, "t1", true);
      expect(computeTaskListSummary(updatedGroups).overall).toEqual({
        total: 5,
        completed: 4,
        remaining: 1,
        percent: 80,
      });
    });
  });

  describe("gantt timeline geometry", () => {
    const items: AeGanttItem[] = [
      {
        id: "g1",
        label: "Load-in",
        start: "2026-12-17T08:00",
        end: "2026-12-17T12:00",
        category: 3,
      },
      {
        id: "g2",
        label: "Network build",
        start: "2026-12-17T12:00",
        end: "2026-12-17T22:00",
        category: 1,
      },
      { id: "g3", label: "Doors open", start: "2026-12-18T16:00", category: 4, milestone: true },
    ];

    it("computes bar percentages, milestone positions, ticks, and today marker cleanly", () => {
      const layout = buildGanttLayout({
        rangeStart: "2026-12-17",
        rangeEnd: "2026-12-20",
        today: "2026-12-18T12:00",
        items,
        locale: "en-GB",
      });

      // 4 full days = 96 hours.
      expect(layout.ticks).toHaveLength(4);
      expect(layout.ticks[0]?.leftPct).toBe(0);
      expect(layout.ticks[0]?.widthPct).toBe(25);

      const loadIn = layout.rows[0]!;
      // 8h / 96h = 8.333...%, width 4h / 96h = 4.166...%
      expect(loadIn.leftPct).toBeCloseTo(8.333, 2);
      expect(loadIn.widthPct).toBeCloseTo(4.167, 2);
      expect(loadIn.milestone).toBe(false);
      expect(loadIn.category).toBe(3);

      const milestone = layout.rows[2]!;
      // Dec 18 16:00 = 40h / 96h = 41.667%
      expect(milestone.milestone).toBe(true);
      expect(milestone.leftPct).toBeCloseTo(41.667, 2);
      expect(milestone.widthPct).toBe(0);

      // Today = Dec 18 12:00 = 36h / 96h = 37.5%
      expect(layout.todayPct).toBeCloseTo(37.5, 2);
    });

    it("returns null todayPct when today is outside range and auto-derives range when omitted", () => {
      const layout = buildGanttLayout({
        items: [
          { id: "a", label: "Phase 1", start: "2026-12-01", end: "2026-12-05", category: 2 },
          { id: "b", label: "Launch", start: "2026-12-10", milestone: true, category: 5 },
        ],
        today: "2026-11-01",
      });

      expect(layout.todayPct).toBeNull();
      expect(layout.rows[0]?.leftPct).toBe(0);
      expect(layout.rows[1]?.milestone).toBe(true);
      expect(layout.rows[1]?.leftPct).toBeGreaterThan(80);
    });
  });

  describe("Tier 2 /planning isolation", () => {
    it("does not leak /planning exports into @applied-entropy/core root entrypoint", () => {
      const rootKeys = Object.keys(coreRoot);
      for (const forbidden of [
        "AE_PLANNING_CATEGORIES",
        "buildPlanningMonthGrid",
        "buildPlanningWeekGrid",
        "moveKanbanCard",
        "resolveKanbanKeyboardMove",
        "computeTaskProgress",
        "buildGanttLayout",
      ]) {
        expect(rootKeys).not.toContain(forbidden);
      }
    });

    it("keeps /planning CSS and JS out of Tier 1 root bundles when built", () => {
      const repoRoot = resolve(import.meta.dirname, "../../..");

      const stylesTier1 = resolve(repoRoot, "packages/styles/dist/applied-entropy.css");
      const stylesAll = resolve(repoRoot, "packages/styles/dist/all.css");
      const stylesPlanning = resolve(repoRoot, "packages/styles/dist/planning.css");

      if (existsSync(stylesTier1) && existsSync(stylesPlanning)) {
        const tier1Css = readFileSync(stylesTier1, "utf8");
        const allCss = readFileSync(stylesAll, "utf8");
        const planningCss = readFileSync(stylesPlanning, "utf8");

        for (const selector of [".ae-calendar", ".ae-kanban", ".ae-tasks", ".ae-gantt"]) {
          expect(tier1Css).not.toContain(selector);
          expect(allCss).not.toContain(selector);
          expect(planningCss).toContain(selector);
        }
        expect(planningCss).toContain("@layer ae.components");
      }

      for (const bundlePath of [
        "packages/core/dist/index.js",
        "packages/web/dist/index.js",
        "packages/web/dist/ae.iife.js",
        "packages/vue/dist/index.js",
      ]) {
        const absPath = resolve(repoRoot, bundlePath);
        if (existsSync(absPath)) {
          const code = readFileSync(absPath, "utf8");
          for (const symbol of [
            "buildPlanningMonthGrid",
            "moveKanbanCard",
            "buildGanttLayout",
            "createCalendar",
            "createKanban",
            "createTaskList",
            "createGantt",
            "initPlanning",
            "AeCalendar",
            "AeKanban",
            "AeTaskList",
            "AeGantt",
          ]) {
            expect(code).not.toContain(symbol);
          }
        }
      }
    });
  });
});
