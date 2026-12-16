<script setup lang="ts">
import { computed } from "vue";

export interface ChartPoint { t: number; v: number }
export interface ChartBand { t: number; lo: number; hi: number }
export interface ChartSeries { name: string; points: ChartPoint[]; band?: ChartBand[] }
export interface ChartGap { from: number; to: number }

// t values are epoch milliseconds. Gaps break lines and are shaded; labels are UTC.
const props = withDefaults(defineProps<{
  title: string;
  series: ChartSeries[];
  from: number;
  to: number;
  gaps?: ChartGap[];
  gapLabel?: string;
  intY?: boolean;
  w?: number;
  h?: number;
  emptyText?: string;
  /** Line only, no axes, tooltips or legend; sized by CSS width, aria-hidden */
  spark?: boolean;
  /** One column per point, first series only */
  bar?: boolean;
  /** Add a "View as table" disclosure with the same data */
  table?: boolean;
}>(), { gaps: () => [], gapLabel: "No data", w: 720, h: 220, emptyText: "Points appear once the Bridge reports." });

const PAD = { l: 40, r: 8, t: 8, b: 24 };
const MAX_POINTS = 300;
const f1 = (n: number) => n.toFixed(1);
const num = (n: number) => String(Math.round(n * 100) / 100);
const utc = (t: number, opts: Intl.DateTimeFormatOptions) => new Date(t).toLocaleString("en-GB", { timeZone: "UTC", ...opts });
const clock = (t: number) => utc(t, { hour: "2-digit", minute: "2-digit", hour12: false });
const stamp = (t: number) => `${utc(t, { day: "numeric", month: "short" })} ${clock(t)}`;

function thin<T>(pts: T[]): T[] {
  if (pts.length <= MAX_POINTS) return pts;
  const stride = Math.ceil(pts.length / MAX_POINTS);
  const out = pts.filter((_, i) => i % stride === 0);
  if (out[out.length - 1] !== pts[pts.length - 1]) out.push(pts[pts.length - 1]);
  return out;
}

