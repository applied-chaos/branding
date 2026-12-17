import { describe, expect, it, vi } from "vitest";
import {
  computeContextMenuPosition,
  createCommandStore,
  createTypeAheadMatcher,
  filterCommandGroups,
  findNextEnabledIndex,
  findTypeAheadIndex,
  flattenCommandItems,
  formatNotificationsBellLabel,
  getCommandPaletteNextIndex,
  matchesCommandHotkey,
  resolveContextMenuPoint,
  type AeCommandGroup,
} from "../src/index.js";

describe("Menu navigation and type-ahead", () => {
  const entries = [
    { label: "Rename", disabled: false },
    { label: "Restart", disabled: true },
    { label: "Duplicate", disabled: false },
    { label: "Remove node", disabled: false },
  ];

  it("navigates enabled items with ArrowDown, ArrowUp, Home, and End while skipping disabled items", () => {
    expect(findNextEnabledIndex(entries, -1, "ArrowDown")).toBe(0);
    expect(findNextEnabledIndex(entries, -1, "ArrowUp")).toBe(3);
    expect(findNextEnabledIndex(entries, 0, "ArrowDown")).toBe(2);
    expect(findNextEnabledIndex(entries, 2, "ArrowUp")).toBe(0);
    expect(findNextEnabledIndex(entries, 3, "ArrowDown")).toBe(0);
    expect(findNextEnabledIndex(entries, 0, "ArrowUp")).toBe(3);
    expect(findNextEnabledIndex(entries, 2, "Home")).toBe(0);
    expect(findNextEnabledIndex(entries, 0, "End")).toBe(3);
    expect(findNextEnabledIndex(entries, 0, "Tab")).toBeNull();
  });

  it("supports non-looping navigation and handles empty or all-disabled lists", () => {
    expect(findNextEnabledIndex(entries, 3, "ArrowDown", { loop: false })).toBe(3);
    expect(findNextEnabledIndex(entries, 0, "ArrowUp", { loop: false })).toBe(0);
    expect(findNextEnabledIndex([], 0, "ArrowDown")).toBeNull();
    expect(
      findNextEnabledIndex([{ disabled: true }, { disabled: true }], 0, "ArrowDown"),
    ).toBeNull();
  });

  it("finds type-ahead matches circularly while skipping disabled items", () => {
    expect(findTypeAheadIndex(entries, "r", -1)).toBe(0);
    // Skips disabled "Restart" at index 1 and jumps to "Remove node" at index 3.
    expect(findTypeAheadIndex(entries, "r", 0)).toBe(3);
    // Wraps back around to "Rename" at index 0.
    expect(findTypeAheadIndex(entries, "r", 3)).toBe(0);
    expect(findTypeAheadIndex(entries, "du", 0)).toBe(2);
    expect(findTypeAheadIndex(entries, "z", 0)).toBe(-1);
    expect(findTypeAheadIndex(entries, "   ", 0)).toBe(-1);
  });

  it("buffers multi-character type-ahead within the timeout and cycles on repeated same character", () => {
    let now = 1000;
    const matcher = createTypeAheadMatcher({ timeoutMs: 500, now: () => now });
    const items = [
      { label: "Archive" },
      { label: "Rename" },
      { label: "Remove node" },
      { label: "Reset cache" },
    ];

    // Typing "r" then "e" then "m" quickly narrows to "Remove node".
    expect(matcher.match(items, "r", -1)).toBe(1);
    now += 100;
    expect(matcher.match(items, "e", 1)).toBe(1);
    now += 100;
    expect(matcher.match(items, "m", 1)).toBe(2);

    // After timeout, pressing "r" twice cycles through "Rename" -> "Remove node".
    now += 600;
    expect(matcher.match(items, "r", 0)).toBe(1);
    now += 100;
    expect(matcher.match(items, "r", 1)).toBe(2);

    matcher.reset();
    expect(matcher.match(items, "a", 2)).toBe(0);
  });
});

describe("Context menu positioning", () => {
  it("resolves pointer coordinates and falls back to area corner for keyboard invocation", () => {
    const areaRect = { top: 120, left: 80, right: 480, bottom: 260, width: 400, height: 140 };
    expect(resolveContextMenuPoint({ x: 240, y: 180 }, areaRect)).toEqual({ x: 240, y: 180 });
    expect(resolveContextMenuPoint({ x: 0, y: 0 }, areaRect)).toEqual({ x: 96, y: 136 });
    expect(resolveContextMenuPoint({ x: 0, y: 0 }, areaRect, 24)).toEqual({ x: 104, y: 144 });
  });

  it("clamps context menu coordinates within viewport margins", () => {
    const floating = { width: 240, height: 180 };
    const viewport = { width: 800, height: 600 };

    expect(computeContextMenuPosition({ x: 100, y: 120 }, floating, viewport)).toEqual({
      left: 100,
      top: 120,
    });
    expect(computeContextMenuPosition({ x: 760, y: 550 }, floating, viewport)).toEqual({
      left: 552,
      top: 412,
    });
    expect(computeContextMenuPosition({ x: -20, y: 2 }, floating, viewport)).toEqual({
      left: 8,
      top: 8,
    });
  });
});

