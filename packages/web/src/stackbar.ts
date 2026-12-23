import {
  applyStackbarCapacity,
  bindStackbarGroup,
  highlightStackbarKeys,
  stackbarShares,
  syncStackbarTabStops,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeStackbarGroupHandle extends AeHandle {
  /** Keeps segments whose `data-key` is in `keys` at full strength in every bar; empty or omitted clears. */
  highlight: (keys?: Iterable<string> | null) => void;
}

const handles = new WeakMap<HTMLElement, AeStackbarGroupHandle>();

function buildSharesTable(list: HTMLElement): HTMLDetailsElement {
  const doc = list.ownerDocument;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = "") => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const header = (text: string, scope: string) => {
    const th = el("th", "", text);
    th.scope = scope;
    return th;
  };

  const { columns, rows } = stackbarShares(list);
  const label = list.dataset.aeStackbarTable || "View as table";
  const table = el("table", "ae-table ae-table--compact ae-table--stack");
  const head = el("tr");
  head.append(
    header(list.dataset.categoryLabel ?? "Name", "col"),
    ...columns.map((column) => header(column, "col")),
  );
  const thead = el("thead");
  thead.append(head);
  const tbody = el("tbody");
  for (const { name, shares } of rows) {
    const row = el("tr");
    row.append(
      header(name, "row"),
      ...shares.map((share, i) => {
        const cell = el("td", "", share ?? "–");
        cell.dataset.label = columns[i] ?? "";
        return cell;
      }),
    );
    tbody.append(row);
  }
  table.append(thead, tbody);

  const wrap = el("div", "ae-table-wrap");
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", label);
  wrap.tabIndex = 0;
  wrap.append(table);

  const details = el("details", "ae-stackbars__table");
  details.append(el("summary", "", label), wrap);
  return details;
}

export function createStackbarGroup(el: HTMLElement): AeStackbarGroupHandle {
  const existing = handles.get(el);
  if (existing) {
    return existing;
  }

  const tooltip = el.ownerDocument.createElement("span");
  tooltip.className = "ae-tooltip ae-stackbar__tooltip";
  el.append(tooltip);
  applyStackbarCapacity(el);
  const unbind = bindStackbarGroup(el, tooltip);

  const tables = new Map<HTMLElement, HTMLDetailsElement>();
  const drawTables = (): void => {
    for (const list of el.querySelectorAll<HTMLElement>(".ae-stackbars[data-ae-stackbar-table]")) {
      const next = buildSharesTable(list);
      const previous = tables.get(list);
      next.open = previous?.open ?? false;
      previous?.remove();
      list.after(next);
      tables.set(list, next);
    }
  };
  drawTables();

  const handle: AeStackbarGroupHandle = {
    highlight: (keys) => highlightStackbarKeys(el, keys),
    update: () => {
      applyStackbarCapacity(el);
      syncStackbarTabStops(el);
      drawTables();
    },
    destroy() {
      unbind();
      highlightStackbarKeys(el, null);
      tooltip.remove();
      tables.forEach((table) => table.remove());
      handles.delete(el);
    },
  };
  handles.set(el, handle);
  return handle;
}

export function initStackbarGroups(root: ParentNode, _context: AeInitContext): () => void {
  const created: AeStackbarGroupHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-stackbar-group]")) {
    if (!handles.has(el)) {
      markInitialized(el, "stackbar-group");
      created.push(createStackbarGroup(el));
    }
  }
  return () => {
    for (const handle of created) {
      handle.destroy();
    }
  };
}
