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

describe("Showcase Tier 2 Diagram page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders both examples natively and in Vue and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/diagram";
      const fixture = mountFixture(`<div id="app-host"></div>`);
      cleanups.push(fixture.cleanup);
      const wrapper = mount(App, {
        attachTo: fixture.root.querySelector("#app-host")!,
        global: { plugins: [createAppliedEntropy()] },
      });
      cleanups.push(() => wrapper.unmount());

      await vi.waitFor(() => {
        expect(wrapper.find("h1").text()).toBe("Diagram");
        expect(wrapper.findAll(".ae-diagram__canvas")).toHaveLength(4);
      });
      expect(wrapper.text()).toContain("/diagram");
      expect(wrapper.findAll('[data-stage-pane="native"] .ae-diagram__node')).toHaveLength(16);
      expect(wrapper.findAll('[data-stage-pane="vue"] .ae-diagram__node')).toHaveLength(16);
      expect(wrapper.findAll(".ae-diagram__group").length).toBe(4);
      expect(wrapper.findAll(".ae-diagram__node--current").length).toBe(2);

      await assertAccessible(fixture.root);
    });
  }
});
