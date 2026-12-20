import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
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
  document.querySelectorAll("[data-ae-live-region]").forEach((el) => el.remove());
});

const NAV_PAGES = [
  { slug: "app-shell", heading: "App shell, navbar, sidebar, and skip link" },
  { slug: "tabs-wayfinding", heading: "Tabs, breadcrumbs, pagination, and anchor nav" },
  { slug: "steps-wizard", heading: "Steps and wizard" },
] as const;

describe("Showcase Tier 1 navigation and shell pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of NAV_PAGES) {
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

  it("exercises live tabs and pagination controls on the Tabs and wayfinding page", async () => {
    window.location.hash = "#/components/tabs-wayfinding";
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

    const vueTabs = wrapper.findAll('[data-stage-pane="vue"] [role="tab"]');
    expect(vueTabs.length).toBeGreaterThanOrEqual(2);
    await vueTabs[1]!.trigger("click");
    await nextTick();
    expect(vueTabs[1]!.attributes("aria-selected")).toBe("true");

    const nativeTabs = wrapper.findAll('[data-stage-pane="native"] [role="tab"]');
    expect(nativeTabs.length).toBeGreaterThanOrEqual(2);
    await nativeTabs[1]!.trigger("click");
    expect(nativeTabs[1]!.attributes("aria-selected")).toBe("true");
  });

  it("gives desktop Showcase docs enough width so App Shell sidebars and Navbars stay expanded", async () => {
    const prevWidth = window.innerWidth;
    const prevHeight = window.innerHeight;
    await page.viewport(1440, 900);
    cleanups.push(() => {
      void page.viewport(prevWidth, prevHeight);
    });

    window.location.hash = "#/components/app-shell";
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

    const navbarToggles = wrapper.findAll(".ae-navbar__toggle");
    expect(navbarToggles.length).toBeGreaterThan(0);
    for (const toggle of navbarToggles) {
      expect(getComputedStyle(toggle.element).display).toBe("none");
    }

    const appSidebars = wrapper.findAll(".ae-app__sidebar");
    expect(appSidebars.length).toBeGreaterThan(0);
    for (const sidebar of appSidebars) {
      expect(getComputedStyle(sidebar.element).position).toBe("relative");
      expect(sidebar.element.getBoundingClientRect().width).toBeGreaterThanOrEqual(200);
    }
  });
});
