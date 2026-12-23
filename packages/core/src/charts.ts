import { getDefaultLocale, normalizeLocale } from "./locale.js";
import { clamp } from "./math.js";

export const AE_CHART_TYPES = [
  "line",
  "area",
  "bar",
  "grouped-bar",
  "stacked-bar",
  "sparkline",
  "barlist",
  "donut",
  "heatmap",
] as const;

export type AeChartType = (typeof AE_CHART_TYPES)[number];

export type AeCartesianChartType =
  "line" | "area" | "bar" | "grouped-bar" | "stacked-bar" | "sparkline";

export const AE_CHART_MAX_SERIES = 8;
export {
  fitChartSize,
  focusChartMark,
  moveChartFocus,
  syncChartTabStops,
  type AeChartSize,
} from "./chartMarks.js";

export const AE_CHART_DEFAULT_MAX_POINTS = 300;
export const AE_CHART_DEFAULT_WIDTH = 640;
export const AE_CHART_DEFAULT_HEIGHT = 240;
export const AE_CHART_DEFAULT_SPARK_WIDTH = 240;
export const AE_CHART_DEFAULT_SPARK_HEIGHT = 40;
export const AE_CHART_DEFAULT_EMPTY_TITLE = "No data yet";
export const AE_CHART_DEFAULT_EMPTY_TEXT = "No data available";
export const AE_CHART_DEFAULT_GAP_LABEL = "No data";
export const AE_CHART_DEFAULT_TIME_ZONE = "UTC";
export const AE_CHART_SKELETON_HEIGHTS = [40, 55, 48, 70, 62, 85, 74, 58, 66, 80, 52, 60] as const;

export const AE_CHART_SERIES_TOKENS = [
  "--ae-cat-1",
  "--ae-cat-2",
  "--ae-cat-3",
  "--ae-cat-4",
  "--ae-cat-5",
  "--ae-cat-6",
  "--ae-cat-7",
  "--ae-cat-8",
] as const;

export type AeChartSeriesToken = (typeof AE_CHART_SERIES_TOKENS)[number];

export interface AeChartNumberFormatOptions {
  locale?: string | null;
  unit?: string;
  maxFractionDigits?: number;
}

export type AeChartDateMode = "clock" | "day" | "stamp" | "full";

export interface AeChartDateFormatOptions {
  locale?: string | null;
  timeZone?: string;
}

export interface AeChartTooltipRow {
  name: string;
  value: string;
  series?: number;
}

export interface AeChartTooltipData {
  title: string;
  rows: AeChartTooltipRow[];
}

export interface AeChartTipPosition {
  x: number;
  y: number;
}

export interface AeChartYAxis {
  step: number;
  max: number;
  ticks: number[];
}

export interface AeChartYAxisOptions {
  tickCount?: number;
  integerOnly?: boolean;
}

export interface AeChartPoint {
  t: number;
  v: number;
}

export interface AeChartBandPoint {
  t: number;
  lo: number;
  hi: number;
}

export interface AeChartGap {
  from: number;
  to: number;
}

export interface AeChartSeries {
  name: string;
  /** Time-series points (t in epoch ms). */
  points?: readonly AeChartPoint[];
  /** Categorical values aligned with options.categories. */
  values?: readonly number[];
  /** Optional confidence band aligned with time-series points. */
  band?: readonly AeChartBandPoint[];
}

export interface AeChartCoord {
  x: number;
  y: number;
}

export interface AeChartTableRow {
  key: string;
  label: string;
  cells: string[];
}

export interface AeChartTableData {
  headers: string[];
  rows: AeChartTableRow[];
}

export interface AeChartLegendItem {
  name: string;
  seriesIndex: number;
  value?: string;
}

export interface AeCartesianChartOptions {
  type?: AeCartesianChartType;
  series: readonly AeChartSeries[];
  categories?: readonly string[];
  from?: number;
  to?: number;
  gaps?: readonly AeChartGap[];
  gapLabel?: string;
  intY?: boolean;
  width?: number;
  height?: number;
  maxPoints?: number;
  smooth?: boolean;
  unit?: string;
  locale?: string | null;
  timeZone?: string;
  showEndDots?: boolean;
  showEndLabels?: boolean;
  peakLabel?: boolean;
  categoryLabel?: string;
}

export interface AeCartesianTick {
  pos: string;
  label: string;
  anchor?: "start" | "middle" | "end";
}

export interface AeCartesianLineLayout {
  seriesIndex: number;
  name: string;
  path: string;
  areaPath: string;
  bandPath: string;
  dots: Array<{ x: string; y: string }>;
  endLabel?: { x: string; y: string; text: string };
}

export interface AeCartesianBarLayout {
  d: string;
  seriesIndex: number;
  isSegment: boolean;
  tip: AeChartTooltipData;
  tipText: string;
  ariaLabel: string;
}

export interface AeCartesianHitLayout {
  x: string;
  w: string;
  xc: string;
  tip: AeChartTooltipData;
  tipText: string;
  ariaLabel: string;
}

export interface AeCartesianGapLayout {
  x: string;
  w: string;
  tip: AeChartTooltipData;
  tipText: string;
  ariaLabel: string;
}

export interface AeCartesianChartLayout {
  type: AeCartesianChartType;
  width: number;
  height: number;
  viewBox: string;
  plot: {
    left: string;
    right: string;
    top: string;
    bottom: string;
    width: string;
    height: string;
  };
  yTicks: AeCartesianTick[];
  xTicks: AeCartesianTick[];
  lines: AeCartesianLineLayout[];
  bars: AeCartesianBarLayout[];
  hits: AeCartesianHitLayout[];
  gaps: AeCartesianGapLayout[];
  peak?: { x: string; y: string; text: string };
  legend: AeChartLegendItem[];
  hasGaps: boolean;
  multi: boolean;
  isBar: boolean;
  table: AeChartTableData;
}

