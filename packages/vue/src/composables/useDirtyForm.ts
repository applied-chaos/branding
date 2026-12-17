import {
  diffFormSnapshots,
  formatUnsavedChanges,
  type AeDirtyDiff,
  type AeFormSnapshot,
  type AeFormSnapshotValue,
} from "@applied-entropy/core";
import { computed, isRef, ref, type ComputedRef, type Ref } from "vue";

export interface UseDirtyFormOptions {
  locale?: string;
}

export interface UseDirtyFormReturn<T extends Record<string, unknown>> {
  values: Ref<T>;
  diff: ComputedRef<AeDirtyDiff>;
  dirty: ComputedRef<boolean>;
  dirtyCount: ComputedRef<number>;
  changedKeys: ComputedRef<string[]>;
  message: ComputedRef<string>;
  discard: () => void;
  commit: () => void;
  markClean: () => void;
}

function cloneRecord<T extends Record<string, unknown>>(obj: T): T {
  const copy: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    copy[key] = Array.isArray(val) ? [...val] : val;
  }
  return copy as T;
}

function toSnapshot(obj: Record<string, unknown>): AeFormSnapshot {
  const snapshot: AeFormSnapshot = {};
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === "string" || typeof val === "boolean" || typeof val === "number") {
      snapshot[key] = val;
    } else if (Array.isArray(val)) {
      snapshot[key] = val.map(String);
    } else if (val === null || val === undefined) {
      snapshot[key] = "";
    } else {
      snapshot[key] = String(val) as AeFormSnapshotValue;
    }
  }
  return snapshot;
}

export function useDirtyForm<T extends Record<string, unknown>>(
  source: Ref<T> | T,
  options: UseDirtyFormOptions = {},
): UseDirtyFormReturn<T> {
  const values = (isRef(source) ? source : ref(cloneRecord(source))) as Ref<T>;
  const baseline = ref<T>(cloneRecord(values.value)) as Ref<T>;

  const diff = computed<AeDirtyDiff>(() =>
    diffFormSnapshots(toSnapshot(baseline.value), toSnapshot(values.value)),
  );
  const dirty = computed(() => diff.value.dirty);
  const dirtyCount = computed(() => diff.value.count);
  const changedKeys = computed(() => diff.value.changedKeys);
  const message = computed(() => {
    const docLang =
      options.locale ??
      (typeof document !== "undefined" ? document.documentElement.lang : undefined);
    return formatUnsavedChanges(diff.value.count, docLang);
  });

  function discard(): void {
    const restored = cloneRecord(baseline.value);
    for (const key of Object.keys(values.value)) {
      if (!(key in restored)) {
        delete (values.value as Record<string, unknown>)[key];
      }
    }
    Object.assign(values.value, restored);
  }

  function commit(): void {
    baseline.value = cloneRecord(values.value);
  }

  return {
    values,
    diff,
    dirty,
    dirtyCount,
    changedKeys,
    message,
    discard,
    commit,
    markClean: commit,
  };
}
