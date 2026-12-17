import {
  getRenameSelectionEnd,
  resolveTreeKeyAction,
  validateTreeNodeName,
  type AeFlatTreeItem,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeTreeSelectDetail {
  id: string;
  label: string;
  row: HTMLElement;
}

export interface AeTreeRenameDetail {
  id: string;
  oldLabel: string;
  newLabel: string;
  row: HTMLElement;
}

export interface AeTreeToggleDetail {
  id: string;
  expanded: boolean;
  row: HTMLElement;
}

export interface AeTreeOptions {
  renamable?: boolean;
  onSelect?: (detail: AeTreeSelectDetail) => void;
  onRename?: (detail: AeTreeRenameDetail) => void;
  onToggle?: (detail: AeTreeToggleDetail) => void;
}

export interface AeTreeHandle extends AeHandle<AeTreeOptions> {
  select: (row: HTMLElement) => void;
  rename: (row: HTMLElement) => void;
  getSelectedRow: () => HTMLElement | null;
}

const handledTreeEvents = new WeakSet<Event>();
const boundTreeRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function getRowId(row: HTMLElement, fallbackIndex: number): string {
  return row.dataset.aeTreeId ?? row.id ?? `ae-tree-row-${fallbackIndex}`;
}

function getRowLabel(row: HTMLElement): string {
  return row.querySelector<HTMLElement>(".ae-tree__name")?.textContent?.trim() ?? "";
}

function isRowVisible(tree: HTMLElement, row: HTMLElement): boolean {
  const start = row.matches("summary") ? row.parentElement?.parentElement : row.parentElement;
  let details = start?.closest("details") ?? null;
  while (details && tree.contains(details)) {
    if (!details.open) {
      return false;
    }
    details = details.parentElement?.closest("details") ?? null;
  }
  return true;
}

function getVisibleRows(tree: HTMLElement): HTMLElement[] {
  return Array.from(tree.querySelectorAll<HTMLElement>(".ae-tree__row")).filter((row) =>
    isRowVisible(tree, row),
  );
}

function buildFlatItems(
  tree: HTMLElement,
  rows: readonly HTMLElement[],
): {
  items: AeFlatTreeItem[];
  rowById: Map<string, HTMLElement>;
  idByRow: Map<HTMLElement, string>;
} {
  const rowById = new Map<string, HTMLElement>();
  const idByRow = new Map<HTMLElement, string>();

  rows.forEach((row, index) => {
    const id = getRowId(row, index);
    rowById.set(id, row);
    idByRow.set(row, id);
  });

  const items: AeFlatTreeItem[] = rows.map((row) => {
    const id = idByRow.get(row)!;
    const isFolder = row.matches("summary") && row.parentElement instanceof HTMLDetailsElement;
    const details = isFolder ? (row.parentElement as HTMLDetailsElement) : null;
    const parentStart = isFolder ? details?.parentElement : row.parentElement;
    const parentDetails = parentStart?.closest("details") ?? null;
    const parentSummary =
      parentDetails && tree.contains(parentDetails)
        ? parentDetails.querySelector<HTMLElement>(":scope > summary.ae-tree__row")
        : null;
    const parentId = parentSummary ? (idByRow.get(parentSummary) ?? null) : null;

    let depth = 0;
    let cursor = parentDetails;
    while (cursor && tree.contains(cursor)) {
      depth += 1;
      cursor = cursor.parentElement?.closest("details") ?? null;
    }

    return {
      id,
      label: getRowLabel(row),
      kind: isFolder ? "folder" : "file",
      depth,
      parentId,
      expanded: Boolean(details?.open),
      hasChildren: Boolean(details?.querySelector("ul > li")),
      disabled:
        row.getAttribute("aria-disabled") === "true" ||
        (row instanceof HTMLButtonElement && row.disabled),
    };
  });

  return { items, rowById, idByRow };
}

function isRenamable(tree: HTMLElement, row: HTMLElement, options: AeTreeOptions = {}): boolean {
  if (options.renamable === false) {
    return false;
  }
  if (tree.hasAttribute("data-ae-tree-readonly") || row.hasAttribute("data-ae-tree-readonly")) {
    return false;
  }
  if (
    row.getAttribute("aria-disabled") === "true" ||
    (row instanceof HTMLButtonElement && row.disabled)
  ) {
    return false;
  }
  return true;
}

function selectRow(tree: HTMLElement, row: HTMLElement, options: AeTreeOptions = {}): void {
  if (
    row.getAttribute("aria-disabled") === "true" ||
    (row instanceof HTMLButtonElement && row.disabled)
  ) {
    return;
  }
  for (const current of tree.querySelectorAll<HTMLElement>("[aria-current]")) {
    current.removeAttribute("aria-current");
  }
  row.setAttribute("aria-current", "true");

  const detail: AeTreeSelectDetail = {
    id: getRowId(row, 0),
    label: getRowLabel(row),
    row,
  };
  tree.dispatchEvent(new CustomEvent("ae:tree-select", { bubbles: true, detail }));
  options.onSelect?.(detail);
}

function startRename(tree: HTMLElement, row: HTMLElement, options: AeTreeOptions = {}): void {
  if (!isRenamable(tree, row, options)) {
    return;
  }
  const nameEl = row.querySelector<HTMLElement>(".ae-tree__name");
  if (!nameEl || row.querySelector("input.ae-tree__input")) {
    return;
  }

  const oldLabel = nameEl.textContent?.trim() ?? "";
  const doc = row.ownerDocument ?? document;
  const input = doc.createElement("input");
  input.className = "ae-tree__input";
  input.type = "text";
  input.setAttribute("aria-label", "Rename");
  input.value = oldLabel;
  input.spellcheck = false;

  const preserveClass = nameEl.className;
  nameEl.replaceWith(input);
  input.focus();
  input.setSelectionRange(0, getRenameSelectionEnd(oldLabel));

  let finished = false;
  const finish = (commit: boolean) => {
    if (finished) {
      return;
    }
    finished = true;

    const validation = commit ? validateTreeNodeName(input.value, oldLabel) : null;
    const nextLabel = validation?.valid ? validation.value : oldLabel;

    const span = doc.createElement("span");
    span.className = preserveClass;
    span.textContent = nextLabel;
    input.replaceWith(span);
    row.focus();

    if (validation?.valid) {
      const detail: AeTreeRenameDetail = {
        id: getRowId(row, 0),
        oldLabel,
        newLabel: nextLabel,
        row,
      };
      tree.dispatchEvent(new CustomEvent("ae:tree-rename", { bubbles: true, detail }));
      options.onRename?.(detail);
    }
  };

  input.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      finish(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      finish(false);
    }
  });
  input.addEventListener("keyup", (event) => event.stopPropagation());
  input.addEventListener("click", (event) => {
    event.stopPropagation();
    event.preventDefault();
  });
  input.addEventListener("blur", () => finish(true));
}