export interface AeBarListItemInput {
  label: string;
  value: number;
  formattedValue?: string;
  series?: number;
}

export interface AeBarListOptions {
  items: readonly AeBarListItemInput[];
  max?: number;
  unit?: string;
  locale?: string | null;
  categoryLabel?: string;
  valueLabel?: string;
}

export interface AeBarListItemLayout {
  label: string;
  value: number;
  percent: number;
  displayValue: string;
  seriesIndex: number;
}

export interface AeBarListLayout {
  items: AeBarListItemLayout[];
  table: AeChartTableData;
}

export interface AeDonutSegmentInput {
  label: string;
  value: number;
  formattedValue?: string;
  series?: number;
}

export interface AeDonutOptions {
  segments: readonly AeDonutSegmentInput[];
  totalLabel?: string;
  caption?: string;
  unit?: string;
  locale?: string | null;
  gap?: number;
  categoryLabel?: string;
  valueLabel?: string;
}

export interface AeDonutSegmentLayout {
  label: string;
  value: number;
  displayValue: string;
  sharePercent: number;
  seriesIndex: number;
  dashArray: string;
  dashOffset: string;
  tip: AeChartTooltipData;
  tipText: string;
  ariaLabel: string;
}

export interface AeDonutLayout {
  total: number;
  totalLabel: string;
  caption?: string;
  segments: AeDonutSegmentLayout[];
  legend: AeChartLegendItem[];
  table: AeChartTableData;
}

export interface AeHeatmapCellInput {
  date: string | number | Date;
  value: number;
}

export interface AeHeatmapOptions {
  cells: readonly AeHeatmapCellInput[];
  valueLabel?: string;
  unit?: string;
  locale?: string | null;
  timeZone?: string;
  thresholds?: readonly [number, number, number, number];
  fewerLabel?: string;
  moreLabel?: string;
}

export interface AeHeatmapCellLayout {
  key: string;
  dateLabel: string;
  value: number;
  displayValue: string;
  level: 0 | 1 | 2 | 3 | 4;
  tip: AeChartTooltipData;
  tipText: string;
  ariaLabel: string;
}

export interface AeHeatmapMonthLayout {
  label: string;
  column: number;
}

export interface AeHeatmapLayout {
  cells: AeHeatmapCellLayout[];
  months: AeHeatmapMonthLayout[];
  fewerLabel: string;
  moreLabel: string;
  table: AeChartTableData;
}

export interface AeChartOptions {
  title: string;
  type?: AeChartType;
  /** Convenience shorthand for type="sparkline". */
  spark?: boolean;
  /** Convenience shorthand for type="bar". */
  bar?: boolean;
  /** Convenience shorthand for type="area". */
  area?: boolean;
  series?: readonly AeChartSeries[];
  categories?: readonly string[];
  from?: number;
  to?: number;
  gaps?: readonly AeChartGap[];
  gapLabel?: string;
  intY?: boolean;
  width?: number;
  height?: number;
  w?: number;
  h?: number;
  maxPoints?: number;
  smooth?: boolean;
  unit?: string;
  locale?: string | null;
  timeZone?: string;
  showEndDots?: boolean;
  showEndLabels?: boolean;
  peakLabel?: boolean;
  fit?: boolean;
  /** BarList items when type="barlist". */
  items?: readonly AeBarListItemInput[];
  max?: number;
  /** Donut segments when type="donut". */
  segments?: readonly AeDonutSegmentInput[];
  totalLabel?: string;
  caption?: string;
  /** Heatmap cells when type="heatmap". */
  cells?: readonly AeHeatmapCellInput[];
  thresholds?: readonly [number, number, number, number];
  fewerLabel?: string;
  moreLabel?: string;
  categoryLabel?: string;
  valueLabel?: string;
  /** Show legend override (defaults to automatic based on chart type and series count). */
  legend?: boolean;
  legendLabel?: string;
  /** Add a "View as table" disclosure with the same data. */
  table?: boolean;
  tableLabel?: string;
  /** Loading skeleton state. */
  loading?: boolean;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyText?: string;
}

const formatOneDecimal = (n: number): string => n.toFixed(1);
const formatTwoDecimals = (n: number): string => n.toFixed(2);

export function resolveChartLocale(locale?: string | null): string {
  return locale != null && locale.trim() ? normalizeLocale(locale) : getDefaultLocale();
}

export function resolveChartType(
  options: Pick<AeChartOptions, "type" | "spark" | "bar" | "area">,
): AeChartType {
  if (options.type) {
    return options.type;
  }
  if (options.spark) {
    return "sparkline";
  }
  if (options.bar) {
    return "bar";
  }
  if (options.area) {
    return "area";
  }
  return "line";
}

export function getSeriesIndex(index: number, multi: boolean): number {
  if (!multi) {
    return 0;
  }
  return (((index % AE_CHART_MAX_SERIES) + AE_CHART_MAX_SERIES) % AE_CHART_MAX_SERIES) + 1;
}

export function getSeriesToken(seriesIndex: number): string {
  if (seriesIndex >= 1 && seriesIndex <= AE_CHART_MAX_SERIES) {
    return `var(--ae-cat-${seriesIndex})`;
  }
  return "var(--ae-chart-series)";
}

