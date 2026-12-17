import { normalizeLocale } from "./locale.js";
import { clamp } from "./math.js";

export type AeFormActionsAlign = "start" | "end" | "between";
export type AeFormGridColumns = 1 | 2 | 3;

export interface AeCharacterCount {
  count: number;
  max?: number;
  remaining?: number;
  over: boolean;
  label: string;
}

export interface AeCheckAllState {
  checked: boolean;
  indeterminate: boolean;
  checkedCount: number;
  totalCount: number;
}

export type AeFormSnapshotValue = string | boolean | number | readonly string[];
export type AeFormSnapshot = Record<string, AeFormSnapshotValue>;

export interface AeDirtyDiff {
  dirty: boolean;
  count: number;
  changedKeys: string[];
}

let uniqueIdSeq = 0;

export function createUniqueId(prefix = "ae"): string {
  uniqueIdSeq += 1;
  return `${prefix}-${uniqueIdSeq}`;
}

export function formatCharacterCount(
  value: string,
  max?: number,
  locale?: string | null,
): AeCharacterCount {
  const count = [...value].length;
  const resolvedLocale = normalizeLocale(locale);
  const nf = (n: number) => n.toLocaleString(resolvedLocale);

  if (max === undefined || !Number.isFinite(max) || max <= 0) {
    return {
      count,
      over: false,
      label: nf(count),
    };
  }

  const remaining = max - count;
  const over = count > max;
  return {
    count,
    max,
    remaining,
    over,
    label: over ? `${nf(count - max)} over` : `${nf(count)} / ${nf(max)}`,
  };
}

export function computeCheckAllState(items: readonly boolean[]): AeCheckAllState {
  const totalCount = items.length;
  let checkedCount = 0;
  for (const item of items) {
    if (item) {
      checkedCount += 1;
    }
  }
  return {
    checked: totalCount > 0 && checkedCount === totalCount,
    indeterminate: checkedCount > 0 && checkedCount < totalCount,
    checkedCount,
    totalCount,
  };
}

export function getNextCheckAllValue(state: AeCheckAllState): boolean {
  return !state.checked;
}

export function computeRangePercent(value: number, min = 0, max = 100): number {
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) {
    return 0;
  }
  return clamp(((value - min) / span) * 100, 0, 100);
}

export function formatRangeValue(value: number, unit?: string): string {
  const trimmed = unit?.trim();
  if (!trimmed) {
    return String(value);
  }
  if (trimmed === "%") {
    return `${value}%`;
  }
  return `${value} ${trimmed}`;
}

function valuesEqual(
  a: AeFormSnapshotValue | undefined,
  b: AeFormSnapshotValue | undefined,
): boolean {
  if (a === b) {
    return true;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) {
        return false;
      }
    }
    return true;
  }
  return false;
}

export function diffFormSnapshots(initial: AeFormSnapshot, current: AeFormSnapshot): AeDirtyDiff {
  const keys = new Set<string>([...Object.keys(initial), ...Object.keys(current)]);
  const changedKeys: string[] = [];

  for (const key of keys) {
    if (!valuesEqual(initial[key], current[key])) {
      changedKeys.push(key);
    }
  }

  return {
    dirty: changedKeys.length > 0,
    count: changedKeys.length,
    changedKeys,
  };
}

export function formatUnsavedChanges(count: number, locale?: string | null): string {
  const resolvedLocale = normalizeLocale(locale);
  const formatted = count.toLocaleString(resolvedLocale);
  return `${formatted} unsaved ${count === 1 ? "change" : "changes"}`;
}
