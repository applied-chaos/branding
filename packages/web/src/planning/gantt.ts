import { getDefaultLocale, type AeHandle } from "@applied-entropy/core";
import {
  buildGanttLayout,
  normalizeCategoryIndex,
  type AeGanttItem,
  type AeGanttLayout,
} from "@applied-entropy/core/planning";

export interface AeGanttOptions {
  items?: readonly AeGanttItem[];
  rangeStart?: string;
  rangeEnd?: string;
  today?: string;
  locale?: string;
}

export interface AeGanttHandle extends AeHandle<AeGanttOptions> {
  getLayout: () => AeGanttLayout;
}

const activeGantts = new WeakMap<HTMLElement, AeGanttHandle>();

function readItemsFromDom(root: HTMLElement): { rows: HTMLElement[]; items: AeGanttItem[] } {
  const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-gantt-item]"));
  const items: AeGanttItem[] = rows.map((row, idx) => ({
    id: row.dataset.id ?? `gantt-${idx + 1}`,
    label:
      row.querySelector<HTMLElement>(".ae-gantt__name")?.textContent?.trim() ?? `Row ${idx + 1}`,
    start: row.dataset.start ?? "",
    end: row.dataset.end,
    category: normalizeCategoryIndex(row.dataset.cat),
    milestone:
      row.dataset.milestone === "true" ||
      (row.hasAttribute("data-milestone") && row.dataset.milestone !== "false"),
    summary: row.dataset.summary,
  }));
  return { rows, items };
}

export function createGantt(element: HTMLElement, options: AeGanttOptions = {}): AeGanttHandle {
  const existing = activeGantts.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeGanttOptions = { ...options };
  let destroyed = false;
  let lastLayout: AeGanttLayout | null = null;

  const render = (): AeGanttLayout => {
    const doc = element.ownerDocument;
    const { rows: domRows, items: domItems } = readItemsFromDom(element);
    const items = current.items ?? domItems;
    const layout = buildGanttLayout({
      items,
      rangeStart: current.rangeStart ?? element.dataset.start,
      rangeEnd: current.rangeEnd ?? element.dataset.end,
      today: current.today ?? element.dataset.today,
      locale: current.locale ?? element.dataset.locale ?? getDefaultLocale(),
    });
    lastLayout = layout;

    element.style.setProperty("--ae-gantt-cols", String(Math.max(1, layout.ticks.length)));

    const headTrack = element.querySelector<HTMLElement>("[data-gantt-head-track]");
    if (headTrack) {
      const tickNodes = layout.ticks.map((tick) => {
        const span = doc.createElement("span");
        span.className = "ae-gantt__tick";
        span.style.left = `${tick.leftPct}%`;
        span.style.width = `${tick.widthPct}%`;
        span.textContent = tick.label;
        return span;
      });
      headTrack.replaceChildren(...tickNodes);
    }

    for (let i = 0; i < domRows.length; i += 1) {
      const domRow = domRows[i]!;
      const rowLayout = layout.rows[i];
      const track = domRow.querySelector<HTMLElement>(".ae-gantt__track");
      if (!track || !rowLayout) {
        continue;
      }

      const children: HTMLElement[] = [];

      if (rowLayout.milestone) {
        const diamond = doc.createElement("span");
        diamond.className = "ae-gantt__milestone";
        diamond.dataset.cat = String(rowLayout.category);
        diamond.style.left = `${rowLayout.leftPct}%`;
        diamond.title = rowLayout.summary;
        const sr = doc.createElement("span");
        sr.className = "ae-visually-hidden";
        sr.textContent = rowLayout.summary;
        diamond.append(sr);
        children.push(diamond);
      } else {
        const bar = doc.createElement("span");
        bar.className = "ae-gantt__bar";
        bar.dataset.cat = String(rowLayout.category);
        bar.style.left = `${rowLayout.leftPct}%`;
        bar.style.width = `${rowLayout.widthPct}%`;
        bar.title = rowLayout.summary;
        const sr = doc.createElement("span");
        sr.className = "ae-visually-hidden";
        sr.textContent = rowLayout.summary;
        bar.append(sr);
        children.push(bar);
      }

      if (layout.todayPct !== null) {
        const todayLine = doc.createElement("span");
        todayLine.className = "ae-gantt__today";
        todayLine.style.left = `${layout.todayPct}%`;
        todayLine.setAttribute("aria-hidden", "true");
        children.push(todayLine);
      }

      track.replaceChildren(...children);
    }

    return layout;
  };

  render();

  const handle: AeGanttHandle = {
    getLayout() {
      return lastLayout ?? render();
    },
    update(nextOptions?: Partial<AeGanttOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      render();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      activeGantts.delete(element);
    },
  };

  activeGantts.set(element, handle);
  return handle;
}
