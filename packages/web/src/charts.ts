import type { AeHandle } from "@applied-entropy/core";
import {
  AE_CHART_DEFAULT_EMPTY_TEXT,
  AE_CHART_DEFAULT_EMPTY_TITLE,
  AE_CHART_DEFAULT_GAP_LABEL,
  AE_CHART_DEFAULT_HEIGHT,
  AE_CHART_DEFAULT_WIDTH,
  AE_CHART_SKELETON_HEIGHTS,
  computeBarListChart,
  computeCartesianChart,
  computeChartTipPosition,
  computeDonutChart,
  computeHeatmapChart,
  fitChartSize,
  focusChartMark,
  moveChartFocus,
  parseTipString,
  resolveChartType,
  syncChartTabStops,
  type AeBarListLayout,
  type AeCartesianChartType,
  type AeCartesianChartLayout,
  type AeChartOptions,
  type AeChartTableData,
  type AeChartTooltipData,
  type AeDonutLayout,
  type AeHeatmapLayout,
} from "@applied-entropy/core/charts";

export type { AeChartOptions };

export type AeChartHandle = AeHandle<AeChartOptions>;

export interface AeInitChartsOptions {
  locale?: string;
  timeZone?: string;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | undefined> = {},
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined) {
      el.setAttribute(key, String(val));
    }
  }
  return el;
}

function htmlEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  textContent?: string,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (textContent !== undefined) {
    el.textContent = textContent;
  }
  return el;
}

function renderTipContents(tipEl: HTMLElement, tip: AeChartTooltipData): void {
  tipEl.replaceChildren();
  tipEl.append(htmlEl("div", "ae-chart-tip__title", tip.title));
  for (const row of tip.rows) {
    const rowEl = htmlEl("div", "ae-chart-tip__row");
    if (row.series) {
      rowEl.dataset.s = String(row.series);
    }
    rowEl.append(document.createTextNode(row.name), htmlEl("b", undefined, row.value));
    tipEl.append(rowEl);
  }
}

export function attachChartTooltips(root: ParentNode = document): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let tipEl: HTMLDivElement | null = null;
  let activeCursor: SVGLineElement | null = null;

  const ensureTip = (): HTMLDivElement => {
    if (!tipEl) {
      tipEl = htmlEl("div", "ae-chart-tip");
      tipEl.setAttribute("role", "tooltip");
    }
    if (!tipEl.isConnected) {
      document.body.append(tipEl);
    }
    return tipEl;
  };

  const hide = (): void => {
    tipEl?.removeAttribute("data-open");
    if (activeCursor) {
      activeCursor.style.opacity = "0";
      activeCursor = null;
    }
  };

  const show = (target: Element, clientX: number, clientY: number): void => {
    const raw = target.getAttribute("data-tip");
    if (!raw) {
      hide();
      return;
    }
    const tip = parseTipString(raw);
    const el = ensureTip();
    renderTipContents(el, tip);
    el.dataset.open = "";

    const pos = computeChartTipPosition(
      clientX,
      clientY,
      el.offsetWidth,
      el.offsetHeight,
      window.innerWidth,
      window.innerHeight,
    );
    el.style.translate = `${pos.x}px ${pos.y}px`;

    const svg = target.closest("svg");
    const nextCursor = svg?.querySelector<SVGLineElement>(".ae-chart__cursor") ?? null;
    if (activeCursor && activeCursor !== nextCursor) {
      activeCursor.style.opacity = "0";
    }
    activeCursor = nextCursor;
    const xVal = target.getAttribute("data-x");
    if (activeCursor && xVal) {
      activeCursor.setAttribute("x1", xVal);
      activeCursor.setAttribute("x2", xVal);
      activeCursor.style.opacity = "1";
    } else if (activeCursor) {
      activeCursor.style.opacity = "0";
    }
  };

  const findTipTarget = (eventTarget: EventTarget | null): Element | null => {
    if (!(eventTarget instanceof Element)) {
      return null;
    }
    const matched = eventTarget.closest("[data-tip]");
    if (!matched) {
      return null;
    }
    if (root instanceof Node && !root.contains(matched)) {
      return null;
    }
    return matched;
  };

  const eventRoot: EventTarget = root instanceof Node ? root : document;
  syncChartTabStops(root);
  eventRoot.addEventListener("keydown", (event) => moveChartFocus(event as KeyboardEvent), {
    signal,
  });

  eventRoot.addEventListener(
    "pointermove",
    (event) => {
      const pointer = event as PointerEvent;
      const target = findTipTarget(pointer.target);
      if (target) {
        show(target, pointer.clientX, pointer.clientY);
      } else {
        hide();
      }
    },
    { signal },
  );

  eventRoot.addEventListener("pointerleave", hide, { signal });

  eventRoot.addEventListener(
    "focusin",
    (event) => {
      const target = findTipTarget(event.target);
      if (!target) {
        return;
      }
      const rect = target.getBoundingClientRect();
      show(target, rect.left + rect.width / 2, rect.top);
    },
    { signal },
  );

  eventRoot.addEventListener(
    "focusout",
    (event) => {
      const focusEvent = event as FocusEvent;
      if (!findTipTarget(focusEvent.relatedTarget)) {
        hide();
      }
    },
    { signal },
  );

  document.addEventListener(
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
    tipEl?.remove();
    tipEl = null;
  };
}