function handleTreeKeydown(
  tree: HTMLElement,
  row: HTMLElement,
  event: KeyboardEvent,
  options: AeTreeOptions = {},
): void {
  const rows = getVisibleRows(tree);
  const { items, rowById, idByRow } = buildFlatItems(tree, rows);
  const activeId = idByRow.get(row);
  if (!activeId) {
    return;
  }

  const action = resolveTreeKeyAction(items, activeId, event.key);
  if (action.type === "none") {
    return;
  }

  event.preventDefault();

  if (action.type === "focus") {
    rowById.get(action.id)?.focus();
    return;
  }
  if (action.type === "expand" || action.type === "collapse") {
    const targetRow = rowById.get(action.id);
    const details = targetRow?.parentElement;
    if (details instanceof HTMLDetailsElement) {
      const expanded = action.type === "expand";
      details.open = expanded;
      const detail: AeTreeToggleDetail = {
        id: action.id,
        expanded,
        row: targetRow!,
      };
      tree.dispatchEvent(new CustomEvent("ae:tree-toggle", { bubbles: true, detail }));
      options.onToggle?.(detail);
    }
    return;
  }
  if (action.type === "select") {
    const targetRow = rowById.get(action.id);
    if (targetRow) {
      selectRow(tree, targetRow, options);
    }
    return;
  }
  if (action.type === "rename") {
    const targetRow = rowById.get(action.id);
    if (targetRow) {
      selectRow(tree, targetRow, options);
      startRename(tree, targetRow, options);
    }
  }
}

