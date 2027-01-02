<script lang="ts">
import type {
  AeIconName,
  AeSortDirection,
  AeSortState,
  AeTableReorderDetail,
} from "@applied-entropy/core";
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
  /** A function sets the class of each body cell; the header cell takes only a string. */
  cellClass?: string | ((row: T) => string | undefined);
  labelHidden?: boolean;
  width?: string;
  name?: boolean;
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
  alignTop?: boolean;
  fixed?: boolean;
  links?: boolean;
  rowHref?: (row: T) => string | undefined;
  rowTo?: (row: T) => AeLinkLocation | undefined;
  flush?: boolean;
  sticky?: boolean;
  stickyHeight?: string;
  stack?: boolean;
  /** Stacked rows name each value after its column. Turn it off where the values speak for themselves. */
  stackLabels?: boolean;
  selectable?: boolean;
  selectAllLabel?: string;
  rowSelectable?: (row: T) => boolean;
  hideBulk?: boolean;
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
  reorderable?: boolean;
  reorderLabel?: string;
  rowReorderLabel?: (row: T, index: number) => string;
  /** On phones, show only these rows of a long table until "Show all" is used. */
  rowAttention?: (row: T) => boolean;
  showAllLabel?: string;
}

export type { AeSortDirection, AeSortState, AeTableReorderDetail };
</script>

<script setup lang="ts" generic="T extends Record<string, unknown> = Record<string, unknown>">
import {
  AE_TABLE_ROW_CONTROL_SELECTOR,
  computeTableSelectionState,
  focusTableRow,
  formatBulkSelectionCount,
  formatTableReorderAnnouncement,
  formatTableShowAllAnnouncement,
  getNextSortDirection,
  getSortIconName,
  getTableDropEdge,
  getTableDropIndex,
  getTableSelectionGesture,
  isTableShortened,
  moveTableRow,
  resolveTableReorderKey,
  selectTableRowRange,
  sortTableRows,
} from "@applied-entropy/core";
import { computed, nextTick, ref, useId } from "vue";
import AeEmpty from "./AeEmpty.vue";
import AeIcon from "./AeIcon.vue";
import AeSkeleton from "./AeSkeleton.vue";
import { resolveLinkTarget, useLinkComponent } from "./composables/useLinkComponent.js";

const props = withDefaults(defineProps<AeTableProps<T>>(), {
  stackLabels: true,
  rowKey: undefined,
  caption: undefined,
  label: undefined,
  rowHref: undefined,
  rowTo: undefined,
  stickyHeight: undefined,
  selectAllLabel: "Select all rows",
  rowSelectLabel: undefined,
  rowSelectable: undefined,
  bulkLabel: "Bulk actions",
  loadingRows: 3,
  loadingLabel: "Loading",
  emptyTitle: "No items",
  emptyText: undefined,
  emptyIcon: undefined,
  actionsLabel: "Actions",
  locale: undefined,
  reorderLabel: "Reorder",
  rowReorderLabel: undefined,
  rowAttention: undefined,
  showAllLabel: undefined,
});

const sortColumn = defineModel<string>("sortColumn", { default: "" });
const sortDirection = defineModel<AeSortDirection>("sortDirection", { default: "none" });
const selectedKeys = defineModel<string[]>("selectedKeys", { default: () => [] });

const emit = defineEmits<{
  sort: [state: AeSortState];
  "row-click": [row: T, index: number];
  reorder: [detail: AeTableReorderDetail];
}>();

const linkComponent = useLinkComponent();

const dataColumns = computed(
  () => props.columns.length + (props.reorderable ? 1 : 0) + (props.selectable ? 1 : 0),
);

const regionLabel = computed(() => props.label ?? props.caption);