function buildTableDisclosure(
  tableData: AeChartTableData,
  title: string,
  tableLabel = "View as table",
): HTMLDetailsElement {
  const details = htmlEl("details", "ae-chart__table");
  details.append(htmlEl("summary", undefined, tableLabel));

  const wrap = htmlEl("div", "ae-table-wrap");
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", `${title} data`);
  wrap.tabIndex = 0;

  const table = htmlEl("table", "ae-table ae-table--compact");
  const thead = htmlEl("thead");
  const headRow = htmlEl("tr");
  for (const header of tableData.headers) {
    const th = htmlEl("th", undefined, header);
    th.scope = "col";
    headRow.append(th);
  }
  thead.append(headRow);
  table.append(thead);

  const tbody = htmlEl("tbody");
  for (const row of tableData.rows) {
    const tr = htmlEl("tr");
    const rowHead = htmlEl("th", undefined, row.label);
    rowHead.scope = "row";
    tr.append(rowHead);
    for (const cell of row.cells) {
      tr.append(htmlEl("td", "ae-table__num", cell));
    }
    tbody.append(tr);
  }
  table.append(tbody);
  wrap.append(table);
  details.append(wrap);
  return details;
}

function buildSparkline(
  layout: AeCartesianChartLayout | null,
  width: number,
  height: number,
): SVGSVGElement {
  const svg = svgEl("svg", {
    class: "ae-chart__spark",
    viewBox: layout ? layout.viewBox : `0 0 ${width} ${height}`,
    preserveAspectRatio: "none",
    "aria-hidden": "true",
  });
  if (layout) {
    for (const line of layout.lines) {
      if (!line.path) continue;
      svg.append(
        svgEl("path", {
          class: "ae-chart__line",
          "data-s": line.seriesIndex || undefined,
          d: line.path,
        }),
      );
    }
  }
  return svg;
}

function buildCartesianFigure(
  layout: AeCartesianChartLayout,
  options: AeChartOptions,
): HTMLElement {
  const figure = htmlEl("figure", "ae-chart");
  const showLegend = options.legend ?? (layout.multi || layout.hasGaps);
  if (showLegend && layout.legend.length > 0) {
    const ul = htmlEl("ul", layout.isBar ? "ae-legend" : "ae-legend ae-legend--lines");
    ul.setAttribute("aria-label", options.legendLabel ?? "Series");
    for (const item of layout.legend) {
      const li = htmlEl("li", undefined, item.name);
      if (item.seriesIndex > 0) {
        li.dataset.s = String(item.seriesIndex);
      }
      ul.append(li);
    }
    if (layout.hasGaps) {
      const gapText = (options.gapLabel ?? AE_CHART_DEFAULT_GAP_LABEL).toLowerCase();
      ul.append(htmlEl("li", undefined, `Shaded: ${gapText}`));
    }
    figure.append(ul);
  }

  const plot = htmlEl("div", options.fit ? "ae-chart__plot ae-chart__plot--fit" : "ae-chart__plot");
  plot.append(buildCartesianSvg(layout, options));
  figure.append(plot);

  if (options.table) {
    figure.append(buildTableDisclosure(layout.table, options.title, options.tableLabel));
  }

  return figure;
}

