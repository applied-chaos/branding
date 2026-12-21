import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { init } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
  document.querySelectorAll(".ae-tooltip[data-ae-generated]").forEach((el) => el.remove());
});

function topmostAt(el: HTMLElement): Element | null {
  const rect = el.getBoundingClientRect();
  return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

describe("tooltip inside a top-layer popover", () => {
  it("shows above an open menu on hover and keyboard focus, for aria-disabled items", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="trigger" class="ae-btn" type="button" popovertarget="menu" style="position: fixed; top: 40px; left: 40px;">Menu</button>
        <div id="menu" class="ae-menu" popover role="menu" aria-label="Actions">
          <button id="ok" class="ae-menu__item" role="menuitem" type="button">Rename</button>
          <button id="off" class="ae-menu__item" role="menuitem" type="button" aria-disabled="true" data-ae-tooltip="Needs the owner role" data-ae-tooltip-placement="end">Delete</button>
          <button id="after" class="ae-menu__item" role="menuitem" type="button">Share</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const menu = fixture.root.querySelector<HTMLElement>("#menu")!;
    const off = fixture.root.querySelector<HTMLElement>("#off")!;
    menu.showPopover();
    menu.getAnimations().forEach((a) => a.finish());

    const tip = document.getElementById(off.getAttribute("aria-describedby")!)!;
    expect(tip.textContent).toBe("Needs the owner role");

    off.dispatchEvent(new PointerEvent("pointerenter"));
    expect(tip.matches(":popover-open")).toBe(true);
    expect(menu.matches(":popover-open")).toBe(true);
    await new Promise((r) => setTimeout(r, 250));
    expect(getComputedStyle(tip).visibility).toBe("visible");
    const hit = topmostAt(tip);
    expect(hit === tip || tip.contains(hit)).toBe(true);

    off.dispatchEvent(new PointerEvent("pointerleave"));
    expect(tip.matches(":popover-open")).toBe(false);
  });

  it("reaches aria-disabled items that carry a description with arrow keys", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="trigger" class="ae-btn" type="button" popovertarget="menu">Menu</button>
        <div id="menu" class="ae-menu" popover role="menu" aria-label="Actions">
          <button id="ok" class="ae-menu__item" role="menuitem" type="button">Rename</button>
          <button id="off" class="ae-menu__item" role="menuitem" type="button" aria-disabled="true" data-ae-tooltip="Needs the owner role">Delete</button>
          <button id="plain" class="ae-menu__item" role="menuitem" type="button" aria-disabled="true">Archive</button>
          <button id="after" class="ae-menu__item" role="menuitem" type="button">Share</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const menu = fixture.root.querySelector<HTMLElement>("#menu")!;
    menu.showPopover();
    const key = (k: string) =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key: k, bubbles: true }),
      );
    fixture.root.querySelector<HTMLElement>("#ok")!.focus();
    key("ArrowDown");
    expect(document.activeElement!.id).toBe("off");
    const tip = document.getElementById(document.activeElement!.getAttribute("aria-describedby")!)!;
    expect(tip.matches(":popover-open")).toBe(true);
    key("ArrowDown");
    expect(document.activeElement!.id).toBe("after");
    expect(tip.matches(":popover-open")).toBe(false);
  });
});
