import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import "../src/applied-entropy-tv.css";
import {
  AE_TV_PREFIX,
  art,
  focus,
  hints,
  idle,
  initTv,
  isBack,
  lift,
  stage,
  toast,
  waves,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("@applied-entropy/tv", () => {
  it("scales a 1920x1080 stage into its viewport and applies dark TV tokens", () => {
    const fixture = mountFixture(`
      <div class="ae-tv-viewport" style="width: 960px; height: 540px;">
        <div class="ae-tv-stage" data-ae-tv-fit></div>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const stageEl = fixture.root.querySelector<HTMLElement>(".ae-tv-stage")!;
    const stopStage = stage(stageEl);
    cleanups.push(stopStage);

    expect(AE_TV_PREFIX).toBe("ae-tv");
    expect(stageEl.dataset.aeInit).toBe("1");
    expect(stageEl.style.transform).toBe("scale(0.5)");
    expect(stageEl.style.left).toBe("0px");
    expect(stageEl.style.top).toBe("0px");

    const computed = getComputedStyle(stageEl);
    expect(computed.width).toBe("1920px");
    expect(computed.height).toBe("1080px");
    expect(computed.colorScheme).toBe("dark");
  });

  it("mounts hero waves SVG ribbons in static mode and accepts lift updates", () => {
    const fixture = mountFixture(`
      <div class="ae-tv-viewport" style="width: 640px; height: 360px;">
        <div class="ae-tv-stage" data-ae-tv-fit>
          <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-150"></div>
        </div>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const wavesEl = fixture.root.querySelector<HTMLElement>(".ae-tv-waves")!;
    const stopWaves = waves(wavesEl);
    cleanups.push(stopWaves);

    expect(wavesEl.dataset.aeInit).toBe("1");
    const svg = wavesEl.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toBe("0 0 1920 1080");
    expect(wavesEl.querySelectorAll("svg path").length).toBe(6);

    // Calling lift eases towards the new target without throwing.
    expect(() => lift(wavesEl, 60)).not.toThrow();
  });

  it("moves D-pad focus spatially, remembers zones, traps focus, and fires Back/Menu events", () => {
    const fixture = mountFixture(`
      <div class="ae-tv-viewport" style="width: 960px; height: 540px;">
        <div class="ae-tv-stage" data-ae-tv-fit>
          <div data-ae-tv-zone="top" style="position: absolute; left: 96px; top: 100px; display: flex; gap: 40px;">
            <button id="a1" class="ae-tv-btn" data-ae-tv-focus data-ae-tv-autofocus>A1</button>
            <button id="a2" class="ae-tv-btn" data-ae-tv-focus>A2</button>
          </div>
          <div data-ae-tv-zone="bottom" style="position: absolute; left: 96px; top: 300px; display: flex; gap: 40px;">
            <button id="b1" class="ae-tv-btn" data-ae-tv-focus>B1</button>
            <button id="b2" class="ae-tv-btn" data-ae-tv-focus>B2</button>
          </div>
          <aside id="drawer" class="ae-tv-drawer" inert>
            <button id="d1" class="ae-tv-btn" data-ae-tv-focus data-ae-tv-autofocus>Drawer 1</button>
            <button id="d2" class="ae-tv-btn" data-ae-tv-focus>Drawer 2</button>
          </aside>
        </div>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const handle = initTv(fixture.root);
    cleanups.push(() => handle.destroy());

    const a1 = fixture.root.querySelector<HTMLElement>("#a1")!;
    const a2 = fixture.root.querySelector<HTMLElement>("#a2")!;
    const b1 = fixture.root.querySelector<HTMLElement>("#b1")!;
    const b2 = fixture.root.querySelector<HTMLElement>("#b2")!;
    const drawer = fixture.root.querySelector<HTMLElement>("#drawer")!;
    const d1 = fixture.root.querySelector<HTMLElement>("#d1")!;

    expect(focus.current).toBe(a1);
    expect(a1.classList.contains("is-focused")).toBe(true);

    // Move right to A2, then down to B2, then up should restore A2 via zone memory.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(focus.current).toBe(a2);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(focus.current).toBe(b2);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(focus.current).toBe(b1);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(focus.current).toBe(a2);

    // Enter activates click on focused element.
    const clicked = vi.fn();
    a2.addEventListener("click", clicked);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(clicked).toHaveBeenCalledTimes(1);

    // Back and Menu events bubble from focused element.
    const backSpy = vi.fn();
    const menuSpy = vi.fn();
    fixture.root.addEventListener("ae-tv:back", backSpy);
    fixture.root.addEventListener("ae-tv:menu", menuSpy);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true }));
    expect(backSpy).toHaveBeenCalledTimes(1);
    expect(menuSpy).toHaveBeenCalledTimes(1);

    // Back key detection includes webOS (461) and Tizen (10009).
    expect(isBack({ key: "GoBack" })).toBe(true);
    expect(isBack({ key: "Unidentified", keyCode: 461 })).toBe(true);
    expect(isBack({ key: "Unidentified", keyCode: 10009 })).toBe(true);
    expect(isBack({ key: "ArrowRight", keyCode: 39 })).toBe(false);

    // Trap confines focus to drawer and restores A2 on release.
    drawer.inert = false;
    drawer.classList.add("is-open");
    const release = focus.trap(drawer);
    expect(focus.current).toBe(d1);

    release();
    drawer.classList.remove("is-open");
    drawer.inert = true;
    expect(focus.current).toBe(a2);
  });

  it("handles idle sleep/wake key interception and helper UI utilities (toast, hints, art)", () => {
    vi.useFakeTimers();
    cleanups.push(() => vi.useRealTimers());

    const fixture = mountFixture(`
      <div class="ae-tv-viewport" style="width: 640px; height: 360px;">
        <div class="ae-tv-stage" data-ae-tv-fit>
          <div class="ae-tv-hints"></div>
          <div class="ae-tv-toast" role="status"></div>
        </div>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const sleep = vi.fn();
    const wake = vi.fn();
    const idleCtrl = idle(5000, { sleep, wake });
    cleanups.push(() => idleCtrl.destroy());

    vi.advanceTimersByTime(5000);
    expect(sleep).toHaveBeenCalledTimes(1);

    const downstreamSpy = vi.fn();
    window.addEventListener("keydown", downstreamSpy);
    cleanups.push(() => window.removeEventListener("keydown", downstreamSpy));

    const wakeEvent = new KeyboardEvent("keydown", {
      key: "ArrowRight",
      bubbles: true,
      cancelable: true,
    });
    window.dispatchEvent(wakeEvent);
    expect(wake).toHaveBeenCalledTimes(1);
    expect(wakeEvent.defaultPrevented).toBe(true);
    expect(downstreamSpy).not.toHaveBeenCalled();

    // Hints, toast, and placeholder artwork helpers.
    hints(
      [
        ["OK", "Play"],
        ["Back", "Exit"],
      ],
      fixture.root,
    );
    expect(fixture.root.querySelectorAll(".ae-tv-hint").length).toBe(2);
    expect(fixture.root.querySelector(".ae-tv-key")?.textContent).toBe("OK");

    toast("Plays Midnight City", fixture.root);
    const toastEl = fixture.root.querySelector<HTMLElement>(".ae-tv-toast")!;
    expect(toastEl.classList.contains("is-open")).toBe(true);
    expect(toastEl.textContent).toBe("Plays Midnight City");
    vi.advanceTimersByTime(1900);
    expect(toastEl.classList.contains("is-open")).toBe(false);

    const svgMarkup = art(3, 320, 180);
    expect(svgMarkup).toContain('viewBox="0 0 320 180"');
    expect(svgMarkup).toContain('class="ae-tv-art"');
  });
});
