import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { attachChartTooltips, initCharts, mountChart, type AeChartHandle } from "../src/charts.js";

const HOUR = 3600_000;
const START = Date.UTC(2026, 0, 5);
const points = Array.from({ length: 48 }, (_, i) => ({
  t: START + i * HOUR,
  v: 40 + (i % 12) * 5,
}));
const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.lang = "en-GB";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

function mountAt(width: number, options: Parameters<typeof mountChart>[1]): HTMLElement {
  const fixture = mountFixture(`<div style="width: ${width}px"></div>`);
  cleanups.push(fixture.cleanup);
  const host = fixture.root.firstElementChild as HTMLElement;
  const handle: AeChartHandle = mountChart(host, options);
  cleanups.push(() => handle.destroy());
  return host;
}

function labels(host: HTMLElement): SVGTextElement[] {
  return [...host.querySelectorAll<SVGTextElement>("svg text")];
}

function renderedSize(text: SVGTextElement): number {
  return parseFloat(getComputedStyle(text).fontSize) * (text.getScreenCTM()?.a ?? 1);
}

function overlaps(host: HTMLElement): number {
  const boxes = labels(host).map((el) => el.getBoundingClientRect());
  return boxes.filter((a, i) =>
    boxes
      .slice(i + 1)
      .some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
  ).length;
}

describe("chart axis labels at small sizes", () => {
  it.each([240, 320, 640, 960])("stay at least 12px and apart at %ipx wide", async (width) => {
    const host = mountAt(width, {
      title: "Response time",
      series: [{ name: "p95", points }],
      fit: true,
      unit: "ms",
    });
    await vi.waitFor(() => {
      for (const text of labels(host)) {
        expect(renderedSize(text)).toBeGreaterThanOrEqual(12);
        expect(renderedSize(text)).toBeLessThanOrEqual(14);
      }
    });
    expect(overlaps(host)).toBe(0);
  });

  it("shows fewer time labels when there is less room", async () => {
    const options = { title: "Response time", series: [{ name: "p95", points }], fit: true };
    const wide = mountAt(640, options);
    const narrow = mountAt(240, options);
    const timeLabels = (host: HTMLElement) =>
      labels(host).filter((el) => el.getAttribute("text-anchor") !== "end" || el.hasAttribute("dy"))
        .length;
    await vi.waitFor(() => expect(timeLabels(narrow)).toBeLessThan(timeLabels(wide)));
  });

  it("redraws on resize without closing the data table or losing keyboard focus", async () => {
    const host = mountAt(640, {
      title: "Response time",
      series: [{ name: "p95", points }],
      fit: true,
      table: true,
    });
    host.querySelector("details")!.open = true;
    const third = host.querySelectorAll<SVGElement>(".ae-chart__hit")[2]!;
    third.focus();
    host.style.width = "300px";
    await vi.waitFor(() =>
      expect(host.querySelector("svg")!.getAttribute("viewBox")).toMatch(/^0 0 300 /),
    );
    expect(host.querySelector("details")!.open).toBe(true);
    expect(document.activeElement).toBe(host.querySelectorAll(".ae-chart__hit")[2]);
  });
});

describe("chart keyboard access", () => {
  it("makes a line chart one tab stop and moves between points with arrow keys", async () => {
    const host = mountAt(640, { title: "Response time", series: [{ name: "p95", points }] });
    const root = initCharts(host.parentElement!);
    cleanups.push(() => root.destroy());
    const hits = [...host.querySelectorAll<SVGElement>(".ae-chart__hit")];
    expect(host.querySelectorAll('svg [tabindex="0"]')).toHaveLength(1);

    hits[0]!.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(hits[1]);
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(hits[47]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(hits[47]);
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(hits[46]);
    expect(host.querySelectorAll('svg [tabindex="0"]')).toHaveLength(1);
    expect(document.querySelector(".ae-chart-tip[data-open]")).not.toBeNull();
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(hits[0]);
  });

  it.each([
    [
      "bars",
      {
        title: "Signups",
        bar: true,
        categories: ["Mon", "Tue", "Wed"],
        series: [{ name: "Signups", values: [3, 5, 4] }],
      },
    ],
    [
      "donut",
      {
        title: "Traffic",
        type: "donut" as const,
        segments: [
          { label: "Direct", value: 4 },
          { label: "Search", value: 6 },
        ],
      },
    ],
  ])("makes %s one tab stop", async (_name, options) => {
    const host = mountAt(640, options);
    const marks = [...host.querySelectorAll<SVGElement>("svg [data-tip]")];
    expect(host.querySelectorAll('svg [tabindex="0"]')).toHaveLength(1);
    marks[0]!.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(marks[1]);
  });

  it("moves by day and by week in a heatmap", async () => {
    const host = mountAt(640, {
      title: "Activity",
      type: "heatmap",
      cells: Array.from({ length: 28 }, (_, i) => ({ date: START + i * 24 * HOUR, value: i % 5 })),
    });
    const cells = [...host.querySelectorAll<HTMLElement>(".ae-heat__cell")];
    expect(host.querySelectorAll('.ae-heat__cell[tabindex="0"]')).toHaveLength(1);
    cells[0]!.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(cells[1]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(cells[8]);
  });

  it("applies to hand-written chart markup", () => {
    const fixture = mountFixture(`
      <figure class="ae-chart"><div class="ae-chart__plot"><svg viewBox="0 0 100 40">
        <path class="ae-chart__bar" d="M0 0h10v20H0Z" tabindex="0" role="graphics-symbol" aria-label="A" data-tip="A|x|1|1"></path>
        <path class="ae-chart__bar" d="M20 0h10v20H20Z" tabindex="0" role="graphics-symbol" aria-label="B" data-tip="B|x|2|1"></path>
      </svg></div></figure>
    `);
    cleanups.push(fixture.cleanup, attachChartTooltips(fixture.root));
    expect(fixture.root.querySelectorAll('svg [tabindex="0"]')).toHaveLength(1);
  });
});
