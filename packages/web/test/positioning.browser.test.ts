import "@applied-entropy/styles";
import { attachAnchorPositioning, supportsAnchorPositioning } from "@applied-entropy/core";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("@applied-entropy/core anchor positioning in Chromium", () => {
  it("uses native CSS Anchor Positioning when supported and cleans up on destroy", () => {
    const fixture = mountFixture(`
      <button id="trigger" type="button">Open</button>
      <div id="menu" popover>Item</div>
    `);
    cleanups.push(fixture.cleanup);

    const trigger = fixture.root.querySelector<HTMLElement>("#trigger")!;
    const menu = fixture.root.querySelector<HTMLElement>("#menu")!;
    const handle = attachAnchorPositioning(trigger, menu);
    cleanups.push(() => handle.destroy());

    if (supportsAnchorPositioning()) {
      expect(handle.mode).toBe("native");
      const anchorName = trigger.style.getPropertyValue("anchor-name").trim();
      expect(anchorName).toMatch(/^--ae-anchor-\d+$/);
      expect(menu.style.getPropertyValue("position-anchor").trim()).toBe(anchorName);

      handle.destroy();
      expect(trigger.style.getPropertyValue("anchor-name")).toBe("");
      expect(menu.style.getPropertyValue("position-anchor")).toBe("");
    }
  });

  it("positions, flips, clamps, and cleans up in fallback mode", () => {
    const fixture = mountFixture(`
      <button id="top-trigger" type="button" style="position: fixed; top: 80px; left: 100px; width: 100px; height: 32px;">Top</button>
      <div id="top-pop" style="width: 180px; height: 90px;">Floating</div>
      <button id="bottom-trigger" type="button" style="position: fixed; bottom: 20px; right: 12px; width: 80px; height: 32px;">Bottom</button>
      <div id="bottom-pop" style="width: 220px; height: 120px;">Flipped</div>
    `);
    cleanups.push(fixture.cleanup);

    const topTrigger = fixture.root.querySelector<HTMLElement>("#top-trigger")!;
    const topPop = fixture.root.querySelector<HTMLElement>("#top-pop")!;
    const topHandle = attachAnchorPositioning(topTrigger, topPop, {
      placement: "bottom-start",
      offset: 6,
      margin: 8,
      forceFallback: true,
    });
    cleanups.push(() => topHandle.destroy());

    expect(topHandle.mode).toBe("fallback");
    const topTriggerRect = topTrigger.getBoundingClientRect();
    const topPopRect = topPop.getBoundingClientRect();
    expect(Math.round(topPopRect.top)).toBe(Math.round(topTriggerRect.bottom + 6));
    expect(Math.round(topPopRect.left)).toBe(Math.round(topTriggerRect.left));

    const bottomTrigger = fixture.root.querySelector<HTMLElement>("#bottom-trigger")!;
    const bottomPop = fixture.root.querySelector<HTMLElement>("#bottom-pop")!;
    const bottomHandle = attachAnchorPositioning(bottomTrigger, bottomPop, {
      placement: "bottom-start",
      offset: 6,
      margin: 8,
      forceFallback: true,
    });
    cleanups.push(() => bottomHandle.destroy());

    const bottomTriggerRect = bottomTrigger.getBoundingClientRect();
    const bottomPopRect = bottomPop.getBoundingClientRect();
    // Near bottom-right corner: flips above anchor and clamps inside 8px viewport right margin.
    expect(Math.round(bottomPopRect.bottom)).toBe(Math.round(bottomTriggerRect.top - 6));
    expect(bottomPopRect.right).toBeLessThanOrEqual(window.innerWidth - 8 + 1);

    bottomHandle.destroy();
    expect(bottomPop.style.position).toBe("");
    expect(bottomPop.style.top).toBe("");
    expect(bottomPop.style.left).toBe("");
  });
});
