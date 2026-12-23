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
  type AeHandle,
  type AeSortDirection,
  type AeSortState,
  type AeTableReorderDetail,
  type AeTableSelectionState,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { announce } from "./liveRegion.js";

export interface AeTableOptions {
  bulkBar?: HTMLElement | null;
  locale?: string;
  onSort?: (state: AeSortState & { columnIndex: number }) => void;
  onSelectionChange?: (state: AeTableSelectionState, selectedRows: HTMLTableRowElement[]) => void;
  onReorder?: (detail: AeTableReorderDetail) => void;
}

export interface AeTableHandle extends AeHandle<AeTableOptions> {
  sortBy: (columnIndex: number, direction?: "ascending" | "descending") => AeSortState | null;
  syncBulk: () => AeTableSelectionState;
  selectAll: (checked: boolean) => AeTableSelectionState;
  showAll: () => void;
  getSortState: () => AeSortState | null;
  getSelectionState: () => AeTableSelectionState;
}

const handledTableEvents = new WeakSet<Event>();
const boundTableRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();
const handledGestureEvents = new WeakSet<Event>();
const rangeAnchors = new WeakMap<HTMLTableElement, HTMLInputElement>();
const pendingRangeChecks = new WeakMap<HTMLTableElement, HTMLInputElement>();

function resolveLocale(table: HTMLTableElement, explicit?: string): string {
  return explicit ?? table.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang;
}

function resolveBulkBar(
  table: HTMLTableElement,
  explicit?: HTMLElement | null,
): HTMLElement | null {
  if (explicit !== undefined) {
    return explicit;
  }
  const barId = table.dataset.aeBulk;
  if (!barId) {
    return null;
  }
  return (table.ownerDocument ?? document).getElementById(barId);
}

function getHeaderCheckbox(table: HTMLTableElement): HTMLInputElement | null {
  return table.querySelector<HTMLInputElement>('thead input[type="checkbox"]');
}

function getRowCheckboxes(table: HTMLTableElement): HTMLInputElement[] {
  return Array.from(
    table.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]:not(:disabled)'),
  );
}

function applyRowSelection(
  table: HTMLTableElement,
  checkbox: HTMLInputElement,
  selected: boolean,
  extend: boolean,
): void {
  const boxes = getRowCheckboxes(table);
  const keys = boxes.map((_, index) => String(index));
  const anchor = rangeAnchors.get(table);
  const anchorIndex = extend && anchor ? boxes.indexOf(anchor) : -1;
  const next = selectTableRowRange(
    new Set(keys.filter((_, index) => boxes[index]!.checked)),
    keys,
    anchorIndex < 0 ? null : String(anchorIndex),
    String(boxes.indexOf(checkbox)),
    selected,
  );
  boxes.forEach((box, index) => {
    box.checked = next.has(String(index));
  });
  if (anchorIndex < 0) {
    rangeAnchors.set(table, checkbox);
  }
}

function bindSelectionGestures(
  target: EventTarget,
  signal: AbortSignal,
  resolveTable: (el: Element) => HTMLTableElement | null,
): void {
  const resolveRow = (event: Event) => {
    const el = event.target;
    if (!(el instanceof Element)) {
      return null;
    }
    const table = resolveTable(el);
    const row = el.closest<HTMLTableRowElement>("tbody tr");
    if (!table || !row || row.closest("table") !== table) {
      return null;
    }
    return { el, table, row };
  };
  const rowCheckbox = (row: HTMLTableRowElement) =>
    row.querySelector<HTMLInputElement>('.ae-table__check input[type="checkbox"]:not(:disabled)');

  target.addEventListener(
    "mousedown",
    (event) => {
      const hit = resolveRow(event);
      if (!hit || !(event as MouseEvent).shiftKey) {
        return;
      }
      // Shift-click would otherwise extend the text selection across rows.
      event.preventDefault();
      if (hit.el.closest(".ae-table__check")) {
        rowCheckbox(hit.row)?.focus({ preventScroll: true });
      }
    },
    { capture: true, signal },
  );

  target.addEventListener(
    "keydown",
    (event) => {
      const hit = resolveRow(event);
      const key = event as KeyboardEvent;
      if (hit && key.key === " " && key.shiftKey && hit.el instanceof HTMLInputElement) {
        pendingRangeChecks.set(hit.table, hit.el);
      }
    },
    { capture: true, signal },
  );

  target.addEventListener(
    "click",
    (event) => {
      if (handledGestureEvents.has(event)) {
        return;
      }
      const hit = resolveRow(event);
      if (!hit) {
        return;
      }
      handledGestureEvents.add(event);
      const { el, table, row } = hit;
      const mouse = event as MouseEvent;
      if (el instanceof HTMLInputElement && el.type === "checkbox") {
        const extend = mouse.shiftKey || pendingRangeChecks.get(table) === el;
        pendingRangeChecks.delete(table);
        applyRowSelection(table, el, el.checked, extend);
        return;
      }
      const control = el.closest(AE_TABLE_ROW_CONTROL_SELECTOR);
      if (control) {
        if (mouse.shiftKey && control instanceof HTMLLabelElement && control.control) {
          pendingRangeChecks.set(table, control.control as HTMLInputElement);
        }
        return;
      }
      const gesture = getTableSelectionGesture(mouse);
      const checkbox = rowCheckbox(row);
      if (!gesture || !checkbox) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      applyRowSelection(table, checkbox, !checkbox.checked, gesture === "range");
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    },
    { capture: true, signal },
  );
}

