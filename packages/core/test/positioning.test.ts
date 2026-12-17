import { describe, expect, it } from "vitest";
import { computeAnchorPosition, supportsAnchorPositioning } from "../src/index.js";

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
});
