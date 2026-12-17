import {
  computeCheckAllState,
  getNextCheckAllValue,
  type AeCheckAllState,
} from "@applied-entropy/core";
import { computed, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from "vue";

export interface UseCheckAllReturn<T> {
  state: ComputedRef<AeCheckAllState>;
  allChecked: ComputedRef<boolean>;
  indeterminate: ComputedRef<boolean>;
  isSelected: (item: T) => boolean;
  toggleItem: (item: T) => void;
  toggleAll: (next?: boolean) => void;
}

export function useCheckAll<T>(
  items: MaybeRefOrGetter<readonly T[]>,
  selected: Ref<T[]>,
): UseCheckAllReturn<T> {
  const state = computed<AeCheckAllState>(() => {
    const list = toValue(items);
    const chosen = new Set<T>(selected.value);
    return computeCheckAllState(list.map((item) => chosen.has(item)));
  });

  const allChecked = computed(() => state.value.checked);
  const indeterminate = computed(() => state.value.indeterminate);

  function isSelected(item: T): boolean {
    return selected.value.includes(item);
  }

  function toggleItem(item: T): void {
    const idx = selected.value.indexOf(item);
    if (idx >= 0) {
      selected.value = selected.value.filter((entry) => entry !== item);
    } else {
      selected.value = [...selected.value, item];
    }
  }

  function toggleAll(next?: boolean): void {
    const shouldCheck = next ?? getNextCheckAllValue(state.value);
    const list = toValue(items);
    selected.value = shouldCheck ? [...list] : [];
  }

  return {
    state,
    allChecked,
    indeterminate,
    isSelected,
    toggleItem,
    toggleAll,
  };
}
