import type { AeIconName } from "./icons.generated.js";
import { normalizeLocale } from "./locale.js";

export const AE_SORT_DIRECTIONS = ["none", "ascending", "descending"] as const;

export type AeSortDirection = (typeof AE_SORT_DIRECTIONS)[number];

export interface AeSortState {
  column: string;
  direction: AeSortDirection;
}

export interface AeTableSelectionState {
  selectedCount: number;
  totalCount: number;
  allSelected: boolean;
  indeterminate: boolean;
  hasSelection: boolean;
}

const WHOLE_NUMBER_PATTERN = /^[-+]?[\d,]*\.?\d+$/;

export function getNextSortDirection(current: AeSortDirection): "ascending" | "descending" {
  return current === "ascending" ? "descending" : "ascending";
}

export function getNextSortState(current: AeSortState | null, column: string): AeSortState {
  if (current && current.column === column) {
    return { column, direction: getNextSortDirection(current.direction) };
  }
  return { column, direction: "ascending" };
}

export function getSortIconName(direction: AeSortDirection): AeIconName {
  if (direction === "ascending") {
    return "sort-ascending";
  }
  if (direction === "descending") {
    return "sort-descending";
  }
  return "arrows-sort";
}

export function parseSortableNumber(value: string): number {
  const trimmed = value.trim();
  if (!WHOLE_NUMBER_PATTERN.test(trimmed)) {
    return Number.NaN;
  }
  return Number(trimmed.replace(/,/g, ""));
}

export function compareSortValues(a: unknown, b: unknown, locale?: string): number {
  if (a === b) {
    return 0;
  }
  if (a === null || a === undefined) {
    return -1;
  }
  if (b === null || b === undefined) {
    return 1;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }

  const aStr = String(a).trim();
  const bStr = String(b).trim();
  const aNum = typeof a === "number" ? a : parseSortableNumber(aStr);
  const bNum = typeof b === "number" ? b : parseSortableNumber(bStr);

  if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) {
    return aNum - bNum;
  }

  return aStr.localeCompare(bStr, normalizeLocale(locale), { numeric: true });
}

export function sortTableRows<T>(
  rows: readonly T[],
  getValue: (row: T) => unknown,
  direction: AeSortDirection,
  locale?: string,
): T[] {
  if (direction === "none") {
    return [...rows];
  }
  const factor = direction === "ascending" ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index, value: getValue(row) }))
    .sort((a, b) => {
      const order = compareSortValues(a.value, b.value, locale);
      if (order !== 0) {
        return order * factor;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.row);
}

export function computeTableSelectionState(
  selectedKeys: ReadonlySet<string>,
  allKeys: readonly string[],
): AeTableSelectionState {
  const totalCount = allKeys.length;
  let selectedCount = 0;
  for (const key of allKeys) {
    if (selectedKeys.has(key)) {
      selectedCount += 1;
    }
  }
  return {
    selectedCount,
    totalCount,
    allSelected: totalCount > 0 && selectedCount === totalCount,
    indeterminate: selectedCount > 0 && selectedCount < totalCount,
    hasSelection: selectedCount > 0,
  };
}

export function toggleTableRowSelection(
  selectedKeys: ReadonlySet<string>,
  key: string,
  selected?: boolean,
): Set<string> {
  const next = new Set(selectedKeys);
  const shouldSelect = selected ?? !next.has(key);
  if (shouldSelect) {
    next.add(key);
  } else {
    next.delete(key);
  }
  return next;
}

export function toggleAllTableSelection(
  selectedKeys: ReadonlySet<string>,
  allKeys: readonly string[],
  selectAll?: boolean,
): Set<string> {
  const state = computeTableSelectionState(selectedKeys, allKeys);
  const shouldSelectAll = selectAll ?? !state.allSelected;
  const pageSet = new Set(allKeys);
  const next = new Set<string>();
  for (const key of selectedKeys) {
    if (!pageSet.has(key)) {
      next.add(key);
    }
  }
  if (shouldSelectAll) {
    for (const key of allKeys) {
      next.add(key);
    }
  }
  return next;
}

export function formatBulkSelectionCount(count: number, locale?: string): string {
  return `${count.toLocaleString(normalizeLocale(locale))} selected`;
}

export interface AeTableReorderDetail {
  from: number;
  to: number;
  order: string[];
}

export function moveTableRow<T>(rows: readonly T[], from: number, to: number): T[] {
  const next = [...rows];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row as T);
  return next;
}

