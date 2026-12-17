import { describe, expect, it } from "vitest";
import * as coreRoot from "../src/index.js";
import {
  AE_CHART_DEFAULT_EMPTY_TEXT,
  AE_CHART_DEFAULT_EMPTY_TITLE,
  AE_CHART_SERIES_TOKENS,
  computeBarListChart,
  computeCartesianChart,
  computeChartTipPosition,
  computeDonutChart,
  computeHeatmapChart,
  computeNiceStep,
  computeYAxis,
  formatChartDate,
  formatChartNumber,
  formatTipString,
  getSeriesIndex,
  getSeriesToken,
  parseTipString,
  resolveChartLocale,
  thinPoints,
} from "../src/charts.js";

describe("@applied-entropy/core/charts foundations", () => {
  it("stays isolated from the Tier 1 root entrypoint", () => {
    expect("computeCartesianChart" in coreRoot).toBe(false);
    expect("AE_CHART_TYPES" in coreRoot).toBe(false);
  });

  it("uses clean default empty copy with zero app-specific wording", () => {
    expect(AE_CHART_DEFAULT_EMPTY_TITLE).toBe("No data yet");
    expect(AE_CHART_DEFAULT_EMPTY_TEXT).toBe("No data available");
    expect(AE_CHART_DEFAULT_EMPTY_TEXT.toLowerCase()).not.toContain("bridge");
  });

  it("exposes categorical series tokens --ae-cat-1 through --ae-cat-8 (never spectrum)", () => {
    expect(AE_CHART_SERIES_TOKENS).toEqual([
      "--ae-cat-1",
      "--ae-cat-2",
      "--ae-cat-3",
      "--ae-cat-4",
      "--ae-cat-5",
      "--ae-cat-6",
      "--ae-cat-7",
      "--ae-cat-8",
    ]);
    expect(getSeriesIndex(0, false)).toBe(0);
    expect(getSeriesIndex(0, true)).toBe(1);
    expect(getSeriesIndex(7, true)).toBe(8);
    expect(getSeriesIndex(8, true)).toBe(1);
    expect(getSeriesToken(0)).toBe("var(--ae-chart-series)");
    expect(getSeriesToken(2)).toBe("var(--ae-cat-2)");
  });

  it("resolves locale with en-GB fallback and formats numbers and dates with locale/timeZone", () => {
    expect(resolveChartLocale()).toBe("en-GB");
    expect(resolveChartLocale("en")).toBe("en-GB");
    expect(resolveChartLocale("de-DE")).toBe("de-DE");

    expect(formatChartNumber(1234.5, { locale: "en-GB" })).toBe("1,234.5");
    expect(formatChartNumber(1234.5, { locale: "de-DE" })).toBe("1.234,5");
    expect(formatChartNumber(94, { locale: "en-GB", unit: "%" })).toBe("94%");
    expect(formatChartNumber(810, { locale: "en-GB", unit: "GB" })).toBe("810 GB");

    const ts = Date.UTC(2026, 6, 15, 14, 30);
    expect(formatChartDate(ts, "clock", { locale: "en-GB", timeZone: "UTC" })).toBe("14:30");
    expect(formatChartDate(ts, "clock", { locale: "en-GB", timeZone: "America/New_York" })).toBe(
      "10:30",
    );
    expect(formatChartDate(ts, "day", { locale: "en-GB", timeZone: "UTC" })).toBe("15 Jul");
    expect(formatChartDate(ts, "stamp", { locale: "en-GB", timeZone: "UTC" })).toBe("15 Jul 14:30");
    expect(formatChartDate(ts, "full", { locale: "en-GB", timeZone: "UTC" })).toBe("15 Jul 2026");
  });

  it("downsamples large point sets while preserving first and last points", () => {
    const small = [1, 2, 3, 4];
    expect(thinPoints(small, 10)).toEqual([1, 2, 3, 4]);

    const large = Array.from({ length: 1000 }, (_, i) => ({ t: i, v: i }));
    const thinned = thinPoints(large, 100);
    expect(thinned.length).toBeLessThanOrEqual(101);
    expect(thinned[0]).toEqual({ t: 0, v: 0 });
    expect(thinned[thinned.length - 1]).toEqual({ t: 999, v: 999 });
  });

  it("computes nice 1-2-5 axis steps and integer-only steps", () => {
    expect(computeNiceStep(0)).toBe(1);
    expect(computeNiceStep(0.18)).toBeCloseTo(0.2);
    expect(computeNiceStep(0.18, true)).toBe(1);
    expect(computeNiceStep(23)).toBe(25);
    expect(computeNiceStep(260)).toBe(500);
    expect(computeYAxis(810, { tickCount: 4 })).toEqual({
      step: 250,
      max: 1000,
      ticks: [0, 250, 500, 750, 1000],
    });
    expect(computeYAxis(3, { tickCount: 4, integerOnly: true })).toEqual({
      step: 1,
      max: 3,
      ticks: [0, 1, 2, 3],
    });
  });

  it("encodes, parses, and clamps tooltip coordinates cleanly", () => {
    const tip = {
      title: "Sat",
      rows: [
        { name: "Steam", value: "520 GB", series: 1 },
        { name: "Total", value: "970 GB" },
      ],
    };
    const encoded = formatTipString(tip);
    expect(encoded).toBe("Sat;Steam|520 GB|1;Total|970 GB|");
    expect(parseTipString(encoded)).toEqual(tip);

    // Clamps near right edge and flips below cursor when too close to top.
    expect(computeChartTipPosition(790, 10, 180, 60, 800, 600)).toEqual({
      x: 612,
      y: 28,
    });
    // Places above cursor when enough space exists.
    expect(computeChartTipPosition(200, 200, 160, 50, 800, 600)).toEqual({
      x: 214,
      y: 138,
    });
  });
});