function getColumnKey(th: HTMLTableCellElement, index: number): string {
  return th.dataset.sortKey ?? th.textContent?.trim() ?? String(index);
}

function getCellSortValue(row: HTMLTableRowElement, colIndex: number): string {
  const cell = row.cells[colIndex];
  if (!cell) {
    return "";
  }
  return cell.dataset.sort ?? cell.textContent?.trim() ?? "";
}

function setSortIcon(th: HTMLTableCellElement, direction: AeSortDirection): void {
  const icon = th.querySelector<HTMLElement>(".ae-i");
  if (!icon) {
    return;
  }
  icon.className = `ae-i ae-i--sm ae-i-${getSortIconName(direction)}`;
}

function computeSelectionFromDom(table: HTMLTableElement): {
  state: AeTableSelectionState;
  selectedRows: HTMLTableRowElement[];
} {
  const checkboxes = getRowCheckboxes(table);
  const allKeys = checkboxes.map((_, index) => String(index));
  const selectedKeys = new Set<string>();
  const selectedRows: HTMLTableRowElement[] = [];

  checkboxes.forEach((checkbox, index) => {
    if (checkbox.checked) {
      selectedKeys.add(String(index));
      const row = checkbox.closest("tr");
      if (row instanceof HTMLTableRowElement) {
        selectedRows.push(row);
      }
    }
  });

  return {
    state: computeTableSelectionState(selectedKeys, allKeys),
    selectedRows,
  };
}

function syncTableBulkDom(
  table: HTMLTableElement,
  options: AeTableOptions = {},
): { state: AeTableSelectionState; selectedRows: HTMLTableRowElement[] } {
  const { state, selectedRows } = computeSelectionFromDom(table);
  const master = getHeaderCheckbox(table);
  if (master) {
    master.checked = state.allSelected;
    master.indeterminate = state.indeterminate;
  }

  const bar = resolveBulkBar(table, options.bulkBar);
  if (bar) {
    bar.hidden = !state.hasSelection;
    const countEl = bar.querySelector<HTMLElement>("[data-count]");
    if (countEl) {
      countEl.textContent = formatBulkSelectionCount(
        state.selectedCount,
        resolveLocale(table, options.locale),
      );
    }
  }

  return { state, selectedRows };
}

function applySortOnHeader(
  table: HTMLTableElement,
  th: HTMLTableCellElement,
  explicitDirection?: "ascending" | "descending",
  options: AeTableOptions = {},
): (AeSortState & { columnIndex: number }) | null {
  const colIndex = th.cellIndex;
  if (colIndex < 0) {
    return null;
  }

  const currentDir = (th.getAttribute("aria-sort") as AeSortDirection | null) ?? "none";
  const direction = explicitDirection ?? getNextSortDirection(currentDir);

  for (const header of table.querySelectorAll<HTMLTableCellElement>("th[aria-sort]")) {
    header.setAttribute("aria-sort", "none");
    setSortIcon(header, "none");
  }
  th.setAttribute("aria-sort", direction);
  setSortIcon(th, direction);

  const body = table.tBodies[0];
  const locale = resolveLocale(table, options.locale);
  if (body) {
    const sorted = sortTableRows(
      Array.from(body.rows),
      (row) => getCellSortValue(row, colIndex),
      direction,
      locale,
    );
    body.append(...sorted);
  }

  const column = getColumnKey(th, colIndex);
  const detail = { column, direction, columnIndex: colIndex };
  table.dispatchEvent(new CustomEvent("ae:sort", { bubbles: true, detail }));
  announce(`Sorted by ${column} ${direction}`, "polite");
  options.onSort?.(detail);
  return detail;
}