function buildCartesianSvg(layout: AeCartesianChartLayout, options: AeChartOptions): SVGSVGElement {
  const svg = svgEl("svg", {
    viewBox: layout.viewBox,
    role: "graphics-document",
    "aria-label": options.title,
  });

  for (const tick of layout.yTicks) {
    svg.append(
      svgEl("line", {
        class: "ae-chart__grid",
        x1: layout.plot.left,
        x2: layout.plot.right,
        y1: tick.pos,
        y2: tick.pos,
      }),
    );
    const label = svgEl("text", {
      x: layout.plot.left,
      dx: -6,
      y: tick.pos,
      dy: 3,
      "text-anchor": "end",
    });
    label.textContent = tick.label;
    svg.append(label);
  }

  svg.append(
    svgEl("line", {
      class: "ae-chart__baseline",
      x1: layout.plot.left,
      x2: layout.plot.right,
      y1: layout.plot.bottom,
      y2: layout.plot.bottom,
    }),
  );

  for (const tick of layout.xTicks) {
    const label = svgEl("text", {
      x: tick.pos,
      y: layout.plot.bottom,
      dy: 16,
      "text-anchor": tick.anchor ?? "middle",
    });
    label.textContent = tick.label;
    svg.append(label);
  }

  if (layout.isBar) {
    const group = svgEl("g", { class: "ae-chart__bars" });
    for (const bar of layout.bars) {
      group.append(
        svgEl("path", {
          class: bar.isSegment ? "ae-chart__seg" : "ae-chart__bar",
          "data-s": bar.seriesIndex || undefined,
          d: bar.d,
          tabindex: 0,
          role: "graphics-symbol",
          "aria-label": bar.ariaLabel,
          "data-tip": bar.tipText,
        }),
      );
    }
    svg.append(group);
  } else {
    for (const line of layout.lines) {
      const ds = line.seriesIndex || undefined;
      if (line.areaPath) {
        svg.append(svgEl("path", { class: "ae-chart__area", "data-s": ds, d: line.areaPath }));
      }
      if (line.bandPath) {
        svg.append(svgEl("path", { class: "ae-chart__area", "data-s": ds, d: line.bandPath }));
      }
      if (line.path) {
        svg.append(svgEl("path", { class: "ae-chart__line", "data-s": ds, d: line.path }));
      }
      for (const dot of line.dots) {
        svg.append(
          svgEl("circle", {
            class: "ae-chart__dot",
            "data-s": ds,
            cx: dot.x,
            cy: dot.y,
            r: 3.5,
          }),
        );
      }
      if (line.endLabel) {
        const text = svgEl("text", {
          class: "ae-chart__name",
          x: line.endLabel.x,
          y: line.endLabel.y,
        });
        text.textContent = line.endLabel.text;
        svg.append(text);
      }
    }

    svg.append(
      svgEl("line", {
        class: "ae-chart__cursor",
        x1: 0,
        x2: 0,
        y1: layout.plot.top,
        y2: layout.plot.bottom,
      }),
    );

    for (const hit of layout.hits) {
      svg.append(
        svgEl("rect", {
          class: "ae-chart__hit",
          tabindex: 0,
          role: "graphics-symbol",
          "aria-label": hit.ariaLabel,
          x: hit.x,
          y: layout.plot.top,
          width: hit.w,
          height: layout.plot.height,
          "data-x": hit.xc,
          "data-tip": hit.tipText,
        }),
      );
    }
  }

  for (const gap of layout.gaps) {
    svg.append(
      svgEl("rect", {
        class: "ae-chart__area",
        x: gap.x,
        y: layout.plot.top,
        width: gap.w,
        height: layout.plot.height,
        "data-tip": gap.tipText,
      }),
    );
  }

  if (layout.peak) {
    const peakText = svgEl("text", {
      class: "ae-chart__value",
      x: layout.peak.x,
      y: layout.peak.y,
      "text-anchor": "middle",
    });
    peakText.textContent = layout.peak.text;
    svg.append(peakText);
  }

  return svg;
}

