import type { AeIconName } from "./icons.generated.js";
import { clamp } from "./math.js";
import type { AeAnchorRect, AeFloatingSize, AeViewportSize } from "./positioning.js";
import { getNextRovingIndex } from "./rovingFocus.js";

export interface AeNavigableItem {
  disabled?: boolean;
}

export interface AeTypeAheadItem extends AeNavigableItem {
  label: string;
}

export interface AeTypeAheadMatcherOptions {
  timeoutMs?: number;
  now?: () => number;
}

export interface AeTypeAheadMatcher {
  match: (items: readonly AeTypeAheadItem[], char: string, currentIndex: number) => number;
  reset: () => void;
}

export interface AeContextMenuPoint {
  x: number;
  y: number;
}

export interface AeContextMenuPositionOptions {
  margin?: number;
}

export interface AeContextMenuPosition {
  left: number;
  top: number;
}

export interface AeCommandItem {
  id: string;
  label: string;
  icon?: AeIconName;
  detail?: string;
  shortcut?: string;
  keywords?: readonly string[];
  disabled?: boolean;
  action?: () => void;
}

export interface AeCommandGroup {
  id?: string;
  label: string;
  items: readonly AeCommandItem[];
}

export interface AeCommandHotkeyEvent {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey?: boolean;
}

export interface AeCommandStoreSnapshot {
  open: boolean;
  groups: readonly AeCommandGroup[];
}

export type AeCommandStoreListener = (snapshot: AeCommandStoreSnapshot) => void;

export interface AeCommandStore {
  isOpen: () => boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  getGroups: () => readonly AeCommandGroup[];
  register: (group: AeCommandGroup) => () => void;
  clear: () => void;
  subscribe: (listener: AeCommandStoreListener) => () => void;
}

export interface AeNotificationItem {
  id: string;
  title: string;
  time: string;
  unread?: boolean;
  href?: string;
  to?: string | Record<string, unknown>;
}

export function findNextEnabledIndex(
  items: readonly AeNavigableItem[],
  currentIndex: number,
  key: string,
  options: { loop?: boolean } = {},
): number | null {
  const enabledIndices: number[] = [];
  for (let i = 0; i < items.length; i += 1) {
    if (!items[i]?.disabled) {
      enabledIndices.push(i);
    }
  }
  if (enabledIndices.length === 0) {
    return null;
  }

  if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") {
    return null;
  }

  if (key === "Home") {
    return enabledIndices[0]!;
  }
  if (key === "End") {
    return enabledIndices[enabledIndices.length - 1]!;
  }

  const pos = enabledIndices.indexOf(currentIndex);
  if (pos === -1) {
    return key === "ArrowDown" ? enabledIndices[0]! : enabledIndices[enabledIndices.length - 1]!;
  }

  const nextPos = getNextRovingIndex(pos, enabledIndices.length, key, {
    orientation: "vertical",
    loop: options.loop ?? true,
  });
  return nextPos === null ? null : (enabledIndices[nextPos] ?? null);
}

export function findTypeAheadIndex(
  items: readonly AeTypeAheadItem[],
  query: string,
  startAfterIndex: number,
): number {
  const needle = query.trim().toLowerCase();
  if (!needle || items.length === 0) {
    return -1;
  }
  const len = items.length;
  const start = startAfterIndex >= 0 ? (startAfterIndex + 1) % len : 0;

  for (let offset = 0; offset < len; offset += 1) {
    const idx = (start + offset) % len;
    const item = items[idx];
    if (!item || item.disabled) {
      continue;
    }
    if (item.label.trim().toLowerCase().startsWith(needle)) {
      return idx;
    }
  }
  return -1;
}

export function createTypeAheadMatcher(
  options: AeTypeAheadMatcherOptions = {},
): AeTypeAheadMatcher {
  const timeoutMs = options.timeoutMs ?? 500;
  const now = options.now ?? (() => Date.now());
  let buffer = "";
  let lastTime = 0;

  return {
    match(items, char, currentIndex) {
      const trimmed = char.trim().toLowerCase();
      if (!trimmed) {
        return -1;
      }
      const ts = now();
      const withinWindow = buffer.length > 0 && ts - lastTime <= timeoutMs;
      lastTime = ts;

      if (!withinWindow) {
        buffer = trimmed;
        return findTypeAheadIndex(items, buffer, currentIndex);
      }

      // Repeated same single character cycles through items starting with that letter.
      if (buffer.length === 1 && buffer === trimmed) {
        return findTypeAheadIndex(items, trimmed, currentIndex);
      }

      buffer += trimmed;
      const fromCurrent =
        currentIndex >= 0 ? findTypeAheadIndex(items, buffer, currentIndex - 1) : -1;
      if (fromCurrent >= 0) {
        return fromCurrent;
      }
      const multi = findTypeAheadIndex(items, buffer, currentIndex);
      if (multi >= 0) {
        return multi;
      }

      buffer = trimmed;
      return findTypeAheadIndex(items, trimmed, currentIndex);
    },
    reset() {
      buffer = "";
      lastTime = 0;
    },
  };
}