function getBodyRows(row: HTMLTableRowElement): HTMLTableRowElement[] {
  return Array.from((row.parentElement as HTMLTableSectionElement).rows);
}

function getRowLabel(row: HTMLTableRowElement): string {
  const cell = row.querySelector("th") ?? row.cells[1] ?? row;
  return cell.textContent?.trim() ?? "";
}

function moveRow(
  table: HTMLTableElement,
  row: HTMLTableRowElement,
  to: number,
  options: AeTableOptions = {},
): void {
  const rows = getBodyRows(row);
  const from = rows.indexOf(row);
  if (to === from) {
    return;
  }
  const keys = rows.map((r, index) => r.dataset.key ?? String(index));
  const others = rows.filter((r) => r !== row);
  row.parentElement?.insertBefore(row, others[to] ?? null);
  const detail: AeTableReorderDetail = { from, to, order: moveTableRow(keys, from, to) };
  table.dispatchEvent(new CustomEvent("ae:reorder", { bubbles: true, detail }));
  announce(formatTableReorderAnnouncement(getRowLabel(row), to, rows.length), "polite");
  options.onReorder?.(detail);
}

function getGrip(event: Event): { grip: HTMLElement; row: HTMLTableRowElement } | null {
  const raw = event.target;
  const grip = raw instanceof Element ? raw.closest<HTMLElement>("tbody .ae-table__grip") : null;
  const row = grip?.closest("tr");
  return grip && row ? { grip, row } : null;
}

function handleReorderKeydown(
  table: HTMLTableElement,
  event: KeyboardEvent,
  options: AeTableOptions = {},
): void {
  const hit = getGrip(event);
  if (!hit) {
    return;
  }
  const rows = getBodyRows(hit.row);
  const to = resolveTableReorderKey(event.key, event.altKey, rows.indexOf(hit.row), rows.length);
  if (to === null) {
    return;
  }
  event.preventDefault();
  moveRow(table, hit.row, to, options);
  // Moving the row drops focus; keep it on the grip that moved.
  hit.grip.focus();
}

function startReorderDrag(
  table: HTMLTableElement,
  event: PointerEvent,
  options: AeTableOptions = {},
): void {
  const hit = getGrip(event);
  if (!hit || event.button !== 0) {
    return;
  }
  const { grip, row } = hit;
  const rows = getBodyRows(row);
  const from = rows.indexOf(row);
  // ponytail: midpoints measured once, so scrolling mid-drag skews the target; re-measure on scroll if needed.
  const midpoints = rows.map((r) => {
    const box = r.getBoundingClientRect();
    return box.top + box.height / 2;
  });
  event.preventDefault();
  grip.focus();
  grip.setPointerCapture(event.pointerId);
  row.setAttribute("data-dragging", "");

  let to = from;
  let marked: HTMLTableRowElement | undefined;
  const drag = new AbortController();
  grip.addEventListener(
    "pointermove",
    (move) => {
      to = getTableDropIndex(midpoints, from, move.clientY);
      marked?.removeAttribute("data-drop");
      marked = undefined;
      const edge = getTableDropEdge(from, to);
      if (edge) {
        marked = rows[to];
        marked?.setAttribute("data-drop", edge);
      }
    },
    { signal: drag.signal },
  );
  const end = (commit: boolean) => {
    drag.abort();
    row.removeAttribute("data-dragging");
    marked?.removeAttribute("data-drop");
    if (commit) {
      moveRow(table, row, to, options);
      grip.focus();
    }
  };
  grip.addEventListener("pointerup", () => end(true), { signal: drag.signal });
  grip.addEventListener("pointercancel", () => end(false), { signal: drag.signal });
}