function niceStep(raw: number, whole: boolean): number {
  if (raw <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const s = [1, 2, 5].map((m) => m * mag).find((m) => raw <= m) ?? 10 * mag;
  return whole ? Math.max(1, Math.ceil(s)) : s;
}

const v = computed(() => {
  const series = props.series.map((s) => ({ ...s, points: thin(s.points) }));
  if (!series.some((s) => s.points.length)) return undefined;
  const left = props.spark ? 0 : PAD.l, right = props.spark ? props.w : props.w - PAD.r;
  const top = props.spark ? 2 : PAD.t, bottom = props.spark ? props.h - 2 : props.h - PAD.b;
  const span = props.to - props.from;
  const x = (t: number) => (span <= 0 ? left : Math.min(right, Math.max(left, left + ((t - props.from) / span) * (right - left))));
  const maxV = Math.max(0, ...props.series.flatMap((s) => [...s.points.map((p) => p.v), ...(s.band ?? []).map((b) => b.hi)]));
  const step = niceStep(maxV / 4, !!props.intY);
  const yMax = Math.max(step, Math.ceil(maxV / step) * step);
  const y = (val: number) => bottom - (val / yMax) * (bottom - top);
  const yTicks: { pos: string; label: string }[] = [];
  for (let val = 0; val <= yMax + step / 2; val += step) yTicks.push({ pos: f1(y(val)), label: num(val) });
  const long = span > 48 * 3600_000;
  const xTicks = [0, 1, 2, 3, 4].map((i) => {
    const t = props.from + (i / 4) * span;
    return { pos: f1(x(t)), label: long ? utc(t, { day: "numeric", month: "short" }) : clock(t) };
  });
  const gapBetween = (a: number, b: number) => props.gaps.some((g) => g.from < b && g.to > a);
  const multi = series.length > 1;
  const lines = series.map((s, i) => {
    const bandAt = new Map((s.band ?? []).map((b) => [b.t, b]));
    let path = "", band = "";
    const dots: { x: string; y: string }[] = [];
    let seg: ChartPoint[] = [];
    const flush = () => {
      if (seg.length === 1) dots.push({ x: f1(x(seg[0].t)), y: f1(y(seg[0].v)) });
      else if (seg.length > 1) {
        path += seg.map((p, j) => `${j ? "L" : "M"}${f1(x(p.t))} ${f1(y(p.v))} `).join("");
        if (bandAt.size) {
          band += seg.map((p, j) => `${j ? "L" : "M"}${f1(x(p.t))} ${f1(y(bandAt.get(p.t)?.hi ?? p.v))} `).join("");
          band += [...seg].reverse().map((p) => `L${f1(x(p.t))} ${f1(y(bandAt.get(p.t)?.lo ?? p.v))} `).join("") + "Z ";
        }
      }
      seg = [];
    };
    s.points.forEach((p, j) => {
      if (j > 0 && gapBetween(s.points[j - 1].t, p.t)) flush();
      seg.push(p);
    });
    flush();
    return { s: multi ? i + 1 : 0, name: s.name, path, band, dots };
  });
  const times = [...new Set(series.flatMap((s) => s.points.map((p) => p.t)))].sort((a, b) => a - b);
  const hits = times.map((t, i) => {
    const lo = i ? (x(times[i - 1]) + x(t)) / 2 : left;
    const hi = i < times.length - 1 ? (x(t) + x(times[i + 1])) / 2 : right;
    const rows = series.map((s, k) => {
      const p = s.points.find((q) => q.t === t);
      return `${s.name}|${p ? num(p.v) : "-"}|${multi ? k + 1 : ""}`;
    });
    return { x: f1(lo), w: f1(hi - lo), xc: f1(x(t)), tip: [stamp(t), ...rows].join(";") };
  });
  const slot = times.length > 1 ? Math.min(...times.slice(1).map((t, i) => x(t) - x(times[i]))) : right - left;
  const bw = Math.max(1, slot * 0.6);
  const bars = props.bar
    ? series[0].points.map((p) => {
        const x0 = x(p.t) - bw / 2, x1 = x0 + bw, top = y(p.v);
        const r = Math.min(4, (bottom - top) / 2, bw / 2);
        return { d: `M${f1(x0)} ${f1(bottom)}V${f1(top + r)}Q${f1(x0)} ${f1(top)} ${f1(x0 + r)} ${f1(top)}H${f1(x1 - r)}Q${f1(x1)} ${f1(top)} ${f1(x1)} ${f1(top + r)}V${f1(bottom)}Z`, tip: `${stamp(p.t)};${series[0].name}|${num(p.v)}|` };
      })
    : [];
  const rows = [...times].reverse().map((t) => ({ t, label: long ? utc(t, { day: "numeric", month: "short", year: "numeric" }) : stamp(t), cells: series.map((s) => { const p = s.points.find((q) => q.t === t); return p ? num(p.v) : "-"; }) }));
  const gaps = props.gaps
    .filter((g) => g.to >= props.from && g.from <= props.to)
    .map((g) => ({ x: f1(x(g.from)), w: f1(x(g.to) - x(g.from)), tip: `${props.gapLabel};From|${stamp(g.from)}|;To|${stamp(g.to)}|` }));
  return { left: f1(left), right: f1(right), top: f1(top), bottom: f1(bottom), plotH: f1(bottom - top), yTicks, xTicks, lines, hits, gaps, multi, bars, rows, names: series.map((s) => s.name) };
});
</script>

<template>
  <svg v-if="spark" :viewBox="`0 0 ${w} ${h}`" preserveAspectRatio="none" aria-hidden="true" style="display: block; width: 100%; height: 40px; overflow: visible">
    <template v-if="v">
      <path v-for="l in v.lines" :key="l.name" v-show="l.path" class="ae-chart__line" :d="l.path" style="stroke-width: 1.5; vector-effect: non-scaling-stroke" />
    </template>
  </svg>
  <figure v-else class="ae-chart">
    <div v-if="!v" class="ae-chart-empty"><strong>No data yet</strong><span>{{ emptyText }}</span></div>
    <template v-else>
      <div class="ae-chart__plot">
        <svg :viewBox="`0 0 ${w} ${h}`" role="img" :aria-label="title">
          <template v-for="t in v.yTicks" :key="t.pos">
            <line class="ae-chart__grid" :x1="v.left" :x2="v.right" :y1="t.pos" :y2="t.pos" />
            <text :x="v.left" dx="-6" :y="t.pos" dy="3" text-anchor="end">{{ t.label }}</text>
          </template>
          <line class="ae-chart__baseline" :x1="v.left" :x2="v.right" :y1="v.bottom" :y2="v.bottom" />
          <text v-for="(t, i) in v.xTicks" :key="i" :x="t.pos" :y="v.bottom" dy="16" :text-anchor="i === 0 ? 'start' : i === 4 ? 'end' : 'middle'">{{ t.label }}</text>
          <g v-if="bar" class="ae-chart__bars"><path v-for="(b, i) in v.bars" :key="i" class="ae-chart__bar" tabindex="0" :d="b.d" :data-tip="b.tip" /></g>
          <template v-for="l in bar ? [] : v.lines" :key="l.name">
            <path v-if="l.band" class="ae-chart__area" :data-s="l.s || undefined" :d="l.band" />
            <path v-if="l.path" class="ae-chart__line" :data-s="l.s || undefined" :d="l.path" />
            <circle v-for="(d, i) in l.dots" :key="i" class="ae-chart__dot" :data-s="v.multi ? 1 : undefined" :cx="d.x" :cy="d.y" r="3" />
          </template>
          <line v-if="!bar" class="ae-chart__cursor" x1="0" x2="0" :y1="v.top" :y2="v.bottom" />
          <rect v-for="(hit, i) in bar ? [] : v.hits" :key="i" class="ae-chart__hit" tabindex="0" :x="hit.x" :y="v.top" :width="hit.w" :height="v.plotH" :data-x="hit.xc" :data-tip="hit.tip" />
          <rect v-for="(g, i) in v.gaps" :key="`g${i}`" class="ae-chart__area" :x="g.x" :y="v.top" :width="g.w" :height="v.plotH" :data-tip="g.tip" />
        </svg>
      </div>
      <ul v-if="!bar" class="ae-legend ae-legend--lines">
        <li v-for="l in v.lines" :key="l.name" :data-s="l.s || undefined">{{ l.name }}</li>
        <li v-if="v.gaps.length">Shaded: no data</li>
      </ul>
      <details v-if="table" class="ae-chart__table">
        <summary>View as table</summary>
        <div class="ae-table-wrap" role="region" :aria-label="`${title} data`" tabindex="0">
          <table class="ae-table ae-table--compact">
            <thead><tr><th scope="col">Date</th><th v-for="n in v.names" :key="n" scope="col">{{ n }}</th></tr></thead>
            <tbody><tr v-for="r in v.rows" :key="r.t"><th scope="row">{{ r.label }}</th><td v-for="(c, i) in r.cells" :key="i" class="ae-table__num">{{ c }}</td></tr></tbody>
          </table>
        </div>
      </details>
    </template>
  </figure>
</template>
