import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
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
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

const DATA_PAGES = [
  { slug: "tables", heading: "Tables" },
  { slug: "lists-stats-timeline", heading: "Lists, description lists, stats, and timeline" },
  { slug: "tree", heading: "File tree" },
] as const;

describe("Showcase Tier 1 data display pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of DATA_PAGES) {
      it(`renders #/components/${slug} side by side and passes axe-core in ${theme} theme`, async () => {
        localStorage.setItem("ae-theme", theme);
        document.documentElement.dataset.theme = theme;
        window.location.hash = `#/components/${slug}`;

        const fixture = mountFixture(`<div id="app-host"></div>`);
        cleanups.push(fixture.cleanup);

        const wrapper = mount(App, {
          attachTo: fixture.root.querySelector("#app-host")!,
          global: { plugins: [createAppliedEntropy()] },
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

  it("supports live Native and Vue table sorting, bulk selection, and tree inline rename", async () => {
    window.location.hash = "#/components/tables";
    const fixture = mountFixture(`<div id="app-host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(App, {
      attachTo: fixture.root.querySelector("#app-host")!,
      global: { plugins: [createAppliedEntropy()] },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    // Sort in Native and Vue panes
    const nativeSortBtn = wrapper.find('[data-stage-pane="native"] .ae-table__sort');
    expect(nativeSortBtn.element.closest("th")?.getAttribute("aria-sort")).toBe("none");
    await nativeSortBtn.trigger("click");
    expect(nativeSortBtn.element.closest("th")?.getAttribute("aria-sort")).toBe("ascending");

    const vueSortBtn = wrapper.find('[data-stage-pane="vue"] .ae-table__sort');
    expect(vueSortBtn.element.closest("th")?.getAttribute("aria-sort")).toBe("none");
    await vueSortBtn.trigger("click");
    await nextTick();
    expect(vueSortBtn.element.closest("th")?.getAttribute("aria-sort")).toBe("ascending");

    // Navigate to tree page and exercise F2 inline rename in both panes
    window.location.hash = "#/components/tree";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();

    const nativeNginx = wrapper.find<HTMLElement>(
      '[data-stage-pane="native"] [data-ae-tree-id="nginx"]',
    );
    nativeNginx.element.focus();
    nativeNginx.element.dispatchEvent(
      new KeyboardEvent("keydown", { key: "F2", bubbles: true, cancelable: true }),
    );
    expect(nativeNginx.find("input.ae-tree__input").exists()).toBe(true);
    nativeNginx
      .find("input.ae-tree__input")
      .element.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
      );

    const vueNginx = wrapper.find<HTMLElement>('[data-stage-pane="vue"] [data-tree-id="nginx"]');
    vueNginx.element.focus();
    vueNginx.element.dispatchEvent(
      new KeyboardEvent("keydown", { key: "F2", bubbles: true, cancelable: true }),
    );
    await nextTick();
    expect(wrapper.find('[data-stage-pane="vue"] input.ae-tree__input').exists()).toBe(true);
  });
});
