import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createAnchorNav,
  createAppShell,
  createDisclosureToggle,
  createTabs,
  createWizard,
  init,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.querySelectorAll("[data-ae-live-region]").forEach((el) => el.remove());
});

describe("Native Helpers: disclosure toggles, AppShell rail, Tabs, AnchorNav, and Wizard", () => {
  it("toggles data-open on disclosure targets and closes on Escape", async () => {
    const fixture = mountFixture(`
      <header class="ae-navbar">
        <div class="ae-navbar__inner">
          <a class="ae-navbar__brand" href="#home">lancache</a>
          <nav class="ae-navbar__collapse" id="nb-panel" aria-label="Primary">
            <ul class="ae-navbar__links">
              <li><a href="#overview" aria-current="page">Overview</a></li>
              <li><a href="#nodes">Nodes</a></li>
            </ul>
          </nav>
          <button id="nb-btn" class="ae-btn ae-btn--icon ae-btn--quiet ae-navbar__toggle" type="button" data-ae-toggle="nb-panel" aria-controls="nb-panel" aria-expanded="false" aria-label="Menu">
            <i class="ae-i ae-i-menu-2" aria-hidden="true"></i>
          </button>
        </div>
      </header>
    `);
    cleanups.push(fixture.cleanup);

    const h1 = init(fixture.root);
    const h2 = init(fixture.root);
    cleanups.push(() => {
      h1.destroy();
      h2.destroy();
    });

    const btn = fixture.root.querySelector<HTMLButtonElement>("#nb-btn")!;
    const panel = fixture.root.querySelector<HTMLElement>("#nb-panel")!;

    btn.click();
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hasAttribute("data-open")).toBe(true);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hasAttribute("data-open")).toBe(false);
    expect(document.activeElement).toBe(btn);

    const prog = createDisclosureToggle(btn);
    cleanups.push(() => prog.destroy());
    prog.setOpen(true);
    expect(prog.isOpen()).toBe(true);
    expect(panel.hasAttribute("data-open")).toBe(true);
    prog.setOpen(false);
    expect(prog.isOpen()).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("persists AppShell rail under ae-rail:<key>, supports [ shortcut, auto-collapse, peek, and nopeek tooltips", async () => {
    const fixture = mountFixture(`
      <div class="ae-app" id="shell" data-ae-rail-key="lancache-test" style="width:1100px;height:420px">
        <hr class="ae-spectrum-rule">
        <aside class="ae-app__sidebar" id="shell-side">
          <nav class="ae-sidebar" aria-label="Main">
            <div class="ae-sidebar__body">
              <ul class="ae-sidebar__list">
                <li><a id="side-link" class="ae-sidebar__link" href="#overview" aria-current="page"><i class="ae-i ae-i-layout-dashboard ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Overview</span></a></li>
                <li><a class="ae-sidebar__link" href="#nodes"><i class="ae-i ae-i-server ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Cache nodes</span></a></li>
              </ul>
            </div>
            <div class="ae-sidebar__tools">
              <button id="rail-btn" class="ae-sidebar__link ae-sidebar__collapse" type="button" data-ae-rail-toggle>
                <i class="ae-i ae-i-layout-sidebar-left-collapse ae-sidebar__icon" aria-hidden="true"></i>
                <span class="ae-sidebar__label">Collapse sidebar</span>
              </button>
            </div>
          </nav>
        </aside>
        <header class="ae-app__header">
          <p class="ae-app__title">Severn LAN 12</p>
        </header>
        <main class="ae-app__main">
          <p>Main dashboard</p>
        </main>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const app = fixture.root.querySelector<HTMLElement>("#shell")!;
    const railBtn = fixture.root.querySelector<HTMLButtonElement>("#rail-btn")!;
    const sideLink = fixture.root.querySelector<HTMLAnchorElement>("#side-link")!;

    // Click toggle collapses to rail and stores "on" under ae-rail:lancache-test
    railBtn.click();
    expect(app.dataset.rail).toBe("on");
    expect(localStorage.getItem("ae-rail:lancache-test")).toBe("on");
    expect(railBtn.querySelector(".ae-sidebar__label")?.textContent).toBe("Expand sidebar");
    expect(railBtn.hasAttribute("aria-expanded")).toBe(false);

    // Nopeek adds tooltips when collapsed, removes when expanded
    app.classList.add("ae-app--rail-nopeek");
    await new Promise((r) => setTimeout(r, 20));
    expect(sideLink.title).toBe("Overview");

    // "[" keyboard shortcut expands back and persists "off"
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "[", bubbles: true }));
    expect(app.dataset.rail).toBe("off");
    expect(localStorage.getItem("ae-rail:lancache-test")).toBe("off");
    expect(sideLink.hasAttribute("title")).toBe(false);

    // Auto-collapse between 861px and 1279px measured against viewport width
    app.classList.remove("ae-app--rail-nopeek");
    delete app.dataset.rail;
    app.classList.add("ae-app--rail-auto");
    const widthSpy = vi.spyOn(window, "innerWidth", "get");
    widthSpy.mockReturnValue(1100);
    window.dispatchEvent(new Event("resize"));
    expect(app.hasAttribute("data-rail-auto")).toBe(true);

    widthSpy.mockReturnValue(1280);
    window.dispatchEvent(new Event("resize"));
    expect(app.hasAttribute("data-rail-auto")).toBe(false);

    // Programmatic handle API
    const progApp = createAppShell(app, { railKey: "prog-shell" });
    cleanups.push(() => progApp.destroy());
    progApp.setCollapsed(true);
    expect(progApp.isCollapsed()).toBe(true);
    expect(localStorage.getItem("ae-rail:prog-shell")).toBe("on");

    await assertAccessible(fixture.root);
  });

  it("navigates horizontal and vertical tabs via roving focus while skipping disabled tabs", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="h-tabs" class="ae-tabs">
          <div class="ae-tabs__list" role="tablist" aria-label="Node sections">
            <button class="ae-tabs__tab" type="button" role="tab" id="t0" aria-controls="p0" aria-selected="true">Overview</button>
            <button class="ae-tabs__tab" type="button" role="tab" id="t1" aria-controls="p1" aria-selected="false" aria-disabled="true" tabindex="-1">Disabled</button>
            <button class="ae-tabs__tab" type="button" role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1">Logs</button>
          </div>
          <div class="ae-tabs__panel" role="tabpanel" id="p0" aria-labelledby="t0" tabindex="0">Overview panel</div>
          <div class="ae-tabs__panel" role="tabpanel" id="p1" aria-labelledby="t1" tabindex="0" hidden>Disabled panel</div>
          <div class="ae-tabs__panel" role="tabpanel" id="p2" aria-labelledby="t2" tabindex="0" hidden>Logs panel</div>
        </div>
        <div id="v-tabs" class="ae-tabs ae-tabs--vertical">
          <div class="ae-tabs__list" role="tablist" aria-label="Settings" aria-orientation="vertical">
            <button class="ae-tabs__tab" type="button" role="tab" id="vt0" aria-controls="vp0" aria-selected="true">General</button>
            <button class="ae-tabs__tab" type="button" role="tab" id="vt1" aria-controls="vp1" aria-selected="false" tabindex="-1">Security</button>
          </div>
          <div class="ae-tabs__panel" role="tabpanel" id="vp0" aria-labelledby="vt0" tabindex="0">General panel</div>
          <div class="ae-tabs__panel" role="tabpanel" id="vp1" aria-labelledby="vt1" tabindex="0" hidden>Security panel</div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const t0 = fixture.root.querySelector<HTMLButtonElement>("#t0")!;
    const t2 = fixture.root.querySelector<HTMLButtonElement>("#t2")!;
    const p0 = fixture.root.querySelector<HTMLElement>("#p0")!;
    const p2 = fixture.root.querySelector<HTMLElement>("#p2")!;

    t0.focus();
    t0.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    // Skips disabled t1 and activates t2
    expect(document.activeElement).toBe(t2);
    expect(t2.getAttribute("aria-selected")).toBe("true");
    expect(p0.hidden).toBe(true);
    expect(p2.hidden).toBe(false);

    // Home returns to t0
    t2.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(t0);
    expect(t0.getAttribute("aria-selected")).toBe("true");

    // Vertical tabs respond to ArrowDown
    const vt0 = fixture.root.querySelector<HTMLButtonElement>("#vt0")!;
    const vt1 = fixture.root.querySelector<HTMLButtonElement>("#vt1")!;
    vt0.focus();
    vt0.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(vt1);
    expect(vt1.getAttribute("aria-selected")).toBe("true");

    // Programmatic handle
    const hTabs = fixture.root.querySelector<HTMLElement>("#h-tabs")!;
    const tabHandle = createTabs(hTabs);
    cleanups.push(() => tabHandle.destroy());
    tabHandle.select("t2");
    expect(tabHandle.getActiveId()).toBe("t2");

    await assertAccessible(fixture.root);
  });

  it("tracks active section with aria-current=location in AnchorNav scroll spy", async () => {
    const fixture = mountFixture(`
      <main style="display:grid;grid-template-columns:200px 1fr;gap:24px">
        <nav id="toc" class="ae-anchor-nav" aria-label="On this page" data-ae-spy="spy-pane">
          <p class="ae-anchor-nav__title">On this page</p>
          <ul>
            <li><a href="#sec-a" aria-current="location">Install</a></li>
            <li><a href="#sec-b">Point DNS</a></li>
            <li><a href="#sec-c">Warm cache</a></li>
          </ul>
        </nav>
        <div id="spy-pane" tabindex="0" aria-label="Guide" style="height:200px;overflow:auto">
          <section id="sec-a" style="height:220px"><h2>Install</h2></section>
          <section id="sec-b" style="height:220px"><h2>Point DNS</h2></section>
          <section id="sec-c" style="height:220px"><h2>Warm cache</h2></section>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const toc = fixture.root.querySelector<HTMLElement>("#toc")!;
    const pane = fixture.root.querySelector<HTMLElement>("#spy-pane")!;
    const spyHandle = createAnchorNav(toc, { container: pane, offset: 40 });
    cleanups.push(() => spyHandle.destroy());

    expect(spyHandle.getActiveId()).toBe("sec-a");

    pane.scrollTop = 240;
    pane.dispatchEvent(new Event("scroll"));
    spyHandle.refresh();

    expect(spyHandle.getActiveId()).toBe("sec-b");
    expect(toc.querySelector('a[href="#sec-b"]')?.getAttribute("aria-current")).toBe("location");
    expect(toc.querySelector('a[href="#sec-a"]')?.hasAttribute("aria-current")).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("validates wizard steps, builds review summary, completes, and resets cleanly", async () => {
    const fixture = mountFixture(`
      <main>
        <form id="wz" class="ae-wizard" data-ae-wizard novalidate aria-label="Set up node">
          <ol class="ae-wizard__rail" aria-label="Progress">
            <li class="ae-wizard__step" data-state="upcoming">
              <button class="ae-wizard__tab" type="button">
                <span class="ae-wizard__marker"><span class="ae-wizard__num">1</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
                <span class="ae-wizard__label">Hardware</span>
              </button>
            </li>
            <li class="ae-wizard__step" data-state="upcoming">
              <button class="ae-wizard__tab" type="button">
                <span class="ae-wizard__marker"><span class="ae-wizard__num">2</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
                <span class="ae-wizard__label">Review</span>
              </button>
            </li>
          </ol>
          <div class="ae-wizard__main">
            <section class="ae-wizard__panel" data-ae-wizard-step="0" aria-labelledby="wz-h0">
              <h2 class="ae-wizard__title" id="wz-h0" tabindex="-1">Hardware</h2>
              <div class="ae-field">
                <label class="ae-label" for="wz-host">Hostname</label>
                <input class="ae-input" id="wz-host" name="host" required>
              </div>
            </section>
            <section class="ae-wizard__panel" data-ae-wizard-step="1" data-ae-wizard-review hidden aria-labelledby="wz-h1">
              <h2 class="ae-wizard__title" id="wz-h1" tabindex="-1">Review</h2>
              <div class="ae-wizard__summary" data-ae-wizard-summary></div>
            </section>
            <section class="ae-wizard__panel" data-ae-wizard-success hidden aria-labelledby="wz-hs">
              <h2 class="ae-wizard__title" id="wz-hs" tabindex="-1">Node created</h2>
              <button class="ae-btn ae-btn--ghost" type="button" data-ae-wizard-reset>Reset</button>
            </section>
          </div>
          <footer class="ae-wizard__footer">
            <span class="ae-wizard__count" data-ae-wizard-count aria-live="polite"></span>
            <button class="ae-btn ae-btn--ghost" type="button" data-ae-wizard-back>Back</button>
            <button class="ae-btn ae-btn--primary" type="button" data-ae-wizard-next data-final-label="Create node">Next</button>
          </footer>
        </form>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const form = fixture.root.querySelector<HTMLFormElement>("#wz")!;
    let doneFired = false;
    form.addEventListener("ae-wizard:done", () => {
      doneFired = true;
    });

    const wz = createWizard(form);
    cleanups.push(() => wz.destroy());

    // Empty required input blocks Next and marks step 0 as error
    expect(wz.next()).toBe(false);
    expect(form.querySelectorAll(".ae-wizard__step")[0]?.getAttribute("data-state")).toBe("error");
    expect(form.querySelector("#wz-host")?.getAttribute("aria-invalid")).toBe("true");

    // Fill input, advance to review
    const hostInput = form.querySelector<HTMLInputElement>("#wz-host")!;
    hostInput.value = "lancache-01";
    hostInput.dispatchEvent(new Event("input", { bubbles: true }));
    expect(wz.next()).toBe(true);
    expect(wz.getIndex()).toBe(1);
    expect(form.querySelector("[data-ae-wizard-summary]")?.textContent).toContain("lancache-01");
    expect(form.querySelector("[data-ae-wizard-next]")?.textContent).toBe("Create node");

    // Final Next completes wizard
    expect(wz.next()).toBe(true);
    expect(doneFired).toBe(true);
    expect(form.querySelector<HTMLElement>("[data-ae-wizard-success]")?.hidden).toBe(false);

    // Reset returns to step 0
    wz.reset();
    expect(wz.getIndex()).toBe(0);
    expect(form.querySelector<HTMLElement>("[data-ae-wizard-success]")?.hidden).toBe(true);

    await assertAccessible(fixture.root);
  });
});
