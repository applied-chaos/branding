import { attachTooltipPositioning, type AeTooltipAnchorHandle } from "./positioning.js";
import { getNextRovingIndex, isRovingKey } from "./rovingFocus.js";

export interface AeStackbarCapacity {
  used: number;
  over: boolean;
  /** Where capacity falls along the bar, 0–100; 100 unless over. */
  cap: number;
}

export interface AeStackbarHighlightDetail {
  key: string | null;
}

export interface AeStackbarGroupOptions {
  /** Replaces the default attribute toggling, e.g. to route through Vue state. */
  highlight?: (keys: string[]) => void;
  onActive?: (segment: HTMLElement | null) => void;
}

export function stackbarCapacity(values: Iterable<number>, total: number): AeStackbarCapacity {
  let used = 0;
  for (const value of values) {
    used += value;
  }
  const over = used > total;
  return { used, over, cap: over ? (total / used) * 100 : 100 };
}

const BAR = ".ae-stackbar";

function bars(root: HTMLElement): HTMLElement[] {
  const found = [...root.querySelectorAll<HTMLElement>(BAR)];
  return root.matches(BAR) ? [root, ...found] : found;
}

function keyedSegments(bar: Element): HTMLElement[] {
  return [...bar.querySelectorAll<HTMLElement>(":scope > [data-key]")];
}

function segmentFrom(root: HTMLElement, target: EventTarget | null): HTMLElement | null {
  const seg = target instanceof Element ? target.closest<HTMLElement>("[data-key]") : null;
  return seg?.parentElement?.matches(BAR) && root.contains(seg) ? seg : null;
}

/** Marks bars sized by `--ae-stackbar-total` whose segments add up to more than it. */
export function applyStackbarCapacity(root: HTMLElement): void {
  for (const bar of bars(root)) {
    const total = parseFloat(getComputedStyle(bar).getPropertyValue("--ae-stackbar-total"));
    if (Number.isNaN(total)) {
      continue;
    }
    const values = [...bar.querySelectorAll(":scope > :not(.ae-tooltip)")].map(
      (seg) => parseFloat(getComputedStyle(seg).getPropertyValue("--ae-stackbar-w")) || 0,
    );
    const { over, cap } = stackbarCapacity(values, total);
    bar.toggleAttribute("data-over", over);
    if (over) {
      bar.style.setProperty("--ae-stackbar-cap", `${cap}%`);
    } else {
      bar.style.removeProperty("--ae-stackbar-cap");
    }
  }
}

export interface AeStackbarShares {
  /** One per bar: the row's first cell, else the bar's aria-label. */
  columns: string[];
  /** One per segment key; `null` where a bar has no such segment. */
  rows: Array<{ name: string; shares: Array<string | null> }>;
}

/** Reads the keyed segments of a `.ae-stackbars` list, whose labels start "name · share". */
export function stackbarShares(list: HTMLElement): AeStackbarShares {
  const found = bars(list);
  const rows = new Map<string, AeStackbarShares["rows"][number]>();
  found.forEach((bar, column) => {
    for (const seg of keyedSegments(bar)) {
      const key = seg.dataset.key ?? "";
      const label = seg.getAttribute("aria-label") ?? key;
      const split = label.indexOf(" · ");
      const name = split < 0 ? key : label.slice(0, split);
      let row = rows.get(key);
      if (!row) {
        row = { name, shares: found.map(() => null) };
        rows.set(key, row);
      }
      row.shares[column] = split < 0 ? label : label.slice(split + 3);
    }
  });
  const columns = found.map((bar) => {
    const heading = bar.closest("li")?.firstElementChild;
    const text = heading === bar ? null : heading?.textContent?.trim();
    return text ?? bar.getAttribute("aria-label") ?? "";
  });
  return { columns, rows: [...rows.values()] };
}

/** Keeps segments whose `data-key` is in `keys` at full strength in every bar under `root`. */
export function highlightStackbarKeys(root: HTMLElement, keys?: Iterable<string> | null): void {
  const wanted = new Set(keys ?? []);
  for (const bar of bars(root)) {
    bar.toggleAttribute("data-highlight", wanted.size > 0);
    for (const seg of keyedSegments(bar)) {
      seg.toggleAttribute("data-highlighted", wanted.has(seg.dataset.key ?? ""));
    }
  }
}

/** One tab stop per bar: the first keyed segment unless another already holds it. */
export function syncStackbarTabStops(root: HTMLElement): void {
  for (const bar of bars(root)) {
    const segs = keyedSegments(bar);
    const current = segs.find((seg) => seg.tabIndex === 0) ?? segs[0];
    for (const seg of segs) {
      seg.tabIndex = seg === current ? 0 : -1;
    }
  }
}

/**
 * Hovering or focusing a keyed segment highlights that key in every bar under `root`, shows
 * `tooltip` with the segment's aria-label, and fires `ae:stackbar-highlight`. Arrow keys,
 * Home and End rove within a bar; Escape clears.
 */
export function bindStackbarGroup(
  root: HTMLElement,
  tooltip: HTMLElement,
  options: AeStackbarGroupOptions = {},
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const highlight = options.highlight ?? ((keys) => highlightStackbarKeys(root, keys));
  let anchor: AeTooltipAnchorHandle | null = null;
  let current: HTMLElement | null = null;

  tooltip.setAttribute("aria-hidden", "true");
  syncStackbarTabStops(root);

  const announce = (key: string | null): void => {
    root.dispatchEvent(
      new CustomEvent<AeStackbarHighlightDetail>("ae:stackbar-highlight", {
        bubbles: true,
        detail: { key },
      }),
    );
  };

  const clear = (): void => {
    tooltip.removeAttribute("data-open");
    if (!current) {
      return;
    }
    current = null;
    highlight([]);
    options.onActive?.(null);
    announce(null);
  };

  const activate = (seg: HTMLElement): void => {
    if (seg === current) {
      return;
    }
    const keyChanged = seg.dataset.key !== current?.dataset.key;
    anchor?.destroy();
    current = seg;
    highlight([seg.dataset.key ?? ""]);
    tooltip.textContent = seg.getAttribute("aria-label") ?? seg.textContent?.trim() ?? "";
    tooltip.setAttribute("data-open", "");
    anchor = attachTooltipPositioning(seg, tooltip, { placement: "top", forceFallback: true });
    anchor.update();
    options.onActive?.(seg);
    if (keyChanged) {
      announce(seg.dataset.key ?? null);
    }
  };

  const onOver = (event: Event): void => {
    const seg = segmentFrom(root, event.target);
    if (seg) {
      activate(seg);
    } else {
      clear();
    }
  };

  root.addEventListener("pointerover", onOver, { signal });
  root.addEventListener("focusin", onOver, { signal });
  root.addEventListener("pointerleave", clear, { signal });
  root.addEventListener(
    "focusout",
    (event) => {
      if (!segmentFrom(root, (event as FocusEvent).relatedTarget)) {
        clear();
      }
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      const seg = segmentFrom(root, event.target);
      if (!seg || !isRovingKey(event.key)) {
        return;
      }
      const segs = keyedSegments(seg.parentElement!);
      const next = segs[getNextRovingIndex(segs.indexOf(seg), segs.length, event.key) ?? -1];
      if (next) {
        event.preventDefault();
        seg.tabIndex = -1;
        next.tabIndex = 0;
        next.focus();
      }
    },
    { signal },
  );
  root.ownerDocument.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        clear();
      }
    },
    { signal },
  );

  return () => {
    controller.abort();
    clear();
    anchor?.destroy();
  };
}
