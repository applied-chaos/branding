import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "./familyHost.js";
import "../src/styles/showcase.css";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "en-GB";
  window.location.hash = "";
});

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

describe("Showcase Cellmap page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders both examples natively and in Vue and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/cellmap";
      const fixture = mountFixture(`<div id="app-host"></div>`);
      cleanups.push(fixture.cleanup);
      const wrapper = mount(App, {
        attachTo: fixture.root.querySelector("#app-host")!,
        global: { plugins: [createAppliedEntropy()] },
      });
      cleanups.push(() => wrapper.unmount());

      await vi.waitFor(() => {
        expect(wrapper.find("h1").text()).toBe("Cellmap");
        expect(wrapper.findAll(".ae-cellmap")).toHaveLength(4);
      });
      for (const pane of ["native", "vue"]) {
        expect(wrapper.findAll(`[data-stage-pane="${pane}"] .ae-cellmap__cell`)).toHaveLength(512);
        expect(wrapper.findAll(`[data-stage-pane="${pane}"] .ae-cellmap__link`)).toHaveLength(
          6 + 10,
        );
      }
      expect(wrapper.findAll('[data-stage-pane="native"] .ae-cellmap__tooltip')).toHaveLength(2);

      await assertAccessible(fixture.root);
    });
  }
});
