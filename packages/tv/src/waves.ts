interface RibbonSpec {
  readonly yLeft: number;
  readonly yRight: number;
  readonly crest: number;
  readonly amp: number;
  readonly thickLeft: number;
  readonly thickRight: number;
  readonly speed: number;
  readonly phase: number;
  readonly gradient: "n" | "s";
  readonly opacity: number;
}

interface WaveInstance {
  el: HTMLElement;
  svg: SVGSVGElement;
  paths: SVGPathElement[];
  gloss: SVGLinearGradientElement;
  observer: IntersectionObserver | null;
  lift: number;
  target: number;
  dirty: boolean;
  visible: boolean;
  still: boolean;
}

const RIBBONS: readonly RibbonSpec[] = [
  {
    yLeft: 960,
    yRight: 760,
    crest: 70,
    amp: 34,
    thickLeft: 150,
    thickRight: 70,
    speed: 0.55,
    phase: 0.0,
    gradient: "n",
    opacity: 0.55,
  },
  {
    yLeft: 990,
    yRight: 800,
    crest: 60,
    amp: 28,
    thickLeft: 110,
    thickRight: 60,
    speed: 0.45,
    phase: 2.1,
    gradient: "n",
    opacity: 0.4,
  },
  {
    yLeft: 1000,
    yRight: 840,
    crest: 80,
    amp: 30,
    thickLeft: 80,
    thickRight: 44,
    speed: 0.6,
    phase: 1.2,
    gradient: "s",
    opacity: 0.26,
  },
  {
    yLeft: 1020,
    yRight: 860,
    crest: 90,
    amp: 24,
    thickLeft: 52,
    thickRight: 30,
    speed: 0.75,
    phase: 3.3,
    gradient: "s",
    opacity: 0.42,
  },
  {
    yLeft: 1036,
    yRight: 880,
    crest: 100,
    amp: 20,
    thickLeft: 24,
    thickRight: 14,
    speed: 1,
    phase: 4.6,
    gradient: "s",
    opacity: 0.78,
  },
];

const LOOP_SECONDS = 14;
const SWELL = 1;
const SPECTRUM = [
  "violet",
  "pink",
  "red",
  "orange",
  "yellow",
  "green",
  "sky",
  "blue",
  "purple",
] as const;

const instances: WaveInstance[] = [];
const cleanups = new WeakMap<HTMLElement, () => void>();
let phaseTime = 0;
let lastTimestamp = 0;
let rafId = 0;
let uid = 0;
let visibilityBound = false;

function isReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildRibbonPath(r: RibbonSpec, liftOffset: number): [string, string] {
  const top: string[] = [];
  const bot: string[] = [];
  const amp = r.amp * SWELL;
  const crest = r.crest * (1 + 0.18 * SWELL * Math.sin(phaseTime * 0.5 + r.phase));
  const cx = 0.8 + 0.04 * Math.sin(phaseTime * 0.3 + r.phase * 0.5);

  for (let n = 0; n <= 64; n++) {
    const u = n / 64;
    const x = (u * 1920).toFixed(1);
    const base =
      r.yLeft +
      (r.yRight - r.yLeft) * u -
      crest * Math.exp(-(((u - cx) / 0.15) ** 2)) -
      crest * 0.35 * Math.exp(-(((u - 0.28) / 0.1) ** 2)) -
      liftOffset;
    const y =
      base +
      amp * Math.sin(6.28 * u * 1.2 + r.phase + phaseTime * r.speed) +
      amp * 0.5 * Math.sin(6.28 * u * 2.6 - phaseTime * r.speed * 0.7 + r.phase) +
      amp * 0.25 * Math.sin(6.28 * u * 4.3 + phaseTime * r.speed * 1.6 + r.phase * 2);
    const th =
      (r.thickLeft + (r.thickRight - r.thickLeft) * u) *
      (1 + 0.3 * Math.sin(6.28 * u * 1.7 + phaseTime * r.speed * 0.5 + r.phase));
    top.push(`${x},${y.toFixed(1)}`);
    bot.unshift(`${x},${(y + th).toFixed(1)}`);
  }

  const line = `M${top.join("L")}`;
  return [`${line}L${bot.join("L")}Z`, line];
}

function drawWave(w: WaveInstance): void {
  let frontLine = "";
  RIBBONS.forEach((ribbon, idx) => {
    const [fillPath, strokeLine] = buildRibbonPath(ribbon, w.lift);
    w.paths[idx]?.setAttribute("d", fillPath);
    frontLine = strokeLine;
  });
  w.paths[5]?.setAttribute("d", frontLine);
  const gx = ((phaseTime * 260) % 2900) - 500;
  w.gloss.setAttribute("x1", String(gx));
  w.gloss.setAttribute("x2", String(gx + 500));
}