describe("Command palette logic", () => {
  const groups: AeCommandGroup[] = [
    {
      label: "Jump to",
      items: [
        { id: "nodes", label: "Cache nodes", detail: "lancache", shortcut: "G N" },
        {
          id: "sessions",
          label: "Active sessions",
          detail: "aperture",
          keywords: ["clients", "wifi"],
        },
      ],
    },
    {
      label: "Run",
      items: [
        { id: "warm", label: "Warm the Steam cache", detail: "lancache" },
        { id: "purge", label: "Purge cache", detail: "lancache", disabled: true },
      ],
    },
  ];

  it("filters command groups across label, detail, shortcut, and keywords and drops empty groups", () => {
    expect(filterCommandGroups(groups, "")).toHaveLength(2);
    expect(flattenCommandItems(filterCommandGroups(groups, "  "))).toHaveLength(4);

    const wifiMatches = filterCommandGroups(groups, "wifi");
    expect(wifiMatches).toHaveLength(1);
    expect(wifiMatches[0]?.items.map((item) => item.id)).toEqual(["sessions"]);

    const multiToken = filterCommandGroups(groups, "steam lancache");
    expect(multiToken).toHaveLength(1);
    expect(multiToken[0]?.items.map((item) => item.id)).toEqual(["warm"]);

    expect(filterCommandGroups(groups, "nonexistent")).toEqual([]);
  });

  it("navigates command palette items skipping disabled items without hijacking input Home/End", () => {
    const items = [{ disabled: false }, { disabled: true }, { disabled: false }];

    // From search input (-1)
    expect(getCommandPaletteNextIndex(items, -1, "ArrowDown")).toBe(0);
    expect(getCommandPaletteNextIndex(items, -1, "ArrowUp")).toBe("input");
    expect(getCommandPaletteNextIndex(items, -1, "Home")).toBeNull();
    expect(getCommandPaletteNextIndex(items, -1, "End")).toBeNull();

    // From result items
    expect(getCommandPaletteNextIndex(items, 0, "ArrowDown")).toBe(2);
    expect(getCommandPaletteNextIndex(items, 2, "ArrowDown")).toBe(2);
    expect(getCommandPaletteNextIndex(items, 2, "ArrowUp")).toBe(0);
    expect(getCommandPaletteNextIndex(items, 0, "ArrowUp")).toBe("input");
    expect(getCommandPaletteNextIndex(items, 2, "Home")).toBe(0);
    expect(getCommandPaletteNextIndex(items, 0, "End")).toBe(2);

    // All disabled
    expect(getCommandPaletteNextIndex([{ disabled: true }], -1, "ArrowDown")).toBeNull();
  });

  it("matches Ctrl/Cmd+K hotkey cleanly", () => {
    expect(matchesCommandHotkey({ key: "k", ctrlKey: true, metaKey: false, altKey: false })).toBe(
      true,
    );
    expect(matchesCommandHotkey({ key: "K", ctrlKey: false, metaKey: true, altKey: false })).toBe(
      true,
    );
    expect(matchesCommandHotkey({ key: "k", ctrlKey: false, metaKey: false, altKey: false })).toBe(
      false,
    );
    expect(matchesCommandHotkey({ key: "k", ctrlKey: true, metaKey: false, altKey: true })).toBe(
      false,
    );
    expect(
      matchesCommandHotkey({ key: "p", ctrlKey: true, metaKey: false, altKey: false }, "p"),
    ).toBe(true);
  });

  it("manages shared command store open state and registered groups", () => {
    const store = createCommandStore();
    const listener = vi.fn();
    const unsub = store.subscribe(listener);

    expect(store.isOpen()).toBe(false);
    store.open();
    expect(store.isOpen()).toBe(true);
    store.toggle();
    expect(store.isOpen()).toBe(false);

    const unregister = store.register({
      id: "dynamic",
      label: "Dynamic",
      items: [{ id: "dyn-1", label: "Inspect node" }],
    });
    expect(store.getGroups()).toHaveLength(1);

    unregister();
    expect(store.getGroups()).toHaveLength(0);

    store.open();
    store.clear();
    expect(store.isOpen()).toBe(false);
    expect(listener).toHaveBeenCalled();

    unsub();
  });
});

describe("Notifications helpers", () => {
  it("formats accessible bell trigger labels for zero and positive unread counts", () => {
    expect(formatNotificationsBellLabel(0)).toBe("Notifications, none unread");
    expect(formatNotificationsBellLabel(-2)).toBe("Notifications, none unread");
    expect(formatNotificationsBellLabel(3)).toBe("Notifications, 3 unread");
    expect(formatNotificationsBellLabel(1, "Alerts")).toBe("Alerts, 1 unread");
  });
});
