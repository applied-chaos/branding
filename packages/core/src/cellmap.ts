import { attachTooltipPositioning, type AeTooltipAnchorHandle } from "./positioning.js";

export type AeCellmapTone = 1 | 2 | 3 | 4 | 5 | 6 | "free" | "reserved";
export type AeCellmapLevel = 0 | 1 | 2 | 3 | 4;

export interface AeCellmapBlock {
  index: number;
  used: number;
  size: number;
  fill: number;
}

/** Maps a 0–1 fill to a level step; any use at all shows as at least level 1. */
export function cellmapLevel(fill: number): AeCellmapLevel {
  if (!(fill > 0)) {
    return 0;
  }
  return Math.min(4, Math.ceil(fill * 4)) as AeCellmapLevel;
}

export function countCellmapTones(
  cells: Iterable<{ tone?: AeCellmapTone; fill?: number }>,
): Map<AeCellmapTone, number> {
  const counts = new Map<AeCellmapTone, number>();
  for (const cell of cells) {
    if (cell.fill !== undefined && cell.tone === undefined) {
      continue;
    }
    const tone = cell.tone ?? "free";
    counts.set(tone, (counts.get(tone) ?? 0) + 1);
  }
  return counts;
}

/** Groups `total` items into `blocks` equal blocks and reports how full each is. */
export function summariseCellmapBlocks(
  used: Iterable<number>,
  total: number,
  blocks: number,
): AeCellmapBlock[] {
  const size = Math.ceil(total / blocks);
  const result = Array.from({ length: blocks }, (_, index) => ({
    index,
    used: 0,
    size: Math.max(0, Math.min(size, total - index * size)),
    fill: 0,
  }));
  for (const item of new Set(used)) {
    const block = result[Math.floor(item / size)];
    if (item >= 0 && item < total && block) {
      block.used += 1;
    }
  }
  for (const block of result) {
    block.fill = block.size > 0 ? block.used / block.size : 0;
  }
  return result;
}

/**
 * Shows one shared tooltip for whichever `.ae-cellmap__cell` is hovered or focused inside `root`.
 * The tooltip repeats the cell's own text, so it stays aria-hidden.
 */
export function bindCellmapTooltip(
  root: HTMLElement,
  tooltip: HTMLElement,
  onCell?: (cell: HTMLElement | null) => void,
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let anchor: AeTooltipAnchorHandle | null = null;
  let current: HTMLElement | null = null;

  tooltip.setAttribute("aria-hidden", "true");

  // Keeps the last position while the tooltip fades out; the next show re-anchors it.
  const hide = (): void => {
    tooltip.removeAttribute("data-open");
    if (current) {
      current = null;
      onCell?.(null);
    }
  };

  const show = (cell: HTMLElement): void => {
    if (cell === current) {
      return;
    }
    anchor?.destroy();
    current = cell;
    tooltip.textContent = cell.textContent?.trim() ?? "";
    tooltip.setAttribute("data-open", "");
    anchor = attachTooltipPositioning(cell, tooltip, { placement: "top", forceFallback: true });
    anchor.update();
    onCell?.(cell);
  };

  const cellFrom = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element ? target.closest<HTMLElement>(".ae-cellmap__cell") : null;

  const onOver = (event: Event): void => {
    const cell = cellFrom(event.target);
    if (cell && root.contains(cell)) {
      show(cell);
    } else {
      hide();
    }
  };

  root.addEventListener("pointerover", onOver, { signal });
  root.addEventListener("focusin", onOver, { signal });
  root.addEventListener("pointerleave", hide, { signal });
  root.addEventListener(
    "focusout",
    (event) => {
      if (!cellFrom((event as FocusEvent).relatedTarget)) {
        hide();
      }
    },
    { signal },
  );
  root.ownerDocument.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        hide();
      }
    },
    { signal },
  );

  return () => {
    controller.abort();
    hide();
    anchor?.destroy();
  };
}
