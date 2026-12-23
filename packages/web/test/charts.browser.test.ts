import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { attachChartTooltips, initCharts, mountChart } from "../src/charts.js";
import * as webRoot from "../src/index.js";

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

describe("@applied-entropy/styles/charts even-series selector fix", () => {
  it("keeps chart runtime isolated from the Tier 1 root entrypoint", () => {
    expect("mountChart" in webRoot).toBe(false);
    expect("initCharts" in webRoot).toBe(false);
  });

  it("applies --ae-cat-1..8 to both odd and even series inside standalone .ae-chart__plot", () => {
    const fixture = mountFixture(`
      <div class="ae-chart__plot">
        <svg viewBox="0 0 100 40">
          <path class="ae-chart__bar" data-s="1" d="M0 0h10v20H0Z"></path>
          <path class="ae-chart__bar" data-s="2" d="M12 0h10v20H12Z"></path>
          <path class="ae-chart__seg" data-s="4" d="M24 0h10v20H24Z"></path>
          <path class="ae-chart__line" data-s="6" d="M0 30L50 30"></path>
          <circle class="ae-chart__dot" data-s="8" cx="80" cy="20" r="4"></circle>
        </svg>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const probe = document.createElement("div");
    fixture.root.append(probe);
    const resolveVar = (token: string) => {
      probe.style.color = `var(${token})`;
      return getComputedStyle(probe).color;
    };

    const bar1 = fixture.root.querySelector<SVGElement>('[data-s="1"]')!;
    const bar2 = fixture.root.querySelector<SVGElement>('[data-s="2"]')!;
    const seg4 = fixture.root.querySelector<SVGElement>('[data-s="4"]')!;
    const line6 = fixture.root.querySelector<SVGElement>('[data-s="6"]')!;
    const dot8 = fixture.root.querySelector<SVGElement>('[data-s="8"]')!;

    expect(getComputedStyle(bar1).fill).toBe(resolveVar("--ae-cat-1"));
    expect(getComputedStyle(bar2).fill).toBe(resolveVar("--ae-cat-2"));
    expect(getComputedStyle(seg4).fill).toBe(resolveVar("--ae-cat-4"));
    expect(getComputedStyle(line6).stroke).toBe(resolveVar("--ae-cat-6"));
    expect(getComputedStyle(dot8).fill).toBe(resolveVar("--ae-cat-8"));
  });
});

describe("@applied-entropy/web/charts mountChart", () => {
  const from = Date.UTC(2026, 0, 1, 0, 0);
  const to = from + 3600_000;
  const pts = (vals: number[]) => vals.map((v, i) => ({ t: from + i * 1200_000, v }));

  it("renders line, area, multi-series, confidence band, gaps, hover/focus tooltip, cursor, and table disclosure", async () => {
    const fixture = mountFixture(`<main><div id="host"></div></main>`);
    cleanups.push(fixture.cleanup);

    const host = fixture.root.querySelector<HTMLElement>("#host")!;
    const pointsA = pts([12, 24, 18, 36]);
    const handle = mountChart(host, {
      title: "Latency and throughput",
      type: "line",
      from,
      to,
      table: true,
      gaps: [{ from: from + 1_300_000, to: from + 2_300_000 }],
      gapLabel: "Offline",
      series: [
        {
          name: "Transit",
          points: pointsA,
          band: pointsA.map((p) => ({ t: p.t, lo: p.v - 3, hi: p.v + 3 })),
        },
        {
          name: "Peering",
          points: pts([8, 14, 12, 20]),
        },
      ],
    });
    cleanups.push(() => handle.destroy());

    expect(host.querySelectorAll(".ae-chart__line")).toHaveLength(2);
    expect(host.querySelectorAll("path.ae-chart__area")).toHaveLength(1);
    expect(host.querySelectorAll("rect.ae-chart__area")).toHaveLength(1);
    expect(host.querySelectorAll(".ae-legend li").length).toBe(3);

    const hit = host.querySelector<SVGRectElement>(".ae-chart__hit")!;
    hit.focus();
    const tip = document.querySelector<HTMLElement>(".ae-chart-tip");
    expect(tip).toBeTruthy();
    expect(tip?.hasAttribute("data-open")).toBe(true);
    expect(tip?.textContent).toContain("Transit");
    expect(tip?.textContent).toContain("Peering");

    const cursor = host.querySelector<SVGLineElement>(".ae-chart__cursor")!;
    expect(cursor.style.opacity).toBe("1");
    expect(cursor.getAttribute("x1")).toBe(hit.dataset.x);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(tip?.hasAttribute("data-open")).toBe(false);
    expect(cursor.style.opacity).toBe("0");

    const details = host.querySelector<HTMLDetailsElement>(".ae-chart__table")!;
    expect(details.open).toBe(false);
    details.querySelector("summary")!.click();
    expect(details.open).toBe(true);
    expect(details.querySelectorAll("tbody tr")).toHaveLength(4);

    await assertAccessible(fixture.root);

    handle.update({
      title: "Latency and throughput",
      type: "line",
      from,
      to,
      series: [{ name: "Transit", points: [] }],
    });
    expect(host.querySelector(".ae-chart-empty")?.textContent).toContain("No data available");
    expect(host.textContent?.toLowerCase()).not.toContain("bridge");

    handle.update({
      title: "Latency and throughput",
      loading: true,
    });
    expect(host.querySelector(".ae-chart-skeleton")).toBeTruthy();
    expect(host.querySelectorAll(".ae-chart-skeleton > .ae-skeleton").length).toBeGreaterThan(0);

    handle.destroy();
    expect(host.innerHTML).toBe("");
    expect(document.querySelector(".ae-chart-tip")).toBeNull();
  });

  it("renders sparkline, bar, grouped-bar, stacked-bar, barlist, donut, and heatmap with axe-core compliance", async () => {
    for (const theme of ["light", "dark"] as const) {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="spark"></div>
          <div id="bar"></div>
          <div id="grouped"></div>
          <div id="stacked"></div>
          <div id="barlist"></div>
          <div id="donut"></div>
          <div id="heatmap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const handles = [
        mountChart(fixture.root.querySelector("#spark")!, {
          title: "Spark",
          type: "sparkline",
          from,
          to,
          series: [{ name: "CPU", points: pts([10, 30, 20, 45]) }],
        }),
        mountChart(fixture.root.querySelector("#bar")!, {
          title: "Hit rate",
          type: "bar",
          categories: ["Steam", "Epic", "Riot"],
          unit: "%",
          peakLabel: true,
          series: [{ name: "Hit rate", values: [94, 88, 83] }],
        }),
        mountChart(fixture.root.querySelector("#grouped")!, {
          title: "Weekly traffic",
          type: "grouped-bar",
          categories: ["W47", "W48"],
          unit: "TB",
          series: [
            { name: "Steam", values: [2.1, 2.4] },
            { name: "Epic", values: [0.8, 0.9] },
          ],
        }),
        mountChart(fixture.root.querySelector("#stacked")!, {
          title: "Daily cache",
          type: "stacked-bar",
          categories: ["Mon", "Tue"],
          unit: "GB",
          series: [
            { name: "Steam", values: [310, 280] },
            { name: "Epic", values: [90, 70] },
          ],
        }),
        mountChart(fixture.root.querySelector("#barlist")!, {
          title: "Top titles",
          type: "barlist",
          unit: "TB",
          items: [
            { label: "Counter-Strike 2", value: 4.8 },
            { label: "Dota 2", value: 3.1 },
          ],
        }),
        mountChart(fixture.root.querySelector("#donut")!, {
          title: "Cache disk",
          type: "donut",
          unit: "TB",
          caption: "of 16 TB",
          segments: [
            { label: "Steam", value: 6.4 },
            { label: "Epic", value: 2.1 },
            { label: "Other", value: 0.8 },
          ],
        }),
        mountChart(fixture.root.querySelector("#heatmap")!, {
          title: "Plays per day",
          type: "heatmap",
          valueLabel: "Plays",
          cells: Array.from({ length: 28 }, (_, i) => ({
            date: Date.UTC(2026, 7, 10) + i * 86_400_000,
            value: (i % 5) * 80,
          })),
        }),
      ];
      cleanups.push(() => handles.forEach((h) => h.destroy()));

      expect(fixture.root.querySelector("#spark > svg.ae-chart__spark")).toBeTruthy();
      expect(fixture.root.querySelectorAll("#bar .ae-chart__bar")).toHaveLength(3);
      expect(fixture.root.querySelectorAll("#grouped .ae-chart__bar")).toHaveLength(4);
      expect(fixture.root.querySelectorAll("#stacked .ae-chart__seg")).toHaveLength(4);
      expect(fixture.root.querySelectorAll("#barlist .ae-barlist > li")).toHaveLength(2);
      expect(fixture.root.querySelectorAll("#donut .ae-donut__seg")).toHaveLength(3);
      expect(fixture.root.querySelectorAll("#heatmap .ae-heat__cell")).toHaveLength(28);

      await assertAccessible(fixture.root);
      handles.forEach((h) => h.destroy());
      fixture.cleanup();
    }
  });

  it("supports declarative initCharts(root) and attachChartTooltips(root) with clean teardown", () => {
    const fixture = mountFixture(`
      <main>
        <div id="decl" data-ae-chart>
          <script type="application/json">
            {"title":"Declarative bar","type":"bar","categories":["A","B"],"series":[{"name":"Hits","values":[10,20]}]}
          </script>
        </div>
        <button id="static-mark" type="button" data-tip="Static;Series|42|2">Mark</button>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = initCharts(fixture.root);
    cleanups.push(() => handle.destroy());

    expect(typeof handle.update).toBe("function");
    expect(typeof handle.destroy).toBe("function");
    expect(fixture.root.querySelectorAll("#decl .ae-chart__bar")).toHaveLength(2);

    const lateChart = document.createElement("div");
    lateChart.id = "decl-late";
    lateChart.setAttribute("data-ae-chart", "");
    lateChart.innerHTML = `<script type="application/json">{"title":"Late bar","type":"bar","categories":["X"],"series":[{"name":"Hits","values":[5]}]}</script>`;
    fixture.root.querySelector("main")!.append(lateChart);
    handle.update();
    expect(fixture.root.querySelectorAll("#decl-late .ae-chart__bar")).toHaveLength(1);

    const staticMark = fixture.root.querySelector<HTMLButtonElement>("#static-mark")!;
    staticMark.focus();
    const tip = document.querySelector<HTMLElement>(".ae-chart-tip");
    expect(tip?.hasAttribute("data-open")).toBe(true);
    expect(tip?.textContent).toContain("42");

    handle.destroy();
    expect(document.querySelector(".ae-chart-tip")).toBeNull();
    staticMark.blur();

    const detach = attachChartTooltips(fixture.root);
    staticMark.focus();
    expect(document.querySelector(".ae-chart-tip[data-open]")).toBeTruthy();
    detach();
    expect(document.querySelector(".ae-chart-tip")).toBeNull();
  });
});

describe("form group legends beside charts", () => {
  it("match field labels, and leave chart legends muted", () => {
    const fixture = mountFixture(
      `<main><fieldset class="ae-fieldset"><legend class="ae-legend">Protocol</legend></fieldset><label class="ae-label">Name</label><ul class="ae-legend"><li data-s="1">Reads</li></ul></main>`,
    );
    cleanups.push(fixture.cleanup);
    const style = (selector: string) => getComputedStyle(fixture.root.querySelector(selector)!);
    const label = style(".ae-label");
    const legend = style("legend");
    expect([legend.color, legend.fontSize, legend.fontWeight]).toEqual([
      label.color,
      label.fontSize,
      label.fontWeight,
    ]);
    expect(legend.display).toBe("block");
    expect(style("ul").display).toBe("flex");
    expect(style("ul").color).not.toBe(label.color);
  });
});