function buildBarListFigure(layout: AeBarListLayout, options: AeChartOptions): HTMLElement {
  const figure = htmlEl("figure", "ae-chart");
  const ul = htmlEl("ul", "ae-barlist");
  ul.setAttribute("aria-label", options.title);

  for (const item of layout.items) {
    const li = htmlEl("li");
    li.append(htmlEl("span", "ae-barlist__label", item.label));
    const track = htmlEl("span", "ae-barlist__track");
    track.setAttribute("aria-hidden", "true");
    const bar = htmlEl("i");
    bar.style.setProperty("--ae-barlist-value", String(item.percent));
    if (item.seriesIndex > 0) {
      bar.dataset.s = String(item.seriesIndex);
    }
    track.append(bar);
    li.append(track, htmlEl("span", "ae-barlist__value", item.displayValue));
    ul.append(li);
  }

  figure.append(ul);
  if (options.table) {
    figure.append(buildTableDisclosure(layout.table, options.title, options.tableLabel));
  }
  return figure;
}

function buildDonutFigure(layout: AeDonutLayout, options: AeChartOptions): HTMLElement {
  const figure = htmlEl("figure", "ae-chart");
  const donut = htmlEl("div", "ae-donut");
  const ring = htmlEl("div", "ae-donut__ring");
  const svg = svgEl("svg", {
    viewBox: "0 0 168 168",
    role: "graphics-document",
    "aria-label": `${options.title}, ${layout.totalLabel}`,
  });

  for (const seg of layout.segments) {
    svg.append(
      svgEl("circle", {
        class: "ae-donut__seg",
        "data-s": seg.seriesIndex,
        cx: 84,
        cy: 84,
        r: 75,
        pathLength: 100,
        "stroke-dasharray": seg.dashArray,
        "stroke-dashoffset": seg.dashOffset,
        tabindex: 0,
        role: "graphics-symbol",
        "aria-label": seg.ariaLabel,
        "data-tip": seg.tipText,
      }),
    );
  }
  ring.append(svg);

  const centre = htmlEl("div", "ae-donut__centre");
  centre.append(htmlEl("span", "ae-donut__total", layout.totalLabel));
  if (layout.caption) {
    centre.append(htmlEl("span", "ae-donut__caption", layout.caption));
  }
  ring.append(centre);
  donut.append(ring);

  if (options.legend !== false) {
    const ul = htmlEl("ul", "ae-legend ae-legend--list");
    ul.setAttribute("aria-label", options.legendLabel ?? options.title);
    for (const item of layout.legend) {
      const li = htmlEl("li");
      li.dataset.s = String(item.seriesIndex);
      li.append(
        document.createTextNode(item.name),
        htmlEl("span", "ae-legend__value", item.value ?? ""),
      );
      ul.append(li);
    }
    donut.append(ul);
  }

  figure.append(donut);
  if (options.table) {
    figure.append(buildTableDisclosure(layout.table, options.title, options.tableLabel));
  }
  return figure;
}

