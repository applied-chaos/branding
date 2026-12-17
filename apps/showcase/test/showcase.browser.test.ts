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

describe("Showcase shell, Brand Board, and Brand Guidelines", () => {
  it("renders the top-level shell, Brand Board, and switches themes with zero axe-core violations", async () => {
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

    // 3px spectrum rule and all six top-level navigation destinations exist.
    expect(wrapper.find(".ae-spectrum-rule").exists()).toBe(true);
    const navLinks = wrapper.findAll("header nav a.sc-nav__link");
    expect(navLinks.map((link) => link.text().trim())).toEqual([
      "Brand Board",
      "Brand Guidelines",
      "Foundations",
      "Components",
      "Examples",
      "Platform Kits",
    ]);

    // Brand Board is active by default with aria-current="page".
    expect(navLinks[0]?.attributes("aria-current")).toBe("page");
    expect(wrapper.find("h1").text()).toContain("Making something useful out of chaos.");
    expect(wrapper.text()).toContain("Lockups");
    expect(wrapper.text()).toContain("The flask");
    expect(wrapper.text()).toContain("#C21CF0");
    expect(wrapper.text()).toContain("Red Hat Display");
    expect(wrapper.findAll("a[download]").length).toBeGreaterThanOrEqual(8);

    await assertAccessible(fixture.root);

    // Toggle theme via shell theme button and verify dark mode accessibility.
    await wrapper.find("[data-shell-theme-toggle]").trigger("click");
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe("dark");
    await assertAccessible(fixture.root);
  });

  it("navigates to Brand Guidelines with sticky contents and passes axe-core", async () => {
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

    const guidelinesLink = wrapper
      .findAll("header nav a.sc-nav__link")
      .find((link) => link.text().trim() === "Brand Guidelines");
    expect(guidelinesLink).toBeDefined();

    await guidelinesLink!.trigger("click");
    await nextTick();

    expect(window.location.hash).toBe("#/guidelines");
    expect(guidelinesLink!.attributes("aria-current")).toBe("page");
    expect(wrapper.find("h1").text()).toBe("Brand guidelines");
    expect(wrapper.text()).toContain("Controlled Chaos");
    expect(wrapper.text()).toContain("Optical weight");
    expect(wrapper.text()).toContain("Printing merch");

    const tocLinks = wrapper.findAll('nav[aria-label="Contents"] button');
    expect(tocLinks.length).toBeGreaterThanOrEqual(8);

    await assertAccessible(fixture.root);

    // Also verify Brand Guidelines in dark theme.
    await wrapper.find("[data-shell-theme-toggle]").trigger("click");
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe("dark");
    await assertAccessible(fixture.root);
  });
});