export function formatChartNumber(value: number, options: AeChartNumberFormatOptions = {}): string {
  const locale = resolveChartLocale(options.locale);
  const rounded = Math.round(value * 100) / 100;
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: options.maxFractionDigits ?? 2,
  }).format(Object.is(rounded, -0) ? 0 : rounded);
  if (!options.unit) {
    return formatted;
  }
  return options.unit === "%" ? `${formatted}%` : `${formatted} ${options.unit}`;
}

export function formatChartDate(
  timestamp: number,
  mode: AeChartDateMode,
  options: AeChartDateFormatOptions = {},
): string {
  const locale = resolveChartLocale(options.locale);
  const timeZone = options.timeZone ?? AE_CHART_DEFAULT_TIME_ZONE;
  const date = new Date(timestamp);

  if (mode === "clock") {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }
  if (mode === "day") {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      day: "numeric",
      month: "short",
    }).format(date);
  }
  if (mode === "full") {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  }
  const day = formatChartDate(timestamp, "day", { locale, timeZone });
  const clock = formatChartDate(timestamp, "clock", { locale, timeZone });
  return `${day} ${clock}`;
}

export function formatTipAriaLabel(tip: AeChartTooltipData): string {
  const parts = tip.rows.map((r) => `${r.name} ${r.value}`);
  return parts.length > 0 ? `${tip.title}: ${parts.join(", ")}` : tip.title;
}

export function thinPoints<T>(points: readonly T[], maxPoints = AE_CHART_DEFAULT_MAX_POINTS): T[] {
  if (maxPoints <= 0 || points.length <= maxPoints) {
    return [...points];
  }
  const stride = Math.ceil(points.length / maxPoints);
  const out: T[] = [];
  for (let i = 0; i < points.length; i += stride) {
    out.push(points[i]!);
  }
  const last = points[points.length - 1]!;
  if (out[out.length - 1] !== last) {
    out.push(last);
  }
  return out;
}

export function computeNiceStep(rawStep: number, integerOnly = false): number {
  if (!Number.isFinite(rawStep) || rawStep <= 0) {
    return 1;
  }
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const candidate = [1, 2, 2.5, 5].map((m) => m * mag).find((m) => rawStep <= m) ?? 10 * mag;
  return integerOnly ? Math.max(1, Math.ceil(candidate)) : candidate;
}

export function computeYAxis(maxValue: number, options: AeChartYAxisOptions = {}): AeChartYAxis {
  const tickCount = Math.max(1, options.tickCount ?? 4);
  const integerOnly = Boolean(options.integerOnly);
  const safeMax = Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 0;
  const step = computeNiceStep(safeMax / tickCount, integerOnly);
  const max = Math.max(step, Math.ceil(safeMax / step) * step);
  const ticks: number[] = [];
  for (let val = 0; val <= max + step * 0.5; val += step) {
    ticks.push(Math.round(val * 1e6) / 1e6);
  }
  return { step, max, ticks };
}

export function formatTipString(tip: AeChartTooltipData): string {
  const rows = tip.rows.map((r) => `${r.name}|${r.value}|${r.series ? String(r.series) : ""}`);
  return [tip.title, ...rows].join(";");
}

export function parseTipString(raw: string): AeChartTooltipData {
  const parts = raw.split(";");
  const title = parts[0] ?? "";
  const rows: AeChartTooltipRow[] = [];
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (!part) {
      continue;
    }
    const [name = "", value = "", seriesRaw = ""] = part.split("|");
    const parsedSeries = Number.parseInt(seriesRaw, 10);
    const row: AeChartTooltipRow = { name, value };
    if (
      Number.isInteger(parsedSeries) &&
      parsedSeries >= 1 &&
      parsedSeries <= AE_CHART_MAX_SERIES
    ) {
      row.series = parsedSeries;
    }
    rows.push(row);
  }
  return { title, rows };
}

export function computeChartTipPosition(
  pointerX: number,
  pointerY: number,
  tipWidth: number,
  tipHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  margin = 8,
): AeChartTipPosition {
  const maxX = Math.max(margin, viewportWidth - tipWidth - margin);
  const x = clamp(pointerX + 14, margin, maxX);
  const aboveY = pointerY - tipHeight - 12;
  const belowY = pointerY + 18;
  const maxY = Math.max(margin, viewportHeight - tipHeight - margin);
  const y = aboveY < margin ? clamp(belowY, margin, maxY) : clamp(aboveY, margin, maxY);
  return { x, y };
}

