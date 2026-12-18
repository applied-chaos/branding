<script lang="ts">
import type { AeIconName, AeSortDirection, AeSortState } from "@applied-entropy/core";
import type { AeLinkLocation } from "./composables/useLinkComponent.js";

export interface AeTableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  numeric?: boolean;
  sortable?: boolean;
  sortValue?: (row: T) => unknown;
  rowHeader?: boolean;
  wrap?: boolean;
  truncate?: boolean;
  hideNarrow?: boolean;
  align?: "start" | "end";
  cellClass?: string;
}

export interface AeTableProps<T = Record<string, unknown>> {
  columns: readonly AeTableColumn<T>[];
  rows: readonly T[];
  rowKey?: keyof T | ((row: T, index: number) => string);
  caption?: string;
  label?: string;
  compact?: boolean;
  hover?: boolean;
  bordered?: boolean;
  links?: boolean;
  rowHref?: (row: T) => string | undefined;
  rowTo?: (row: T) => AeLinkLocation | undefined;
  flush?: boolean;
  sticky?: boolean;
  stickyHeight?: string;
  stack?: boolean;
  selectable?: boolean;
  selectAllLabel?: string;
  rowSelectLabel?: (row: T, index: number) => string;
  bulkLabel?: string;
  loading?: boolean;
  loadingRows?: number;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyText?: string;
  emptyIcon?: AeIconName;
  actionsLabel?: string;
  locale?: string;
  manualSort?: boolean;
}

export type { AeSortDirection, AeSortState };
</script>

<script setup lang="ts" generic="T extends Record<string, unknown> = Record<string, unknown>">
import {
  AE_TABLE_ROW_CONTROL_SELECTOR,
  computeTableSelectionState,
  formatBulkSelectionCount,
  getNextSortDirection,
  getSortIconName,
  getTableSelectionGesture,
  selectTableRowRange,
  sortTableRows,
} from "@applied-entropy/core";
import { computed, useSlots } from "vue";
import AeEmpty from "./AeEmpty.vue";
import AeIcon from "./AeIcon.vue";
import AeSkeleton from "./AeSkeleton.vue";
import { resolveLinkTarget, useLinkComponent } from "./composables/useLinkComponent.js";

const props = withDefaults(defineProps<AeTableProps<T>>(), {
  rowKey: undefined,
  caption: undefined,
  label: undefined,
  rowHref: undefined,
  rowTo: undefined,
  stickyHeight: undefined,
  selectAllLabel: "Select all rows",
  rowSelectLabel: undefined,
  bulkLabel: "Bulk actions",
  loadingRows: 3,
  loadingLabel: "Loading",
  emptyTitle: "No items",
  emptyText: undefined,
  emptyIcon: undefined,
  actionsLabel: "Actions",
  locale: undefined,
});

const sortColumn = defineModel<string>("sortColumn", { default: "" });
const sortDirection = defineModel<AeSortDirection>("sortDirection", { default: "none" });
const selectedKeys = defineModel<string[]>("selectedKeys", { default: () => [] });

const emit = defineEmits<{
  sort: [state: AeSortState];
  "row-click": [row: T, index: number];
}>();

const slots = useSlots();
const linkComponent = useLinkComponent();

const hasActions = computed(() => Boolean(slots.actions));

const totalColumns = computed(
  () => props.columns.length + (props.selectable ? 1 : 0) + (hasActions.value ? 1 : 0),
);

const regionLabel = computed(() => props.label ?? props.caption);

const tableClasses = computed(() => ({
  "ae-table--compact": props.compact,
  "ae-table--hover": props.hover,
  "ae-table--bordered": props.bordered,
  "ae-table--links": props.links,
  "ae-table--stack": props.stack,
}));

const wrapClasses = computed(() => ({
  "ae-table-wrap--flush": props.flush,
  "ae-table-wrap--sticky": props.sticky,
}));

