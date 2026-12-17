import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "../src/App.vue";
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
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
  document.querySelectorAll("[data-ae-live-region]").forEach((el) => el.remove());
});

const TIER1_SURFACES_SLUGS = [
  { slug: "surfaces", heading: "Cards, dividers, and accordions" },
  { slug: "feedback", heading: "Alerts and banners" },
  { slug: "loading-states", heading: "Spinners, waits, empty states, and skeletons" },
  { slug: "indicators-code", heading: "Status, progress, meters, gauges, and code blocks" },
] as const;

describe("Showcase Tier 1 surfaces, feedback, and indicators pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of TIER1_SURFACES_SLUGS) {
      it(`renders #/components/${slug} side by side and passes axe-core in ${theme} theme`, async () => {
        localStorage.setItem("ae-theme", theme);
        document.documentElement.dataset.theme = theme;
        window.location.hash = `#/components/${slug}`;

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

        expect(wrapper.find("h1").text()).toBe(heading);
        expect(wrapper.findAll('[data-stage-pane="native"]').length).toBeGreaterThan(0);
        expect(wrapper.findAll('[data-stage-pane="vue"]').length).toBeGreaterThan(0);
        expect(wrapper.text()).toContain("API reference");

        await assertAccessible(fixture.root);
      });
    }
  }

  it("supports live Native Helpers and Vue interactions on Feedback and Indicators pages", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();

    window.location.hash = "#/components/feedback";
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

    // Native dismissible alert hides on click.
    const nativeAlertClose = wrapper.find('[data-stage-pane="native"] .ae-alert__close');
    const nativeAlert = nativeAlertClose.element.closest<HTMLElement>(".ae-alert")!;
    expect(nativeAlert.hidden).toBe(false);
    await nativeAlertClose.trigger("click");
    expect(nativeAlert.hidden).toBe(true);

    // Vue dismissible alert removes itself on click.
    const vueAlertsBefore = wrapper.findAll('[data-stage-pane="vue"] .ae-alert__close').length;
    await wrapper.find('[data-stage-pane="vue"] .ae-alert__close').trigger("click");
    await nextTick();
    expect(wrapper.findAll('[data-stage-pane="vue"] .ae-alert__close').length).toBe(
      vueAlertsBefore - 1,
    );

    // Navigate to indicators-code and exercise CodeBlock copy button.
    window.location.hash = "#/components/indicators-code";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();

    const vueCopy = wrapper.find('[data-stage-pane="vue"] .ae-code__copy');
    await vueCopy.trigger("click");
    await nextTick();
    await new Promise((r) => setTimeout(r, 20));
    expect(vueCopy.attributes("data-copied")).toBe("");
  });
});
