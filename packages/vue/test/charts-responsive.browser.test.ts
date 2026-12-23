import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { AeChart, AeHeatmap, type AeChartProps } from "../src/charts.js";

const HOUR = 3600_000;
const START = Date.UTC(2026, 0, 5);
const points = Array.from({ length: 48 }, (_, i) => ({
  t: START + i * HOUR,
  v: 40 + (i % 12) * 5,
}));
const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

function mountAt(width: number, props: AeChartProps): HTMLElement {
  const fixture = mountFixture(`<div style="width: ${width}px"></div>`);
  const host = fixture.root.firstElementChild as HTMLElement;
  const wrapper = mount(AeChart, { props, attachTo: host });
  cleanups.push(fixture.cleanup, () => wrapper.unmount());
  return wrapper.element.parentElement as HTMLElement;
}

describe("AeChart at small sizes", () => {
  it.each([240, 390, 960])("keeps axis labels at 12px or larger at %ipx wide", async (width) => {
    const host = mountAt(width, {
      title: "Response time",
      series: [{ name: "p95", points }],
      fit: true,
    });
    await vi.waitFor(() => {
      for (const text of host.querySelectorAll<SVGTextElement>("svg text")) {
        const size = parseFloat(getComputedStyle(text).fontSize) * (text.getScreenCTM()?.a ?? 1);
        expect(size).toBeGreaterThanOrEqual(12);
        expect(size).toBeLessThanOrEqual(14);
      }
    });
  });

  it("keeps focus on the same point when the chart is resized", async () => {
    const host = mountAt(640, {
      title: "Response time",
      series: [{ name: "p95", points }],
      fit: true,
    });
    const hit = () => host.querySelectorAll<SVGElement>(".ae-chart__hit")[2];
    await vi.waitFor(() => expect(hit()).toBeDefined());
    hit()!.focus();
    host.style.width = "300px";
    await vi.waitFor(() =>
      expect(host.querySelector("svg")!.getAttribute("viewBox")).toMatch(/^0 0 300 /),
    );
    expect(document.activeElement).toBe(hit());
  });
});

describe("AeChart keyboard access", () => {
  it("is one tab stop with arrow keys between points", async () => {
    const host = mountAt(640, { title: "Response time", series: [{ name: "p95", points }] });
    await vi.waitFor(() => expect(host.querySelectorAll('svg [tabindex="0"]')).toHaveLength(1));
    const hits = [...host.querySelectorAll<SVGElement>(".ae-chart__hit")];
    hits[0]!.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(hits[2]);
    expect(host.querySelectorAll('svg [tabindex="0"]')).toHaveLength(1);
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(hits[47]);
  });

  it("covers heatmaps", async () => {
    const fixture = mountFixture("<div></div>");
    const wrapper = mount(AeHeatmap, {
      props: {
        title: "Activity",
        cells: Array.from({ length: 28 }, (_, i) => ({
          date: START + i * 24 * HOUR,
          value: i % 5,
        })),
      },
      attachTo: fixture.root.firstElementChild as HTMLElement,
    });
    cleanups.push(fixture.cleanup, () => wrapper.unmount());
    await wrapper.vm.$nextTick();
    expect(wrapper.element.querySelectorAll('.ae-heat__cell[tabindex="0"]')).toHaveLength(1);
  });
});
