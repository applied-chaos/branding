import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "./familyHost.js";
import "../src/styles/showcase.css";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("ae-theme", "light");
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
});

describe("Showcase Tier 2 /logs page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders #/components/logs side by side and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/logs";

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

      expect(wrapper.find("h1").text()).toBe("Logs and DevOps");
      expect(wrapper.findAll('[data-stage-pane="native"]').length).toBeGreaterThanOrEqual(4);
      expect(wrapper.findAll('[data-stage-pane="vue"]').length).toBeGreaterThanOrEqual(4);
      expect(wrapper.text()).toContain("API reference");

      await assertAccessible(fixture.root);
    });
  }

  it("auto-discovers /logs under Tier 2 and wires interactive filtering in Native and Vue demos", async () => {
    window.location.hash = "#/components";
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

    const logsLink = wrapper.find('a[href="#/components/log-viewer"]');
    expect(logsLink.exists()).toBe(true);
    expect(wrapper.text()).toContain("Tier 2 · /logs");

    await logsLink.trigger("click");
    await nextTick();

    await vi.waitFor(() =>
      expect(wrapper.find('[data-stage-pane="native"] .ae-log-viewer').exists()).toBe(true),
    );
    const nativeViewer = wrapper.find('[data-stage-pane="native"] .ae-log-viewer');
    const nativeCountBefore = nativeViewer.find("[data-ae-log-count]").text();
    await nativeViewer.find('[data-ae-log-level="info"]').trigger("click");
    expect(nativeViewer.find("[data-ae-log-count]").text()).not.toBe(nativeCountBefore);

    const vueViewer = wrapper.find('[data-stage-pane="vue"] .ae-log-viewer');
    const vueCountBefore = vueViewer.find(".ae-log-viewer__count").text();
    await vueViewer.find('[data-level="info"]').trigger("click");
    await nextTick();
    expect(vueViewer.find(".ae-log-viewer__count").text()).not.toBe(vueCountBefore);

    window.location.hash = "#/components/build-output";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    const failedStep = wrapper.find<HTMLDetailsElement>(
      '[data-stage-pane="vue"] .ae-build-log__step[data-status="failed"]',
    );
    expect(failedStep.element.open).toBe(true);

    await assertAccessible(fixture.root);
  });
});