function buildHeatmapFigure(layout: AeHeatmapLayout, options: AeChartOptions): HTMLElement {
  const figure = htmlEl("figure", "ae-chart");
  const heat = htmlEl("div", "ae-heat");
  const scroll = htmlEl("div", "ae-heat__scroll");

  const months = htmlEl("div", "ae-heat__months");
  months.setAttribute("aria-hidden", "true");
  for (const month of layout.months) {
    const span = htmlEl("span", undefined, month.label);
    span.style.gridColumn = String(month.column);
    months.append(span);
  }
  scroll.append(months);

  const grid = htmlEl("div", "ae-heat__grid");
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", options.title);
  for (const cell of layout.cells) {
    const cellEl = htmlEl("div", "ae-heat__cell");
    cellEl.dataset.l = String(cell.level);
    cellEl.tabIndex = 0;
    cellEl.setAttribute("role", "button");
    cellEl.setAttribute("aria-label", cell.ariaLabel);
    cellEl.dataset.tip = cell.tipText;
    grid.append(cellEl);
  }
  scroll.append(grid);
  heat.append(scroll);

  const scale = htmlEl("div", "ae-heat__scale");
  scale.setAttribute("aria-hidden", "true");
  scale.append(htmlEl("span", undefined, layout.fewerLabel));
  for (let level = 0; level <= 4; level++) {
    const swatch = htmlEl("i");
    swatch.dataset.l = String(level);
    scale.append(swatch);
  }
  scale.append(htmlEl("span", undefined, layout.moreLabel));
  heat.append(scale);

  figure.append(heat);
  if (options.table) {
    figure.append(buildTableDisclosure(layout.table, options.title, options.tableLabel));
  }
  return figure;
}

function buildEmptyFigure(options: AeChartOptions): HTMLElement {
  const figure = htmlEl("figure", "ae-chart");
  const empty = htmlEl("div", "ae-chart-empty");
  empty.append(
    htmlEl("strong", undefined, options.emptyTitle ?? AE_CHART_DEFAULT_EMPTY_TITLE),
    htmlEl("span", undefined, options.emptyText ?? AE_CHART_DEFAULT_EMPTY_TEXT),
  );
  figure.append(empty);
  return figure;
}

function buildSkeletonFigure(options: AeChartOptions): HTMLElement {
  const figure = htmlEl("figure", "ae-chart");
  const skeleton = htmlEl("div", "ae-chart-skeleton");
  skeleton.setAttribute("role", "status");
  skeleton.setAttribute("aria-label", options.loadingLabel ?? "Loading chart");
  for (const h of AE_CHART_SKELETON_HEIGHTS) {
    const bar = htmlEl("div", "ae-skeleton");
    bar.style.setProperty("--ae-chart-skeleton-h", `${h}%`);
    skeleton.append(bar);
  }
  figure.append(skeleton);
  return figure;
}

function cartesianLayout(
  options: AeChartOptions,
  width = options.width ?? options.w,
  height = options.height ?? options.h,
): AeCartesianChartLayout | null {
  return computeCartesianChart({
    type: resolveChartType(options) as AeCartesianChartType,
    series: options.series ?? [],
    categories: options.categories,
    from: options.from,
    to: options.to,
    gaps: options.gaps,
    gapLabel: options.gapLabel,
    intY: options.intY,
    width,
    height,
    maxPoints: options.maxPoints,
    smooth: options.smooth,
    unit: options.unit,
    locale: options.locale,
    timeZone: options.timeZone,
    showEndDots: options.showEndDots,
    showEndLabels: options.showEndLabels,
    peakLabel: options.peakLabel,
    categoryLabel: options.categoryLabel,
  });
}

function renderChartNode(options: AeChartOptions): Element {
  const chartType = resolveChartType(options);
  const width = options.width ?? options.w;
  const height = options.height ?? options.h;

  if (options.loading && chartType !== "sparkline") {
    return buildSkeletonFigure(options);
  }

  if (chartType === "barlist") {
    const layout = computeBarListChart({
      items: options.items ?? [],
      max: options.max,
      unit: options.unit,
      locale: options.locale,
      categoryLabel: options.categoryLabel,
      valueLabel: options.valueLabel,
    });
    return layout ? buildBarListFigure(layout, options) : buildEmptyFigure(options);
  }

  if (chartType === "donut") {
    const layout = computeDonutChart({
      segments: options.segments ?? [],
      totalLabel: options.totalLabel,
      caption: options.caption,
      unit: options.unit,
      locale: options.locale,
      categoryLabel: options.categoryLabel,
      valueLabel: options.valueLabel,
    });
    return layout ? buildDonutFigure(layout, options) : buildEmptyFigure(options);
  }

  if (chartType === "heatmap") {
    const layout = computeHeatmapChart({
      cells: options.cells ?? [],
      valueLabel: options.valueLabel,
      unit: options.unit,
      locale: options.locale,
      timeZone: options.timeZone,
      thresholds: options.thresholds,
      fewerLabel: options.fewerLabel,
      moreLabel: options.moreLabel,
    });
    return layout ? buildHeatmapFigure(layout, options) : buildEmptyFigure(options);
  }

  const layout = cartesianLayout(options);

  if (chartType === "sparkline") {
    return buildSparkline(layout, width ?? 240, height ?? 40);
  }

  return layout ? buildCartesianFigure(layout, options) : buildEmptyFigure(options);
}

