import { describe, expect, it } from "vitest";
import {
  AE_ALERT_TONES,
  AE_BANNER_TONES,
  AE_SKELETON_VARIANTS,
  AE_STATUS_STATES,
  computeGaugeGeometry,
  computeMeterPercent,
  computeProgressPercent,
  evaluateMeterTone,
  getAlertDefaultIcon,
  getAlertRole,
  getBannerDefaultIcon,
  getBannerDefaultLabel,
  getStatusDefaultLabel,
} from "../src/index.js";

describe("feedback domain helpers", () => {
  it("exposes canonical alert and banner tones and resolves default icons and roles", () => {
    expect(AE_ALERT_TONES).toEqual(["info", "success", "warning", "danger"]);
    expect(AE_BANNER_TONES).toEqual(["info", "warning", "maintenance"]);

    expect(getAlertDefaultIcon("info")).toBe("info-circle");
    expect(getAlertDefaultIcon("success")).toBe("circle-check");
    expect(getAlertDefaultIcon("warning")).toBe("alert-triangle");
    expect(getAlertDefaultIcon("danger")).toBe("alert-circle");

    expect(getAlertRole("info")).toBe("status");
    expect(getAlertRole("warning")).toBe("status");
    expect(getAlertRole("success")).toBe("status");
    expect(getAlertRole("danger")).toBe("alert");
    expect(getAlertRole("info", true)).toBe("alert");

    expect(getBannerDefaultIcon("info")).toBe("info-circle");
    expect(getBannerDefaultIcon("warning")).toBe("alert-triangle");
    expect(getBannerDefaultIcon("maintenance")).toBe("clock");

    expect(getBannerDefaultLabel("info")).toBe("Announcement");
    expect(getBannerDefaultLabel("warning")).toBe("Service status");
    expect(getBannerDefaultLabel("maintenance")).toBe("Maintenance");
  });
});

describe("indicator domain helpers", () => {
  it("exposes status states, default labels, and skeleton variants", () => {
    expect(AE_STATUS_STATES).toEqual(["online", "degraded", "down", "maintenance", "unknown"]);
    expect(AE_SKELETON_VARIANTS).toEqual(["text", "title", "avatar", "block", "row", "card"]);

    expect(getStatusDefaultLabel("online")).toBe("Online");
    expect(getStatusDefaultLabel("degraded")).toBe("Degraded");
    expect(getStatusDefaultLabel("down")).toBe("Down");
    expect(getStatusDefaultLabel("maintenance")).toBe("Maintenance");
    expect(getStatusDefaultLabel("unknown")).toBe("Unknown");
  });

  it("computes clamped progress percentages and returns null when indeterminate", () => {
    expect(computeProgressPercent(undefined)).toBeNull();
    expect(computeProgressPercent(Number.NaN)).toBeNull();
    expect(computeProgressPercent(62, 100)).toBe(62);
    expect(computeProgressPercent(212, 400)).toBe(53);
    expect(computeProgressPercent(-10, 100)).toBe(0);
    expect(computeProgressPercent(150, 100)).toBe(100);
    expect(computeProgressPercent(50, 0)).toBe(0);
  });

  it("computes meter percentage and HTML-spec optimum/suboptimum/danger tone", () => {
    expect(computeMeterPercent(42, 0, 100)).toBe(42);
    expect(computeMeterPercent(50, 20, 120)).toBe(30);
    expect(computeMeterPercent(-5, 0, 100)).toBe(0);
    expect(computeMeterPercent(200, 0, 100)).toBe(100);
    expect(computeMeterPercent(50, 10, 10)).toBe(0);

    // Lower is better (disk usage: optimum=0, low=70, high=90)
    expect(evaluateMeterTone({ value: 42, min: 0, max: 100, low: 70, high: 90, optimum: 0 })).toBe(
      "success",
    );
    expect(evaluateMeterTone({ value: 78, min: 0, max: 100, low: 70, high: 90, optimum: 0 })).toBe(
      "warning",
    );
    expect(evaluateMeterTone({ value: 94, min: 0, max: 100, low: 70, high: 90, optimum: 0 })).toBe(
      "danger",
    );

    // Higher is better (cache hit rate: optimum=100, low=50, high=80)
    expect(
      evaluateMeterTone({ value: 88, min: 0, max: 100, low: 50, high: 80, optimum: 100 }),
    ).toBe("success");
    expect(
      evaluateMeterTone({ value: 65, min: 0, max: 100, low: 50, high: 80, optimum: 100 }),
    ).toBe("warning");
    expect(
      evaluateMeterTone({ value: 30, min: 0, max: 100, low: 50, high: 80, optimum: 100 }),
    ).toBe("danger");

    // Middle is optimum (temperature: optimum=50, low=30, high=70)
    expect(evaluateMeterTone({ value: 50, min: 0, max: 100, low: 30, high: 70, optimum: 50 })).toBe(
      "success",
    );
    expect(evaluateMeterTone({ value: 20, min: 0, max: 100, low: 30, high: 70, optimum: 50 })).toBe(
      "warning",
    );
    expect(evaluateMeterTone({ value: 85, min: 0, max: 100, low: 30, high: 70, optimum: 50 })).toBe(
      "warning",
    );
  });

  it("computes SVG gauge arc geometry cleanly across bounds and sweep angles", () => {
    // 270-degree open arc at 50%
    const half = computeGaugeGeometry({ value: 50, min: 0, max: 100, strokeWidth: 8 });
    expect(half.clampedValue).toBe(50);
    expect(half.ratio).toBe(0.5);
    expect(half.percent).toBe(50);
    expect(half.center).toBe(50);
    expect(half.radius).toBe(46);
    expect(half.startAngle).toBe(135);
    expect(half.circumference).toBeCloseTo(2 * Math.PI * 46, 5);
    expect(half.arcLength).toBeCloseTo(half.circumference * 0.75, 5);
    expect(half.dashOffset).toBeCloseTo(half.arcLength * 0.5, 5);
    expect(half.hasFill).toBe(true);

    // 0% produces empty fill (no stray rounded dot)
    const zero = computeGaugeGeometry({ value: -10, min: 0, max: 100 });
    expect(zero.clampedValue).toBe(0);
    expect(zero.ratio).toBe(0);
    expect(zero.percent).toBe(0);
    expect(zero.hasFill).toBe(false);
    expect(zero.dashOffset).toBeCloseTo(zero.arcLength, 5);

    // 100% produces zero dashOffset
    const full = computeGaugeGeometry({ value: 150, min: 0, max: 100 });
    expect(full.clampedValue).toBe(100);
    expect(full.ratio).toBe(1);
    expect(full.percent).toBe(100);
    expect(full.dashOffset).toBeCloseTo(0, 5);

    // 360-degree full ring starts at top (-90deg)
    const ring = computeGaugeGeometry({ value: 25, min: 0, max: 100, sweepAngle: 360 });
    expect(ring.startAngle).toBe(-90);
    expect(ring.arcLength).toBeCloseTo(ring.circumference, 5);
    expect(ring.dashOffset).toBeCloseTo(ring.circumference * 0.75, 5);
  });
});
