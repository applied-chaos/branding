import "@applied-entropy/styles";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { init, markInitialized, observe, registerWidget } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/web DOM lifecycle", () => {
  it("runs registered widget initialisers idempotently across repeated init() calls", () => {
    const bindSpy = vi.fn();
    registerWidget("test-idempotent-widget", (root) => {
      for (const el of root.querySelectorAll<HTMLElement>("[data-ae-test-widget]")) {
        if (!markInitialized(el, "test-idempotent-widget")) {
          continue;
        }
        bindSpy(el.id);
      }
    });

    const fixture = mountFixture(`
      <div id="w1" data-ae-test-widget></div>
      <div id="w2" data-ae-test-widget></div>
    `);
    cleanups.push(fixture.cleanup);

    const h1 = init(fixture.root);
    const h2 = init(fixture.root);
    cleanups.push(
      () => h1.destroy(),
      () => h2.destroy(),
    );

    expect(bindSpy).toHaveBeenCalledTimes(2);
    expect(bindSpy).toHaveBeenNthCalledWith(1, "w1");
    expect(bindSpy).toHaveBeenNthCalledWith(2, "w2");
  });

  it("observes dynamically inserted fragments and stops cleanly on teardown", async () => {
    const seen: string[] = [];
    registerWidget("test-observed-widget", (root) => {
      for (const el of root.querySelectorAll<HTMLElement>("[data-ae-observed]")) {
        if (!markInitialized(el, "test-observed-widget")) {
          continue;
        }
        seen.push(el.id);
      }
    });

    const fixture = mountFixture(`<section id="host"></section>`);
    cleanups.push(fixture.cleanup);
    const host = fixture.root.querySelector<HTMLElement>("#host")!;

    const disconnect = observe(host);
    cleanups.push(disconnect);

    const fragment = document.createElement("div");
    fragment.innerHTML = `
      <div id="dynamic-1" data-ae-observed></div>
      <button id="dynamic-toggle" type="button" data-ae-theme-toggle>Toggle</button>
    `;
    host.append(fragment);

    const flushMutationObserver = (): Promise<void> => Promise.resolve();
    await flushMutationObserver();

    expect(seen).toEqual(["dynamic-1"]);
    const toggleBtn = host.querySelector<HTMLButtonElement>("#dynamic-toggle")!;
    expect(toggleBtn.hasAttribute("aria-pressed")).toBe(true);

    disconnect();

    const afterDisconnect = document.createElement("div");
    afterDisconnect.id = "dynamic-2";
    afterDisconnect.setAttribute("data-ae-observed", "");
    host.append(afterDisconnect);

    await flushMutationObserver();
    expect(seen).toEqual(["dynamic-1"]);
  });

  it("registers default Tier 1 widgets lazily on init() without clobbering custom registrations", () => {
    const fixture = mountFixture(`
      <button id="lazy-press" type="button" class="ae-btn" data-ae-press aria-pressed="false">Pin</button>
      <button id="lazy-theme" type="button" class="ae-btn" data-ae-theme-toggle>Theme</button>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const pressBtn = fixture.root.querySelector<HTMLButtonElement>("#lazy-press")!;
    pressBtn.click();
    expect(pressBtn.getAttribute("aria-pressed")).toBe("true");

    const themeBtn = fixture.root.querySelector<HTMLButtonElement>("#lazy-theme")!;
    expect(themeBtn.hasAttribute("aria-pressed")).toBe(true);
  });
});
