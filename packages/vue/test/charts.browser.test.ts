import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { mountChart, type AeChartOptions } from "@applied-entropy/web/charts";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeBarList,
  AeChart,
  AeChartLegend,
  AeDonutChart,
  AeHeatmap,
  AeSparkline,
} from "../src/charts.js";
import * as vueRoot from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.lang = "en-GB";
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
  document.querySelectorAll(".ae-chart-tip").forEach((el) => el.remove());
});

describe("@applied-entropy/vue/charts", () => {
  it("stays isolated from the Tier 1 root entrypoint", () => {
    expect("AeChart" in vueRoot).toBe(false);
    expect("AeBarList" in vueRoot).toBe(false);
  });

  const from = Date.UTC(2026, 0, 1, 0, 0);
  const to = from + 3600_000;
  const pts = (vals: number[]) => vals.map((v, i) => ({ t: from + i * 1200_000, v }));

  it("handles self-contained tooltips, cursor, Escape dismiss, table disclosure, and clean empty copy without @applied-entropy/web", async () => {
    const fixture = mountFixture(`<main><div id="vue-host"></div></main>`);
    cleanups.push(fixture.cleanup);

    const pointsA = pts([10, 25, 18, 42]);
    const wrapper = mount(AeChart, {
      attachTo: fixture.root.querySelector("#vue-host")!,
      props: {
        title: "API latency",
        type: "line",
        from,
        to,
        table: true,
        gaps: [{ from: from + 1_300_000, to: from + 2_300_000 }],
        gapLabel: "Offline",
        series: [
          {
            name: "p50",
            points: pointsA,
            band: pointsA.map((p) => ({ t: p.t, lo: p.v - 4, hi: p.v + 4 })),
          },
          {
            name: "p95",
            points: pts([18, 40, 32, 68]),
          },
        ],
      },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    // Legend precedes plot.
    const kids = [...wrapper.find("figure").element.children].map((el) => el.className);
    expect(kids.indexOf("ae-legend ae-legend--lines")).toBeLessThan(kids.indexOf("ae-chart__plot"));

    // Self-contained focus tooltip & cursor movement.
    const hit = wrapper.find(".ae-chart__hit").element as SVGRectElement;
    hit.focus();
    await nextTick();

    const tip = document.querySelector<HTMLElement>(".ae-chart-tip");
    expect(tip).toBeTruthy();
    expect(tip?.hasAttribute("data-open")).toBe(true);
    expect(tip?.textContent).toContain("p50");
    expect(tip?.textContent).toContain("p95");

    const cursor = wrapper.find(".ae-chart__cursor").element as SVGLineElement;
    expect(cursor.style.opacity).toBe("1");
    expect(cursor.getAttribute("x1")).toBe(hit.dataset.x);

    // Escape closes tooltip and hides cursor.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(document.querySelector(".ae-chart-tip")).toBeNull();
    expect(cursor.style.opacity).toBe("0");

    // Table disclosure opens cleanly.
    const details = wrapper.find(".ae-chart__table").element as HTMLDetailsElement;
    details.querySelector("summary")!.click();
    await nextTick();
    expect(details.open).toBe(true);
    expect(details.querySelectorAll("tbody tr")).toHaveLength(4);

    await assertAccessible(fixture.root);

    // Empty state copy has zero "Bridge" wording.
    await wrapper.setProps({ series: [{ name: "p50", points: [] }] });
    await nextTick();
    expect(wrapper.find(".ae-chart-empty").text()).toContain("No data available");
    expect(wrapper.text().toLowerCase()).not.toContain("bridge");
  });

  it("supports configurable locale and timeZone formatting", async () => {
    const fixture = mountFixture(`<main><div id="vue-host"></div></main>`);
    cleanups.push(fixture.cleanup);

    const start = Date.UTC(2026, 6, 15, 14, 0);
    const wrapper = mount(AeChart, {
      attachTo: fixture.root.querySelector("#vue-host")!,
      props: {
        title: "Regional traffic",
        type: "line",
        from: start,
        to: start + 3600_000,
        locale: "de-DE",
        timeZone: "America/New_York",
        table: true,
        series: [
          {
            name: "Requests",
            points: [
              { t: start, v: 1234.5 },
              { t: start + 3600_000, v: 2345.5 },
            ],
          },
        ],
      },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const tableText = wrapper.find(".ae-chart__table").text();
    expect(tableText).toContain("1.234,5");
    expect(tableText).toContain("10:00");
  });

  it("exports focused supporting components (AeChartLegend, AeBarList, AeSparkline, AeDonutChart, AeHeatmap)", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="legend"></div>
        <div id="barlist"></div>
        <div id="spark"></div>
        <div id="donut"></div>
        <div id="heat"></div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const w1 = mount(AeChartLegend, {
      attachTo: fixture.root.querySelector("#legend")!,
      props: {
        variant: "list",
        items: [
          { name: "Steam", seriesIndex: 1, value: "6.4 TB" },
          { name: "Epic", seriesIndex: 2, value: "2.1 TB" },
        ],
      },
    });
    const w2 = mount(AeBarList, {
      attachTo: fixture.root.querySelector("#barlist")!,
      props: {
        title: "Top titles",
        unit: "TB",
        items: [{ label: "CS2", value: 4.8 }],
      },
    });
    const w3 = mount(AeSparkline, {
      attachTo: fixture.root.querySelector("#spark")!,
      props: {
        title: "CPU",
        from,
        to,
        series: [{ name: "CPU", points: pts([10, 40, 20, 60]) }],
      },
    });
    const w4 = mount(AeDonutChart, {
      attachTo: fixture.root.querySelector("#donut")!,
      props: {
        title: "Disk",
        unit: "TB",
        segments: [
          { label: "Steam", value: 6 },
          { label: "Epic", value: 4 },
        ],
      },
    });
    const w5 = mount(AeHeatmap, {
      attachTo: fixture.root.querySelector("#heat")!,
      props: {
        title: "Plays",
        cells: Array.from({ length: 14 }, (_, i) => ({
          date: Date.UTC(2026, 7, 10) + i * 86_400_000,
          value: i * 20,
        })),
      },
    });
    cleanups.push(() => {
      w1.unmount();
      w2.unmount();
      w3.unmount();
      w4.unmount();
      w5.unmount();
    });
    await nextTick();

    expect(w1.findAll("li")).toHaveLength(2);
    expect(w2.findAll(".ae-barlist > li")).toHaveLength(1);
    expect(w3.find("svg.ae-chart__spark").exists()).toBe(true);
    expect(w4.findAll(".ae-donut__seg")).toHaveLength(2);
    expect(w5.findAll(".ae-heat__cell")).toHaveLength(14);
    await assertAccessible(fixture.root);
  });

  const parityVariants: Array<{ name: string; options: AeChartOptions }> = [
    {
      name: "line + area",
      options: {
        title: "Request rate",
        type: "area",
        from,
        to,
        unit: "req/min",
        table: true,
        series: [{ name: "Requests", points: pts([120, 240, 190, 310]) }],
      },
    },
    {
      name: "multi-series line",
      options: {
        title: "Throughput",
        type: "line",
        categories: ["Mon", "Tue", "Wed", "Thu"],
        showEndLabels: true,
        series: [
          { name: "Transit", values: [820, 790, 840, 880] },
          { name: "Peering", values: [510, 480, 530, 560] },
        ],
      },
    },
    {
      name: "bar",
      options: {
        title: "Hit rate",
        type: "bar",
        categories: ["Steam", "Epic", "Riot"],
        unit: "%",
        peakLabel: true,
        series: [{ name: "Hit rate", values: [94, 88, 83] }],
      },
    },
    {
      name: "grouped-bar",
      options: {
        title: "Weekly traffic",
        type: "grouped-bar",
        categories: ["W47", "W48"],
        unit: "TB",
        series: [
          { name: "Steam", values: [2.1, 2.4] },
          { name: "Epic", values: [0.8, 0.9] },
        ],
      },
    },
    {
      name: "stacked-bar",
      options: {
        title: "Daily cache",
        type: "stacked-bar",
        categories: ["Mon", "Tue"],
        unit: "GB",
        series: [
          { name: "Steam", values: [310, 280] },
          { name: "Epic", values: [90, 70] },
        ],
      },
    },
    {
      name: "sparkline",
      options: {
        title: "CPU spark",
        type: "sparkline",
        from,
        to,
        series: [{ name: "CPU", points: pts([10, 35, 22, 48]) }],
      },
    },
    {
      name: "barlist",
      options: {
        title: "Top titles",
        type: "barlist",
        unit: "TB",
        items: [
          { label: "Counter-Strike 2", value: 4.8 },
          { label: "Dota 2", value: 3.1 },
        ],
      },
    },
    {
      name: "donut",
      options: {
        title: "Cache disk",
        type: "donut",
        unit: "TB",
        caption: "of 16 TB",
        segments: [
          { label: "Steam", value: 6.4 },
          { label: "Epic", value: 2.1 },
          { label: "Other", value: 0.8 },
        ],
      },
    },
    {
      name: "heatmap",
      options: {
        title: "Plays per day",
        type: "heatmap",
        valueLabel: "Plays",
        cells: Array.from({ length: 21 }, (_, i) => ({
          date: Date.UTC(2026, 7, 10) + i * 86_400_000,
          value: (i % 5) * 75,
        })),
      },
    },
    {
      name: "empty",
      options: {
        title: "Empty chart",
        type: "line",
        from,
        to,
        series: [{ name: "CPU", points: [] }],
      },
    },
    {
      name: "loading skeleton",
      options: {
        title: "Loading chart",
        loading: true,
      },
    },
  ];

  for (const theme of ["light", "dark"] as const) {
    it(`achieves Native-vs-Vue visual parity and axe-core compliance across all variants in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main style="width:640px">
          <div id="native-host" style="width:640px"></div>
          <div id="vue-host" style="width:640px"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const nativeHost = fixture.root.querySelector<HTMLElement>("#native-host")!;
      const vueHost = fixture.root.querySelector<HTMLElement>("#vue-host")!;

      for (const variant of parityVariants) {
        const handle = mountChart(nativeHost, variant.options);
        const wrapper = mount(AeChart, {
          attachTo: vueHost,
          props: variant.options,
        });
        await nextTick();

        const nativeRoot = nativeHost.firstElementChild!;
        const vueRoot = wrapper.element as Element;
        expect(nativeRoot.tagName, variant.name).toBe(vueRoot.tagName);
        assertVisualParity(nativeRoot, vueRoot);

        // Also check inner SVG or list/donut/heat container parity.
        const nativeInner = nativeRoot.querySelector(
          "svg, .ae-barlist, .ae-donut, .ae-heat, .ae-chart-empty, .ae-chart-skeleton",
        );
        const vueInner = vueRoot.querySelector(
          "svg, .ae-barlist, .ae-donut, .ae-heat, .ae-chart-empty, .ae-chart-skeleton",
        );
        if (nativeInner && vueInner) {
          assertVisualParity(nativeInner, vueInner);
        }

        await assertAccessible(fixture.root);
        wrapper.unmount();
        handle.destroy();
      }
    });
  }
});
