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

const FORM_PAGES = [
  { slug: "form-inputs", heading: "Form fields and text inputs" },
  { slug: "form-choices", heading: "Choices, switches and range" },
  { slug: "form-layouts", heading: "Form layouts and save bar" },
] as const;

describe("Showcase Tier 1 form pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of FORM_PAGES) {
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

  it("supports live Native and Vue interactions across form inputs, choices, and save bar", async () => {
    window.location.hash = "#/components/form-inputs";
    const fixture = mountFixture(`<div id="app-host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(App, {
      attachTo: fixture.root.querySelector("#app-host")!,
      global: { plugins: [createAppliedEntropy()] },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    // PasswordReveal in both panes
    const nativePwBtn = wrapper.find('[data-stage-pane="native"] [data-ae-password-toggle]');
    expect(nativePwBtn.attributes("aria-pressed")).toBe("false");
    await nativePwBtn.trigger("click");
    expect(nativePwBtn.attributes("aria-pressed")).toBe("true");

    const vuePwBtn = wrapper.find('[data-stage-pane="vue"] .ae-password .ae-reveal');
    expect(vuePwBtn.attributes("aria-pressed")).toBe("false");
    await vuePwBtn.trigger("click");
    await nextTick();
    expect(vuePwBtn.attributes("aria-pressed")).toBe("true");

    // Navigate to form-choices and exercise check-all
    window.location.hash = "#/components/form-choices";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();

    const nativeMaster = wrapper.find<HTMLInputElement>(
      '[data-stage-pane="native"] [data-ae-check-all]',
    );
    expect(nativeMaster.element.indeterminate).toBe(true);
    await nativeMaster.setValue(true);
    expect(nativeMaster.element.checked).toBe(true);
    expect(nativeMaster.element.indeterminate).toBe(false);

    // Navigate to form-layouts and exercise SaveBar dirty/discard
    window.location.hash = "#/components/form-layouts";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();

    const vueDirtyInput = wrapper.find<HTMLInputElement>(
      '[data-stage-pane="vue"] input[name="vue-node-name"]',
    );
    const vueSaveBar = wrapper.find<HTMLElement>('[data-stage-pane="vue"] .ae-savebar');
    expect(vueSaveBar.element.hidden).toBe(true);

    await vueDirtyInput.setValue("lancache-09");
    await nextTick();
    expect(vueSaveBar.element.hidden).toBe(false);

    await vueSaveBar.find(".ae-btn--ghost").trigger("click");
    await nextTick();
    expect(vueSaveBar.element.hidden).toBe(true);
    expect(vueDirtyInput.element.value).toBe("lancache-01");
  });
});