export function resolveContextMenuPoint(
  eventPoint: AeContextMenuPoint,
  areaRect: AeAnchorRect,
  inset = 16,
): AeContextMenuPoint {
  if (eventPoint.x === 0 && eventPoint.y === 0) {
    return {
      x: areaRect.left + inset,
      y: areaRect.top + inset,
    };
  }
  return { x: eventPoint.x, y: eventPoint.y };
}

export function computeContextMenuPosition(
  point: AeContextMenuPoint,
  floating: AeFloatingSize,
  viewport: AeViewportSize,
  options: AeContextMenuPositionOptions = {},
): AeContextMenuPosition {
  const margin = options.margin ?? 8;
  const maxLeft = Math.max(margin, viewport.width - floating.width - margin);
  const maxTop = Math.max(margin, viewport.height - floating.height - margin);
  return {
    left: clamp(point.x, margin, maxLeft),
    top: clamp(point.y, margin, maxTop),
  };
}

export function matchesCommandQuery(searchableText: string, query: string): boolean {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 0);
  if (tokens.length === 0) {
    return true;
  }
  const haystack = searchableText.toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

export function filterCommandGroups(
  groups: readonly AeCommandGroup[],
  query: string,
): AeCommandGroup[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return groups
      .filter((group) => group.items.length > 0)
      .map((group) => ({ ...group, items: [...group.items] }));
  }

  const result: AeCommandGroup[] = [];
  for (const group of groups) {
    const matched = group.items.filter((item) => {
      const searchable = [
        item.label,
        item.detail ?? "",
        item.shortcut ?? "",
        ...(item.keywords ?? []),
      ].join(" ");
      return matchesCommandQuery(searchable, trimmed);
    });
    if (matched.length > 0) {
      result.push({ ...group, items: matched });
    }
  }
  return result;
}

export function flattenCommandItems(groups: readonly AeCommandGroup[]): AeCommandItem[] {
  const items: AeCommandItem[] = [];
  for (const group of groups) {
    items.push(...group.items);
  }
  return items;
}

export function getCommandPaletteNextIndex(
  items: readonly AeNavigableItem[],
  currentIndex: number,
  key: string,
): number | "input" | null {
  const enabledIndices: number[] = [];
  for (let i = 0; i < items.length; i += 1) {
    if (!items[i]?.disabled) {
      enabledIndices.push(i);
    }
  }

  if (currentIndex < 0) {
    if (key === "ArrowDown") {
      return enabledIndices.length > 0 ? enabledIndices[0]! : null;
    }
    if (key === "ArrowUp") {
      return "input";
    }
    return null;
  }

  if (enabledIndices.length === 0) {
    return null;
  }

  if (key === "Home") {
    return enabledIndices[0]!;
  }
  if (key === "End") {
    return enabledIndices[enabledIndices.length - 1]!;
  }

  const pos = enabledIndices.indexOf(currentIndex);
  if (key === "ArrowDown") {
    if (pos === -1) {
      return enabledIndices[0]!;
    }
    return enabledIndices[Math.min(enabledIndices.length - 1, pos + 1)]!;
  }
  if (key === "ArrowUp") {
    if (pos <= 0) {
      return "input";
    }
    return enabledIndices[pos - 1]!;
  }

  return null;
}

export function matchesCommandHotkey(event: AeCommandHotkeyEvent, hotkey = "k"): boolean {
  if (!event.key || !hotkey) {
    return false;
  }
  return (
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    event.key.toLowerCase() === hotkey.toLowerCase()
  );
}

export function createCommandStore(): AeCommandStore {
  let openState = false;
  const groups: AeCommandGroup[] = [];
  const listeners = new Set<AeCommandStoreListener>();

  const notify = (): void => {
    const snapshot: AeCommandStoreSnapshot = {
      open: openState,
      groups: [...groups],
    };
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  return {
    isOpen: () => openState,
    open() {
      if (!openState) {
        openState = true;
        notify();
      }
    },
    close() {
      if (openState) {
        openState = false;
        notify();
      }
    },
    toggle() {
      openState = !openState;
      notify();
    },
    getGroups: () => [...groups],
    register(group: AeCommandGroup) {
      groups.push(group);
      notify();
      return () => {
        const idx = groups.indexOf(group);
        if (idx >= 0) {
          groups.splice(idx, 1);
          notify();
        }
      };
    },
    clear() {
      openState = false;
      groups.length = 0;
      notify();
    },
    subscribe(listener: AeCommandStoreListener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function formatNotificationsBellLabel(
  unreadCount: number,
  baseLabel = "Notifications",
): string {
  const count = Math.max(0, Math.floor(unreadCount));
  return count > 0 ? `${baseLabel}, ${count} unread` : `${baseLabel}, none unread`;
}