function stepFrame(now: number): void {
  rafId = 0;
  const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  phaseTime += dt * (6.28 / LOOP_SECONDS);

  let busy = false;
  for (let i = instances.length - 1; i >= 0; i--) {
    const w = instances[i]!;
    if (!w.el.isConnected) {
      w.observer?.disconnect();
      instances.splice(i, 1);
      continue;
    }
    const gap = w.target - w.lift;
    if (Math.abs(gap) > 0.1) {
      w.lift += gap * Math.min(1, dt * 1.5);
      w.dirty = true;
    } else {
      w.lift = w.target;
    }
    if (w.still ? w.dirty : w.visible) {
      drawWave(w);
    }
    w.dirty = Math.abs(w.target - w.lift) > 0.1;
    busy = busy || w.dirty || !w.still;
  }

  if (busy && !document.hidden) {
    rafId = requestAnimationFrame(stepFrame);
  }
}

function scheduleAnimationFrame(): void {
  if (rafId || document.hidden || instances.length === 0) {
    return;
  }
  lastTimestamp = performance.now();
  rafId = requestAnimationFrame(stepFrame);
}

function ensureVisibilityListener(): void {
  if (visibilityBound || typeof document === "undefined") {
    return;
  }
  visibilityBound = true;
  document.addEventListener("visibilitychange", () => {
    lastTimestamp = performance.now();
    scheduleAnimationFrame();
  });
}

export function waves(el: HTMLElement): () => void {
  const existing = cleanups.get(el);
  if (existing) {
    return existing;
  }

  ensureVisibilityListener();
  el.dataset.aeInit = "1";

  const id = `aetv${uid++}`;
  const stops = SPECTRUM.map(
    (name, idx) => `<stop offset="${idx / 8}" style="stop-color:var(--ae-spectrum-${name})"/>`,
  ).join("");
  const ribbonPaths = RIBBONS.map(
    (r, idx) =>
      `<path fill="url(#${id}${r.gradient})" opacity="${r.opacity}"${idx === 2 ? ` filter="url(#${id}f)"` : ""}/>`,
  ).join("");

  el.insertAdjacentHTML(
    "beforeend",
    `<svg viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true"><defs>` +
      `<linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1920" y2="0">${stops}</linearGradient>` +
      `<linearGradient id="${id}n"><stop offset="0" style="stop-color:var(--ae-tv-wave-navy-a)"/><stop offset="1" style="stop-color:var(--ae-tv-wave-navy-b)"/></linearGradient>` +
      `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="-500" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
      `<filter id="${id}f"><feGaussianBlur stdDeviation="6"/></filter></defs>` +
      `${ribbonPaths}<path fill="none" stroke="url(#${id}g)" stroke-width="3" stroke-linecap="round"/></svg>`,
  );

  const svg = el.lastElementChild as SVGSVGElement;
  const gloss = svg.querySelector<SVGLinearGradientElement>(`[id="${id}g"]`)!;
  const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path"));
  const target = Number(el.dataset.aeTvLift) || 0;

  const instance: WaveInstance = {
    el,
    svg,
    paths,
    gloss,
    observer: null,
    lift: target,
    target,
    dirty: true,
    visible: true,
    still: isReducedMotion() || el.dataset.aeTvWaves === "static",
  };

  if (typeof IntersectionObserver !== "undefined") {
    instance.observer = new IntersectionObserver(([entry]) => {
      if (entry) {
        instance.visible = entry.isIntersecting;
        scheduleAnimationFrame();
      }
    });
    instance.observer.observe(el);
  }

  instances.push(instance);
  drawWave(instance);
  scheduleAnimationFrame();

  const cleanup = (): void => {
    instance.observer?.disconnect();
    const idx = instances.indexOf(instance);
    if (idx !== -1) {
      instances.splice(idx, 1);
    }
    if (instances.length === 0 && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    svg.remove();
    cleanups.delete(el);
    delete el.dataset.aeInit;
  };

  cleanups.set(el, cleanup);
  return cleanup;
}

export function lift(el: HTMLElement, offsetPx: number): void {
  const instance = instances.find((item) => item.el === el);
  if (instance) {
    instance.target = offsetPx;
    instance.dirty = true;
    scheduleAnimationFrame();
  }
}
