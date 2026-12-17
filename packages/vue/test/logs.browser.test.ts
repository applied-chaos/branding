import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/logs";
import type { AeAuditEntry, AeBuildStep, AeLogEntry } from "@applied-entropy/core/logs";
import { initLogs } from "@applied-entropy/web/logs";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeAuditLog, AeBuildLog, AeLogViewer } from "../src/logs.js";

const cleanups: Array<() => void> = [];

const SAMPLE_LOG_ENTRIES: AeLogEntry[] = [
  {
    lineNumber: 1,
    timestamp: "14:02:03.118",
    level: "info",
    source: "lancache",
    message: "Cache hit steam/depot/730/chunk/9f2c1a 612 KB 0.8 ms",
  },
  {
    lineNumber: 2,
    timestamp: "14:02:04.077",
    level: "debug",
    source: "aperture",
    message: "scheduler tick: 3 jobs due, 0 running",
  },
  {
    lineNumber: 3,
    timestamp: "14:02:05.214",
    level: "warn",
    source: "lancache",
    message: "cache miss steam/depot/2807960/chunk/0c91de, fetching upstream",
  },
  {
    lineNumber: 4,
    timestamp: "14:02:10.004",
    level: "error",
    source: "harmonic",
    message: "upstream timeout after 10000 ms (attempt 1 of 3)",
  },
  {
    lineNumber: 5,
    timestamp: "14:02:11.010",
    level: "info",
    source: "musicparty",
    message: "room party-7f3a: listener joined (23 connected)",
  },
  {
    lineNumber: 6,
    timestamp: "14:02:12.020",
    level: "info",
    source: "musicparty",
    message: "room party-7f3a: track 14 started",
  },
  {
    lineNumber: 7,
    timestamp: "14:02:13.030",
    level: "debug",
    source: "aperture",
    message: "poll cr1: 6 sessions established, 0 flapping",
  },
  {
    lineNumber: 8,
    timestamp: "14:02:14.040",
    level: "info",
    source: "lancache",
    message: "stored epic/Fortnite/Pak/chunk/aa08 1.0 MB",
  },
];

const SAMPLE_AUDIT_ENTRIES: AeAuditEntry[] = [
  {
    id: "1",
    timestamp: "13 Dec, 14:02",
    actor: "mintopia",
    action: "Changed role to Admin",
    target: "user harmonic-ci",
    ipAddress: "203.0.113.24",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Configuration",
    metadata: { role: "Admin" },
  },
  {
    id: "2",
    timestamp: "13 Dec, 11:09",
    actor: "unknown",
    action: "Failed sign-in",
    target: "aperture-prod",
    ipAddress: "192.0.2.88",
    outcome: "Denied",
    outcomeTone: "danger",
    category: "Sign-ins",
  },
];