describe("@applied-entropy/core/charts cartesian geometry", () => {
  const from = Date.UTC(2026, 0, 1, 0, 0);
  const to = from + 3600_000;
  const makePts = (values: number[]) => values.map((v, i) => ({ t: from + i * 1200_000, v }));

  it("returns null when all series are empty", () => {
    expect(
      computeCartesianChart({
        type: "line",
        from,
        to,
        series: [{ name: "CPU", points: [] }],
      }),
    ).toBeNull();
  });

  it("computes single-series line, area, smooth curve, hit columns, and table rows", () => {
    const layout = computeCartesianChart({
      type: "area",
      from,
      to,
      smooth: true,
      unit: "req/min",
      locale: "en-GB",
      timeZone: "UTC",
      series: [{ name: "Requests", points: makePts([10, 40, 25, 60]) }],
    });
    expect(layout).not.toBeNull();
    expect(layout!.multi).toBe(false);
    expect(layout!.lines).toHaveLength(1);
    expect(layout!.lines[0]!.seriesIndex).toBe(0);
    expect(layout!.lines[0]!.path).toContain("C");
    expect(layout!.lines[0]!.areaPath).toMatch(/^M.*Z$/);
    expect(layout!.hits).toHaveLength(4);
    expect(layout!.hits[0]!.tip.rows[0]!.value).toBe("10 req/min");
    expect(layout!.table.headers).toEqual(["Date", "Requests"]);
    expect(layout!.table.rows).toHaveLength(4);
  });

  it("breaks lines at gaps, shades gap ranges, and builds confidence band polygons", () => {
    const pts = makePts([10, 20, 30, 40]);
    const band = pts.map((p) => ({ t: p.t, lo: p.v - 5, hi: p.v + 5 }));
    const layout = computeCartesianChart({
      type: "line",
      from,
      to,
      series: [{ name: "Latency", points: pts, band }],
      gaps: [{ from: from + 1_300_000, to: from + 2_300_000 }],
      gapLabel: "Offline",
      locale: "en-GB",
      timeZone: "UTC",
    });
    expect(layout).not.toBeNull();
    expect(layout!.lines[0]!.path.match(/M/g)).toHaveLength(2);
    expect(layout!.lines[0]!.bandPath.match(/Z/g)).toHaveLength(2);
    expect(layout!.gaps).toHaveLength(1);
    expect(layout!.gaps[0]!.tip.title).toBe("Offline");
    expect(layout!.hasGaps).toBe(true);
  });

  it("assigns categorical series slots 1..N for multi-series lines and supports end labels", () => {
    const layout = computeCartesianChart({
      type: "line",
      categories: ["Mon", "Tue", "Wed"],
      showEndLabels: true,
      series: [
        { name: "Transit", values: [820, 790, 840] },
        { name: "Peering", values: [510, 480, 530] },
        { name: "Customers", values: [180, 170, 190] },
      ],
    });
    expect(layout).not.toBeNull();
    expect(layout!.multi).toBe(true);
    expect(layout!.lines.map((l) => l.seriesIndex)).toEqual([1, 2, 3]);
    expect(layout!.lines.every((l) => Boolean(l.endLabel))).toBe(true);
    expect(layout!.legend.map((l) => [l.name, l.seriesIndex])).toEqual([
      ["Transit", 1],
      ["Peering", 2],
      ["Customers", 3],
    ]);
  });

  it("computes sparkline with zero axis padding and breaks at gaps", () => {
    const layout = computeCartesianChart({
      type: "sparkline",
      from,
      to,
      width: 240,
      height: 40,
      series: [{ name: "CPU", points: makePts([1, 2, 3, 4]) }],
      gaps: [{ from: from + 1_300_000, to: from + 2_300_000 }],
    });
    expect(layout).not.toBeNull();
    expect(layout!.plot.left).toBe("0.0");
    expect(layout!.plot.right).toBe("240.0");
    expect(layout!.lines[0]!.path.match(/M/g)).toHaveLength(2);
    expect(layout!.hits).toHaveLength(0);
  });

  it("computes single bar, grouped bar, and stacked bar geometries with totals", () => {
    const single = computeCartesianChart({
      type: "bar",
      categories: ["Steam", "Epic", "Other"],
      unit: "%",
      peakLabel: true,
      series: [{ name: "Hit rate", values: [94, 88, 62] }],
    });
    expect(single!.bars).toHaveLength(3);
    expect(single!.bars[0]!.seriesIndex).toBe(0);
    expect(single!.peak?.text).toBe("94%");

    const grouped = computeCartesianChart({
      type: "grouped-bar",
      categories: ["W47", "W48"],
      unit: "TB",
      series: [
        { name: "Steam", values: [2.1, 2.4] },
        { name: "Epic", values: [0.8, 0.9] },
      ],
    });
    expect(grouped!.bars).toHaveLength(4);
    expect(grouped!.bars.map((b) => b.seriesIndex)).toEqual([1, 2, 1, 2]);
    expect(grouped!.bars[0]!.isSegment).toBe(false);

    const stacked = computeCartesianChart({
      type: "stacked-bar",
      categories: ["Mon", "Tue"],
      unit: "GB",
      series: [
        { name: "Steam", values: [300, 280] },
        { name: "Epic", values: [100, 120] },
      ],
    });
    expect(stacked!.bars).toHaveLength(4);
    expect(stacked!.bars.every((b) => b.isSegment)).toBe(true);
    // Top segment uses rounded corners (Q), bottom segment uses flat rect (H/V/Z).
    expect(stacked!.bars[0]!.d).not.toContain("Q");
    expect(stacked!.bars[1]!.d).toContain("Q");
    expect(stacked!.bars[0]!.tip.rows.at(-1)).toEqual({ name: "Total", value: "400 GB" });
  });
});

