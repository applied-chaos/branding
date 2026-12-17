import { describe, expect, it } from "vitest";
import {
  RAIL_AUTO_MAX_WIDTH,
  RAIL_AUTO_MIN_WIDTH,
  RAIL_MOBILE_BREAKPOINT,
  RAIL_STORAGE_PREFIX,
  collapseBreadcrumbs,
  computeActiveSectionId,
  computePaginationRange,
  computeWizardStepNumbers,
  formatPaginationSummary,
  getRailStorageKey,
  getStepStatusPrefix,
  getWizardStepStatusPrefix,
  isRailAutoViewport,
  parseRailPreference,
  readRailPreference,
  resolveRailState,
  resolveWizardStepState,
  canJumpToWizardStep,
  writeRailPreference,
} from "../src/index.js";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe("rail persistence and viewport auto-collapse", () => {
  it("formats storage keys under ae-rail:<key> and reads/writes valid preferences", () => {
    expect(RAIL_STORAGE_PREFIX).toBe("ae-rail:");
    expect(getRailStorageKey("lancache")).toBe("ae-rail:lancache");
    expect(parseRailPreference("on")).toBe("on");
    expect(parseRailPreference("off")).toBe("off");
    expect(parseRailPreference("invalid")).toBeNull();
    expect(parseRailPreference(null)).toBeNull();

    const storage = createMemoryStorage();
    expect(readRailPreference("lancache", storage)).toBeNull();
    writeRailPreference("lancache", "on", storage);
    expect(storage.getItem("ae-rail:lancache")).toBe("on");
    expect(readRailPreference("lancache", storage)).toBe("on");

    writeRailPreference("lancache", "off", storage);
    expect(readRailPreference("lancache", storage)).toBe("off");
  });

  it("handles failing storage gracefully", () => {
    const brokenStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(readRailPreference("lancache", brokenStorage)).toBeNull();
    expect(() => writeRailPreference("lancache", "on", brokenStorage)).not.toThrow();
  });

  it("auto-collapses strictly between 861px and 1279px (stays open at 1280px, drawer <= 860px)", () => {
    expect(RAIL_MOBILE_BREAKPOINT).toBe(860);
    expect(RAIL_AUTO_MIN_WIDTH).toBe(860);
    expect(RAIL_AUTO_MAX_WIDTH).toBe(1279);

    expect(isRailAutoViewport(860)).toBe(false);
    expect(isRailAutoViewport(861)).toBe(true);
    expect(isRailAutoViewport(1024)).toBe(true);
    expect(isRailAutoViewport(1279)).toBe(true);
    expect(isRailAutoViewport(1280)).toBe(false);
  });

  it("resolves rail state across mobile, always, auto, and user preference overrides", () => {
    // Below or equal to 860px: mobile drawer, never rail
    expect(resolveRailState({ viewportWidth: 860, mode: "always", preference: "on" })).toEqual({
      isMobile: true,
      isAutoCollapsed: false,
      isCollapsed: false,
    });

    // Always rail on wide screen
    expect(resolveRailState({ viewportWidth: 1440, mode: "always", preference: "off" })).toEqual({
      isMobile: false,
      isAutoCollapsed: false,
      isCollapsed: true,
    });

    // Auto rail at 1024px collapses unless user explicitly expanded ("off")
    expect(resolveRailState({ viewportWidth: 1024, mode: "auto", preference: null })).toEqual({
      isMobile: false,
      isAutoCollapsed: true,
      isCollapsed: true,
    });
    expect(resolveRailState({ viewportWidth: 1024, mode: "auto", preference: "off" })).toEqual({
      isMobile: false,
      isAutoCollapsed: false,
      isCollapsed: false,
    });

    // At 1280px auto rail stays open unless user toggled "on"
    expect(resolveRailState({ viewportWidth: 1280, mode: "auto", preference: null })).toEqual({
      isMobile: false,
      isAutoCollapsed: false,
      isCollapsed: false,
    });
    expect(resolveRailState({ viewportWidth: 1280, mode: "auto", preference: "on" })).toEqual({
      isMobile: false,
      isAutoCollapsed: false,
      isCollapsed: true,
    });
  });
});