const wrapStyle = computed(() =>
  props.sticky && props.stickyHeight ? { "--ae-table-height": props.stickyHeight } : undefined,
);

function getRowId(row: T, index: number): string {
  if (typeof props.rowKey === "function") {
    return props.rowKey(row, index);
  }
  if (props.rowKey !== undefined) {
    return String(row[props.rowKey]);
  }
  const candidate = row.id;
  if (typeof candidate === "string" || typeof candidate === "number") {
    return String(candidate);
  }
  return String(index);
}

function getColumnAriaSort(column: AeTableColumn<T>): AeSortDirection | undefined {
  if (!column.sortable) {
    return undefined;
  }
  return sortColumn.value === column.key ? sortDirection.value : "none";
}

function getColumnSortIcon(column: AeTableColumn<T>): AeIconName {
  const dir = getColumnAriaSort(column) ?? "none";
  return getSortIconName(dir);
}

function handleSort(column: AeTableColumn<T>) {
  if (!column.sortable) {
    return;
  }
  const currentDir: AeSortDirection =
    sortColumn.value === column.key ? sortDirection.value : "none";
  const nextDir = getNextSortDirection(currentDir);
  sortColumn.value = column.key;
  sortDirection.value = nextDir;
  emit("sort", { column: column.key, direction: nextDir });
}

const displayRows = computed<readonly T[]>(() => {
  if (props.manualSort || !sortColumn.value || sortDirection.value === "none") {
    return props.rows;
  }
  const col = props.columns.find((c) => c.key === sortColumn.value);
  if (!col) {
    return props.rows;
  }
  const getValue = col.sortValue ?? ((row: T) => row[col.key]);
  return sortTableRows(props.rows, getValue, sortDirection.value, props.locale);
});

const allRowKeys = computed(() => displayRows.value.map((row, index) => getRowId(row, index)));

const selectedSet = computed(() => new Set(selectedKeys.value));

const selectionState = computed(() =>
  computeTableSelectionState(selectedSet.value, allRowKeys.value),
);

const selectedRows = computed(() =>
  displayRows.value.filter((row, index) => selectedSet.value.has(getRowId(row, index))),
);

const formattedBulkCount = computed(() =>
  formatBulkSelectionCount(selectionState.value.selectedCount, props.locale),
);

let rangeAnchor: string | null = null;
let pendingRangeKey: string | null = null;

function selectRows(key: string, selected: boolean, extend: boolean) {
  const keys = allRowKeys.value;
  const anchor = extend && rangeAnchor !== null && keys.includes(rangeAnchor) ? rangeAnchor : null;
  selectedKeys.value = Array.from(
    selectTableRowRange(selectedSet.value, keys, anchor, key, selected),
  );
  if (anchor === null) {
    rangeAnchor = key;
  }
}

function onRowCheckClick(event: MouseEvent, key: string) {
  const extend = event.shiftKey || pendingRangeKey === key;
  pendingRangeKey = null;
  selectRows(key, (event.target as HTMLInputElement).checked, extend);
}

function onRowCheckKeydown(event: KeyboardEvent, key: string) {
  if (event.key === " " && event.shiftKey) {
    pendingRangeKey = key;
  }
}

function onRowMousedown(event: MouseEvent) {
  if (!props.selectable || !event.shiftKey) {
    return;
  }
  // Shift-click would otherwise extend the text selection across rows.
  event.preventDefault();
  const cell = (event.target as Element).closest(".ae-table__check");
  cell?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus({ preventScroll: true });
}

function onRowClickCapture(event: MouseEvent, key: string) {
  const gesture = getTableSelectionGesture(event);
  if (
    !props.selectable ||
    !gesture ||
    (event.target as Element).closest(AE_TABLE_ROW_CONTROL_SELECTOR)
  ) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  selectRows(key, !selectedSet.value.has(key), gesture === "range");
}