const SAMPLE_BUILD_STEPS: AeBuildStep[] = [
  {
    id: "checkout",
    name: "Checkout",
    status: "passed",
    durationMs: 2000,
    lines: [
      { text: "$ git fetch --depth 1 origin 3f9c1ab", type: "cmd" },
      { text: "HEAD is now at 3f9c1ab", type: "ok" },
    ],
  },
  {
    id: "scan",
    name: "Scan image (trivy)",
    status: "failed",
    durationMs: 31_000,
    lines: [
      { text: "$ trivy image --severity HIGH,CRITICAL php-base:8.4", type: "cmd" },
      { text: "Error: process exited with code 1", type: "err" },
    ],
  },
  {
    id: "push",
    name: "Push to registry",
    status: "skipped",
  },
];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/vue/logs", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;

      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:840px">
          <div id="native-log">
            <div class="ae-log-viewer" data-ae-log-viewer style="--ae-log-height:180px" role="region" aria-label="Native log viewer">
              <div class="ae-log-viewer__bar">
                <div class="ae-log-viewer__filters" role="group" aria-label="Levels">
                  <button class="ae-log-viewer__chip" type="button" data-ae-log-level="debug" aria-pressed="true">Debug</button>
                  <button class="ae-log-viewer__chip" type="button" data-ae-log-level="info" aria-pressed="true">Info</button>
                  <button class="ae-log-viewer__chip" type="button" data-ae-log-level="warn" aria-pressed="true">Warn</button>
                  <button class="ae-log-viewer__chip" type="button" data-ae-log-level="error" aria-pressed="true">Error</button>
                </div>
                <span class="ae-log-viewer__count" data-ae-log-count aria-live="polite">2 / 2</span>
                <input class="ae-input ae-input--sm ae-log-viewer__search" type="search" placeholder="Search logs" aria-label="Search logs" data-ae-log-search>
                <div class="ae-log-viewer__tools">
                  <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" aria-pressed="false" data-ae-log-wrap>Wrap</button>
                  <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" aria-pressed="true" data-ae-log-follow><i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>Follow</button>
                </div>
              </div>
              <div class="ae-log-viewer__body" tabindex="0" role="log" aria-label="Log lines">
                <div class="ae-log-viewer__line" data-level="info" data-n="1"><span class="ae-log-viewer__time">14:02:03.118</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">Cache hit steam/depot/730/chunk/9f2c1a 612 KB 0.8 ms</span></div>
                <div class="ae-log-viewer__line" data-level="debug" data-n="2"><span class="ae-log-viewer__time">14:02:04.077</span><span class="ae-log-viewer__level">debug</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">scheduler tick: 3 jobs due, 0 running</span></div>
              </div>
              <button class="ae-log-viewer__new" type="button" data-ae-log-new hidden><i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>New lines</button>
            </div>
          </div>
          <div id="vue-log"></div>

          <div id="native-compact">
            <div class="ae-log-viewer ae-log-viewer--compact" data-ae-log-viewer role="region" aria-label="Native compact log">
              <div class="ae-log-viewer__body" tabindex="0" role="log" aria-label="Log lines">
                <div class="ae-log-viewer__line" data-level="info" data-n="1"><span class="ae-log-viewer__time">14:02:03.118</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">Cache hit steam/depot/730/chunk/9f2c1a 612 KB 0.8 ms</span></div>
              </div>
              <button class="ae-log-viewer__new" type="button" data-ae-log-new hidden><i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>New lines</button>
            </div>
          </div>
          <div id="vue-compact"></div>

          <div id="native-audit">
            <div class="ae-card ae-card--flush ae-audit-log" data-ae-audit-log>
              <div class="ae-card__header">
                <div>
                  <h2 class="ae-card__title">Audit log</h2>
                  <p class="ae-card__subtitle">Who did what, when, and from where</p>
                </div>
              </div>
              <div class="ae-card__body">
                <div class="ae-audit-log__wrap" role="region" aria-label="Native audit log" tabindex="0">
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
          </div>
          <div id="vue-audit"></div>

          <div id="native-build">
            <div class="ae-build-log" data-ae-build-log role="region" aria-label="Native build output">
              <div class="ae-build-log__head">
                <h2 class="ae-build-log__title">php-base-images <span class="ae-build-log__subtitle">/ build 8.4</span></h2>
                <span class="ae-badge ae-badge--danger">Failed</span>
                <div class="ae-build-log__meta"><span>main</span><code>3f9c1ab</code><span>33s</span><span>13 Dec, 14:01</span></div>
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
              <details class="ae-build-log__step" data-status="failed" open>
                <summary class="ae-build-log__summary">
                  <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
                  <i class="ae-i ae-i-circle-x ae-build-log__state" aria-hidden="true"></i>
                  <span class="ae-build-log__name">Scan image (trivy)</span>
                  <span class="ae-badge ae-badge--danger ae-build-log__badge">Failed</span>
                  <span class="ae-build-log__time">31s</span>
                </summary>
                <div class="ae-build-log__out" role="log" tabindex="0">
                  <span class="ae-build-log__line" data-type="cmd">$ trivy image --severity HIGH,CRITICAL php-base:8.4</span>
                  <span class="ae-build-log__line" data-type="err">Error: process exited with code 1</span>
                </div>
              </details>
              <details class="ae-build-log__step" data-status="skipped">
                <summary class="ae-build-log__summary">
                  <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
                  <i class="ae-i ae-i-minus ae-build-log__state" aria-hidden="true"></i>
                  <span class="ae-build-log__name">Push to registry</span>
                  <span class="ae-badge ae-build-log__badge">Skipped</span>
                  <span class="ae-build-log__time">skipped</span>
                </summary>
              </details>
            </div>
          </div>
          <div id="vue-build"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const nativeHandle = initLogs(fixture.root);
      cleanups.push(() => nativeHandle.destroy());

      const vueLog = mount(AeLogViewer, {
        props: {
          entries: SAMPLE_LOG_ENTRIES.slice(0, 2),
          height: "180px",
          label: "Vue log viewer",
        },
        attachTo: fixture.root.querySelector("#vue-log")!,
      });
      const vueCompact = mount(AeLogViewer, {
        props: {
          entries: SAMPLE_LOG_ENTRIES.slice(0, 1),
          compact: true,
          label: "Vue compact log",
        },
        attachTo: fixture.root.querySelector("#vue-compact")!,
      });
      const vueAudit = mount(AeAuditLog, {
        props: {
          entries: SAMPLE_AUDIT_ENTRIES,
          title: "Audit log",
          subtitle: "Who did what, when, and from where",
          label: "Vue audit log",
        },
        attachTo: fixture.root.querySelector("#vue-audit")!,
      });
      const vueBuild = mount(AeBuildLog, {
        props: {
          title: "php-base-images",
          subtitle: "/ build 8.4",
          status: "failed",
          branch: "main",
          commit: "3f9c1ab",
          timestamp: "13 Dec, 14:01",
          label: "Vue build output",
          steps: SAMPLE_BUILD_STEPS,
        },
        attachTo: fixture.root.querySelector("#vue-build")!,
      });

      cleanups.push(() => {
        vueLog.unmount();
        vueCompact.unmount();
        vueAudit.unmount();
        vueBuild.unmount();
      });

      await nextTick();

      assertVisualParity(fixture.root.querySelector("#native-log .ae-log-viewer")!, vueLog.element);
      assertVisualParity(
        fixture.root.querySelector("#native-compact .ae-log-viewer")!,
        vueCompact.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-audit .ae-audit-log")!,
        vueAudit.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-build .ae-build-log")!,
        vueBuild.element,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("filters AeLogViewer by level chips and search query, highlights matches, and handles follow pause/resume", async () => {
    const fixture = mountFixture(`<main id="host" style="max-width:840px"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeLogViewer, {
      props: {
        entries: [...SAMPLE_LOG_ENTRIES],
        height: "140px",
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.findAll(".ae-log-viewer__line")).toHaveLength(8);
    expect(wrapper.find(".ae-log-viewer__count").text()).toBe("8 / 8");

    // Toggle off info and debug chips.
    await wrapper.find('[data-level="info"]').trigger("click");
    await wrapper.find('[data-level="debug"]').trigger("click");
    expect(wrapper.findAll(".ae-log-viewer__line")).toHaveLength(2);
    expect(wrapper.find(".ae-log-viewer__count").text()).toBe("2 / 8");

    // Search highlights matching substring across visible lines.
    const search = wrapper.find<HTMLInputElement>(".ae-log-viewer__search");
    await search.setValue("UPSTREAM");
    expect(wrapper.findAll(".ae-log-viewer__line")).toHaveLength(2);
    expect(wrapper.findAll(".ae-log-viewer__msg mark")).toHaveLength(2);

    // Unmatched search shows empty filtered state.
    await search.setValue("nonexistent-pattern");
    expect(wrapper.findAll(".ae-log-viewer__line")).toHaveLength(0);
    expect(wrapper.find(".ae-log-viewer__empty").text()).toContain("No lines match");

    // Clear search and restore all levels.
    await search.setValue("");
    await wrapper.find('[data-level="info"]').trigger("click");
    await wrapper.find('[data-level="debug"]').trigger("click");
    expect(wrapper.findAll(".ae-log-viewer__line")).toHaveLength(8);

    // Pause follow by scrolling to top, then append a new entry.
    const bodyEl = wrapper.find<HTMLElement>(".ae-log-viewer__body").element;
    bodyEl.scrollTop = 0;
    bodyEl.dispatchEvent(new Event("scroll"));
    await nextTick();

    expect(wrapper.find(".ae-log-viewer__tools button:last-child").attributes("aria-pressed")).toBe(
      "false",
    );

    await wrapper.setProps({
      entries: [
        ...SAMPLE_LOG_ENTRIES,
        {
          lineNumber: 9,
          timestamp: "14:02:15.050",
          level: "error",
          source: "harmonic",
          message: "worker exited unexpectedly",
        },
      ],
    });
    await nextTick();

    const newPill = wrapper.find<HTMLButtonElement>(".ae-log-viewer__new");
    expect(newPill.element.hidden).toBe(false);

    await newPill.trigger("click");
    await nextTick();
    expect(newPill.element.hidden).toBe(true);
    expect(bodyEl.scrollTop + bodyEl.clientHeight).toBeGreaterThanOrEqual(bodyEl.scrollHeight - 2);

    await assertAccessible(fixture.root);
  });

  it("filters AeAuditLog by category and query and renders metadata", async () => {
    const fixture = mountFixture(`<main id="host" style="max-width:840px"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeAuditLog, {
      props: {
        entries: SAMPLE_AUDIT_ENTRIES,
        categories: ["Configuration", "Sign-ins"],
        searchable: true,
        showMetadata: true,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.findAll("tbody tr")).toHaveLength(2);
    expect(wrapper.text()).toContain("role");
    expect(wrapper.text()).toContain("Admin");

    await wrapper.find("select").setValue("Sign-ins");
    expect(wrapper.findAll("tbody tr")).toHaveLength(1);
    expect(wrapper.text()).toContain("aperture-prod");

    await wrapper.find('input[type="search"]').setValue("no-such-host");
    expect(wrapper.find(".ae-audit-log__empty").exists()).toBe(true);

    await assertAccessible(fixture.root);
  });

  it("expands failed AeBuildLog steps by default and supports expand/collapse methods and controls", async () => {
    const fixture = mountFixture(`<main id="host" style="max-width:840px"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeBuildLog, {
      props: {
        title: "php-base-images",
        status: "failed",
        steps: SAMPLE_BUILD_STEPS,
        showControls: true,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const details = () =>
      wrapper.findAll<HTMLDetailsElement>(".ae-build-log__step").map((w) => w.element);

    expect(details()[0]?.open).toBe(false);
    expect(details()[1]?.open).toBe(true);
    expect(details()[2]?.open).toBe(false);

    // Expand all and collapse all buttons.
    const buttons = wrapper.findAll(".ae-build-log__actions button");
    await buttons[0]!.trigger("click");
    expect(details().every((d) => d.open)).toBe(true);

    await buttons[1]!.trigger("click");
    expect(details().every((d) => !d.open)).toBe(true);

    // Exposed expandFailed method re-opens failed step.
    wrapper.vm.expandFailed();
    await nextTick();
    expect(details()[1]?.open).toBe(true);
    expect(details()[0]?.open).toBe(false);

    await assertAccessible(fixture.root);
  });
});
