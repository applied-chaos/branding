import { getNextRovingIndex } from "./rovingFocus.js";

const SCOPE = "svg, .ae-heat__grid";
const MARK = "[data-tip][tabindex]";
const HEATMAP_DAYS = 7;
const MIN_HEIGHT = 140;

export interface AeChartSize {
  width: number;
  height: number;
}

/** Drawing size for a chart shown `available` px wide, so its text renders at 1:1 instead of scaling. */
export function fitChartSize(available: number, base: AeChartSize): AeChartSize {
  const width = Math.max(1, Math.round(available));
  const height = Math.round((base.height * width) / base.width);
  return { width, height: Math.max(height, Math.min(base.height, MIN_HEIGHT)) };
}

function marksIn(scope: Element): Array<HTMLElement | SVGElement> {
  return [...scope.querySelectorAll<HTMLElement | SVGElement>(MARK)];
}

/** One tab stop per chart: the focused mark, else the one already holding it, else the first. */
export function syncChartTabStops(root: ParentNode): void {
  const scopes = new Set(
    [...root.querySelectorAll(MARK)].map((mark) => mark.closest(SCOPE)).filter((el) => el !== null),
  );
  for (const scope of scopes) {
    const marks = marksIn(scope);
    const stops = marks.filter((mark) => mark.tabIndex === 0);
    const focused = marks.find((mark) => mark === mark.ownerDocument.activeElement);
    const current = focused ?? (stops.length === 1 ? stops[0] : marks[0]);
    for (const mark of marks) {
      mark.tabIndex = mark === current ? 0 : -1;
    }
  }
}

/** Arrow keys, Home and End between the marks of the focused chart; heatmaps also move by week. */
export function moveChartFocus(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  const mark = event.target instanceof Element ? event.target.closest(MARK) : null;
  const scope = mark?.closest(SCOPE);
  if (!mark || !scope) {
    return;
  }
  const marks = marksIn(scope);
  const index = marks.findIndex((el) => el === mark);
  const { key } = event;
  let next: number | null;
  if (scope.matches(".ae-heat__grid") && (key === "ArrowLeft" || key === "ArrowRight")) {
    next = index + (key === "ArrowRight" ? HEATMAP_DAYS : -HEATMAP_DAYS);
  } else {
    const orientation = key === "ArrowUp" || key === "ArrowDown" ? "vertical" : "horizontal";
    next = getNextRovingIndex(index, marks.length, key, { orientation, loop: false });
  }
  if (next === null) {
    return;
  }
  event.preventDefault();
  const target = marks[next];
  if (target && target !== mark) {
    focusChartMark(target);
  }
}

export function focusChartMark(target: HTMLElement | SVGElement): void {
  const scope = target.closest(SCOPE);
  if (scope) {
    for (const mark of marksIn(scope)) {
      mark.tabIndex = mark === target ? 0 : -1;
    }
  }
  target.focus();
}