function toggleAll(checked: boolean) {
  if (checked) {
    const pageSet = new Set(allRowKeys.value);
    const preserved = selectedKeys.value.filter((k) => !pageSet.has(k));
    selectedKeys.value = [...preserved, ...allRowKeys.value];
  } else {
    const pageSet = new Set(allRowKeys.value);
    selectedKeys.value = selectedKeys.value.filter((k) => !pageSet.has(k));
  }
}

function clearSelection() {
  selectedKeys.value = [];
}

function getRowCheckLabel(row: T, index: number): string {
  if (props.rowSelectLabel) {
    return props.rowSelectLabel(row, index);
  }
  const firstCol = props.columns[0];
  const labelVal = firstCol ? row[firstCol.key] : undefined;
  return labelVal !== undefined && labelVal !== null
    ? `Select ${String(labelVal)}`
    : `Select row ${index + 1}`;
}

function getHeaderCellClass(column: AeTableColumn<T>) {
  return [
    column.numeric || column.align === "end" ? "ae-table__num" : undefined,
    column.hideNarrow ? "ae-hide-narrow" : undefined,
    column.truncate ? "ae-truncate" : undefined,
    column.cellClass,
  ];
}

function getBodyCellClass(column: AeTableColumn<T>) {
  return [
    column.numeric || column.align === "end" ? "ae-table__num" : undefined,
    column.wrap ? "ae-wrap" : undefined,
    column.truncate ? "ae-truncate" : undefined,
    column.hideNarrow ? "ae-hide-narrow" : undefined,
    column.cellClass,
  ];
}

function resolveRowLink(row: T) {
  const to = props.rowTo?.(row);
  const href = props.rowHref?.(row);
  if (to === undefined && href === undefined) {
    return null;
  }
  return resolveLinkTarget(
    linkComponent.value,
    {
      ...(to !== undefined ? { to } : {}),
      ...(href !== undefined ? { href } : {}),
    },
    "a",
  );
}

function isRowHeaderCell(column: AeTableColumn<T>, colIndex: number): boolean {
  if (column.rowHeader !== undefined) {
    return column.rowHeader;
  }
  return colIndex === 0 && !props.selectable;
}

function isLinkColumn(column: AeTableColumn<T>, colIndex: number): boolean {
  return Boolean(props.links && (column.rowHeader || colIndex === 0));
}
</script>

