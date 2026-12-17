import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/logs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { createAuditLog, createBuildLog, createLogViewer, initLogs } from "../src/logs.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

function buildLogViewerMarkup(): string {
  return `
    <main class="ae-stack" style="max-width:860px">
      <div class="ae-log-viewer" data-ae-log-viewer style="--ae-log-height:140px" role="region" aria-label="Log viewer">
        <div class="ae-log-viewer__bar">
          <div class="ae-log-viewer__filters" role="group" aria-label="Levels">
            <button class="ae-log-viewer__chip" type="button" data-ae-log-level="debug" aria-pressed="true">Debug</button>
            <button class="ae-log-viewer__chip" type="button" data-ae-log-level="info" aria-pressed="true">Info</button>
            <button class="ae-log-viewer__chip" type="button" data-ae-log-level="warn" aria-pressed="true">Warn</button>
            <button class="ae-log-viewer__chip" type="button" data-ae-log-level="error" aria-pressed="true">Error</button>
          </div>
          <span class="ae-log-viewer__count" data-ae-log-count aria-live="polite"></span>
          <input class="ae-input ae-input--sm ae-log-viewer__search" type="search" placeholder="Search logs" aria-label="Search logs" data-ae-log-search>
          <div class="ae-log-viewer__tools">
            <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" aria-pressed="false" data-ae-log-wrap>Wrap</button>
            <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" aria-pressed="true" data-ae-log-follow>
              <i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>Follow
            </button>
          </div>
        </div>
        <div class="ae-log-viewer__body" tabindex="0" role="log" aria-label="Log lines">
          <div class="ae-log-viewer__line" data-level="info" data-n="1"><span class="ae-log-viewer__time">14:02:03.118</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">Cache hit steam/depot/730/chunk/9f2c1a 612 KB 0.8 ms</span></div>
          <div class="ae-log-viewer__line" data-level="debug" data-n="2"><span class="ae-log-viewer__time">14:02:04.077</span><span class="ae-log-viewer__level">debug</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">scheduler tick: 3 jobs due, 0 running</span></div>
          <div class="ae-log-viewer__line" data-level="warn" data-n="3"><span class="ae-log-viewer__time">14:02:05.214</span><span class="ae-log-viewer__level">warn</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">cache miss steam/depot/2807960/chunk/0c91de, fetching upstream</span></div>
          <div class="ae-log-viewer__line" data-level="error" data-n="4"><span class="ae-log-viewer__time">14:02:10.004</span><span class="ae-log-viewer__level">error</span><span class="ae-log-viewer__src">harmonic</span><span class="ae-log-viewer__msg">upstream timeout after 10000 ms (attempt 1 of 3)</span></div>
          <div class="ae-log-viewer__line" data-level="info" data-n="5"><span class="ae-log-viewer__time">14:02:11.010</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">musicparty</span><span class="ae-log-viewer__msg">room party-7f3a: listener joined</span></div>
          <div class="ae-log-viewer__line" data-level="info" data-n="6"><span class="ae-log-viewer__time">14:02:12.020</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">musicparty</span><span class="ae-log-viewer__msg">room party-7f3a: track 14 started</span></div>
          <div class="ae-log-viewer__line" data-level="debug" data-n="7"><span class="ae-log-viewer__time">14:02:13.030</span><span class="ae-log-viewer__level">debug</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">poll cr1: 6 sessions established</span></div>
          <div class="ae-log-viewer__line" data-level="info" data-n="8"><span class="ae-log-viewer__time">14:02:14.040</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">stored epic/Fortnite/Pak/chunk/aa08</span></div>
        </div>
        <button class="ae-log-viewer__new" type="button" data-ae-log-new hidden>
          <i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>New lines
        </button>
      </div>
    </main>
  `;
}

