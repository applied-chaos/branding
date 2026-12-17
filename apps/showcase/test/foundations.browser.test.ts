import { AE_ICON_NAMES } from "@applied-entropy/core";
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
  window.location.hash = "#/foundations";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

describe("Foundations page and Icon Browser", () => {
  it("renders live theme-reactive tokens, typography, spacing, and filters all AE_ICON_NAMES", async () => {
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

    expect(wrapper.find("h1").text()).toBe("Foundations");

    const bgSwatch = wrapper.find('[data-token-swatch="bg"]');
    expect(bgSwatch.exists()).toBe(true);
    const lightBgText = bgSwatch.text();
    expect(lightBgText).toContain("--ae-bg");
    expect(lightBgText.toLowerCase()).toContain("#f6f7f9");

    expect(wrapper.findAll("[data-space-token]").length).toBe(9);

    const allTiles = wrapper.findAll("[data-icon-tile]");
    expect(allTiles.length).toBe(AE_ICON_NAMES.length);
    expect(wrapper.find("[data-icon-count]").text()).toContain(String(AE_ICON_NAMES.length));

    const searchInput = wrapper.find("[data-icon-search]");
    await searchInput.setValue("flask");
    await nextTick();

    const filteredTiles = wrapper.findAll("[data-icon-tile]");
    expect(filteredTiles.length).toBe(1);
    expect(filteredTiles[0]?.attributes("data-icon-tile")).toBe("flask");

    await filteredTiles[0]!.trigger("click");
    await nextTick();
    expect(wrapper.find("[data-icon-status]").text()).toContain("flask");

    await searchInput.setValue("zzzz-no-such-icon");
    await nextTick();
    expect(wrapper.findAll("[data-icon-tile]").length).toBe(0);
    expect(wrapper.find("[data-icon-empty]").exists()).toBe(true);

    await wrapper.find("[data-icon-clear]").trigger("click");
    await nextTick();
    expect(wrapper.findAll("[data-icon-tile]").length).toBe(AE_ICON_NAMES.length);

    await assertAccessible(fixture.root);

    await wrapper.find("[data-shell-theme-toggle]").trigger("click");
    await nextTick();
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(wrapper.find('[data-token-swatch="bg"]').text().toLowerCase()).toContain("#0b0d17");

    await assertAccessible(fixture.root);
  });
});
