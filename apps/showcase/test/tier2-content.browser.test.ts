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
});

const TIER2_CONTENT_PAGES = [
  { slug: "content-sections", heading: "Hero, bands, sections, footers, and ribbons" },
  { slug: "content-editorial", heading: "Pricing, invoices, changelog, quotes, and prose" },
  { slug: "content-social", heading: "Profiles, chat, comments, reactions, and QR codes" },
] as const;

describe("Showcase Tier 2 /content pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of TIER2_CONTENT_PAGES) {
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

  it("supports live Native Helpers and Vue interactions for chat, reactions, invoice print, and QR", async () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    window.location.hash = "#/components/content-social";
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

    // Native Helpers reaction toggle works via initContent
    const nativeReaction = wrapper.find('[data-stage-pane="native"] .ae-reaction');
    const initialPressed = nativeReaction.attributes("aria-pressed");
    await nativeReaction.trigger("click");
    expect(nativeReaction.attributes("aria-pressed")).not.toBe(initialPressed);

    // Vue reaction toggle works self-contained
    const vueReaction = wrapper.find('[data-stage-pane="vue"] .ae-reaction');
    const vueInitialPressed = vueReaction.attributes("aria-pressed");
    await vueReaction.trigger("click");
    expect(vueReaction.attributes("aria-pressed")).not.toBe(vueInitialPressed);

    // Both Native and Vue QR codes render crisp SVGs
    expect(wrapper.find('[data-stage-pane="native"] .ae-qr svg path').exists()).toBe(true);
    expect(wrapper.find('[data-stage-pane="vue"] .ae-qr svg path').exists()).toBe(true);

    // Navigate to editorial page and test invoice print triggers
    window.location.hash = "#/components/content-editorial";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();

    await wrapper.find('[data-stage-pane="native"] [data-ae-print]').trigger("click");
    await wrapper.find('[data-stage-pane="vue"] [data-ae-print]').trigger("click");
    expect(printSpy).toHaveBeenCalledTimes(2);
  });
});
