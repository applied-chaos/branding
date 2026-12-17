import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createAccordion,
  createAlert,
  createBanner,
  createCodeBlock,
  createGauge,
  init,
  observe,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
  document.querySelectorAll("[data-ae-live-region]").forEach((el) => el.remove());
});

describe("Native Helpers: dismissible alert/banner, accordion, code block, and gauge", () => {
  it("dismisses alerts and banners declaratively with cancelable ae:dismiss, focus move, and live announcement", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="fallback-btn" class="ae-btn ae-btn--ghost" type="button">Restore</button>
        <div id="alert-1" class="ae-alert ae-alert--warning" role="status">
          <i class="ae-i ae-i-alert-triangle ae-alert__icon" aria-hidden="true"></i>
          <div class="ae-alert__body"><strong>Certificate expires soon</strong><p>Renew before Friday.</p></div>
          <button id="alert-close" class="ae-alert__close" type="button" data-ae-dismiss=".ae-alert" aria-label="Dismiss alert">
            <i class="ae-i ae-i-x" aria-hidden="true"></i>
          </button>
        </div>
        <div id="banner-1" class="ae-banner ae-banner--info" role="region" aria-label="Announcement">
          <div class="ae-banner__inner">
            <i class="ae-i ae-i-info-circle ae-banner__icon" aria-hidden="true"></i>
            <p class="ae-banner__text"><strong>Signups open.</strong> Main hall playlist is live.</p>
            <button id="banner-close" class="ae-banner__close" type="button" data-ae-dismiss=".ae-banner" aria-label="Dismiss announcement">
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    // Double init must remain idempotent.
    const h1 = init(fixture.root);
    const h2 = init(fixture.root);
    cleanups.push(() => {
      h1.destroy();
      h2.destroy();
    });

    const alertEl = fixture.root.querySelector<HTMLElement>("#alert-1")!;
    const alertClose = fixture.root.querySelector<HTMLButtonElement>("#alert-close")!;
    const bannerEl = fixture.root.querySelector<HTMLElement>("#banner-1")!;
    const bannerClose = fixture.root.querySelector<HTMLButtonElement>("#banner-close")!;

    let cancelNext = true;
    let dismissCount = 0;
    alertEl.addEventListener("ae:dismiss", (event) => {
      dismissCount += 1;
      if (cancelNext) {
        event.preventDefault();
      }
    });

    alertClose.focus();
    alertClose.click();
    expect(dismissCount).toBe(1);
    expect(alertEl.hidden).toBe(false);

    cancelNext = false;
    alertClose.click();
    expect(dismissCount).toBe(2);
    expect(alertEl.hidden).toBe(true);
    // Focus should not remain stranded on the hidden button.
    expect(document.activeElement).not.toBe(alertClose);

    const live = document.querySelector("[data-ae-live-region='polite']");
    expect(live?.textContent).toContain("Dismissed");

    bannerClose.click();
    expect(bannerEl.hidden).toBe(true);

    await assertAccessible(fixture.root);
  });

  it("supports programmatic createAlert and createBanner handles with tone updates and show/dismiss", () => {
    const fixture = mountFixture(`
      <main>
        <div id="prog-alert" class="ae-alert ae-alert--info" role="status">
          <i class="ae-i ae-i-info-circle ae-alert__icon" aria-hidden="true"></i>
          <div class="ae-alert__body"><strong>Warming cache</strong><p>Syncing titles.</p></div>
          <button class="ae-alert__close" type="button" aria-label="Dismiss">
            <i class="ae-i ae-i-x" aria-hidden="true"></i>
          </button>
        </div>
        <div id="prog-banner" class="ae-banner ae-banner--info" role="region" aria-label="Announcement">
          <div class="ae-banner__inner">
            <i class="ae-i ae-i-info-circle ae-banner__icon" aria-hidden="true"></i>
            <p class="ae-banner__text"><strong>Notice.</strong> Scheduled restart at 03:00.</p>
            <button class="ae-banner__close" type="button" aria-label="Dismiss">
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const alertEl = fixture.root.querySelector<HTMLElement>("#prog-alert")!;
    const bannerEl = fixture.root.querySelector<HTMLElement>("#prog-banner")!;

    let alertDismissed = 0;
    const alertHandle = createAlert(alertEl, {
      onDismiss: () => {
        alertDismissed += 1;
      },
    });
    const bannerHandle = createBanner(bannerEl);
    cleanups.push(() => {
      alertHandle.destroy();
      bannerHandle.destroy();
    });

    alertHandle.setTone("danger");
    expect(alertEl.classList.contains("ae-alert--danger")).toBe(true);
    expect(alertEl.classList.contains("ae-alert--info")).toBe(false);
    expect(alertEl.getAttribute("role")).toBe("alert");

    alertEl.querySelector<HTMLButtonElement>(".ae-alert__close")!.click();
    expect(alertDismissed).toBe(1);
    expect(alertHandle.isDismissed()).toBe(true);
    expect(alertEl.hidden).toBe(true);

    alertHandle.show();
    expect(alertHandle.isDismissed()).toBe(false);
    expect(alertEl.hidden).toBe(false);

    bannerHandle.setTone("maintenance");
    expect(bannerEl.classList.contains("ae-banner--maintenance")).toBe(true);
    bannerHandle.dismiss();
    expect(bannerHandle.isDismissed()).toBe(true);
    bannerHandle.show();
    expect(bannerHandle.isDismissed()).toBe(false);
  });

  it("enhances native <details> accordions with keyboard roving focus, ae:toggle events, and programmatic control", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="acc" class="ae-accordion" data-ae-accordion>
          <details id="d1" name="faq-group" open>
            <summary id="s1">Storage<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
            <div class="ae-accordion__body"><p>Cache disks and eviction rules.</p></div>
          </details>
          <details id="d2" name="faq-group">
            <summary id="s2">Network<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
            <div class="ae-accordion__body"><p>DNS and upstream resolvers.</p></div>
          </details>
          <details id="d3" name="faq-group">
            <summary id="s3">Access<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
            <div class="ae-accordion__body"><p>Allowed client subnets.</p></div>
          </details>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const acc = fixture.root.querySelector<HTMLElement>("#acc")!;
    const d1 = fixture.root.querySelector<HTMLDetailsElement>("#d1")!;
    const d2 = fixture.root.querySelector<HTMLDetailsElement>("#d2")!;
    const d3 = fixture.root.querySelector<HTMLDetailsElement>("#d3")!;
    const s1 = fixture.root.querySelector<HTMLElement>("#s1")!;
    const s2 = fixture.root.querySelector<HTMLElement>("#s2")!;
    const s3 = fixture.root.querySelector<HTMLElement>("#s3")!;

    const events: Array<{ index: number; open: boolean }> = [];
    const accHandle = createAccordion(acc, {
      onToggle: (detail) => events.push({ index: detail.index, open: detail.open }),
    });
    cleanups.push(() => accHandle.destroy());

    s1.focus();
    s1.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(s2);

    s2.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement).toBe(s3);

    s3.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(s1);

    // Programmatic open on exclusive group opens item 1 and native name closes item 0.
    accHandle.open(1);
    await new Promise((r) => setTimeout(r, 20));
    expect(d2.open).toBe(true);
    expect(d1.open).toBe(false);
    expect(events.some((e) => e.index === 1 && e.open)).toBe(true);

    accHandle.closeAll();
    expect(d1.open).toBe(false);
    expect(d2.open).toBe(false);
    expect(d3.open).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("integrates CodeBlock copy button and programmatic createCodeBlock handle", async () => {
    const fixture = mountFixture(`
      <main>
        <figure id="cb" class="ae-code">
          <figcaption class="ae-code__head">
            <i class="ae-i ae-i--sm ae-i-file-text" aria-hidden="true"></i>
            <span class="ae-code__name">compose.yml</span>
            <button id="cb-copy" class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-copy ae-code__copy" type="button" aria-label="Copy compose.yml">
              <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
              <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
            </button>
          </figcaption>
          <pre tabindex="0"><code>services:\n  lancache:\n    image: lancachenet/monolithic:latest</code></pre>
        </figure>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const written: string[] = [];
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(async (text) => {
      written.push(text);
    });

    const cb = fixture.root.querySelector<HTMLElement>("#cb")!;
    const handle = createCodeBlock(cb, { timeout: 60 });
    cleanups.push(() => handle.destroy());

    const ok = await handle.copy();
    expect(ok).toBe(true);
    expect(written[0]).toContain("lancachenet/monolithic:latest");

    handle.update({ wrap: true, terminal: true });
    expect(cb.classList.contains("ae-code--wrap")).toBe(true);
    expect(cb.classList.contains("ae-code--terminal")).toBe(true);

    await assertAccessible(fixture.root);
  });

  it("computes and updates Gauge SVG arc geometry declaratively and programmatically", async () => {
    const fixture = mountFixture(`
      <main>
        <div
          id="g1"
          class="ae-gauge ae-gauge--info"
          data-ae-gauge
          role="meter"
          aria-label="CPU usage"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="72"
        >
          <div class="ae-gauge__dial">
            <svg class="ae-gauge__svg" viewBox="0 0 100 100" aria-hidden="true">
              <circle class="ae-gauge__track" cx="50" cy="50" r="46" stroke-width="8"></circle>
              <circle class="ae-gauge__arc" cx="50" cy="50" r="46" stroke-width="8"></circle>
            </svg>
            <div class="ae-gauge__readout">
              <span class="ae-gauge__value">72%</span>
            </div>
          </div>
          <span class="ae-gauge__label">CPU usage</span>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const stop = observe(fixture.root);
    cleanups.push(stop);

    const g1 = fixture.root.querySelector<HTMLElement>("#g1")!;
    const arc = g1.querySelector<SVGCircleElement>(".ae-gauge__arc")!;
    expect(arc.getAttribute("stroke-dasharray")).toBeTruthy();
    expect(Number(arc.getAttribute("stroke-dashoffset"))).toBeGreaterThan(0);

    const gaugeHandle = createGauge(g1, { value: 100, tone: "danger" });
    cleanups.push(() => gaugeHandle.destroy());

    expect(g1.getAttribute("aria-valuenow")).toBe("100");
    expect(g1.classList.contains("ae-gauge--danger")).toBe(true);
    expect(Number(arc.getAttribute("stroke-dashoffset"))).toBeCloseTo(0, 2);

    await assertAccessible(fixture.root);
  });

  for (const theme of ["light", "dark"] as const) {
    it(`renders all 14 native components cleanly with zero axe-core violations in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack">
          <div class="ae-banner ae-banner--maintenance" role="region" aria-label="Maintenance">
            <div class="ae-banner__inner">
              <i class="ae-i ae-i-clock ae-banner__icon" aria-hidden="true"></i>
              <p class="ae-banner__text"><strong>Planned maintenance</strong> Sunday 02:00 to 04:00 BST.</p>
              <a class="ae-banner__link" href="#details">Details</a>
            </div>
          </div>

          <article class="ae-card ae-card--success">
            <header class="ae-card__header">
              <h2 class="ae-card__title">Cache nodes</h2>
              <div class="ae-card__actions">
                <a class="ae-card__more" href="#nodes">All nodes<i class="ae-i ae-i-chevron-right ae-i--sm" aria-hidden="true"></i></a>
              </div>
            </header>
            <div class="ae-card__body">
              <span class="ae-status ae-status--online">Online</span>
              <span class="ae-status ae-status--degraded">Degraded</span>
              <span class="ae-status ae-status--down">Down</span>
              <span class="ae-status ae-status--maintenance">Maintenance</span>
              <span class="ae-status ae-status--unknown">Unknown</span>
            </div>
            <footer class="ae-card__footer"><p>Updated 2 minutes ago</p></footer>
          </article>

          <hr class="ae-divider">
          <div class="ae-divider ae-divider--label" role="separator"><span>or</span></div>

          <div class="ae-alert ae-alert--danger" role="alert">
            <i class="ae-i ae-i-alert-circle ae-alert__icon" aria-hidden="true"></i>
            <div class="ae-alert__body"><strong>Upstream unreachable</strong><p>Steam CDN timed out.</p></div>
          </div>

          <div class="ae-wait" role="status">
            <span class="ae-spinner ae-spinner--accent" aria-hidden="true"></span>
            <p><strong>Waiting for lan-cache-04</strong><span class="ae-wait__detail">Refreshes automatically.</span></p>
          </div>

          <span class="ae-spinner ae-spinner--sm" role="status"><span class="ae-visually-hidden">Loading</span></span>

          <div class="ae-empty ae-empty--boxed">
            <span class="ae-empty__icon"><i class="ae-i ae-i-server" aria-hidden="true"></i></span>
            <p class="ae-empty__title">No cache nodes yet</p>
            <p class="ae-empty__text">Add a node to start caching game downloads for your LAN.</p>
            <div class="ae-empty__actions">
              <button class="ae-btn ae-btn--primary" type="button">Add node</button>
            </div>
          </div>

          <div class="ae-skeleton-card" aria-busy="true">
            <span class="ae-skeleton ae-skeleton--block" aria-hidden="true"></span>
            <span class="ae-skeleton ae-skeleton--title" aria-hidden="true"></span>
            <span class="ae-skeleton ae-skeleton--text" aria-hidden="true"></span>
            <p class="ae-visually-hidden" role="status">Loading card</p>
          </div>

          <progress class="ae-progress ae-progress--success" aria-label="Steam prefill" max="100" value="62">62%</progress>
          <meter class="ae-meter" aria-label="Disk usage" min="0" max="100" low="70" high="90" optimum="0" value="78">78%</meter>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const handle = init(fixture.root);
      cleanups.push(() => handle.destroy());

      await assertAccessible(fixture.root);
    });
  }
});