const tableClasses = computed(() => ({
  "ae-table--compact": props.compact,
  "ae-table--hover": props.hover,
  "ae-table--bordered": props.bordered,
  "ae-table--top": props.alignTop,
  "ae-table--fixed": props.fixed,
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

function isSelectable(row: T): boolean {
  return props.rowSelectable?.(row) ?? true;
}

const selectableKeys = computed(() =>
  allRowKeys.value.filter((_key, index) => isSelectable(displayRows.value[index]!)),
);

const selectionState = computed(() =>
  computeTableSelectionState(selectedSet.value, selectableKeys.value),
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
  const keys = selectableKeys.value;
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
    !selectableKeys.value.includes(key) ||
    (event.target as Element).closest(AE_TABLE_ROW_CONTROL_SELECTOR)
  ) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  selectRows(key, !selectedSet.value.has(key), gesture === "range");
}

function toggleAll(checked: boolean) {
  const pageSet = new Set(selectableKeys.value);
  const preserved = selectedKeys.value.filter((k) => !pageSet.has(k));
  selectedKeys.value = checked ? [...preserved, ...selectableKeys.value] : preserved;
}

function clearSelection() {
  selectedKeys.value = [];
}

function getRowName(row: T, index: number): string {
  const firstCol = props.columns[0];
  const labelVal = firstCol ? row[firstCol.key] : undefined;
  return labelVal !== undefined && labelVal !== null ? String(labelVal) : `row ${index + 1}`;
}

function getRowCheckLabel(row: T, index: number): string {
  return props.rowSelectLabel
    ? props.rowSelectLabel(row, index)
    : `Select ${getRowName(row, index)}`;
}

function getRowGripLabel(row: T, index: number): string {
  return props.rowReorderLabel
    ? props.rowReorderLabel(row, index)
    : `Move ${getRowName(row, index)}`;
}

const rootEl = ref<HTMLElement | null>(null);
const reorderAnnouncement = ref("");
const dragFrom = ref<number | null>(null);
const dragTo = ref<number | null>(null);

const tableId = useId();
const allShown = ref(false);
const showAllAnnouncement = ref("");

const shortened = computed(() => {
  const needsAttention = props.rowAttention;
  return (
    needsAttention !== undefined &&
    !allShown.value &&
    !props.reorderable &&
    !props.loading &&
    isTableShortened(props.rows.length, props.rows.filter((row) => needsAttention(row)).length)
  );
});

async function showAll() {
  const rows = Array.from(rootEl.value?.querySelectorAll<HTMLTableRowElement>("tbody tr") ?? []);
  const firstRevealed = rows.find((row) => row.getClientRects().length === 0) ?? rows[0];
  allShown.value = true;
  showAllAnnouncement.value = formatTableShowAllAnnouncement(props.rows.length);
  await nextTick();
  if (firstRevealed) {
    focusTableRow(firstRevealed);
  }
}

function getDropEdge(index: number): "before" | "after" | undefined {
  if (dragFrom.value === null || dragTo.value !== index) {
    return undefined;
  }
  return getTableDropEdge(dragFrom.value, index) ?? undefined;
}

async function moveRow(from: number, to: number) {
  if (to === from) {
    return;
  }
  const keys = displayRows.value.map((row, index) => getRowId(row, index));
  const row = displayRows.value[from]!;
  emit("reorder", { from, to, order: moveTableRow(keys, from, to) });
  reorderAnnouncement.value = formatTableReorderAnnouncement(
    getRowName(row, from),
    to,
    keys.length,
  );
  // Re-rendering moves the row and drops focus; keep it on the grip that moved.
  await nextTick();
  rootEl.value
    ?.querySelector<HTMLElement>(`tr[data-key="${CSS.escape(keys[from]!)}"] .ae-table__grip`)
    ?.focus();
}

function onGripKeydown(event: KeyboardEvent, index: number) {
  const to = resolveTableReorderKey(event.key, event.altKey, index, displayRows.value.length);
  if (to === null) {
    return;
  }
  event.preventDefault();
  void moveRow(index, to);
}

function onGripPointerdown(event: PointerEvent, from: number) {
  if (event.button !== 0) {
    return;
  }
  const grip = event.currentTarget as HTMLElement;
  const body = grip.closest("tbody")!;
  const midpoints = Array.from(body.rows).map((r) => {
    const box = r.getBoundingClientRect();
    return box.top + box.height / 2;
  });
  event.preventDefault();
  grip.focus();
  grip.setPointerCapture(event.pointerId);
  dragFrom.value = from;
  dragTo.value = from;

  const drag = new AbortController();
  grip.addEventListener(
    "pointermove",
    (move) => {
      dragTo.value = getTableDropIndex(midpoints, from, move.clientY);
    },
    { signal: drag.signal },
  );
  const end = (commit: boolean) => {
    drag.abort();
    const to = dragTo.value ?? from;
    dragFrom.value = null;
    dragTo.value = null;
    if (commit) {
      void moveRow(from, to);
    }
  };
  grip.addEventListener("pointerup", () => end(true), { signal: drag.signal });
  grip.addEventListener("pointercancel", () => end(false), { signal: drag.signal });
}

function getHeaderCellClass(column: AeTableColumn<T>) {
  return [
    column.numeric || column.align === "end" ? "ae-table__num" : undefined,
    column.hideNarrow ? "ae-hide-narrow" : undefined,
    column.truncate ? "ae-truncate" : undefined,
    column.name ? "ae-table__name" : undefined,
    typeof column.cellClass === "string" ? column.cellClass : undefined,
  ];
}

function getBodyCellClass(column: AeTableColumn<T>, row?: T) {
  return [
    column.numeric || column.align === "end" ? "ae-table__num" : undefined,
    column.wrap ? "ae-wrap" : undefined,
    column.truncate ? "ae-truncate" : undefined,
    column.hideNarrow ? "ae-hide-narrow" : undefined,
    typeof column.cellClass === "function" ? row && column.cellClass(row) : column.cellClass,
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
  <div ref="rootEl" class="ae-table-root">
    <div
      v-if="selectable && !hideBulk"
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
      <table
        :id="rowAttention ? tableId : undefined"
        class="ae-table"
        :class="tableClasses"
        :data-short="shortened ? '' : undefined"
        :aria-busy="loading ? 'true' : undefined"
      >
        <caption v-if="caption" class="ae-visually-hidden">
          {{
            caption
          }}
        </caption>
        <thead>
          <tr>
            <th v-if="reorderable" scope="col" class="ae-table__handle">
              <span class="ae-visually-hidden">{{ reorderLabel }}</span>
            </th>
            <th v-if="selectable" scope="col" class="ae-table__check">
              <label class="ae-check">
                <input
                  type="checkbox"
                  :aria-label="selectAllLabel"
                  :checked="selectionState.allSelected"
                  :indeterminate.prop="selectionState.indeterminate"
                  :disabled="rows.length > 0 && selectableKeys.length === 0"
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
              :style="column.width ? { width: column.width } : undefined"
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
              <span v-else-if="column.labelHidden" class="ae-visually-hidden">{{
                column.label
              }}</span>
              <template v-else>{{ column.label }}</template>
            </th>
            <th v-if="$slots.actions" scope="col" class="ae-table__actions">
              <span class="ae-visually-hidden">{{ actionsLabel }}</span>
            </th>
          </tr>
        </thead>

        <tbody v-if="loading">
          <tr v-for="n in loadingRows" :key="`skeleton-${n}`">
            <td v-if="reorderable" class="ae-table__handle" />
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
            <td v-if="$slots.actions" class="ae-table__actions">
              <AeSkeleton style="width: 24px; margin-left: auto" />
            </td>
          </tr>
        </tbody>

        <tbody v-else-if="displayRows.length === 0">
          <tr>
            <td class="ae-table__empty" :colspan="dataColumns + ($slots.actions ? 1 : 0)">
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
            :data-attention="rowAttention?.(row) ? '' : undefined"
            :data-key="reorderable ? getRowId(row, rowIndex) : undefined"
            :data-dragging="dragFrom === rowIndex ? '' : undefined"
            :data-drop="getDropEdge(rowIndex)"
            @mousedown="onRowMousedown"
            @click.capture="onRowClickCapture($event, getRowId(row, rowIndex))"
            @click="emit('row-click', row, rowIndex)"
          >
            <td v-if="reorderable" class="ae-table__handle" @click.stop>
              <button
                type="button"
                class="ae-table__grip"
                :aria-label="getRowGripLabel(row, rowIndex)"
                aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                @keydown="onGripKeydown($event, rowIndex)"
                @pointerdown="onGripPointerdown($event, rowIndex)"
              >
                <AeIcon name="grip-vertical" />
              </button>
            </td>
            <td v-if="selectable" class="ae-table__check" @click.stop>
              <label class="ae-check">
                <input
                  type="checkbox"
                  :aria-label="getRowCheckLabel(row, rowIndex)"
                  :checked="selectedSet.has(getRowId(row, rowIndex))"
                  :disabled="!isSelectable(row)"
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
              :class="getBodyCellClass(column, row)"
              :data-label="
                stack && stackLabels && !isRowHeaderCell(column, colIndex) && !column.labelHidden
                  ? column.label
                  : undefined
              "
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

            <td v-if="$slots.actions" class="ae-table__actions" @click.stop>
              <slot name="actions" :row="row" :index="rowIndex" />
            </td>
          </tr>
        </tbody>
      </table>

      <button
        v-if="shortened"
        type="button"
        class="ae-btn ae-btn--ghost ae-table__more"
        :aria-controls="tableId"
        @click="showAll"
      >
        {{ showAllLabel ?? `Show all ${rows.length} rows` }}
      </button>

      <p v-if="loading" class="ae-visually-hidden" role="status">{{ loadingLabel }}</p>
      <p v-if="reorderable" class="ae-visually-hidden" role="status">{{ reorderAnnouncement }}</p>
      <p v-if="rowAttention" class="ae-visually-hidden" role="status">{{ showAllAnnouncement }}</p>
    </div>
  </div>
</template>