function readSortState(table: HTMLTableElement): AeSortState | null {
  const active = table.querySelector<HTMLTableCellElement>(
    'th[aria-sort="ascending"], th[aria-sort="descending"]',
  );
  if (!active) {
    return null;
  }
  const direction = active.getAttribute("aria-sort") as AeSortDirection;
  return {
    column: getColumnKey(active, active.cellIndex),
    direction,
  };
}

function getShowAllButton(table: HTMLTableElement): HTMLElement | null {
  return table.id
    ? table.ownerDocument.querySelector<HTMLElement>(
        `[data-ae-show-all][aria-controls="${CSS.escape(table.id)}"]`,
      )
    : null;
}

function getAllBodyRows(table: HTMLTableElement): HTMLTableRowElement[] {
  return Array.from(table.tBodies).flatMap((body) => Array.from(body.rows));
}

function setTableShortened(table: HTMLTableElement, shortened: boolean): void {
  table.toggleAttribute("data-short", shortened);
  const button = getShowAllButton(table);
  if (button) {
    button.hidden = !shortened;
  }
}

function syncShortTable(table: HTMLTableElement): void {
  const rows = getAllBodyRows(table);
  setTableShortened(
    table,
    table.hasAttribute("data-ae-short") &&
      !table.hasAttribute("data-ae-reorder") &&
      getShowAllButton(table) !== null &&
      isTableShortened(
        rows.length,
        rows.filter((row) => row.hasAttribute("data-attention")).length,
      ),
  );
}

function showAllRows(table: HTMLTableElement): void {
  // Dropping the opt-in keeps a later init from shortening the table again.
  table.removeAttribute("data-ae-short");
  setTableShortened(table, false);
}

function bindShortTable(table: HTMLTableElement, signal: AbortSignal): void {
  if (!table.hasAttribute("data-ae-short")) {
    return;
  }
  syncShortTable(table);
  getShowAllButton(table)?.addEventListener(
    "click",
    () => {
      if (!table.hasAttribute("data-short")) {
        return;
      }
      const rows = getAllBodyRows(table);
      const firstRevealed = rows.find((row) => row.getClientRects().length === 0) ?? rows[0];
      showAllRows(table);
      if (firstRevealed) {
        focusTableRow(firstRevealed);
      }
      announce(formatTableShowAllAnnouncement(rows.length), "polite");
    },
    { signal },
  );
  signal.addEventListener("abort", () => setTableShortened(table, false), { once: true });
}

