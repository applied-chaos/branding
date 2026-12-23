import { describe, expect, it } from "vitest";
import {
  AE_SORT_DIRECTIONS,
  compareSortValues,
  computeTableSelectionState,
  formatBulkSelectionCount,
  formatTableReorderAnnouncement,
  getNextSortDirection,
  getNextSortState,
  getSortIconName,
  getTableDropEdge,
  getTableDropIndex,
  getTableSelectionGesture,
  isTableShortened,
  moveTableRow,
  parseSortableNumber,
  resolveTableReorderKey,
  selectTableRowRange,
  sortTableRows,
  toggleAllTableSelection,
  toggleTableRowSelection,
} from "../src/index.js";

describe("Headless Core: table helpers", () => {
  it("cycles sort directions and maps them to icons", () => {
    expect(AE_SORT_DIRECTIONS).toEqual(["none", "ascending", "descending"]);
    expect(getNextSortDirection("none")).toBe("ascending");
    expect(getNextSortDirection("ascending")).toBe("descending");
    expect(getNextSortDirection("descending")).toBe("ascending");

    expect(getNextSortState(null, "clients")).toEqual({
      column: "clients",
      direction: "ascending",
    });
    expect(getNextSortState({ column: "clients", direction: "ascending" }, "clients")).toEqual({
      column: "clients",
      direction: "descending",
    });
    expect(getNextSortState({ column: "clients", direction: "descending" }, "served")).toEqual({
      column: "served",
      direction: "ascending",
    });

    expect(getSortIconName("none")).toBe("arrows-sort");
    expect(getSortIconName("ascending")).toBe("sort-ascending");
    expect(getSortIconName("descending")).toBe("sort-descending");
  });

  it("parses whole-cell numeric strings and compares numbers, strings, dates, and nulls", () => {
    expect(parseSortableNumber("412")).toBe(412);
    expect(parseSortableNumber("1,200.5")).toBe(1200.5);
    expect(parseSortableNumber("-14")).toBe(-14);
    expect(Number.isNaN(parseSortableNumber("1.2 TB"))).toBe(true);
    expect(Number.isNaN(parseSortableNumber(""))).toBe(true);

    expect(compareSortValues(96, 412)).toBeLessThan(0);
    expect(compareSortValues("96", "412")).toBeLessThan(0);
    expect(compareSortValues("1,200", "905")).toBeGreaterThan(0);
    expect(compareSortValues("cache-2", "cache-10", "en-GB")).toBeLessThan(0);
    expect(compareSortValues("87%", "72%", "en-GB")).toBeGreaterThan(0);
    expect(compareSortValues(null, "a")).toBeLessThan(0);
    expect(compareSortValues("a", undefined)).toBeGreaterThan(0);
    expect(compareSortValues(new Date("2026-01-01"), new Date("2026-12-01"))).toBeLessThan(0);
  });

  it("sorts table rows stably without mutating the source array", () => {
    const rows = [
      { id: "a", name: "Brum Bash 7", served: 640 },
      { id: "b", name: "Severn LAN 12", served: 1200 },
      { id: "c", name: "Thornbury Tuesday", served: 640 },
      { id: "d", name: "Cardiff Cable Jam", served: 905 },
    ];

    const asc = sortTableRows(rows, (r) => r.served, "ascending");
    expect(asc.map((r) => r.id)).toEqual(["a", "c", "d", "b"]);

    const desc = sortTableRows(rows, (r) => r.served, "descending");
    expect(desc.map((r) => r.id)).toEqual(["b", "d", "a", "c"]);

    const none = sortTableRows(rows, (r) => r.served, "none");
    expect(none.map((r) => r.id)).toEqual(["a", "b", "c", "d"]);
    expect(none).not.toBe(rows);
  });

  it("computes row selection state, toggles single/all rows, and formats bulk count", () => {
    const allKeys = ["cache-01", "cache-02", "cache-03", "prefill-01"];

    expect(computeTableSelectionState(new Set(), allKeys)).toEqual({
      selectedCount: 0,
      totalCount: 4,
      allSelected: false,
      indeterminate: false,
      hasSelection: false,
    });

    const one = toggleTableRowSelection(new Set(), "cache-02");
    expect(computeTableSelectionState(one, allKeys)).toEqual({
      selectedCount: 1,
      totalCount: 4,
      allSelected: false,
      indeterminate: true,
      hasSelection: true,
    });

    const all = toggleAllTableSelection(one, allKeys);
    expect(Array.from(all)).toEqual(allKeys);
    expect(computeTableSelectionState(all, allKeys)).toEqual({
      selectedCount: 4,
      totalCount: 4,
      allSelected: true,
      indeterminate: false,
      hasSelection: true,
    });

    const cleared = toggleAllTableSelection(all, allKeys);
    expect(cleared.size).toBe(0);

    expect(toggleTableRowSelection(one, "cache-02").size).toBe(0);
    expect(toggleTableRowSelection(one, "cache-02", true).has("cache-02")).toBe(true);

    expect(formatBulkSelectionCount(1, "en-GB")).toBe("1 selected");
    expect(formatBulkSelectionCount(1200, "en-GB")).toBe("1,200 selected");
  });

  it("moves rows, resolves Alt+arrow keys and drop positions, and formats the announcement", () => {
    expect(moveTableRow(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveTableRow(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);

    expect(resolveTableReorderKey("ArrowUp", true, 2, 4)).toBe(1);
    expect(resolveTableReorderKey("ArrowDown", true, 2, 4)).toBe(3);
    expect(resolveTableReorderKey("Home", true, 2, 4)).toBe(0);
    expect(resolveTableReorderKey("End", true, 2, 4)).toBe(3);
    expect(resolveTableReorderKey("ArrowDown", true, 3, 4)).toBeNull();
    expect(resolveTableReorderKey("ArrowUp", true, 0, 4)).toBeNull();
    expect(resolveTableReorderKey("ArrowUp", false, 2, 4)).toBeNull();
    expect(resolveTableReorderKey("x", true, 2, 4)).toBeNull();

    const mids = [10, 30, 50, 70];
    expect(getTableDropIndex(mids, 0, 5)).toBe(0);
    expect(getTableDropIndex(mids, 0, 55)).toBe(2);
    expect(getTableDropIndex(mids, 0, 99)).toBe(3);
    expect(getTableDropIndex(mids, 3, 25)).toBe(1);
    expect(getTableDropEdge(2, 2)).toBeNull();
    expect(getTableDropEdge(2, 0)).toBe("before");
    expect(getTableDropEdge(0, 2)).toBe("after");

    expect(formatTableReorderAnnouncement("Web", 1, 5)).toBe("Moved Web to position 2 of 5.");
  });

  it("selects and deselects anchor-to-target ranges and maps modifier gestures", () => {
    const keys = ["a", "b", "c", "d", "e"];
    const sorted = (set: Set<string>) => Array.from(set).sort();

    expect(sorted(selectTableRowRange(new Set(["a"]), keys, "b", "d", true))).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
    expect(sorted(selectTableRowRange(new Set(), keys, "d", "b", true))).toEqual(["b", "c", "d"]);
    expect(sorted(selectTableRowRange(new Set(keys), keys, "e", "c", false))).toEqual(["a", "b"]);
    expect(sorted(selectTableRowRange(new Set(), keys, "gone", "c", true))).toEqual(["c"]);
    expect(sorted(selectTableRowRange(new Set(), keys, null, "c", true))).toEqual(["c"]);
    expect(sorted(selectTableRowRange(new Set(), keys, "c", "c", true))).toEqual(["c"]);

    const none = { shiftKey: false, metaKey: false, ctrlKey: false };
    expect(getTableSelectionGesture(none)).toBeNull();
    expect(getTableSelectionGesture({ ...none, shiftKey: true, metaKey: true })).toBe("range");
    expect(getTableSelectionGesture({ ...none, metaKey: true })).toBe("toggle");
    expect(getTableSelectionGesture({ ...none, ctrlKey: true })).toBe("toggle");
  });
});

describe("shortened tables", () => {
  it.each([
    [10, 2, false],
    [11, 2, true],
    [11, 0, true],
    [11, 11, false],
    [0, 0, false],
  ])("%i rows, %i needing attention: %s", (rows, attention, expected) => {
    expect(isTableShortened(rows, attention)).toBe(expected);
  });
});
