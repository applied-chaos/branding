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
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

describe("Components catalogue, Examples index, and Platform Kits", () => {
  it("lists auto-discovered component pages and opens the live Buttons side-by-side doc page", async () => {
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

    expect(wrapper.find("h1").text()).toBe("Components");
    const buttonsLink = wrapper.find('a[href="#/components/button"]');
    expect(buttonsLink.exists()).toBe(true);
    await assertAccessible(fixture.root);

    await buttonsLink.trigger("click");
    await nextTick();

    await vi.waitFor(() => {
      expect(window.location.hash).toBe("#/components/button");
      expect(wrapper.find('[data-stage-pane="native"] .ae-btn').exists()).toBe(true);
    });
    expect(wrapper.find('[data-stage-pane="native"] .ae-btn').exists()).toBe(true);
    expect(wrapper.find('[data-stage-pane="vue"] .ae-btn').exists()).toBe(true);
    await assertAccessible(fixture.root);
  });

  it("renders the Examples placeholder index cleanly with zero axe-core violations", async () => {
    window.location.hash = "#/examples";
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

    expect(wrapper.find("h1").text()).toBe("Examples");
    expect(wrapper.text()).toContain("Apps");
    expect(wrapper.text()).toContain("Sign in and account");
    expect(wrapper.text()).toContain("TV");
    await assertAccessible(fixture.root);
  });

  it("switches Desktop and Phone OS previews on Platform Kits and passes axe-core in light and dark themes", async () => {
    window.location.hash = "#/platform-kits";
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

    expect(wrapper.find("h1").text()).toBe("Platform Kits");
    const rootPlatform = wrapper.find("[data-platform-root]");
    expect(rootPlatform.attributes("data-os")).toBe("mac");
    expect(rootPlatform.attributes("data-phone")).toBe("ios");

    await wrapper.find('[data-os-option="win"]').trigger("click");
    await wrapper.find('[data-phone-option="android"]').trigger("click");
    await nextTick();

    expect(rootPlatform.attributes("data-os")).toBe("win");
    expect(rootPlatform.attributes("data-phone")).toBe("android");

    for (const kit of [
      "SwiftUI",
      "WinUI",
      "GTK",
      "Compose",
      "Electron",
      "Tauri",
      "TV (10-foot)",
      "Broadcast",
    ]) {
      expect(wrapper.text()).toContain(kit);
    }

    const specialistBodies = wrapper.findAll('[aria-labelledby="pk-specialist"] .ae-card__body');
    expect(specialistBodies.length).toBe(2);
    for (const body of specialistBodies) {
      expect(parseFloat(getComputedStyle(body.element).paddingTop)).toBeGreaterThanOrEqual(16);
      expect(parseFloat(getComputedStyle(body.element).paddingLeft)).toBeGreaterThanOrEqual(16);
    }

    await assertAccessible(fixture.root);

    await wrapper.find("[data-shell-theme-toggle]").trigger("click");
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe("dark");
    await assertAccessible(fixture.root);
  });
});
