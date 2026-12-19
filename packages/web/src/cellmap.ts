import { bindCellmapTooltip, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeCellmapHandle extends AeHandle {
  /** Keeps cells whose `data-key` is in `keys` at full strength and dims the rest; empty or omitted clears. */
  highlight: (keys?: Iterable<string> | null) => void;
}

const handles = new WeakMap<HTMLElement, AeCellmapHandle>();

export function createCellmap(el: HTMLElement): AeCellmapHandle {
  const existing = handles.get(el);
  if (existing) {
    return existing;
  }

  const tooltip = el.ownerDocument.createElement("span");
  tooltip.className = "ae-tooltip ae-cellmap__tooltip";
  el.append(tooltip);
  const unbind = bindCellmapTooltip(el, tooltip);

  const highlight = (keys?: Iterable<string> | null): void => {
    const wanted = new Set(keys ?? []);
    el.toggleAttribute("data-highlight", wanted.size > 0);
    for (const cell of el.querySelectorAll<HTMLElement>(".ae-cellmap__cell")) {
      cell.toggleAttribute("data-highlighted", wanted.has(cell.dataset.key ?? ""));
    }
  };

  const handle: AeCellmapHandle = {
    highlight,
    update: () => {},
    destroy() {
      unbind();
      highlight(null);
      tooltip.remove();
      handles.delete(el);
    },
  };
  handles.set(el, handle);
  return handle;
}

export function initCellmaps(root: ParentNode, _context: AeInitContext): () => void {
  const created: AeCellmapHandle[] = [];
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-cellmap]")) {
    if (!handles.has(el)) {
      markInitialized(el, "cellmap");
      created.push(createCellmap(el));
    }
  }
  return () => {
    for (const handle of created) {
      handle.destroy();
    }
  };
}
