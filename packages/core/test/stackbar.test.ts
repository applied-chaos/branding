import { describe, expect, it } from "vitest";
import { stackbarCapacity } from "../src/index.js";

describe("stackbarCapacity", () => {
  it("reports use against capacity and where capacity falls when over", () => {
    expect(stackbarCapacity([2, 4, 3], 24)).toEqual({ used: 9, over: false, cap: 100 });
    expect(stackbarCapacity([24], 24)).toEqual({ used: 24, over: false, cap: 100 });
    expect(stackbarCapacity([20, 10], 24)).toEqual({ used: 30, over: true, cap: 80 });
  });
});
