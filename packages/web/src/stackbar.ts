import {
  applyStackbarCapacity,
  bindStackbarGroup,
  highlightStackbarKeys,
  syncStackbarTabStops,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeStackbarGroupHandle extends AeHandle {
  /** Keeps segments whose `data-key` is in `keys` at full strength in every bar; empty or omitted clears. */
  highlight: (keys?: Iterable<string> | null) => void;
}

const handles = new WeakMap<HTMLElement, AeStackbarGroupHandle>();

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

  const handle: AeStackbarGroupHandle = {
    highlight: (keys) => highlightStackbarKeys(el, keys),
    update: () => {
      applyStackbarCapacity(el);
      syncStackbarTabStops(el);
    },
    destroy() {
      unbind();
      highlightStackbarKeys(el, null);
      tooltip.remove();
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
