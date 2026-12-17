import { clamp } from "./math.js";

export const AE_STATUS_STATES = ["online", "degraded", "down", "maintenance", "unknown"] as const;
export type AeStatusState = (typeof AE_STATUS_STATES)[number];

export const AE_SKELETON_VARIANTS = ["text", "title", "avatar", "block", "row", "card"] as const;
export type AeSkeletonVariant = (typeof AE_SKELETON_VARIANTS)[number];

export type AeMeterTone = "success" | "warning" | "danger";

export interface AeMeterOptions {
  value: number;
  min?: number;
  max?: number;
  low?: number;
  high?: number;
  optimum?: number;
}

export interface AeGaugeGeometryOptions {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  sweepAngle?: number;
}

export interface AeGaugeGeometry {
  clampedValue: number;
  ratio: number;
  percent: number;
  viewBoxSize: number;
  center: number;
  radius: number;
  strokeWidth: number;
  sweepAngle: number;
  startAngle: number;
  circumference: number;
  arcLength: number;
  dashOffset: number;
  trackDashArray: string;
  arcDashArray: string;
  hasFill: boolean;
}

const STATUS_DEFAULT_LABELS: Record<AeStatusState, string> = {
  online: "Online",
  degraded: "Degraded",
  down: "Down",
  maintenance: "Maintenance",
  unknown: "Unknown",
};

export function getStatusDefaultLabel(status: AeStatusState): string {
  return STATUS_DEFAULT_LABELS[status];
}

export function computeProgressPercent(value: number | undefined, max = 100): number | null {
  if (value === undefined || !Number.isFinite(value)) {
    return null;
  }
  if (!Number.isFinite(max) || max <= 0) {
    return 0;
  }
  return clamp((value / max) * 100, 0, 100);
}

export function computeMeterPercent(value: number, min = 0, max = 100): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return 0;
  }
  return clamp(((value - min) / (max - min)) * 100, 0, 100);
}

export function evaluateMeterTone(options: AeMeterOptions): AeMeterTone {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  if (max <= min) {
    return "success";
  }

  const value = clamp(options.value, min, max);
  const low = options.low !== undefined ? clamp(options.low, min, max) : min;
  const high = options.high !== undefined ? clamp(options.high, low, max) : max;
  const optimum =
    options.optimum !== undefined ? clamp(options.optimum, min, max) : (min + max) / 2;

  // Follows the HTML Living Standard <meter> optimum/suboptimum/even-less-good regions.
  if (optimum < low) {
    if (value <= low) {
      return "success";
    }
    return value <= high ? "warning" : "danger";
  }

  if (optimum > high) {
    if (value >= high) {
      return "success";
    }
    return value >= low ? "warning" : "danger";
  }

  if (value >= low && value <= high) {
    return "success";
  }
  return "warning";
}

const SVG_TOP_DEG = -90;
const SVG_BOTTOM_DEG = 90;

function computeArcStartAngle(sweepAngle: number): number {
  return sweepAngle >= 360 ? SVG_TOP_DEG : SVG_BOTTOM_DEG + (360 - sweepAngle) / 2;
}

export function computeGaugeGeometry(options: AeGaugeGeometryOptions): AeGaugeGeometry {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const viewBoxSize = options.size ?? 100;
  const strokeWidth = options.strokeWidth ?? 8;
  const sweepAngle = clamp(options.sweepAngle ?? 270, 30, 360);

  const clampedValue = max > min ? clamp(options.value, min, max) : min;
  const ratio = max > min ? (clampedValue - min) / (max - min) : 0;
  const percent = ratio * 100;

  const center = viewBoxSize / 2;
  const radius = Math.max(1, center - strokeWidth / 2);
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (sweepAngle / 360);
  const dashOffset = arcLength * (1 - ratio);
  const startAngle = computeArcStartAngle(sweepAngle);
  const hasFill = ratio > 0;

  return {
    clampedValue,
    ratio,
    percent,
    viewBoxSize,
    center,
    radius,
    strokeWidth,
    sweepAngle,
    startAngle,
    circumference,
    arcLength,
    dashOffset,
    trackDashArray: `${arcLength.toFixed(3)} ${circumference.toFixed(3)}`,
    arcDashArray: hasFill
      ? `${arcLength.toFixed(3)} ${circumference.toFixed(3)}`
      : `0 ${circumference.toFixed(3)}`,
    hasFill,
  };
}