export function mountChart(el: HTMLElement, options: AeChartOptions): AeChartHandle {
  let destroyed = false;
  let currentOptions = options;
  let detachTooltips: (() => void) | null = null;

  const redrawToFit = (): void => {
    const plot = el.querySelector<HTMLElement>(":scope > figure > .ae-chart__plot");
    const svg = plot?.querySelector("svg");
    const available = svg?.getBoundingClientRect().width ?? 0;
    if (!plot || !svg || available === 0) {
      return;
    }
    const { width, height } = fitChartSize(available, {
      width: currentOptions.width ?? currentOptions.w ?? AE_CHART_DEFAULT_WIDTH,
      height: currentOptions.height ?? currentOptions.h ?? AE_CHART_DEFAULT_HEIGHT,
    });
    if (svg.getAttribute("viewBox") === `0 0 ${width} ${height}`) {
      return;
    }
    const layout = cartesianLayout(currentOptions, width, height);
    if (!layout) {
      return;
    }
    const marks = [...svg.querySelectorAll("[data-tip][tabindex]")];
    const focused = marks.findIndex((mark) => mark === document.activeElement);
    const next = buildCartesianSvg(layout, currentOptions);
    plot.replaceChildren(next);
    syncChartTabStops(plot);
    const target = next.querySelectorAll<SVGElement>("[data-tip][tabindex]")[focused];
    if (target) {
      focusChartMark(target);
    }
  };

  const observer = new ResizeObserver(redrawToFit);
  observer.observe(el);

  const render = (opts: AeChartOptions): void => {
    detachTooltips?.();
    detachTooltips = null;
    const node = renderChartNode(opts);
    el.replaceChildren(node);
    if (resolveChartType(opts) !== "sparkline") {
      detachTooltips = attachChartTooltips(el);
      redrawToFit();
    }
  };

  render(currentOptions);

  return {
    update(nextOptions?: Partial<AeChartOptions>) {
      if (destroyed) {
        return;
      }
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
      render(currentOptions);
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      observer.disconnect();
      detachTooltips?.();
      detachTooltips = null;
      el.replaceChildren();
    },
  };
}

function readChartConfig(el: HTMLElement): AeChartOptions | null {
  const inline = el.dataset.aeChartConfig;
  const script = el.querySelector<HTMLScriptElement>('script[type="application/json"]');
  const raw = inline ?? script?.textContent;
  if (!raw?.trim()) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as AeChartOptions;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function initCharts(
  root: ParentNode = document,
  options: AeInitChartsOptions = {},
): AeHandle {
  const handles = new Map<HTMLElement, AeChartHandle>();

  function scan(): void {
    const targets: HTMLElement[] = [];
    if (root instanceof HTMLElement && root.matches("[data-ae-chart]")) {
      targets.push(root);
    }
    root.querySelectorAll<HTMLElement>("[data-ae-chart]").forEach((el) => {
      targets.push(el);
    });

    for (const el of targets) {
      const config = readChartConfig(el);
      if (!config) continue;
      const merged: AeChartOptions = {
        ...config,
        locale: config.locale ?? options.locale,
        timeZone: config.timeZone ?? options.timeZone,
      };
      const existing = handles.get(el);
      if (existing) {
        existing.update(merged);
      } else {
        handles.set(el, mountChart(el, merged));
      }
    }
  }

  scan();
  const detachStaticTooltips = attachChartTooltips(root);

  let destroyed = false;
  return {
    update() {
      if (destroyed) {
        return;
      }
      scan();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      detachStaticTooltips();
      for (const handle of handles.values()) {
        handle.destroy();
      }
      handles.clear();
    },
  };
}