const REORDER_KEY_TARGETS: Record<string, (index: number, count: number) => number> = {
  ArrowUp: (index) => index - 1,
  ArrowDown: (index) => index + 1,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** Target index for Alt+ArrowUp/ArrowDown/Home/End on a row grip, or null when the key does nothing. */
export function resolveTableReorderKey(
  key: string,
  altKey: boolean,
  index: number,
  count: number,
): number | null {
  const target = altKey ? REORDER_KEY_TARGETS[key]?.(index, count) : undefined;
  if (target === undefined || target < 0 || target >= count || target === index) {
    return null;
  }
  return target;
}

/** Final index of a dragged row, from the row midpoints measured when the drag started. */
export function getTableDropIndex(midpoints: readonly number[], from: number, y: number): number {
  return midpoints.filter((mid, index) => index !== from && mid < y).length;
}

/** Edge of the row at `to` where the drop line shows. */
export function getTableDropEdge(from: number, to: number): "before" | "after" | null {
  if (to === from) {
    return null;
  }
  return to < from ? "before" : "after";
}

export function formatTableReorderAnnouncement(label: string, to: number, count: number): string {
  return `Moved ${label} to position ${to + 1} of ${count}.`;
}

export type AeTableSelectionGesture = "range" | "toggle";

/** Row descendants that keep their own click behaviour; `.ae-table__link` stands for the row. */
export const AE_TABLE_ROW_CONTROL_SELECTOR =
  "a:not(.ae-table__link), button:not(.ae-table__link), input, select, textarea, label, summary, [contenteditable]";

export function getTableSelectionGesture(event: {
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
}): AeTableSelectionGesture | null {
  if (event.shiftKey) {
    return "range";
  }
  return event.metaKey || event.ctrlKey ? "toggle" : null;
}

/** Sets every key between anchor and target (inclusive); with no anchor in `orderedKeys`, only the target. */
export function selectTableRowRange(
  selectedKeys: ReadonlySet<string>,
  orderedKeys: readonly string[],
  anchorKey: string | null | undefined,
  targetKey: string,
  selected: boolean,
): Set<string> {
  const next = new Set(selectedKeys);
  const target = orderedKeys.indexOf(targetKey);
  const anchor = anchorKey == null ? -1 : orderedKeys.indexOf(anchorKey);
  const [from, to] =
    anchor < 0 ? [target, target] : [Math.min(anchor, target), Math.max(anchor, target)];
  const keys = target < 0 ? [targetKey] : orderedKeys.slice(from, to + 1);
  for (const key of keys) {
    if (selected) {
      next.add(key);
    } else {
      next.delete(key);
    }
  }
  return next;
}

const SHORT_TABLE_MAX_ROWS = 10;

/** Whether a table that opts in is shortened on phones: it is long, and some rows can be hidden. */
export function isTableShortened(rowCount: number, attentionCount: number): boolean {
  return rowCount > SHORT_TABLE_MAX_ROWS && attentionCount < rowCount;
}

export function formatTableShowAllAnnouncement(count: number): string {
  return `Showing all ${count} rows`;
}

/** Focuses the row's link, or the row itself when it has none. */
export function focusTableRow(row: HTMLTableRowElement): void {
  const link = row.querySelector<HTMLElement>("a[href]");
  if (link) {
    link.focus();
    return;
  }
  row.tabIndex = -1;
  row.addEventListener("blur", () => row.removeAttribute("tabindex"), { once: true });
  row.focus();
}