describe("@applied-entropy/core/charts barlist, donut, and heatmap", () => {
  it("computes BarList percentages relative to max and builds table rows", () => {
    const layout = computeBarListChart({
      unit: "TB",
      locale: "en-GB",
      items: [
        { label: "Counter-Strike 2", value: 4.8 },
        { label: "Dota 2", value: 2.4 },
      ],
    });
    expect(layout).not.toBeNull();
    expect(layout!.items[0]!.percent).toBeCloseTo(100);
    expect(layout!.items[1]!.percent).toBeCloseTo(50);
    expect(layout!.items[0]!.displayValue).toBe("4.8 TB");
    expect(layout!.table.rows).toHaveLength(2);
    expect(computeBarListChart({ items: [] })).toBeNull();
  });

  it("computes Donut segments on pathLength=100 with categorical slots and shares", () => {
    const layout = computeDonutChart({
      unit: "TB",
      caption: "of 16 TB",
      locale: "en-GB",
      segments: [
        { label: "Steam", value: 6 },
        { label: "Epic", value: 4 },
      ],
    });
    expect(layout).not.toBeNull();
    expect(layout!.totalLabel).toBe("10 TB");
    expect(layout!.caption).toBe("of 16 TB");
    expect(layout!.segments).toHaveLength(2);
    expect(layout!.segments[0]!.seriesIndex).toBe(1);
    expect(layout!.segments[1]!.seriesIndex).toBe(2);
    expect(layout!.segments[0]!.sharePercent).toBe(60);
    expect(layout!.segments[1]!.sharePercent).toBe(40);
    expect(layout!.segments[0]!.dashOffset).toBe("0.00");
    expect(Number.parseFloat(layout!.segments[1]!.dashOffset)).toBeLessThan(0);
    expect(layout!.table.rows).toHaveLength(2);
    expect(computeDonutChart({ segments: [] })).toBeNull();
  });

  it("computes Heatmap calendar intensity levels 0..4 and month columns", () => {
    const start = Date.UTC(2026, 7, 10); // Mon 10 Aug 2026
    const cells = Array.from({ length: 35 }, (_, i) => ({
      date: start + i * 86_400_000,
      value: i === 0 ? 0 : i * 10,
    }));
    const layout = computeHeatmapChart({
      cells,
      valueLabel: "Plays",
      locale: "en-GB",
      timeZone: "UTC",
    });
    expect(layout).not.toBeNull();
    expect(layout!.cells).toHaveLength(35);
    expect(layout!.cells[0]!.level).toBe(0);
    expect(layout!.cells[34]!.level).toBe(4);
    expect(layout!.months.length).toBeGreaterThanOrEqual(2);
    expect(layout!.months[0]!.label).toBe("Aug");
    expect(layout!.months[1]!.label).toBe("Sept");
    expect(layout!.cells[0]!.tip.rows[0]).toEqual({ name: "Plays", value: "0" });
    expect(layout!.table.rows).toHaveLength(35);
    expect(computeHeatmapChart({ cells: [] })).toBeNull();

    const usLayout = computeHeatmapChart({
      cells,
      locale: "en-US",
      timeZone: "UTC",
    });
    expect(usLayout!.months[1]!.label).toBe("Sep");
  });
});
