import "@applied-entropy/styles/all.css";
import { supportsAnchorPositioning } from "@applied-entropy/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { createPopover, createTooltip, init } from "../src/index.js";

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

describe("@applied-entropy/web Popover", () => {
  it("opens, syncs aria-expanded, supports native & forceFallback placement, dismisses on Escape, and returns focus", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="native-trigger" class="ae-btn ae-btn--ghost" type="button" popovertarget="native-pop" aria-haspopup="dialog" aria-expanded="false" style="position: fixed; top: 80px; left: 100px;">
          Cache info
        </button>
        <div id="native-pop" class="ae-popover" popover role="dialog" aria-labelledby="native-pop-t">
          <h2 id="native-pop-t" class="ae-popover__title">Cache hit rate</h2>
          <p class="ae-popover__body">87% served from local NVMe.</p>
          <div class="ae-popover__footer">
            <button id="pop-close" class="ae-btn ae-btn--quiet ae-btn--sm" type="button" popovertarget="native-pop" popovertargetaction="hide">Dismiss</button>
          </div>
        </div>

        <button id="fb-trigger" class="ae-btn ae-btn--ghost" type="button" style="position: fixed; bottom: 20px; right: 20px;">
          Fallback popover
        </button>
        <div id="fb-pop" class="ae-popover" popover role="dialog" aria-label="Fallback popover">
          <p class="ae-popover__body">Positioned via Headless Core JS fallback.</p>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const trigger = fixture.root.querySelector<HTMLButtonElement>("#native-trigger")!;
    const pop = fixture.root.querySelector<HTMLElement>("#native-pop")!;

    trigger.focus();
    trigger.click();
    expect(pop.matches(":popover-open")).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    if (supportsAnchorPositioning()) {
      expect(trigger.style.getPropertyValue("anchor-name").trim()).toMatch(/^--ae-anchor-\d+$/);
      expect(pop.style.getPropertyValue("position-anchor").trim()).toBe(
        trigger.style.getPropertyValue("anchor-name").trim(),
      );
    }

    expect(getComputedStyle(pop).boxShadow).not.toBe("none");

    await assertAccessible(fixture.root);

    fixture.root.querySelector<HTMLButtonElement>("#pop-close")!.click();
    expect(pop.matches(":popover-open")).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    const fbTrigger = fixture.root.querySelector<HTMLButtonElement>("#fb-trigger")!;
    const fbPop = fixture.root.querySelector<HTMLElement>("#fb-pop")!;
    const fbHandle = createPopover(fbTrigger, fbPop, {
      placement: "bottom-start",
      offset: 6,
      margin: 8,
      forceFallback: true,
    });
    cleanups.push(() => fbHandle.destroy());

    expect(fbHandle.mode).toBe("fallback");
    fbHandle.open();
    expect(fbHandle.isOpen()).toBe(true);
    expect(fbTrigger.getAttribute("aria-expanded")).toBe("true");

    const triggerRect = fbTrigger.getBoundingClientRect();
    const popRect = fbPop.getBoundingClientRect();
    expect(popRect.bottom).toBeLessThanOrEqual(triggerRect.top - 5);
    expect(popRect.right).toBeLessThanOrEqual(window.innerWidth - 7);

    fbHandle.close();
    expect(fbHandle.isOpen()).toBe(false);
    expect(fbTrigger.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("@applied-entropy/web Tooltip", () => {
  it("supports host Escape dismissal without trapping pointer and shorthand data-ae-tooltip with fallback", async () => {
    const fixture = mountFixture(`
      <main>
        <span class="ae-tooltip-host" id="host-1">
          <button id="tip-btn-1" class="ae-btn ae-btn--ghost" type="button" aria-describedby="tt-1">Purge cache</button>
          <span class="ae-tooltip" id="tt-1" role="tooltip">Deletes 1.2 TB from local disk.</span>
        </span>

        <button id="tip-btn-2" class="ae-btn ae-btn--ghost" type="button" data-ae-tooltip="Refresh departures" data-ae-tooltip-placement="bottom" style="position: fixed; top: 120px; left: 160px;">
          Refresh
        </button>

        <button id="tip-btn-3" class="ae-btn ae-btn--ghost" type="button" style="position: fixed; top: 20px; left: 160px;">
          Fallback tip
        </button>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const host1 = fixture.root.querySelector<HTMLElement>("#host-1")!;
    const btn1 = fixture.root.querySelector<HTMLButtonElement>("#tip-btn-1")!;
    const tt1 = fixture.root.querySelector<HTMLElement>("#tt-1")!;

    btn1.focus();
    expect(getComputedStyle(tt1).visibility).toBe("visible");

    btn1.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(host1.hasAttribute("data-ae-dismissed")).toBe(true);
    expect(getComputedStyle(tt1).visibility).toBe("hidden");
    expect(document.activeElement).toBe(btn1);

    btn1.blur();
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(host1.hasAttribute("data-ae-dismissed")).toBe(false);

    const btn2 = fixture.root.querySelector<HTMLButtonElement>("#tip-btn-2")!;
    const tip2Id = btn2.getAttribute("aria-describedby");
    expect(tip2Id).toBeTruthy();
    const tip2 = document.getElementById(tip2Id!)!;
    expect(tip2.getAttribute("role")).toBe("tooltip");
    expect(tip2.textContent).toBe("Refresh departures");

    btn2.focus();
    expect(tip2.hasAttribute("data-open")).toBe(true);
    btn2.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(tip2.hasAttribute("data-open")).toBe(false);
    btn2.blur();

    const btn3 = fixture.root.querySelector<HTMLButtonElement>("#tip-btn-3")!;
    const tipHandle = createTooltip(btn3, {
      content: "Flipped below top edge",
      placement: "top",
      forceFallback: true,
    });
    cleanups.push(() => tipHandle.destroy());

    expect(tipHandle.mode).toBe("fallback");
    tipHandle.show();
    expect(tipHandle.isVisible()).toBe(true);
    const tip3 = document.getElementById(btn3.getAttribute("aria-describedby")!)!;
    expect(tip3.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      btn3.getBoundingClientRect().bottom + 6,
    );

    await assertAccessible(fixture.root);
    tipHandle.hide();
    expect(tipHandle.isVisible()).toBe(false);
  });
});

describe("tooltips on disabled buttons", () => {
  async function renderDisabled(tag: string) {
    const fixture = mountFixture(
      `<main style="padding: 80px">${tag}<button id="other" class="ae-btn ae-btn--primary" type="button">Other</button></main>`,
    );
    const handle = init(fixture.root);
    cleanups.push(fixture.cleanup, () => handle.destroy());
    const button = fixture.root.querySelector<HTMLElement>("main > :first-child")!;
    const clicks = vi.fn();
    button.addEventListener("click", clicks);
    fixture.root.addEventListener("click", clicks);
    return { fixture, button, clicks };
  }

  const BUTTON = `<button class="ae-btn ae-btn--primary" type="button" aria-disabled="true" data-ae-tooltip="Needs the Admin role">Delete</button>`;
  const LINK = `<a class="ae-btn ae-btn--primary" href="#deleted" aria-disabled="true" data-ae-tooltip="Needs the Admin role">Delete</a>`;

  it("show on hover without the hover colour", async () => {
    const { button } = await renderDisabled(BUTTON);
    const resting = getComputedStyle(button).backgroundColor;
    await userEvent.hover(button);
    const tip = document.getElementById(button.getAttribute("aria-describedby")!)!;
    await vi.waitFor(() => expect(tip.matches(":popover-open")).toBe(true));
    await Promise.all(button.getAnimations().map((animation) => animation.finished));
    expect(getComputedStyle(button).backgroundColor).toBe(resting);
  });

  it.each([
    ["button", BUTTON],
    ["link", LINK],
  ])("never activate the %s by mouse or keyboard", async (_, tag) => {
    const { button, clicks } = await renderDisabled(tag);
    // Playwright refuses to click a disabled control unless forced.
    await userEvent.click(button, { force: true });
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(clicks).not.toHaveBeenCalled();
    expect(location.hash).not.toBe("#deleted");

    button.removeAttribute("aria-disabled");
    button.removeAttribute("href");
    button.click();
    expect(clicks).toHaveBeenCalled();
  });
});