describe("pagination range and summary", () => {
  it("returns every page without gaps when totalPages fits cleanly", () => {
    const tokens = computePaginationRange({ page: 2, totalPages: 5 });
    expect(tokens.map((t) => (t.type === "page" ? t.page : "..."))).toEqual([1, 2, 3, 4, 5]);
    expect(tokens.find((t) => t.type === "page" && t.current)).toMatchObject({ page: 2 });
  });

  it("inserts gaps when pages are omitted and never shows a gap for a single page", () => {
    const start = computePaginationRange({ page: 1, totalPages: 12 });
    expect(start.map((t) => (t.type === "page" ? t.page : "..."))).toEqual([
      1,
      2,
      3,
      4,
      5,
      "...",
      12,
    ]);

    const middle = computePaginationRange({ page: 6, totalPages: 12 });
    expect(middle.map((t) => (t.type === "page" ? t.page : "..."))).toEqual([
      1,
      "...",
      5,
      6,
      7,
      "...",
      12,
    ]);

    const end = computePaginationRange({ page: 12, totalPages: 12 });
    expect(end.map((t) => (t.type === "page" ? t.page : "..."))).toEqual([
      1,
      "...",
      8,
      9,
      10,
      11,
      12,
    ]);

    // Clamps out-of-range page and handles zero/negative totalPages
    expect(
      computePaginationRange({ page: 99, totalPages: 4 }).filter(
        (t) => t.type === "page" && t.current,
      ),
    ).toHaveLength(1);
    expect(computePaginationRange({ page: 1, totalPages: 0 })).toEqual([]);
  });

  it("marks non-essential pages as optional while preserving first, last, current, and immediate neighbours", () => {
    const tokens = computePaginationRange({ page: 3, totalPages: 12 });
    const byPage = new Map(
      tokens
        .filter((t): t is Extract<typeof t, { type: "page" }> => t.type === "page")
        .map((t) => [t.page, t.optional]),
    );
    expect(byPage.get(1)).toBe(false);
    expect(byPage.get(3)).toBe(false);
    expect(byPage.get(4)).toBe(false);
    expect(byPage.get(12)).toBe(false);
    expect(byPage.get(5)).toBe(true);
  });

  it("formats locale-aware pagination summaries", () => {
    expect(
      formatPaginationSummary({
        page: 3,
        pageSize: 25,
        totalItems: 412,
        itemLabel: "clients",
        locale: "en-GB",
      }),
    ).toBe("Showing 51 to 75 of 412 clients");

    expect(
      formatPaginationSummary({
        page: 1,
        pageSize: 25,
        totalItems: 0,
        itemLabel: "clients",
      }),
    ).toBe("Showing 0 clients");
  });
});

describe("breadcrumb collapsing", () => {
  it("keeps all items when within maxItems and collapses middle items otherwise", () => {
    const items = ["Events", "Severn LAN 12", "Cache", "Steam", "Helldivers 2"];
    expect(collapseBreadcrumbs(items, 5)).toEqual({
      leading: items,
      collapsed: [],
      trailing: [],
    });
    expect(collapseBreadcrumbs(items, 3)).toEqual({
      leading: ["Events"],
      collapsed: ["Severn LAN 12", "Cache"],
      trailing: ["Steam", "Helldivers 2"],
    });
  });
});

describe("scroll spy active section calculation", () => {
  it("picks the last section whose top has passed the offset threshold", () => {
    const sections = [
      { id: "install", top: -220 },
      { id: "dns", top: -40 },
      { id: "warm", top: 90 },
      { id: "fix", top: 320 },
    ];
    expect(computeActiveSectionId(sections, { offset: 100 })).toBe("warm");
    expect(computeActiveSectionId(sections, { offset: 40 })).toBe("dns");
  });

  it("activates the first section before scrolling past it and the last section at scroll bottom", () => {
    const sections = [
      { id: "install", top: 180 },
      { id: "dns", top: 380 },
      { id: "fix", top: 580 },
    ];
    expect(computeActiveSectionId(sections, { offset: 80 })).toBe("install");
    expect(
      computeActiveSectionId(sections, {
        offset: 80,
        scrollTop: 500,
        clientHeight: 300,
        scrollHeight: 800,
      }),
    ).toBe("fix");
    expect(computeActiveSectionId([])).toBeNull();
  });
});

describe("steps and wizard state helpers", () => {
  it("maps step and wizard status prefixes cleanly", () => {
    expect(getStepStatusPrefix("complete")).toBe("Complete");
    expect(getStepStatusPrefix("current")).toBe("Next");
    expect(getStepStatusPrefix("error")).toBe("Error");
    expect(getStepStatusPrefix("upcoming")).toBe("");
    expect(getStepStatusPrefix(undefined)).toBe("");

    expect(getWizardStepStatusPrefix("complete")).toBe("Done");
    expect(getWizardStepStatusPrefix("error")).toBe("Needs attention");
    expect(getWizardStepStatusPrefix("current")).toBe("");
    expect(getWizardStepStatusPrefix("upcoming")).toBe("");
  });

  it("numbers only non-icon wizard steps continuously across groups", () => {
    const map = computeWizardStepNumbers([
      {
        label: "Before you start",
        steps: [{ id: "verify", label: "Verify email", icon: "mail" }],
      },
      {
        label: "Your network",
        steps: [
          { id: "network", label: "Network" },
          { id: "bridge", label: "Bridge" },
          { id: "device", label: "Device" },
        ],
      },
    ]);
    expect(map.has("verify")).toBe(false);
    expect(map.get("network")).toBe(1);
    expect(map.get("bridge")).toBe(2);
    expect(map.get("device")).toBe(3);
  });

  it("resolves wizard step state and jump eligibility", () => {
    const done = new Set([0]);
    const failed = new Set([1]);
    expect(resolveWizardStepState(0, { currentIndex: 1, done, failed })).toBe("complete");
    expect(resolveWizardStepState(1, { currentIndex: 1, done, failed })).toBe("error");
    expect(resolveWizardStepState(2, { currentIndex: 1, done, failed })).toBe("upcoming");
    expect(resolveWizardStepState(2, { currentIndex: 2, done, failed })).toBe("current");

    expect(canJumpToWizardStep(0, { currentIndex: 2, reachedIndex: 2 })).toBe(true);
    expect(canJumpToWizardStep(2, { currentIndex: 2, reachedIndex: 2 })).toBe(false);
    expect(canJumpToWizardStep(3, { currentIndex: 2, reachedIndex: 2 })).toBe(false);
    expect(canJumpToWizardStep(2, { currentIndex: 0, reachedIndex: 2 })).toBe(true);
  });
});
