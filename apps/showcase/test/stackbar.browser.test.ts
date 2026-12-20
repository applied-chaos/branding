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

describe("Showcase Stackbar page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders the Cluster cards natively and in Vue and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/stackbar";
      const fixture = mountFixture(`<div id="app-host"></div>`);
      cleanups.push(fixture.cleanup);
      const wrapper = mount(App, {
        attachTo: fixture.root.querySelector("#app-host")!,
        global: { plugins: [createAppliedEntropy()] },
      });
      cleanups.push(() => wrapper.unmount());

      await vi.waitFor(() => {
        expect(wrapper.find("h1").text()).toBe("Stackbar");
        expect(wrapper.findAll('[data-stage-pane="native"] .ae-stackbar')).toHaveLength(8);
      });
      for (const pane of ["native", "vue"]) {
        expect(wrapper.findAll(`[data-stage-pane="${pane}"] .ae-stackbar`)).toHaveLength(8);
        expect(wrapper.findAll(`[data-stage-pane="${pane}"] .ae-stackbar[data-over]`)).toHaveLength(
          1,
        );
        expect(wrapper.findAll(`[data-stage-pane="${pane}"] [data-key="forgejo"]`)).toHaveLength(3);
      }
      expect(wrapper.findAll('[data-stage-pane="native"] .ae-stackbar__tooltip')).toHaveLength(2);

      await assertAccessible(fixture.root);
    });
  }
});