<template>
  <div class="ae-table-root">
    <div
      v-if="selectable"
      class="ae-table-bulk"
      role="region"
      :aria-label="bulkLabel"
      :hidden="!selectionState.hasSelection"
    >
      <span class="ae-table-bulk__count" aria-live="polite">{{ formattedBulkCount }}</span>
      <slot
        name="bulk"
        :selected-keys="selectedKeys"
        :selected-rows="selectedRows"
        :count="selectionState.selectedCount"
        :clear-selection="clearSelection"
      />
    </div>

    <div
      class="ae-table-wrap"
      :class="wrapClasses"
      :style="wrapStyle"
      :role="regionLabel ? 'region' : undefined"
      :aria-label="regionLabel"
      tabindex="0"
    >
      <table class="ae-table" :class="tableClasses" :aria-busy="loading ? 'true' : undefined">
        <caption v-if="caption" class="ae-visually-hidden">
          {{
            caption
          }}
        </caption>
        <thead>
          <tr>
            <th v-if="selectable" scope="col" class="ae-table__check">
              <label class="ae-check">
                <input
                  type="checkbox"
                  :aria-label="selectAllLabel"
                  :checked="selectionState.allSelected"
                  :indeterminate.prop="selectionState.indeterminate"
                  @change="toggleAll(($event.target as HTMLInputElement).checked)"
                />
              </label>
            </th>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :class="getHeaderCellClass(column)"
              :aria-sort="getColumnAriaSort(column)"
            >
              <button
                v-if="column.sortable"
                type="button"
                class="ae-table__sort"
                @click="handleSort(column)"
              >
                {{ column.label }}
                <AeIcon :name="getColumnSortIcon(column)" size="sm" />
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
            <th v-if="hasActions" scope="col">
              <span class="ae-visually-hidden">{{ actionsLabel }}</span>
            </th>
          </tr>
        </thead>

        <tbody v-if="loading">
          <tr v-for="n in loadingRows" :key="`skeleton-${n}`">
            <td v-if="selectable" class="ae-table__check">
              <AeSkeleton style="width: 18px" />
            </td>
            <component
              :is="isRowHeaderCell(column, colIndex) ? 'th' : 'td'"
              v-for="(column, colIndex) in columns"
              :key="column.key"
              :scope="isRowHeaderCell(column, colIndex) ? 'row' : undefined"
              :class="getBodyCellClass(column)"
            >
              <AeSkeleton
                :style="{
                  width: column.numeric ? '56px' : '84px',
                  marginLeft: column.numeric ? 'auto' : undefined,
                }"
              />
            </component>
            <td v-if="hasActions" class="ae-table__actions">
              <AeSkeleton style="width: 24px; margin-left: auto" />
            </td>
          </tr>
        </tbody>

        <tbody v-else-if="displayRows.length === 0">
          <tr>
            <td class="ae-table__empty" :colspan="totalColumns">
              <slot name="empty">
                <AeEmpty
                  variant="sm"
                  :title="emptyTitle"
                  :description="emptyText"
                  :icon="emptyIcon"
                />
              </slot>
            </td>
          </tr>
        </tbody>

        <tbody v-else>
          <tr
            v-for="(row, rowIndex) in displayRows"
            :key="getRowId(row, rowIndex)"
            :data-selected="selectedSet.has(getRowId(row, rowIndex)) ? '' : undefined"
            @mousedown="onRowMousedown"
            @click.capture="onRowClickCapture($event, getRowId(row, rowIndex))"
            @click="emit('row-click', row, rowIndex)"
          >
            <td v-if="selectable" class="ae-table__check" @click.stop>
              <label class="ae-check">
                <input
                  type="checkbox"
                  :aria-label="getRowCheckLabel(row, rowIndex)"
                  :checked="selectedSet.has(getRowId(row, rowIndex))"
                  @click="onRowCheckClick($event, getRowId(row, rowIndex))"
                  @keydown="onRowCheckKeydown($event, getRowId(row, rowIndex))"
                />
              </label>
            </td>

            <component
              :is="isRowHeaderCell(column, colIndex) ? 'th' : 'td'"
              v-for="(column, colIndex) in columns"
              :key="column.key"
              :scope="isRowHeaderCell(column, colIndex) ? 'row' : undefined"
              :class="getBodyCellClass(column)"
              :data-label="stack && !isRowHeaderCell(column, colIndex) ? column.label : undefined"
            >
              <slot
                v-if="$slots[`cell-${column.key}`]"
                :name="`cell-${column.key}`"
                :row="row"
                :column="column"
                :value="row[column.key]"
                :index="rowIndex"
              />
              <slot
                v-else-if="$slots.cell"
                name="cell"
                :row="row"
                :column="column"
                :value="row[column.key]"
                :index="rowIndex"
              />
              <template v-else-if="isLinkColumn(column, colIndex) && resolveRowLink(row)">
                <component
                  :is="resolveRowLink(row)!.component"
                  class="ae-table__link"
                  v-bind="resolveRowLink(row)!.attrs"
                >
                  {{ row[column.key] }}
                </component>
              </template>
              <template v-else>{{ row[column.key] }}</template>
            </component>

            <td v-if="hasActions" class="ae-table__actions" @click.stop>
              <slot name="actions" :row="row" :index="rowIndex" />
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="loading" class="ae-visually-hidden" role="status">{{ loadingLabel }}</p>
    </div>
  </div>
</template>