/** Monotone cubic Hermite spline (Fritsch-Carlson) so smooth lines never overshoot peaks. */
export function buildLinePath(coords: readonly AeChartCoord[], smooth = false): string {
  if (coords.length === 0) {
    return "";
  }
  if (coords.length === 1) {
    return `M${formatOneDecimal(coords[0]!.x)} ${formatOneDecimal(coords[0]!.y)}`;
  }
  if (!smooth || coords.length === 2) {
    return coords
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${formatOneDecimal(p.x)} ${formatOneDecimal(p.y)}`)
      .join("");
  }

  const n = coords.length;
  const dx: number[] = [];
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const d = coords[i + 1]!.x - coords[i]!.x;
    dx.push(d);
    slopes.push(d === 0 ? 0 : (coords[i + 1]!.y - coords[i]!.y) / d);
  }

  const tangents: number[] = new Array<number>(n).fill(0);
  tangents[0] = slopes[0] ?? 0;
  tangents[n - 1] = slopes[n - 2] ?? 0;
  for (let i = 1; i < n - 1; i++) {
    const sPrev = slopes[i - 1]!;
    const sNext = slopes[i]!;
    if (sPrev * sNext <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (sPrev + sNext) / 2;
    }
  }

  for (let i = 0; i < n - 1; i++) {
    const m = slopes[i]!;
    if (m === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i]! / m;
      const b = tangents[i + 1]! / m;
      const norm = Math.hypot(a, b);
      if (norm > 3) {
        const factor = 3 / norm;
        tangents[i] = factor * a * m;
        tangents[i + 1] = factor * b * m;
      }
    }
  }

  let d = `M${formatOneDecimal(coords[0]!.x)} ${formatOneDecimal(coords[0]!.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = coords[i]!;
    const p1 = coords[i + 1]!;
    const step = dx[i]! / 3;
    const c1x = p0.x + step;
    const c1y = p0.y + tangents[i]! * step;
    const c2x = p1.x - step;
    const c2y = p1.y - tangents[i + 1]! * step;
    d += `C${formatOneDecimal(c1x)} ${formatOneDecimal(c1y)} ${formatOneDecimal(c2x)} ${formatOneDecimal(c2y)} ${formatOneDecimal(p1.x)} ${formatOneDecimal(p1.y)}`;
  }
  return d;
}

export function buildAreaPath(
  coords: readonly AeChartCoord[],
  baselineY: number,
  smooth = false,
): string {
  if (coords.length < 2) {
    return "";
  }
  const line = buildLinePath(coords, smooth);
  const first = coords[0]!;
  const last = coords[coords.length - 1]!;
  return `${line}L${formatOneDecimal(last.x)} ${formatOneDecimal(baselineY)}L${formatOneDecimal(first.x)} ${formatOneDecimal(baselineY)}Z`;
}

export function buildRoundedTopBarPath(
  x: number,
  topY: number,
  width: number,
  bottomY: number,
  radius = 4,
): string {
  const height = Math.max(0, bottomY - topY);
  if (height <= 0 || width <= 0) {
    return `M${formatOneDecimal(x)} ${formatOneDecimal(bottomY)}H${formatOneDecimal(x + width)}Z`;
  }
  const r = Math.min(radius, height / 2, width / 2);
  const x1 = x + width;
  return `M${formatOneDecimal(x)} ${formatOneDecimal(bottomY)}V${formatOneDecimal(topY + r)}Q${formatOneDecimal(x)} ${formatOneDecimal(topY)} ${formatOneDecimal(x + r)} ${formatOneDecimal(topY)}H${formatOneDecimal(x1 - r)}Q${formatOneDecimal(x1)} ${formatOneDecimal(topY)} ${formatOneDecimal(x1)} ${formatOneDecimal(topY + r)}V${formatOneDecimal(bottomY)}Z`;
}

export function buildRectPath(x: number, topY: number, width: number, bottomY: number): string {
  return `M${formatOneDecimal(x)} ${formatOneDecimal(topY)}H${formatOneDecimal(x + width)}V${formatOneDecimal(bottomY)}H${formatOneDecimal(x)}Z`;
}

const AE_CHART_MIN_Y_TICK_GAP = 28;

/** Room one axis label needs, from its longest text at about 7px a character plus a gap. */
function axisLabelWidth(labels: readonly string[]): number {
  return Math.max(...labels.map((label) => label.length)) * 7 + 12;
}

export function computeCartesianChart(
  options: AeCartesianChartOptions,
): AeCartesianChartLayout | null {
  const type: AeCartesianChartType = options.type ?? "line";
  const isSpark = type === "sparkline";
  const isBar = type === "bar" || type === "grouped-bar" || type === "stacked-bar";
  const locale = resolveChartLocale(options.locale);
  const timeZone = options.timeZone ?? AE_CHART_DEFAULT_TIME_ZONE;
  const maxPoints = options.maxPoints ?? AE_CHART_DEFAULT_MAX_POINTS;
  const width = options.width ?? (isSpark ? AE_CHART_DEFAULT_SPARK_WIDTH : AE_CHART_DEFAULT_WIDTH);
  const height =
    options.height ?? (isSpark ? AE_CHART_DEFAULT_SPARK_HEIGHT : AE_CHART_DEFAULT_HEIGHT);
  const gapsInput = options.gaps ?? [];
  const gapLabel = options.gapLabel ?? AE_CHART_DEFAULT_GAP_LABEL;

  const isCategorical = Boolean(options.categories && options.categories.length > 0);

  const normalizedSeries = options.series.map((s) => {
    if (isCategorical) {
      const categories = options.categories!;
      const values = s.values ?? [];
      const points: AeChartPoint[] = categories.map((_, idx) => ({
        t: idx,
        v: values[idx] ?? 0,
      }));
      return { name: s.name, points, band: s.band ?? [] };
    }
    const pts = thinPoints(s.points ?? [], maxPoints);
    return { name: s.name, points: pts, band: s.band ?? [] };
  });

  if (!normalizedSeries.some((s) => s.points.length > 0)) {
    return null;
  }

  const allTimes = normalizedSeries.flatMap((s) => s.points.map((p) => p.t));
  const minT = Math.min(...allTimes);
  const maxT = Math.max(...allTimes);
  const from = isCategorical ? 0 : (options.from ?? minT);
  const to = isCategorical
    ? Math.max(1, (options.categories?.length ?? 1) - 1)
    : (options.to ?? maxT);
  const span = to - from;
  const longSpan = !isCategorical && span > 48 * 3600_000;

  const rightPad = isSpark ? 0 : options.showEndLabels ? 84 : 12;
  const left = isSpark ? 0 : 48;
  const right = width - rightPad;
  const top = isSpark ? 2 : options.peakLabel ? 20 : 12;
  const bottom = isSpark ? height - 2 : height - 28;
  const plotW = Math.max(1, right - left);
  const plotH = Math.max(1, bottom - top);

  const multi = normalizedSeries.length > 1;
  const formatVal = (val: number) => formatChartNumber(val, { locale, unit: options.unit });
  const formatAxisVal = (val: number) =>
    options.unit === "%"
      ? formatChartNumber(val, { locale, unit: "%" })
      : formatChartNumber(val, { locale });

  const times = [...new Set(allTimes)].sort((a, b) => a - b);

  let maxV = 0;
  if (type === "stacked-bar") {
    for (const t of times) {
      let sum = 0;
      for (const s of normalizedSeries) {
        const pt = s.points.find((p) => p.t === t);
        if (pt && pt.v > 0) {
          sum += pt.v;
        }
      }
      if (sum > maxV) {
        maxV = sum;
      }
    }
  } else {
    for (const s of options.series) {
      for (const p of s.points ?? []) {
        if (p.v > maxV) maxV = p.v;
      }
      for (const v of s.values ?? []) {
        if (v > maxV) maxV = v;
      }
      for (const b of s.band ?? []) {
        if (b.hi > maxV) maxV = b.hi;
      }
    }
  }

  const tickCount = clamp(Math.floor(plotH / AE_CHART_MIN_Y_TICK_GAP), 1, 4);
  const yAxis = computeYAxis(maxV, { tickCount, integerOnly: Boolean(options.intY) });
  const y = (val: number): number => bottom - (clamp(val, 0, yAxis.max) / yAxis.max) * plotH;

  const xTime = (t: number): number =>
    span <= 0 ? left : clamp(left + ((t - from) / span) * plotW, left, right);

  const catCount = isCategorical ? options.categories!.length : times.length;
  const barColumnWidth = catCount > 0 ? plotW / catCount : plotW;
  const barColumnCenterX = (idx: number): number => left + barColumnWidth * (idx + 0.5);
  const xForIndex = (idx: number): number => {
    if (isBar) {
      return barColumnCenterX(idx);
    }
    if (isCategorical) {
      return catCount <= 1 ? left + plotW / 2 : left + (idx / (catCount - 1)) * plotW;
    }
    return xTime(times[idx]!);
  };

  const labelForTime = (t: number, full = false): string => {
    if (isCategorical) {
      return options.categories![t] ?? String(t);
    }
    if (full) {
      return longSpan
        ? formatChartDate(t, "full", { locale, timeZone })
        : formatChartDate(t, "stamp", { locale, timeZone });
    }
    return formatChartDate(t, "stamp", { locale, timeZone });
  };

  const yTicks: AeCartesianTick[] = isSpark
    ? []
    : yAxis.ticks.map((val) => ({
        pos: formatOneDecimal(y(val)),
        label: formatAxisVal(val),
      }));

  let xTicks: AeCartesianTick[] = [];
  if (!isSpark) {
    if (isCategorical) {
      const cats = options.categories!;
      const columnWidth = plotW / cats.length;
      const stride = Math.max(
        cats.length > 10 ? Math.ceil(cats.length / 7) : 1,
        Math.ceil(axisLabelWidth(cats) / columnWidth),
      );
      xTicks = cats
        .map((label, idx) => ({ label, idx }))
        .filter(({ idx }) => idx % stride === 0)
        .map(({ label, idx }) => ({
          pos: formatOneDecimal(xForIndex(idx)),
          label,
          anchor: "middle" as const,
        }));
    } else {
      const label = (t: number): string =>
        formatChartDate(t, longSpan ? "day" : "clock", { locale, timeZone });
      const steps = clamp(Math.floor(plotW / axisLabelWidth([label(from), label(to)])) - 1, 1, 4);
      xTicks = Array.from({ length: steps + 1 }, (_, i) => {
        const t = from + (i / steps) * span;
        return {
          pos: formatOneDecimal(xTime(t)),
          label: label(t),
          anchor: i === 0 ? "start" : i === steps ? "end" : "middle",
        };
      });
    }
  }

  const gapBetween = (a: number, b: number): boolean =>
    !isCategorical && gapsInput.some((g) => g.from < b && g.to > a);

  const lines: AeCartesianLineLayout[] = [];
  const bars: AeCartesianBarLayout[] = [];
  const hits: AeCartesianHitLayout[] = [];
  let peak: { x: string; y: string; text: string } | undefined;

  if (!isBar) {
    const showArea = type === "area";
    const showEndDots =
      options.showEndDots ?? (!isSpark && (isCategorical || normalizedSeries.length <= 4));

    for (let sIdx = 0; sIdx < normalizedSeries.length; sIdx++) {
      const s = normalizedSeries[sIdx]!;
      const seriesIndex = getSeriesIndex(sIdx, multi);
      const bandAt = new Map(s.band.map((b) => [b.t, b]));
      let path = "";
      let areaPath = "";
      let bandPath = "";
      const dots: Array<{ x: string; y: string }> = [];

      let seg: AeChartPoint[] = [];
      const flush = (): void => {
        if (seg.length === 1) {
          const p = seg[0]!;
          const px = isCategorical ? xForIndex(p.t) : xTime(p.t);
          dots.push({ x: formatOneDecimal(px), y: formatOneDecimal(y(p.v)) });
        } else if (seg.length > 1) {
          const coords = seg.map((p) => ({
            x: isCategorical ? xForIndex(p.t) : xTime(p.t),
            y: y(p.v),
          }));
          path += `${path ? " " : ""}${buildLinePath(coords, Boolean(options.smooth))}`;
          if (showArea) {
            areaPath += `${areaPath ? " " : ""}${buildAreaPath(coords, bottom, Boolean(options.smooth))}`;
          }
          if (bandAt.size > 0) {
            const upper = seg.map((p, idx) => {
              const cx = isCategorical ? xForIndex(p.t) : xTime(p.t);
              const hi = bandAt.get(p.t)?.hi ?? p.v;
              return `${idx === 0 ? "M" : "L"}${formatOneDecimal(cx)} ${formatOneDecimal(y(hi))}`;
            });
            const lower = [...seg].reverse().map((p) => {
              const cx = isCategorical ? xForIndex(p.t) : xTime(p.t);
              const lo = bandAt.get(p.t)?.lo ?? p.v;
              return `L${formatOneDecimal(cx)} ${formatOneDecimal(y(lo))}`;
            });
            bandPath += `${bandPath ? " " : ""}${upper.join("")}${lower.join("")}Z`;
          }
        }
        seg = [];
      };

      for (let i = 0; i < s.points.length; i++) {
        const pt = s.points[i]!;
        if (i > 0 && gapBetween(s.points[i - 1]!.t, pt.t)) {
          flush();
        }
        seg.push(pt);
      }
      flush();

      const lastPt = s.points[s.points.length - 1];
      let endLabel: { x: string; y: string; text: string } | undefined;
      if (lastPt && !isSpark) {
        const lx = isCategorical ? xForIndex(lastPt.t) : xTime(lastPt.t);
        const ly = y(lastPt.v);
        if (showEndDots && s.points.length > 1) {
          dots.push({ x: formatOneDecimal(lx), y: formatOneDecimal(ly) });
        }
        if (options.showEndLabels) {
          endLabel = { x: formatOneDecimal(lx + 10), y: formatOneDecimal(ly + 4), text: s.name };
        }
      }

      lines.push({ seriesIndex, name: s.name, path, areaPath, bandPath, dots, endLabel });
    }

    if (!isSpark) {
      const xs = times.map((t, idx) => (isCategorical ? xForIndex(idx) : xTime(t)));
      for (let i = 0; i < times.length; i++) {
        const t = times[i]!;
        const xc = xs[i]!;
        const lo = i > 0 ? (xs[i - 1]! + xc) / 2 : left;
        const hi = i < times.length - 1 ? (xc + xs[i + 1]!) / 2 : right;
        const rows: AeChartTooltipRow[] = normalizedSeries.map((s, sIdx) => {
          const p = s.points.find((q) => q.t === t);
          const slot = getSeriesIndex(sIdx, multi);
          const row: AeChartTooltipRow = {
            name: s.name,
            value: p ? formatVal(p.v) : "-",
          };
          if (slot > 0) {
            row.series = slot;
          }
          return row;
        });
        const tip: AeChartTooltipData = { title: labelForTime(t), rows };
        hits.push({
          x: formatOneDecimal(lo),
          w: formatOneDecimal(Math.max(1, hi - lo)),
          xc: formatOneDecimal(xc),
          tip,
          tipText: formatTipString(tip),
          ariaLabel: formatTipAriaLabel(tip),
        });
      }
    }
  } else {
    const barGapRatio = type === "grouped-bar" ? 0.72 : 0.58;
    const groupW = Math.max(4, barColumnWidth * barGapRatio);
    let bestPeak: { val: number; x: number; y: number } | null = null;

    if (type === "bar") {
      const first = normalizedSeries[0]!;
      const barW = Math.min(44, Math.max(4, groupW));
      for (let idx = 0; idx < times.length; idx++) {
        const t = times[idx]!;
        const p = first.points.find((q) => q.t === t);
        if (!p) continue;
        const cx = isCategorical ? xForIndex(idx) : xTime(t);
        const topY = y(p.v);
        const d = buildRoundedTopBarPath(cx - barW / 2, topY, barW, bottom, 4);
        const tip: AeChartTooltipData = {
          title: labelForTime(t),
          rows: [{ name: first.name, value: formatVal(p.v) }],
        };
        bars.push({
          d,
          seriesIndex: 0,
          isSegment: false,
          tip,
          tipText: formatTipString(tip),
          ariaLabel: formatTipAriaLabel(tip),
        });
        if (!bestPeak || p.v > bestPeak.val) {
          bestPeak = { val: p.v, x: cx, y: topY };
        }
      }
    } else if (type === "grouped-bar") {
      const sCount = Math.max(1, normalizedSeries.length);
      const singleBarW = Math.max(3, groupW / sCount);
      for (let idx = 0; idx < times.length; idx++) {
        const t = times[idx]!;
        const groupStart = (isCategorical ? xForIndex(idx) : xTime(t)) - groupW / 2;
        for (let sIdx = 0; sIdx < normalizedSeries.length; sIdx++) {
          const s = normalizedSeries[sIdx]!;
          const p = s.points.find((q) => q.t === t);
          if (!p) continue;
          const seriesIndex = getSeriesIndex(sIdx, multi);
          const x0 = groupStart + sIdx * singleBarW;
          const topY = y(p.v);
          const d = buildRoundedTopBarPath(x0, topY, singleBarW, bottom, 4);
          const row: AeChartTooltipRow = { name: s.name, value: formatVal(p.v) };
          if (seriesIndex > 0) row.series = seriesIndex;
          const tip: AeChartTooltipData = { title: labelForTime(t), rows: [row] };
          bars.push({
            d,
            seriesIndex,
            isSegment: false,
            tip,
            tipText: formatTipString(tip),
            ariaLabel: formatTipAriaLabel(tip),
          });
          if (!bestPeak || p.v > bestPeak.val) {
            bestPeak = { val: p.v, x: x0 + singleBarW / 2, y: topY };
          }
        }
      }
    } else {
      const barW = Math.min(48, Math.max(6, groupW));
      for (let idx = 0; idx < times.length; idx++) {
        const t = times[idx]!;
        const cx = isCategorical ? xForIndex(idx) : xTime(t);
        const x0 = cx - barW / 2;

        const stackEntries: Array<{
          sIdx: number;
          name: string;
          value: number;
          seriesIndex: number;
        }> = [];
        let total = 0;
        for (let sIdx = 0; sIdx < normalizedSeries.length; sIdx++) {
          const s = normalizedSeries[sIdx]!;
          const p = s.points.find((q) => q.t === t);
          const val = Math.max(0, p?.v ?? 0);
          total += val;
          stackEntries.push({
            sIdx,
            name: s.name,
            value: val,
            seriesIndex: getSeriesIndex(sIdx, multi),
          });
        }

        const tipRows: AeChartTooltipRow[] = stackEntries.map((entry) => {
          const row: AeChartTooltipRow = { name: entry.name, value: formatVal(entry.value) };
          if (entry.seriesIndex > 0) row.series = entry.seriesIndex;
          return row;
        });
        tipRows.push({ name: "Total", value: formatVal(total) });
        const tip: AeChartTooltipData = { title: labelForTime(t), rows: tipRows };
        const tipText = formatTipString(tip);
        const ariaLabel = formatTipAriaLabel(tip);

        const nonZero = stackEntries.filter((e) => e.value > 0);
        let running = 0;
        for (let i = 0; i < nonZero.length; i++) {
          const entry = nonZero[i]!;
          const segBottom = y(running);
          running += entry.value;
          const segTop = y(running);
          const isTop = i === nonZero.length - 1;
          const d = isTop
            ? buildRoundedTopBarPath(x0, segTop, barW, segBottom, 4)
            : buildRectPath(x0, segTop, barW, segBottom);
          bars.push({
            d,
            seriesIndex: entry.seriesIndex,
            isSegment: true,
            tip,
            tipText,
            ariaLabel,
          });
        }
        if (total > 0 && (!bestPeak || total > bestPeak.val)) {
          bestPeak = { val: total, x: cx, y: y(total) };
        }
      }
    }

    if (options.peakLabel && bestPeak) {
      peak = {
        x: formatOneDecimal(bestPeak.x),
        y: formatOneDecimal(Math.max(12, bestPeak.y - 6)),
        text: formatVal(bestPeak.val),
      };
    }
  }

  const gaps: AeCartesianGapLayout[] = isCategorical
    ? []
    : gapsInput
        .filter((g) => g.to >= from && g.from <= to)
        .map((g) => {
          const gx0 = xTime(g.from);
          const gx1 = xTime(g.to);
          const tip: AeChartTooltipData = {
            title: gapLabel,
            rows: [
              { name: "From", value: formatChartDate(g.from, "stamp", { locale, timeZone }) },
              { name: "To", value: formatChartDate(g.to, "stamp", { locale, timeZone }) },
            ],
          };
          return {
            x: formatOneDecimal(gx0),
            w: formatOneDecimal(Math.max(1, gx1 - gx0)),
            tip,
            tipText: formatTipString(tip),
            ariaLabel: formatTipAriaLabel(tip),
          };
        });

  const legend: AeChartLegendItem[] = normalizedSeries.map((s, idx) => ({
    name: s.name,
    seriesIndex: getSeriesIndex(idx, multi),
  }));

  const categoryHeader = options.categoryLabel ?? (isCategorical ? "Category" : "Date");
  const tableRows: AeChartTableRow[] = (isCategorical ? times : [...times].reverse()).map((t) => ({
    key: String(t),
    label: labelForTime(t, true),
    cells: normalizedSeries.map((s) => {
      const p = s.points.find((q) => q.t === t);
      return p ? formatVal(p.v) : "-";
    }),
  }));

  return {
    type,
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    plot: {
      left: formatOneDecimal(left),
      right: formatOneDecimal(right),
      top: formatOneDecimal(top),
      bottom: formatOneDecimal(bottom),
      width: formatOneDecimal(plotW),
      height: formatOneDecimal(plotH),
    },
    yTicks,
    xTicks,
    lines,
    bars,
    hits,
    gaps,
    peak,
    legend,
    hasGaps: gaps.length > 0,
    multi,
    isBar,
    table: {
      headers: [categoryHeader, ...normalizedSeries.map((s) => s.name)],
      rows: tableRows,
    },
  };
}

export function computeBarListChart(options: AeBarListOptions): AeBarListLayout | null {
  if (options.items.length === 0) {
    return null;
  }
  const locale = resolveChartLocale(options.locale);
  const maxVal =
    options.max && options.max > 0
      ? options.max
      : Math.max(0, ...options.items.map((item) => Math.max(0, item.value)));

  const items: AeBarListItemLayout[] = options.items.map((item) => {
    const safeVal = Math.max(0, item.value);
    const percent = maxVal > 0 ? clamp((safeVal / maxVal) * 100, 0, 100) : 0;
    const displayValue =
      item.formattedValue ?? formatChartNumber(item.value, { locale, unit: options.unit });
    return {
      label: item.label,
      value: item.value,
      percent: Math.round(percent * 100) / 100,
      displayValue,
      seriesIndex: item.series ? getSeriesIndex(item.series - 1, true) : 0,
    };
  });

  return {
    items,
    table: {
      headers: [options.categoryLabel ?? "Item", options.valueLabel ?? "Value"],
      rows: items.map((item, idx) => ({
        key: `${idx}-${item.label}`,
        label: item.label,
        cells: [item.displayValue],
      })),
    },
  };
}

export function computeDonutChart(options: AeDonutOptions): AeDonutLayout | null {
  const positive = options.segments.filter((seg) => seg.value > 0);
  if (positive.length === 0) {
    return null;
  }
  const locale = resolveChartLocale(options.locale);
  const total = positive.reduce((sum, seg) => sum + seg.value, 0);
  const gap = positive.length > 1 ? clamp(options.gap ?? 0.5, 0, 4) : 0;
  const totalLabel = options.totalLabel ?? formatChartNumber(total, { locale, unit: options.unit });
  const valueLabel = options.valueLabel ?? "Value";

  let offset = 0;
  const segments: AeDonutSegmentLayout[] = positive.map((seg, idx) => {
    const seriesIndex = seg.series
      ? getSeriesIndex(seg.series - 1, true)
      : getSeriesIndex(idx, true);
    const rawPct = (seg.value / total) * 100;
    const visiblePct = Math.max(0, rawPct - gap);
    const remainder = Math.max(0, 100 - visiblePct);
    const dashArray = `${formatTwoDecimals(visiblePct)} ${formatTwoDecimals(remainder)}`;
    const dashOffset = offset === 0 ? "0.00" : `-${formatTwoDecimals(offset)}`;
    offset += rawPct;

    const sharePercent = Math.round(rawPct);
    const displayValue =
      seg.formattedValue ?? formatChartNumber(seg.value, { locale, unit: options.unit });
    const tip: AeChartTooltipData = {
      title: seg.label,
      rows: [
        { name: valueLabel, value: displayValue, series: seriesIndex },
        { name: "Share", value: `${sharePercent}%` },
      ],
    };

    return {
      label: seg.label,
      value: seg.value,
      displayValue,
      sharePercent,
      seriesIndex,
      dashArray,
      dashOffset,
      tip,
      tipText: formatTipString(tip),
      ariaLabel: formatTipAriaLabel(tip),
    };
  });

  const legend: AeChartLegendItem[] = segments.map((seg) => ({
    name: seg.label,
    seriesIndex: seg.seriesIndex,
    value: seg.displayValue,
  }));

  return {
    total,
    totalLabel,
    caption: options.caption,
    segments,
    legend,
    table: {
      headers: [options.categoryLabel ?? "Segment", valueLabel, "Share"],
      rows: segments.map((seg, idx) => ({
        key: `${idx}-${seg.label}`,
        label: seg.label,
        cells: [seg.displayValue, `${seg.sharePercent}%`],
      })),
    },
  };
}

export function computeHeatmapChart(options: AeHeatmapOptions): AeHeatmapLayout | null {
  if (options.cells.length === 0) {
    return null;
  }
  const locale = resolveChartLocale(options.locale);
  const timeZone = options.timeZone ?? AE_CHART_DEFAULT_TIME_ZONE;
  const valueLabel = options.valueLabel ?? "Count";

  const maxVal = Math.max(0, ...options.cells.map((c) => c.value));
  const thresholds =
    options.thresholds ?? ([maxVal * 0.25, maxVal * 0.5, maxVal * 0.75, maxVal] as const);

  const levelFor = (val: number): 0 | 1 | 2 | 3 | 4 => {
    if (val <= 0 || maxVal <= 0) return 0;
    if (val <= thresholds[0]) return 1;
    if (val <= thresholds[1]) return 2;
    if (val <= thresholds[2]) return 3;
    return 4;
  };

  const weekdayDateFmt = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const monthFmt = new Intl.DateTimeFormat(locale, {
    timeZone,
    month: "short",
  });

  const months: AeHeatmapMonthLayout[] = [];
  let lastMonth = "";

  const cells: AeHeatmapCellLayout[] = options.cells.map((cell, idx) => {
    const date = cell.date instanceof Date ? cell.date : new Date(cell.date);
    const ts = date.getTime();
    const dateLabel = Number.isNaN(ts) ? String(cell.date) : weekdayDateFmt.format(date);
    const displayValue = formatChartNumber(cell.value, { locale, unit: options.unit });
    const level = levelFor(cell.value);
    const tip: AeChartTooltipData = {
      title: dateLabel,
      rows: [{ name: valueLabel, value: displayValue }],
    };

    if (!Number.isNaN(ts)) {
      const mLabel = monthFmt.format(date);
      const col = Math.floor(idx / 7) + 1;
      if (mLabel !== lastMonth) {
        const prev = months[months.length - 1];
        const isColumnFreeForMonthLabel = !prev || prev.column < col;
        if (isColumnFreeForMonthLabel) {
          months.push({ label: mLabel, column: col });
        }
        lastMonth = mLabel;
      }
    }

    return {
      key: Number.isNaN(ts) ? `${idx}` : `${ts}-${idx}`,
      dateLabel,
      value: cell.value,
      displayValue,
      level,
      tip,
      tipText: formatTipString(tip),
      ariaLabel: formatTipAriaLabel(tip),
    };
  });

  return {
    cells,
    months,
    fewerLabel: options.fewerLabel ?? "Fewer",
    moreLabel: options.moreLabel ?? "More",
    table: {
      headers: ["Date", valueLabel],
      rows: cells.map((c) => ({
        key: c.key,
        label: c.dateLabel,
        cells: [c.displayValue],
      })),
    },
  };
}
