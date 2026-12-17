import { describe, expect, it } from "vitest";
import {
  computeCheckAllState,
  computeRangePercent,
  createUniqueId,
  diffFormSnapshots,
  formatCharacterCount,
  formatRangeValue,
  formatUnsavedChanges,
  getNextCheckAllValue,
} from "../src/index.js";

describe("createUniqueId", () => {
  it("generates distinct prefixed IDs on each call", () => {
    const first = createUniqueId("ae-field");
    const second = createUniqueId("ae-field");
    const defaultPrefix = createUniqueId();

    expect(first).toMatch(/^ae-field-\d+$/);
    expect(second).toMatch(/^ae-field-\d+$/);
    expect(first).not.toBe(second);
    expect(defaultPrefix).toMatch(/^ae-\d+$/);
  });
});

describe("formatCharacterCount", () => {
  it("counts Unicode code points and formats bare counts when max is absent", () => {
    expect(formatCharacterCount("hello")).toEqual({
      count: 5,
      over: false,
      label: "5",
    });
    expect(formatCharacterCount("🎉✨", undefined, "en-GB")).toEqual({
      count: 2,
      over: false,
      label: "2",
    });
    expect(formatCharacterCount("abc", 0)).toEqual({
      count: 3,
      over: false,
      label: "3",
    });
  });

  it("formats count against max and flags over-limit values", () => {
    expect(formatCharacterCount("Severn LAN", 24, "en-GB")).toEqual({
      count: 10,
      max: 24,
      remaining: 14,
      over: false,
      label: "10 / 24",
    });

    expect(formatCharacterCount("Winter LAN, the one with the snow", 24, "en-GB")).toEqual({
      count: 33,
      max: 24,
      remaining: -9,
      over: true,
      label: "9 over",
    });
  });
});

describe("check-all tri-state logic", () => {
  it("computes unchecked, indeterminate, and checked states accurately", () => {
    expect(computeCheckAllState([])).toEqual({
      checked: false,
      indeterminate: false,
      checkedCount: 0,
      totalCount: 0,
    });
    expect(computeCheckAllState([false, false, false])).toEqual({
      checked: false,
      indeterminate: false,
      checkedCount: 0,
      totalCount: 3,
    });
    expect(computeCheckAllState([true, false, false])).toEqual({
      checked: false,
      indeterminate: true,
      checkedCount: 1,
      totalCount: 3,
    });
    expect(computeCheckAllState([true, true, true])).toEqual({
      checked: true,
      indeterminate: false,
      checkedCount: 3,
      totalCount: 3,
    });
  });

  it("checks all from unchecked or indeterminate, and unchecks all when fully checked", () => {
    expect(getNextCheckAllValue(computeCheckAllState([false, false]))).toBe(true);
    expect(getNextCheckAllValue(computeCheckAllState([true, false]))).toBe(true);
    expect(getNextCheckAllValue(computeCheckAllState([true, true]))).toBe(false);
  });
});

describe("range helpers", () => {
  it("computes clamped fill percentage across min and max bounds", () => {
    expect(computeRangePercent(6, 1, 16)).toBeCloseTo(33.3333, 3);
    expect(computeRangePercent(0, 0, 100)).toBe(0);
    expect(computeRangePercent(100, 0, 100)).toBe(100);
    expect(computeRangePercent(150, 0, 100)).toBe(100);
    expect(computeRangePercent(-10, 0, 100)).toBe(0);
    expect(computeRangePercent(5, 5, 5)).toBe(0);
  });

  it("formats range values with optional units", () => {
    expect(formatRangeValue(6, "TB")).toBe("6 TB");
    expect(formatRangeValue(100, "Mbit/s")).toBe("100 Mbit/s");
    expect(formatRangeValue(40, "%")).toBe("40%");
    expect(formatRangeValue(42)).toBe("42");
  });
});

describe("form dirty snapshot diffing", () => {
  it("reports clean when snapshots match across strings, booleans, and arrays", () => {
    const initial = { name: "lancache-01", prefill: true, services: ["steam", "epic"] };
    const current = { name: "lancache-01", prefill: true, services: ["steam", "epic"] };

    expect(diffFormSnapshots(initial, current)).toEqual({
      dirty: false,
      count: 0,
      changedKeys: [],
    });
  });

  it("counts changed, added, and removed keys accurately", () => {
    const initial = { name: "lancache-01", prefill: true, services: ["steam"] };
    const current = { name: "lancache-02", prefill: false, services: ["steam", "epic"] };

    expect(diffFormSnapshots(initial, current)).toEqual({
      dirty: true,
      count: 3,
      changedKeys: ["name", "prefill", "services"],
    });

    expect(diffFormSnapshots({ a: "1" }, { a: "1", b: "2" })).toEqual({
      dirty: true,
      count: 1,
      changedKeys: ["b"],
    });
  });

  it("formats singular and plural unsaved change counts", () => {
    expect(formatUnsavedChanges(0, "en-GB")).toBe("0 unsaved changes");
    expect(formatUnsavedChanges(1, "en-GB")).toBe("1 unsaved change");
    expect(formatUnsavedChanges(3, "en-GB")).toBe("3 unsaved changes");
  });
});
