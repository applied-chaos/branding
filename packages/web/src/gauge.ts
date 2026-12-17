import {
  AE_ALERT_TONES,
  computeGaugeGeometry,
  type AeAlertTone,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeGaugeOptions {
  value?: number;
  min?: number;
  max?: number;
  strokeWidth?: number;
  sweepAngle?: number;
  tone?: AeAlertTone;
  valueText?: string;
}

export interface AeGaugeHandle extends AeHandle<AeGaugeOptions> {
  setValue: (value: number, valueText?: string) => void;
}

function readNumericAttr(el: HTMLElement, attr: string, fallback: number): number {
  const raw = el.getAttribute(attr);
  if (raw === null) {
    return fallback;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function syncGaugeElement(el: HTMLElement, options: AeGaugeOptions = {}): void {
  const min = options.min ?? readNumericAttr(el, "aria-valuemin", 0);
  const max = options.max ?? readNumericAttr(el, "aria-valuemax", 100);
  const value = options.value ?? readNumericAttr(el, "aria-valuenow", min);
  const strokeWidth =
    options.strokeWidth ??
    Number(el.querySelector(".ae-gauge__arc")?.getAttribute("stroke-width") ?? 8);
  const parsedSweep = Number(el.dataset.aeGaugeSweep);
  const sweepAngle =
    options.sweepAngle ?? (Number.isFinite(parsedSweep) && parsedSweep > 0 ? parsedSweep : 270);

  const geo = computeGaugeGeometry({
    value,
    min,
    max,
    strokeWidth: Number.isFinite(strokeWidth) && strokeWidth > 0 ? strokeWidth : 8,
    sweepAngle,
  });

  el.setAttribute("role", "meter");
  el.setAttribute("aria-valuemin", String(min));
  el.setAttribute("aria-valuemax", String(max));
  el.setAttribute("aria-valuenow", String(geo.clampedValue));
  if (options.valueText !== undefined) {
    el.setAttribute("aria-valuetext", options.valueText);
  }

  if (options.tone) {
    for (const tone of AE_ALERT_TONES) {
      el.classList.toggle(`ae-gauge--${tone}`, tone === options.tone);
    }
  }

  const rotate = `rotate(${geo.startAngle} ${geo.center} ${geo.center})`;
  const track = el.querySelector<SVGCircleElement>(".ae-gauge__track");
  if (track) {
    track.setAttribute("cx", String(geo.center));
    track.setAttribute("cy", String(geo.center));
    track.setAttribute("r", String(geo.radius));
    track.setAttribute("stroke-width", String(geo.strokeWidth));
    track.setAttribute("stroke-dasharray", geo.trackDashArray);
    track.setAttribute("transform", rotate);
  }

  const arc = el.querySelector<SVGCircleElement>(".ae-gauge__arc");
  if (arc) {
    arc.setAttribute("cx", String(geo.center));
    arc.setAttribute("cy", String(geo.center));
    arc.setAttribute("r", String(geo.radius));
    arc.setAttribute("stroke-width", String(geo.strokeWidth));
    arc.setAttribute("stroke-dasharray", geo.arcDashArray);
    arc.setAttribute("stroke-dashoffset", geo.dashOffset.toFixed(3));
    arc.setAttribute("transform", rotate);
  }
}

export function createGauge(el: HTMLElement, options: AeGaugeOptions = {}): AeGaugeHandle {
  let current: AeGaugeOptions = { ...options };
  syncGaugeElement(el, current);

  return {
    setValue(value: number, valueText?: string) {
      current = { ...current, value, ...(valueText !== undefined ? { valueText } : {}) };
      syncGaugeElement(el, current);
    },
    update(nextOptions?: Partial<AeGaugeOptions>) {
      if (!nextOptions) {
        syncGaugeElement(el, current);
        return;
      }
      current = { ...current, ...nextOptions };
      syncGaugeElement(el, current);
    },
    destroy() {
      // No listeners attached; geometry attributes remain cleanly rendered.
    },
  };
}

export function initGauges(root: ParentNode, _context: AeInitContext): void {
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-gauge]")) {
    markInitialized(el, "gauge");
    syncGaugeElement(el);
  }
}
