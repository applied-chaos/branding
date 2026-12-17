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

const TIER1_SLUGS = [
  { slug: "buttons", heading: "Buttons and actions" },
  { slug: "icons-kbd", heading: "Icons and keyboard combos" },
  { slug: "badges-tags", heading: "Badges and tags" },
  { slug: "avatars", heading: "Avatars and stacks" },
] as const;

describe("Showcase Tier 1 primitives pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of TIER1_SLUGS) {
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

  it("supports live Native Helpers and Vue interactions on Buttons and Badges/Tags pages", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();

    window.location.hash = "#/components/buttons";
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

    const nativePress = wrapper.find('[data-stage-pane="native"] [data-ae-press]');
    expect(nativePress.attributes("aria-pressed")).toBe("false");
    await nativePress.trigger("click");
    expect(nativePress.attributes("aria-pressed")).toBe("true");

    const vueCopy = wrapper.find('[data-stage-pane="vue"] .ae-copy');
    await vueCopy.trigger("click");
    await nextTick();
    expect(vueCopy.attributes("data-copied")).toBe("");

    // Navigate to Badges and tags and exercise removable/selectable tags.
    window.location.hash = "#/components/badges-tags";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();

    const nativeToggleTag = wrapper.find('[data-stage-pane="native"] [data-ae-tag-toggle]');
    expect(nativeToggleTag.attributes("aria-pressed")).toBe("true");
    await nativeToggleTag.trigger("click");
    expect(nativeToggleTag.attributes("aria-pressed")).toBe("false");

    const vueRemoveBtns = wrapper.findAll('[data-stage-pane="vue"] .ae-tag__remove');
    const initialCount = vueRemoveBtns.length;
    await vueRemoveBtns[0]!.trigger("click");
    await nextTick();
    expect(wrapper.findAll('[data-stage-pane="vue"] .ae-tag__remove')).toHaveLength(
      initialCount - 1,
    );
  });
});
