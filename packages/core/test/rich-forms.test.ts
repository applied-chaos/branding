import { describe, expect, it } from "vitest";
import {
  addTagValue,
  addTagsBatch,
  clampRating,
  clampStepperValue,
  computeGroupSelectionState,
  distributeOtpValue,
  filterSelectableOptions,
  formatDropzoneFileSize,
  formatFilterSelectSummary,
  formatRatingLabel,
  getHighlightSegments,
  getStepperKeyValue,
  groupSelectableOptions,
  handleOtpBackspace,
  isFileAccepted,
  isValidHexColor,
  normalizeHexColor,
  normalizeTag,
  parseByteSize,
  sanitizeOtpInput,
  shouldShowFilterSearch,
  splitTagPaste,
  stepValue,
  toggleFilterGroupSelection,
  toggleFilterSelection,
  validateFiles,
  type AeSelectableOption,
} from "../src/index.js";

describe("rich form helpers", () => {
  describe("stepper", () => {
    it("clamps and steps values without floating-point drift", () => {
      expect(clampStepperValue(15, { min: 0, max: 10 })).toBe(10);
      expect(clampStepperValue(-5, { min: 0, max: 10 })).toBe(0);
      expect(stepValue(0.1, 1, { step: 0.2 })).toBe(0.3);
      expect(stepValue(96, 1, { min: 0, max: 128, step: 8 })).toBe(104);
      expect(stepValue(0, -1, { min: 0, max: 128, step: 8 })).toBe(0);
    });

    it("maps keyboard keys for stepper", () => {
      expect(getStepperKeyValue(10, "ArrowUp", { step: 2, max: 20 })).toBe(12);
      expect(getStepperKeyValue(10, "ArrowDown", { step: 2, min: 0 })).toBe(8);
      expect(getStepperKeyValue(10, "Home", { min: 0, max: 20 })).toBe(0);
      expect(getStepperKeyValue(10, "End", { min: 0, max: 20 })).toBe(20);
      expect(getStepperKeyValue(10, "Home", {})).toBeNull();
      expect(getStepperKeyValue(10, "a", {})).toBeNull();
    });
  });

  describe("color input", () => {
    it("normalises 3-digit and 6-digit hex colours and flags invalid input", () => {
      expect(normalizeHexColor("#06b6d4")).toBe("#06B6D4");
      expect(normalizeHexColor("  #0af  ")).toBe("#00AAFF");
      expect(normalizeHexColor("#0B0D1")).toBeNull();
      expect(normalizeHexColor("06b6d4")).toBeNull();
      expect(isValidHexColor("#fff")).toBe(true);
      expect(isValidHexColor("#GGGGGG")).toBe(false);
    });
  });

  describe("tags input", () => {
    it("normalises, dedupes case-insensitively, and enforces maxTags and maxLength", () => {
      expect(normalizeTag("  lan   cache  ")).toBe("lan cache");

      const first = addTagValue(["lancache"], "aperture");
      expect(first).toEqual({
        added: ["aperture"],
        tags: ["lancache", "aperture"],
        error: null,
      });

      const dupe = addTagValue(["lancache"], "LANCACHE");
      expect(dupe).toEqual({ added: [], tags: ["lancache"], error: null });

      const overCount = addTagValue(["a", "b"], "c", { maxTags: 2 });
      expect(overCount.added).toEqual([]);
      expect(overCount.tags).toEqual(["a", "b"]);
      expect(overCount.error).toBe("Up to 2 tags. Remove one to add another.");

      const overLen = addTagValue([], "verylongtagname", { maxLength: 8 });
      expect(overLen.added).toEqual([]);
      expect(overLen.error).toBe("That tag is 15 characters. The limit is 8.");
    });

    it("splits pasted comma/newline strings and adds batches", () => {
      expect(splitTagPaste("alpha, beta\ngamma\r\ndelta")).toEqual([
        "alpha",
        "beta",
        "gamma",
        "delta",
      ]);

      const batch = addTagsBatch(["alpha"], ["beta", "ALPHA", "gamma", "delta"], {
        maxTags: 3,
      });
      expect(batch.tags).toEqual(["alpha", "beta", "gamma"]);
      expect(batch.added).toEqual(["beta", "gamma"]);
      expect(batch.error).toBe("Up to 3 tags. Remove one to add another.");
    });
  });

  describe("combobox & filter-select", () => {
    const options: AeSelectableOption<string>[] = [
      { value: "a.1", label: "Alpha one", group: "Alpha", keywords: "first" },
      { value: "a.2", label: "Alpha two", group: "Alpha", meta: "10.0.0.2" },
      { value: "b.1", label: "Beta one", group: "Beta" },
    ];

    it("highlights query matches cleanly without regex injection", () => {
      expect(getHighlightSegments("lancache-01", "cache")).toEqual([
        { text: "lan", match: false },
        { text: "cache", match: true },
        { text: "-01", match: false },
      ]);
      expect(getHighlightSegments("lancache-01", "")).toEqual([
        { text: "lancache-01", match: false },
      ]);
      expect(getHighlightSegments("a+b(c)", "+b")).toEqual([
        { text: "a", match: false },
        { text: "+b", match: true },
        { text: "(c)", match: false },
      ]);
    });

    it("filters and groups selectable options", () => {
      expect(filterSelectableOptions(options, "beta").map((o) => o.value)).toEqual(["b.1"]);
      expect(filterSelectableOptions(options, "first").map((o) => o.value)).toEqual(["a.1"]);
      expect(filterSelectableOptions(options, "10.0.0.2").map((o) => o.value)).toEqual(["a.2"]);

      const groups = groupSelectableOptions(options);
      expect(groups.map((g) => g.name)).toEqual(["Alpha", "Beta"]);
      expect(groups[0]?.options).toHaveLength(2);

      const filteredGroups = groupSelectableOptions(filterSelectableOptions(options, "beta"));
      expect(filteredGroups.map((g) => g.name)).toEqual(["Beta"]);
      expect(
        groupSelectableOptions(filterSelectableOptions(options, "alpha")).map((g) => g.name),
      ).toEqual(["Alpha"]);
    });

    it("computes tri-state group selection and preserves option order plus unknown values", () => {
      const alpha = options.slice(0, 2);
      expect(computeGroupSelectionState(alpha, new Set(["a.1"]))).toEqual({
        checked: false,
        indeterminate: true,
        selectedCount: 1,
        totalCount: 2,
      });

      const added = toggleFilterSelection(options, ["b.1", "gone"], "a.2", true);
      expect(added).toEqual(["a.2", "b.1", "gone"]);

      const groupOn = toggleFilterGroupSelection(options, ["b.1"], alpha, true);
      expect(groupOn).toEqual(["a.1", "a.2", "b.1"]);

      const groupOff = toggleFilterGroupSelection(options, ["a.1", "a.2", "b.1"], alpha, false);
      expect(groupOff).toEqual(["b.1"]);
    });

    it("summarises filter-select trigger state and search threshold", () => {
      expect(formatFilterSelectSummary(options, [])).toEqual({
        text: "Any",
        count: 0,
        showBadge: false,
      });
      expect(formatFilterSelectSummary(options, ["b.1"])).toEqual({
        text: "Beta one",
        count: 1,
        showBadge: false,
      });
      expect(formatFilterSelectSummary(options, ["gone"])).toEqual({
        text: "gone",
        count: 1,
        showBadge: false,
      });
      expect(formatFilterSelectSummary(options, ["a.1", "b.1"])).toEqual({
        text: "",
        count: 2,
        showBadge: true,
      });

      expect(shouldShowFilterSearch(8)).toBe(false);
      expect(shouldShowFilterSearch(9)).toBe(true);
      expect(shouldShowFilterSearch(5, undefined, 4)).toBe(true);
      expect(shouldShowFilterSearch(20, false)).toBe(false);
      expect(shouldShowFilterSearch(2, true)).toBe(true);
    });
  });

  describe("OTP input", () => {
    it("sanitises numeric and alphanumeric modes and distributes pasted codes", () => {
      expect(sanitizeOtpInput("12-34 56", "numeric")).toBe("123456");
      expect(sanitizeOtpInput("ab-12!#", "alphanumeric")).toBe("ab12");

      const pasted = distributeOtpValue(["", "", "", "", "", ""], 6, 0, "481-902", "numeric");
      expect(pasted).toEqual({
        slots: ["4", "8", "1", "9", "0", "2"],
        nextFocusIndex: 5,
        code: "481902",
        complete: true,
      });

      const partial = distributeOtpValue(["1", "", "", ""], 4, 1, "23", "numeric");
      expect(partial).toEqual({
        slots: ["1", "2", "3", ""],
        nextFocusIndex: 3,
        code: "123",
        complete: false,
      });
    });

    it("steps back on backspace when current slot is empty", () => {
      const clearCurrent = handleOtpBackspace(["1", "2", "", ""], 1);
      expect(clearCurrent).toEqual({
        slots: ["1", "", "", ""],
        nextFocusIndex: 1,
        code: "1",
        complete: false,
      });

      const stepBack = handleOtpBackspace(["1", "2", "", ""], 2);
      expect(stepBack).toEqual({
        slots: ["1", "", "", ""],
        nextFocusIndex: 1,
        code: "1",
        complete: false,
      });
    });
  });

  describe("rating", () => {
    it("clamps rating values and formats accessible labels", () => {
      expect(clampRating(7, 5)).toBe(5);
      expect(clampRating(-1, 5)).toBe(0);
      expect(formatRatingLabel(1)).toBe("1 star");
      expect(formatRatingLabel(4)).toBe("4 stars");
    });
  });

  describe("dropzone file validation", () => {
    it("parses human-readable byte limits and formats file sizes", () => {
      expect(parseByteSize("8 MB")).toBe(8 * 1024 * 1024);
      expect(parseByteSize("512 KB")).toBe(512 * 1024);
      expect(parseByteSize(2048)).toBe(2048);
      expect(parseByteSize(undefined)).toBe(Number.POSITIVE_INFINITY);
      expect(formatDropzoneFileSize(2048, "en-GB")).toBe("2 KB");
    });

    it("checks accept patterns for extensions, wildcards, and exact MIME types", () => {
      const png = { name: "Hero.PNG", size: 1000, type: "image/png" };
      expect(isFileAccepted(png, "image/*")).toBe(true);
      expect(isFileAccepted(png, "image/png,image/jpeg")).toBe(true);
      expect(isFileAccepted(png, ".png,.jpg")).toBe(true);
      expect(isFileAccepted(png, ".zip")).toBe(false);
      expect(isFileAccepted(png, "")).toBe(true);
    });

    it("validates maxFiles, accept, and maxSize with clear inline error messages", () => {
      const f1 = { name: "a.png", size: 1024, type: "image/png" };
      const f2 = { name: "b.png", size: 1024, type: "image/png" };
      const bad = { name: "backup.tar.gz", size: 1024, type: "application/gzip" };
      const big = { name: "huge.png", size: 10 * 1024 * 1024, type: "image/png" };

      expect(validateFiles([f1, f2], { maxFiles: 1 })).toEqual({
        valid: false,
        error: "Choose up to 1 file. You chose 2.",
      });
      expect(validateFiles([bad], { accept: ".zip" })).toEqual({
        valid: false,
        error: "backup.tar.gz is not an accepted file type. Use .zip.",
      });
      expect(validateFiles([big], { accept: "image/png", maxSize: "8 MB" })).toEqual({
        valid: false,
        error: "huge.png is over the 8 MB limit. Choose a smaller file.",
      });
      expect(validateFiles([f1], { accept: "image/png", maxSize: "8 MB", maxFiles: 3 })).toEqual({
        valid: true,
        error: null,
      });
    });
  });
});
