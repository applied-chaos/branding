import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "./familyHost.js";
import "../src/styles/showcase.css";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("ae-theme", "light");
  document.documentElement.lang = "en-GB";
  document.documentElement.dataset.theme = "light";
  window.location.hash = "";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
  document.querySelectorAll(".ae-chart-tip").forEach((el) => el.remove());
});

describe("Showcase Tier 2 Charts page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders #/components/charts side by side and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/charts";

      const fixture = mountFixture(`<div id="app-host"></div>`);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(App, {
        attachTo: fixture.root.querySelector("#app-host")!,
        global: {
          plugins: [createAppliedEntropy()],
        },
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();
      await nextTick();

      expect(wrapper.find("h1").text()).toBe("Charts");
      expect(wrapper.text()).toContain("/charts");
      expect(wrapper.findAll('[data-stage-pane="native"]').length).toBeGreaterThanOrEqual(8);
      expect(wrapper.findAll('[data-stage-pane="vue"]').length).toBeGreaterThanOrEqual(8);
      expect(wrapper.findAll(".ae-chart__line").length).toBeGreaterThanOrEqual(4);
      expect(wrapper.findAll(".ae-chart__bar").length).toBeGreaterThanOrEqual(4);
      expect(wrapper.findAll(".ae-chart__seg").length).toBeGreaterThanOrEqual(4);
      expect(wrapper.findAll(".ae-barlist").length).toBeGreaterThanOrEqual(2);
      expect(wrapper.findAll(".ae-donut").length).toBeGreaterThanOrEqual(2);
      expect(wrapper.findAll(".ae-heat").length).toBeGreaterThanOrEqual(2);
      expect(wrapper.findAll(".ae-chart__spark").length).toBeGreaterThanOrEqual(2);
      expect(wrapper.findAll(".ae-chart-empty").length).toBeGreaterThanOrEqual(2);
      expect(wrapper.findAll(".ae-chart-skeleton").length).toBeGreaterThanOrEqual(2);
      expect(wrapper.text().toLowerCase()).not.toContain("bridge");
      expect(wrapper.text()).toContain("API reference");

      await assertAccessible(fixture.root);
    });
  }

  it("exercises interactive tooltips and table disclosure on Native and Vue chart panes", async () => {
    window.location.hash = "#/components/charts";
    const fixture = mountFixture(`<div id="app-host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(App, {
      attachTo: fixture.root.querySelector("#app-host")!,
      global: {
        plugins: [createAppliedEntropy()],
      },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();
    await nextTick();

    const nativeHit = wrapper.find('[data-stage-pane="native"] .ae-chart__hit')
      .element as SVGRectElement;
    nativeHit.focus();
    expect(document.querySelector(".ae-chart-tip[data-open]")).toBeTruthy();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();

    const vueHit = wrapper.find('[data-stage-pane="vue"] .ae-chart__hit').element as SVGRectElement;
    vueHit.focus();
    await nextTick();
    expect(document.querySelector(".ae-chart-tip[data-open]")).toBeTruthy();

    const vueDetails = wrapper.find('[data-stage-pane="vue"] .ae-chart__table')
      .element as HTMLDetailsElement;
    vueDetails.querySelector("summary")!.click();
    await nextTick();
    expect(vueDetails.open).toBe(true);
  });
});