describe("@applied-entropy/web/logs", () => {
  it("filters log lines by level chips and search text, highlights matches, and toggles wrap", async () => {
    const fixture = mountFixture(buildLogViewerMarkup());
    cleanups.push(fixture.cleanup);

    const handle = initLogs(fixture.root);
    cleanups.push(() => handle.destroy());

    const viewer = fixture.root.querySelector<HTMLElement>(".ae-log-viewer")!;
    const count = viewer.querySelector<HTMLElement>("[data-ae-log-count]")!;
    const visibleLines = () =>
      Array.from(viewer.querySelectorAll<HTMLElement>(".ae-log-viewer__line")).filter(
        (line) => !line.hidden,
      );

    expect(visibleLines()).toHaveLength(8);
    expect(count.textContent).toBe("8 / 8");

    // Toggle off info and debug chips.
    const infoChip = viewer.querySelector<HTMLButtonElement>('[data-ae-log-level="info"]')!;
    const debugChip = viewer.querySelector<HTMLButtonElement>('[data-ae-log-level="debug"]')!;
    infoChip.click();
    debugChip.click();

    expect(infoChip.getAttribute("aria-pressed")).toBe("false");
    expect(debugChip.getAttribute("aria-pressed")).toBe("false");
    expect(visibleLines().map((el) => el.dataset.level)).toEqual(["warn", "error"]);
    expect(count.textContent).toBe("2 / 8");

    // Search filters within active levels and highlights matches with <mark>.
    const search = viewer.querySelector<HTMLInputElement>("[data-ae-log-search]")!;
    search.value = "UPSTREAM";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    expect(visibleLines()).toHaveLength(2);
    expect(viewer.querySelectorAll(".ae-log-viewer__msg mark")).toHaveLength(2);
    expect(viewer.querySelector(".ae-log-viewer__msg mark")?.textContent).toBe("upstream");

    // Unmatched search shows empty state.
    search.value = "does-not-exist";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(visibleLines()).toHaveLength(0);
    expect(count.textContent).toBe("0 / 8");
    expect(viewer.querySelector(".ae-log-viewer__empty")?.textContent).toContain("No lines match");

    // Clearing search restores lines and removes empty state and <mark> tags.
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(visibleLines()).toHaveLength(2);
    expect(viewer.querySelector(".ae-log-viewer__empty")).toBeNull();
    expect(viewer.querySelectorAll(".ae-log-viewer__msg mark")).toHaveLength(0);

    // Wrap toggle updates data-wrap and aria-pressed.
    const wrapBtn = viewer.querySelector<HTMLButtonElement>("[data-ae-log-wrap]")!;
    wrapBtn.click();
    expect(viewer.dataset.wrap).toBe("true");
    expect(wrapBtn.getAttribute("aria-pressed")).toBe("true");

    // DESIGN.md checks: Red Hat Mono on log body, Red Hat Text on chips, always-dark log background.
    expect(getComputedStyle(viewer).backgroundColor).toBe("rgb(10, 12, 20)");
    expect(getComputedStyle(viewer.querySelector(".ae-log-viewer__body")!).fontFamily).toContain(
      "Red Hat Mono",
    );
    expect(getComputedStyle(infoChip).fontFamily).toContain("Red Hat Text");

    await assertAccessible(fixture.root);
  });

  it("manages follow/auto-scroll pause, new-lines pill, programmatic append, and teardown", () => {
    const fixture = mountFixture(buildLogViewerMarkup());
    cleanups.push(fixture.cleanup);

    const viewer = fixture.root.querySelector<HTMLElement>(".ae-log-viewer")!;
    const body = viewer.querySelector<HTMLElement>(".ae-log-viewer__body")!;
    const followBtn = viewer.querySelector<HTMLButtonElement>("[data-ae-log-follow]")!;
    const newPill = viewer.querySelector<HTMLButtonElement>("[data-ae-log-new]")!;

    const log = createLogViewer(viewer);
    cleanups.push(() => log.destroy());

    expect(log.getState().follow).toBe(true);
    expect(body.scrollTop + body.clientHeight).toBeGreaterThanOrEqual(body.scrollHeight - 2);

    // Scrolling up pauses follow.
    body.scrollTop = 0;
    body.dispatchEvent(new Event("scroll"));
    expect(log.getState().follow).toBe(false);
    expect(followBtn.getAttribute("aria-pressed")).toBe("false");

    // Appending a matching entry while paused reveals the Ink-on-Cyan new-lines pill.
    log.append({
      timestamp: "14:02:15.050",
      level: "error",
      source: "harmonic",
      message: "worker crashed with exit code 1",
    });
    expect(newPill.hidden).toBe(false);
    expect(log.getState().totalCount).toBe(9);

    // Clicking the pill resumes follow, hides pill, and scrolls to bottom.
    newPill.click();
    expect(log.getState().follow).toBe(true);
    expect(newPill.hidden).toBe(true);
    expect(body.scrollTop + body.clientHeight).toBeGreaterThanOrEqual(body.scrollHeight - 2);

    // Destroy detaches listeners cleanly.
    log.destroy();
    const wrapBtn = viewer.querySelector<HTMLButtonElement>("[data-ae-log-wrap]")!;
    wrapBtn.click();
    expect(viewer.dataset.wrap).not.toBe("true");
  });

  it("handles collapsible build steps, auto-expands failed steps, and supports expand/collapse controls", async () => {
    const fixture = mountFixture(`
      <main class="ae-stack" style="max-width:860px">
        <div class="ae-build-log" data-ae-build-log role="region" aria-label="Build output">
          <div class="ae-build-log__head">
            <h2 class="ae-build-log__title">php-base-images <span class="ae-build-log__subtitle">/ build 8.4</span></h2>
            <span class="ae-badge ae-badge--danger">Failed</span>
            <div class="ae-build-log__meta"><span>main</span><code>3f9c1ab</code><span>2m 48s</span></div>
            <div class="ae-build-log__actions">
              <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-build-expand-all>Expand all</button>
              <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-build-collapse-all>Collapse all</button>
            </div>
          </div>
          <details class="ae-build-log__step" data-status="passed">
            <summary class="ae-build-log__summary">
              <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
              <i class="ae-i ae-i-circle-check ae-build-log__state" aria-hidden="true"></i>
              <span class="ae-build-log__name">Checkout</span>
              <span class="ae-badge ae-badge--success ae-build-log__badge">Passed</span>
              <span class="ae-build-log__time">2s</span>
            </summary>
            <div class="ae-build-log__out" role="log" tabindex="0">
              <span class="ae-build-log__line" data-type="cmd">$ git fetch --depth 1 origin 3f9c1ab</span>
              <span class="ae-build-log__line" data-type="ok">HEAD is now at 3f9c1ab</span>
            </div>
          </details>
          <details class="ae-build-log__step" data-status="running">
            <summary class="ae-build-log__summary">
              <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
              <span class="ae-build-log__spin" aria-hidden="true"></span>
              <span class="ae-build-log__name">Test suite</span>
              <span class="ae-badge ae-badge--info ae-build-log__badge">Running</span>
              <span class="ae-build-log__time">18s</span>
            </summary>
            <div class="ae-build-log__out" role="log" tabindex="0">
              <span class="ae-build-log__line" data-type="dim">Running 42 tests...</span>
            </div>
          </details>
          <details class="ae-build-log__step" data-status="failed">
            <summary class="ae-build-log__summary">
              <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
              <i class="ae-i ae-i-circle-x ae-build-log__state" aria-hidden="true"></i>
              <span class="ae-build-log__name">Scan image</span>
              <span class="ae-badge ae-badge--danger ae-build-log__badge">Failed</span>
              <span class="ae-build-log__time">31s</span>
            </summary>
            <div class="ae-build-log__out" role="log" tabindex="0">
              <span class="ae-build-log__line" data-type="err">Error: CVE-2026-1182 HIGH</span>
            </div>
          </details>
          <details class="ae-build-log__step" data-status="skipped">
            <summary class="ae-build-log__summary">
              <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
              <i class="ae-i ae-i-minus ae-build-log__state" aria-hidden="true"></i>
              <span class="ae-build-log__name">Push image</span>
              <span class="ae-badge ae-build-log__badge">Skipped</span>
              <span class="ae-build-log__time">skipped</span>
            </summary>
          </details>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const buildEl = fixture.root.querySelector<HTMLElement>(".ae-build-log")!;
    const handle = createBuildLog(buildEl);
    cleanups.push(() => handle.destroy());

    const steps = Array.from(buildEl.querySelectorAll<HTMLDetailsElement>(".ae-build-log__step"));
    // Failed step auto-expanded, others remain closed.
    expect(steps[0]?.open).toBe(false);
    expect(steps[1]?.open).toBe(false);
    expect(steps[2]?.open).toBe(true);
    expect(steps[3]?.open).toBe(false);

    buildEl.querySelector<HTMLButtonElement>("[data-ae-build-expand-all]")!.click();
    expect(steps.every((step) => step.open)).toBe(true);

    buildEl.querySelector<HTMLButtonElement>("[data-ae-build-collapse-all]")!.click();
    expect(steps.every((step) => !step.open)).toBe(true);

    handle.expandFailed();
    expect(steps[2]?.open).toBe(true);
    expect(steps[0]?.open).toBe(false);

    await assertAccessible(fixture.root);
  });

  for (const theme of ["light", "dark"] as const) {
    it(`filters audit log rows by category and query and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:860px">
          <div class="ae-card ae-card--flush ae-audit-log" data-ae-audit-log>
            <div class="ae-card__header">
              <div>
                <h2 class="ae-card__title">Audit log</h2>
                <p class="ae-card__subtitle">Who did what, when, and from where</p>
              </div>
              <div class="ae-card__actions">
                <label class="ae-visually-hidden" for="audit-cat-${theme}">Category</label>
                <select class="ae-select ae-input--sm" id="audit-cat-${theme}" data-ae-audit-category style="width:auto">
                  <option value="">All actions</option>
                  <option value="Configuration">Configuration</option>
                  <option value="Sign-ins">Sign-ins</option>
                </select>
                <input class="ae-input ae-input--sm" type="search" placeholder="Filter audit log" aria-label="Filter audit log" data-ae-audit-search>
              </div>
            </div>
            <div class="ae-card__body">
              <div class="ae-audit-log__wrap" role="region" aria-label="Audit log" tabindex="0">
                <table class="ae-audit-log__table">
                  <thead>
                    <tr>
                      <th scope="col">When</th>
                      <th scope="col">Who</th>
                      <th scope="col">Action</th>
                      <th scope="col">Target</th>
                      <th scope="col">IP address</th>
                      <th scope="col">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr data-category="Configuration">
                      <td class="ae-audit-log__when">13 Dec, 14:02</td>
                      <td><span class="ae-audit-log__who">mintopia</span></td>
                      <td class="ae-audit-log__action">Changed role to Admin</td>
                      <td class="ae-audit-log__target">user harmonic-ci</td>
                      <td class="ae-audit-log__ip">203.0.113.24</td>
                      <td><span class="ae-badge ae-badge--success">Succeeded</span></td>
                    </tr>
                    <tr data-category="Sign-ins">
                      <td class="ae-audit-log__when">13 Dec, 11:09</td>
                      <td><span class="ae-audit-log__who">unknown</span></td>
                      <td class="ae-audit-log__action">Failed sign-in</td>
                      <td class="ae-audit-log__target">aperture-prod</td>
                      <td class="ae-audit-log__ip">192.0.2.88</td>
                      <td><span class="ae-badge ae-badge--danger">Denied</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const auditEl = fixture.root.querySelector<HTMLElement>(".ae-audit-log")!;
      const handle = createAuditLog(auditEl);
      cleanups.push(() => handle.destroy());

      const select = auditEl.querySelector<HTMLSelectElement>("[data-ae-audit-category]")!;
      const search = auditEl.querySelector<HTMLInputElement>("[data-ae-audit-search]")!;
      const visibleRows = () =>
        Array.from(
          auditEl.querySelectorAll<HTMLTableRowElement>("tbody tr:not(.ae-audit-log__empty-row)"),
        ).filter((row) => !row.hidden);

      expect(visibleRows()).toHaveLength(2);

      select.value = "Sign-ins";
      select.dispatchEvent(new Event("change", { bubbles: true }));
      expect(visibleRows()).toHaveLength(1);

      search.value = "nomatch";
      search.dispatchEvent(new Event("input", { bubbles: true }));
      expect(visibleRows()).toHaveLength(0);
      expect(auditEl.querySelector(".ae-audit-log__empty")).not.toBeNull();

      select.value = "";
      search.value = "";
      select.dispatchEvent(new Event("change", { bubbles: true }));
      search.dispatchEvent(new Event("input", { bubbles: true }));
      expect(visibleRows()).toHaveLength(2);

      await assertAccessible(fixture.root);
    });
  }
});
