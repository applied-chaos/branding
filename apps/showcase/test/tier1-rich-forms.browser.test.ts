import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "./familyHost.js";
import "../src/styles/showcase.css";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("ae-theme", "light");
  document.documentElement.dataset.theme = "light";
  document.documentElement.lang = "en-GB";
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

const RICH_FORM_PAGES = [
  { slug: "form-pickers", heading: "Steppers, colour and date pickers" },
  { slug: "form-selectors", heading: "Combobox, filter select and tags" },
  { slug: "form-upload-otp", heading: "OTP, rating, file input and dropzone" },
] as const;

describe("Showcase Tier 1 rich form pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of RICH_FORM_PAGES) {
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

  it("mounts FilterSelect via mountFilterSelect and AeFilterSelect side by side", async () => {
    window.location.hash = "#/components/form-selectors";
    const fixture = mountFixture(`<div id="app-host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(App, {
      attachTo: fixture.root.querySelector("#app-host")!,
      global: { plugins: [createAppliedEntropy()] },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const nativeTrigger = wrapper.find('[data-stage-pane="native"] .ae-filter-select__trigger');
    const vueTrigger = wrapper.find('[data-stage-pane="vue"] .ae-filter-select__trigger');
    expect(nativeTrigger.exists()).toBe(true);
    expect(vueTrigger.exists()).toBe(true);
    expect(nativeTrigger.find(".ae-badge--count").text()).toBe("2");
    expect(vueTrigger.find(".ae-badge--count").text()).toBe("2");
  });
});
