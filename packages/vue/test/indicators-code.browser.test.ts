import "@applied-entropy/styles/all.css";
import { computeGaugeGeometry } from "@applied-entropy/core";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeCodeBlock, AeGauge, AeMeter, AeProgress, AeStatus } from "../src/index.js";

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
});

describe("AeStatus, AeProgress, AeMeter, AeGauge, and AeCodeBlock", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const geo = computeGaugeGeometry({ value: 72, min: 0, max: 100 });
      const rotate = `rotate(${geo.startAngle} ${geo.center} ${geo.center})`;

      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:560px">
          <div id="native-status-online"><span class="ae-status ae-status--online">Online</span></div>
          <div id="vue-status-online"></div>

          <div id="native-status-unknown"><span class="ae-status ae-status--unknown">Offline</span></div>
          <div id="vue-status-unknown"></div>

          <div id="native-progress"><progress class="ae-progress ae-progress--success ae-progress--lg" aria-label="Steam prefill" max="100" value="62">62%</progress></div>
          <div id="vue-progress"></div>

          <div id="native-progress-indet"><progress class="ae-progress" aria-label="Scanning index"></progress></div>
          <div id="vue-progress-indet"></div>

          <div id="native-meter"><meter class="ae-meter" aria-label="Disk usage" min="0" max="100" low="70" high="90" optimum="0" value="78">78%</meter></div>
          <div id="vue-meter"></div>

          <div id="native-gauge">
            <div class="ae-gauge ae-gauge--warning" role="meter" aria-label="CPU usage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72">
              <div class="ae-gauge__dial">
                <svg class="ae-gauge__svg" viewBox="0 0 100 100" aria-hidden="true">
                  <circle class="ae-gauge__track" cx="${geo.center}" cy="${geo.center}" r="${geo.radius}" stroke-width="${geo.strokeWidth}" stroke-dasharray="${geo.trackDashArray}" transform="${rotate}"></circle>
                  <circle class="ae-gauge__arc" cx="${geo.center}" cy="${geo.center}" r="${geo.radius}" stroke-width="${geo.strokeWidth}" stroke-dasharray="${geo.arcDashArray}" stroke-dashoffset="${geo.dashOffset.toFixed(3)}" transform="${rotate}"></circle>
                </svg>
                <div class="ae-gauge__readout">
                  <span class="ae-gauge__value">72%</span>
                </div>
              </div>
              <span class="ae-gauge__label">CPU usage</span>
            </div>
          </div>
          <div id="vue-gauge"></div>

          <div id="native-code">
            <figure class="ae-code">
              <figcaption class="ae-code__head">
                <i class="ae-i ae-i-file-text ae-i--sm" aria-hidden="true"></i>
                <span class="ae-code__name">docker-compose.yml</span>
                <button class="ae-btn ae-btn--quiet ae-btn--sm ae-btn--icon ae-copy ae-code__copy" type="button" aria-label="Copy docker-compose.yml">
                  <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
                  <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
                </button>
              </figcaption>
              <pre tabindex="0"><code>services:\n  lancache:\n    image: lancachenet/monolithic:latest</code></pre>
            </figure>
          </div>
          <div id="vue-code"></div>

          <div id="native-code-wrap">
            <figure class="ae-code ae-code--wrap ae-code--terminal">
              <button class="ae-btn ae-btn--quiet ae-btn--sm ae-btn--icon ae-copy ae-code__copy" type="button" aria-label="Copy code">
                <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
                <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
              </button>
              <pre tabindex="0"><code>curl -fsSL https://get.example.net/install.sh | sudo sh</code></pre>
            </figure>
          </div>
          <div id="vue-code-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const statusOnline = mount(AeStatus, {
        props: { status: "online" },
        attachTo: fixture.root.querySelector("#vue-status-online")!,
      });
      const statusUnknown = mount(AeStatus, {
        props: { status: "unknown" },
        slots: { default: () => "Offline" },
        attachTo: fixture.root.querySelector("#vue-status-unknown")!,
      });
      const progress = mount(AeProgress, {
        props: { value: 62, max: 100, tone: "success", size: "lg", label: "Steam prefill" },
        attachTo: fixture.root.querySelector("#vue-progress")!,
      });
      const progressIndet = mount(AeProgress, {
        props: { label: "Scanning index" },
        attachTo: fixture.root.querySelector("#vue-progress-indet")!,
      });
      const meter = mount(AeMeter, {
        props: { value: 78, min: 0, max: 100, low: 70, high: 90, optimum: 0, label: "Disk usage" },
        attachTo: fixture.root.querySelector("#vue-meter")!,
      });
      const gauge = mount(AeGauge, {
        props: { value: 72, min: 0, max: 100, tone: "warning", label: "CPU usage" },
        attachTo: fixture.root.querySelector("#vue-gauge")!,
      });
      const code = mount(AeCodeBlock, {
        props: {
          filename: "docker-compose.yml",
          code: "services:\n  lancache:\n    image: lancachenet/monolithic:latest",
        },
        attachTo: fixture.root.querySelector("#vue-code")!,
      });
      const codeWrap = mount(AeCodeBlock, {
        props: {
          wrap: true,
          terminal: true,
          code: "curl -fsSL https://get.example.net/install.sh | sudo sh",
        },
        attachTo: fixture.root.querySelector("#vue-code-wrap")!,
      });

      cleanups.push(() => {
        statusOnline.unmount();
        statusUnknown.unmount();
        progress.unmount();
        progressIndet.unmount();
        meter.unmount();
        gauge.unmount();
        code.unmount();
        codeWrap.unmount();
      });

      // Status dot must have zero halo ring (no box-shadow on online status).
      expect(getComputedStyle(statusOnline.element, "::before").boxShadow).toBe("none");

      // Progress bar keeps pill radius.
      expect(getComputedStyle(progress.element).borderTopLeftRadius).toBe("999px");

      // Gauge uses tabular numerals and accessible meter semantics.
      expect(gauge.attributes("role")).toBe("meter");
      expect(gauge.attributes("aria-valuenow")).toBe("72");
      expect(getComputedStyle(gauge.find(".ae-gauge__value").element).fontVariantNumeric).toContain(
        "tabular-nums",
      );

      // CodeBlock uses Red Hat Mono.
      expect(getComputedStyle(code.find("pre").element).fontFamily).toContain("Red Hat Mono");

      assertVisualParity(
        fixture.root.querySelector("#native-status-online .ae-status")!,
        statusOnline.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-status-unknown .ae-status")!,
        statusUnknown.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-progress .ae-progress")!,
        progress.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-progress-indet .ae-progress")!,
        progressIndet.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-meter .ae-meter")!, meter.element);
      assertVisualParity(fixture.root.querySelector("#native-gauge .ae-gauge")!, gauge.element);
      assertVisualParity(fixture.root.querySelector("#native-code .ae-code")!, code.element);
      assertVisualParity(
        fixture.root.querySelector("#native-code-wrap .ae-code")!,
        codeWrap.element,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("copies code cleanly via self-contained AeCopyButton inside AeCodeBlock", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const written: string[] = [];
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(async (text) => {
      written.push(text);
    });

    const copiedValues: string[] = [];
    const wrapper = mount(AeCodeBlock, {
      props: {
        filename: "install.sh",
        language: "bash",
        code: "pnpm add @applied-entropy/vue",
        onCopy: (value: string) => copiedValues.push(value),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    await wrapper.find(".ae-code__copy").trigger("click");
    await nextTick();
    await new Promise((r) => setTimeout(r, 20));

    expect(written).toEqual(["pnpm add @applied-entropy/vue"]);
    expect(copiedValues).toEqual(["pnpm add @applied-entropy/vue"]);
    expect(wrapper.find(".ae-code__copy").attributes("data-copied")).toBe("");
    expect(wrapper.find(".ae-code__lang").text()).toBe("bash");

    await assertAccessible(fixture.root);
  });
});