export function createTree(tree: HTMLElement, options: AeTreeOptions = {}): AeTreeHandle {
  let current: AeTreeOptions = { ...options };
  const controller = new AbortController();

  tree.addEventListener(
    "click",
    (event) => {
      if (handledTreeEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element) || raw.closest("input")) {
        return;
      }
      const row = raw.closest<HTMLElement>(".ae-tree__row");
      if (!row || !tree.contains(row)) {
        return;
      }
      handledTreeEvents.add(event);
      selectRow(tree, row, current);
    },
    { signal: controller.signal },
  );

  tree.addEventListener(
    "dblclick",
    (event) => {
      if (handledTreeEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element) || raw.closest("input")) {
        return;
      }
      const row = raw.closest<HTMLElement>(".ae-tree__row");
      if (!row || !tree.contains(row)) {
        return;
      }
      handledTreeEvents.add(event);
      event.preventDefault();
      startRename(tree, row, current);
    },
    { signal: controller.signal },
  );

  tree.addEventListener(
    "keydown",
    (event) => {
      if (handledTreeEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof HTMLElement)) {
        return;
      }
      const row = raw.closest<HTMLElement>(".ae-tree__row");
      if (!row || raw !== row || !tree.contains(row)) {
        return;
      }
      handledTreeEvents.add(event);
      handleTreeKeydown(tree, row, event, current);
    },
    { signal: controller.signal },
  );

  return {
    select(row: HTMLElement) {
      selectRow(tree, row, current);
    },
    rename(row: HTMLElement) {
      startRename(tree, row, current);
    },
    getSelectedRow() {
      return tree.querySelector<HTMLElement>('.ae-tree__row[aria-current="true"]');
    },
    update(nextOptions?: Partial<AeTreeOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initTrees(root: ParentNode, _context: AeInitContext): () => void {
  for (const tree of queryAllMatching<HTMLElement>(root, "[data-ae-tree]")) {
    markInitialized(tree, "tree");
  }

  const target: EventTarget = root;
  const existing = boundTreeRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundTreeRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundTreeRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledTreeEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element) || raw.closest("input")) {
        return;
      }
      const row = raw.closest<HTMLElement>("[data-ae-tree] .ae-tree__row");
      const tree = row?.closest<HTMLElement>("[data-ae-tree]");
      if (!row || !tree) {
        return;
      }
      handledTreeEvents.add(event);
      selectRow(tree, row);
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "dblclick",
    (event) => {
      if (handledTreeEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof Element) || raw.closest("input")) {
        return;
      }
      const row = raw.closest<HTMLElement>("[data-ae-tree] .ae-tree__row");
      const tree = row?.closest<HTMLElement>("[data-ae-tree]");
      if (!row || !tree) {
        return;
      }
      handledTreeEvents.add(event);
      event.preventDefault();
      startRename(tree, row);
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "keydown",
    (event) => {
      if (!(event instanceof KeyboardEvent) || handledTreeEvents.has(event)) {
        return;
      }
      const raw = event.target;
      if (!(raw instanceof HTMLElement)) {
        return;
      }
      const row = raw.closest<HTMLElement>("[data-ae-tree] .ae-tree__row");
      const tree = row?.closest<HTMLElement>("[data-ae-tree]");
      if (!row || !tree || raw !== row) {
        return;
      }
      handledTreeEvents.add(event);
      handleTreeKeydown(tree, row, event);
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundTreeRoots.delete(target);
    }
  };
}
