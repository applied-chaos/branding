import { describe, expect, it } from "vitest";
import { AeAlert, AeBanner } from "../../packages/vue/dist/index.js";

// Only the production build shows this: dev compiles skip the prop type check
describe("built Vue prop types", () => {
  it.each([
    ["AeAlert", AeAlert],
    ["AeBanner", AeBanner],
  ])("%s accepts an icon name or false", (_name, component) => {
    const { icon } = (component as unknown as { props: Record<string, { type: unknown }> }).props;
    expect(icon?.type).toEqual([String, Boolean]);
  });
});
