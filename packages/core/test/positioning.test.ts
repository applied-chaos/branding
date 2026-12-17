import { describe, expect, it } from "vitest";
import {
  computeAnchorPosition,
  computeTooltipPosition,
  supportsAnchorPositioning,
} from "../src/index.js";

describe("@applied-entropy/core anchor positioning", () => {
  const viewport = { width: 800, height: 600 };

  it("reports false for CSS Anchor Positioning outside a browser", () => {
    expect(supportsAnchorPositioning()).toBe(false);
  });

  it("places floating content below and start-aligned by default", () => {
    const result = computeAnchorPosition(
      { top: 100, left: 120, right: 220, bottom: 136, width: 100, height: 36 },
      { width: 200, height: 140 },
      viewport,
    );

    expect(result).toEqual({ top: 142, left: 120, placement: "bottom-start" });
  });

  it("aligns floating content to the anchor trailing edge for bottom-end", () => {
    const result = computeAnchorPosition(
      { top: 100, left: 400, right: 500, bottom: 136, width: 100, height: 36 },
      { width: 200, height: 140 },
      viewport,
      { placement: "bottom-end" },
    );

    expect(result).toEqual({ top: 142, left: 300, placement: "bottom-end" });
  });

  it("clamps horizontal placement inside the viewport margin", () => {
    const rightOverflow = computeAnchorPosition(
      { top: 100, left: 720, right: 780, bottom: 136, width: 60, height: 36 },
      { width: 200, height: 120 },
      viewport,
      { placement: "bottom-start", margin: 8 },
    );
    expect(rightOverflow.left).toBe(592);

    const leftOverflow = computeAnchorPosition(
      { top: 100, left: 20, right: 60, bottom: 136, width: 40, height: 36 },
      { width: 200, height: 120 },
      viewport,
      { placement: "bottom-end", margin: 8 },
    );
    expect(leftOverflow.left).toBe(8);
  });

  it("flips above the anchor when overflowing the bottom edge with room above", () => {
    const result = computeAnchorPosition(
      { top: 520, left: 100, right: 200, bottom: 556, width: 100, height: 36 },
      { width: 180, height: 120 },
      viewport,
      { placement: "bottom-start", offset: 6, margin: 8 },
    );

    expect(result).toEqual({ top: 394, left: 100, placement: "top-start" });
  });

  it("flips below the anchor when top-placed and overflowing the top edge", () => {
    const result = computeAnchorPosition(
      { top: 40, left: 100, right: 200, bottom: 76, width: 100, height: 36 },
      { width: 180, height: 120 },
      viewport,
      { placement: "top-end", offset: 6, margin: 8 },
    );

    expect(result).toEqual({ top: 82, left: 20, placement: "bottom-end" });
  });

  it("places tooltips on top, bottom, start, and end with flipping and clamping", () => {
    const anchor = { top: 200, left: 300, right: 400, bottom: 236, width: 100, height: 36 };
    const tip = { width: 120, height: 30 };

    expect(computeTooltipPosition(anchor, tip, viewport)).toEqual({
      top: 162,
      left: 290,
      placement: "top",
    });

    expect(computeTooltipPosition(anchor, tip, viewport, { placement: "bottom" })).toEqual({
      top: 244,
      left: 290,
      placement: "bottom",
    });

    expect(computeTooltipPosition(anchor, tip, viewport, { placement: "start" })).toEqual({
      top: 203,
      left: 172,
      placement: "start",
    });

    expect(computeTooltipPosition(anchor, tip, viewport, { placement: "end" })).toEqual({
      top: 203,
      left: 408,
      placement: "end",
    });

    // Near top edge: flips to bottom.
    const nearTop = computeTooltipPosition(
      { top: 10, left: 20, right: 80, bottom: 46, width: 60, height: 36 },
      tip,
      viewport,
      { placement: "top", offset: 8, margin: 8 },
    );
    expect(nearTop).toEqual({ top: 54, left: 8, placement: "bottom" });

    // Near left edge: start flips to end.
    const nearLeft = computeTooltipPosition(
      { top: 200, left: 20, right: 80, bottom: 236, width: 60, height: 36 },
      tip,
      viewport,
      { placement: "start", offset: 8, margin: 8 },
    );
    expect(nearLeft).toEqual({ top: 203, left: 88, placement: "end" });
  });
});