export function createTable(table: HTMLTableElement, options: AeTableOptions = {}): AeTableHandle {
  let current: AeTableOptions = { ...options };
  const controller = new AbortController();

  const syncBulk = (): AeTableSelectionState => syncTableBulkDom(table, current).state;

  const selectAll = (checked: boolean): AeTableSelectionState => {
    for (const checkbox of getRowCheckboxes(table)) {
      checkbox.checked = checked;
    }
    const { state, selectedRows } = syncTableBulkDom(table, current);
    table.dispatchEvent(new CustomEvent("ae:selection-change", { bubbles: true, detail: state }));
    current.onSelectionChange?.(state, selectedRows);
    return state;
  };

  const sortBy = (
    columnIndex: number,
    direction?: "ascending" | "descending",
  ): AeSortState | null => {
    const headerRow = table.tHead?.rows[0];
    const th = headerRow?.cells[columnIndex];
    if (!(th instanceof HTMLTableCellElement)) {
      return null;
    }
    return applySortOnHeader(table, th, direction, current);
  };

  table.addEventListener(
    "click",
    (event) => {
      if (handledTableEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element)) {
        return;
      }
      const sortBtn = raw.closest<HTMLElement>("th[aria-sort] .ae-table__sort");
      if (!sortBtn || sortBtn.closest("table") !== table) {
        return;
      }
      const th = sortBtn.closest<HTMLTableCellElement>("th");
      if (!th) {
        return;
      }
      handledTableEvents.add(event);
      applySortOnHeader(table, th, undefined, current);
    },
    { signal: controller.signal },
  );

  bindSelectionGestures(table, controller.signal, (el) =>
    el.closest("table") === table ? table : null,
  );

  table.addEventListener(
    "change",
    (event) => {
      if (handledTableEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof HTMLInputElement) || raw.type !== "checkbox") {
        return;
      }
      if (raw.closest("table") !== table) {
        return;
      }
      handledTableEvents.add(event);
      if (raw.closest("thead")) {
        selectAll(raw.checked);
      } else {
        const { state, selectedRows } = syncTableBulkDom(table, current);
        table.dispatchEvent(
          new CustomEvent("ae:selection-change", { bubbles: true, detail: state }),
        );
        current.onSelectionChange?.(state, selectedRows);
      }
    },
    { signal: controller.signal },
  );

  table.addEventListener(
    "keydown",
    (event) => {
      if (!handledTableEvents.has(event)) {
        handledTableEvents.add(event);
        handleReorderKeydown(table, event, current);
      }
    },
    { signal: controller.signal },
  );

  table.addEventListener(
    "pointerdown",
    (event) => {
      if (!handledTableEvents.has(event)) {
        handledTableEvents.add(event);
        startReorderDrag(table, event, current);
      }
    },
    { signal: controller.signal },
  );

  syncBulk();
  bindShortTable(table, controller.signal);

  return {
    sortBy,
    syncBulk,
    selectAll,
    showAll: () => showAllRows(table),
    getSortState: () => readSortState(table),
    getSelectionState: () => computeSelectionFromDom(table).state,
    update(nextOptions?: Partial<AeTableOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      syncBulk();
      if (table.hasAttribute("data-ae-short")) {
        syncShortTable(table);
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initTables(root: ParentNode, _context: AeInitContext): () => void {
  for (const table of queryAllMatching<HTMLTableElement>(root, "table[data-ae-sortable]")) {
    markInitialized(table, "table-sort");
  }
  for (const table of queryAllMatching<HTMLTableElement>(root, "table[data-ae-bulk]")) {
    markInitialized(table, "table-bulk");
    syncTableBulkDom(table);
  }
  for (const table of queryAllMatching<HTMLTableElement>(root, "table[data-ae-reorder]")) {
    markInitialized(table, "table-reorder");
  }
  const shortTables = new AbortController();
  for (const table of queryAllMatching<HTMLTableElement>(root, "table[data-ae-short]")) {
    markInitialized(table, "table-short");
    bindShortTable(table, shortTables.signal);
  }

  const target: EventTarget = root;
  const existing = boundTableRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      shortTables.abort();
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundTableRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundTableRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledTableEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element)) {
        return;
      }
      const sortBtn = raw.closest<HTMLElement>(
        "table[data-ae-sortable] th[aria-sort] .ae-table__sort",
      );
      if (!sortBtn) {
        return;
      }
      const th = sortBtn.closest<HTMLTableCellElement>("th");
      const table = sortBtn.closest<HTMLTableElement>("table[data-ae-sortable]");
      if (!th || !table) {
        return;
      }
      handledTableEvents.add(event);
      applySortOnHeader(table, th);
    },
    { signal: controller.signal },
  );

  bindSelectionGestures(target, controller.signal, (el) =>
    el.closest<HTMLTableElement>("table[data-ae-bulk]"),
  );

  target.addEventListener(
    "change",
    (event) => {
      if (handledTableEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof HTMLInputElement) || raw.type !== "checkbox") {
        return;
      }
      const table = raw.closest<HTMLTableElement>("table[data-ae-bulk]");
      if (!table) {
        return;
      }
      handledTableEvents.add(event);
      if (raw.closest("thead")) {
        for (const checkbox of getRowCheckboxes(table)) {
          checkbox.checked = raw.checked;
        }
      }
      const { state } = syncTableBulkDom(table);
      table.dispatchEvent(new CustomEvent("ae:selection-change", { bubbles: true, detail: state }));
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "keydown",
    (event) => {
      const table = getReorderTable(event);
      if (table) {
        handledTableEvents.add(event);
        handleReorderKeydown(table, event as KeyboardEvent);
      }
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "pointerdown",
    (event) => {
      const table = getReorderTable(event);
      if (table) {
        handledTableEvents.add(event);
        startReorderDrag(table, event as PointerEvent);
      }
    },
    { signal: controller.signal },
  );

  return () => {
    shortTables.abort();
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundTableRoots.delete(target);
    }
  };
}

function getReorderTable(event: Event): HTMLTableElement | null {
  if (handledTableEvents.has(event) || !(event.target instanceof Element)) {
    return null;
  }
  return event.target.closest<HTMLTableElement>("table[data-ae-reorder]");
}
