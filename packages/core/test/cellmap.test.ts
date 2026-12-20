import { describe, expect, it } from "vitest";
import { cellmapLevel, countCellmapTones, summariseCellmapBlocks } from "../src/index.js";

describe("cellmap helpers", () => {
  it("maps fill to level steps, any use at least level 1", () => {
    expect([0, -1, Number.NaN, 0.001, 0.25, 0.26, 0.5, 0.75, 0.9, 1, 2].map(cellmapLevel)).toEqual([
      0, 0, 0, 1, 1, 2, 2, 3, 4, 4, 4,
    ]);
  });

  it("counts tones, treating untoned cells as free and skipping fill-only blocks", () => {
    const counts = countCellmapTones([
      { tone: 1 },
      { tone: 2 },
      { tone: 2 },
      { tone: "reserved" },
      {},
      { fill: 0.5 },
    ]);
    expect(Object.fromEntries(counts)).toEqual({ 1: 1, 2: 2, reserved: 1, free: 1 });
  });

  it("summarises used items into equal blocks", () => {
    const blocks = summariseCellmapBlocks([0, 1, 1, 255, 256, 65535, -1, 70000], 65536, 256);
    expect(blocks).toHaveLength(256);
    expect(blocks[0]).toEqual({ index: 0, used: 3, size: 256, fill: 3 / 256 });
    expect(blocks[1]).toMatchObject({ used: 1 });
    expect(blocks[255]).toMatchObject({ used: 1, size: 256 });
    expect(blocks.reduce((sum, b) => sum + b.used, 0)).toBe(5);
  });

  it("gives the last block the remainder when total does not divide evenly", () => {
    const blocks = summariseCellmapBlocks([9], 10, 4);
    expect(blocks.map((b) => b.size)).toEqual([3, 3, 3, 1]);
    expect(blocks[3]).toEqual({ index: 3, used: 1, size: 1, fill: 1 });
  });
});
