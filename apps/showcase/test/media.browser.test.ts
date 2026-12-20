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
  window.location.hash = "";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
  document.querySelectorAll("dialog.ae-lightbox").forEach((el) => {
    el.remove();
  });
});

describe("Showcase Tier 2 /media page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders #/components/media side by side and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/media";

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

      expect(wrapper.find("h1").text()).toBe("Media and attachments");
      expect(wrapper.findAll('[data-stage-pane="native"]').length).toBeGreaterThanOrEqual(6);
      expect(wrapper.findAll('[data-stage-pane="vue"]').length).toBeGreaterThanOrEqual(6);
      expect(wrapper.text()).toContain("API reference");
      expect(wrapper.text()).toContain(".ae-attachments");

      await assertAccessible(fixture.root);
    });
  }

  it("exercises live Native and Vue media interactions on #/components/media", async () => {
    window.location.hash = "#/components/media";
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

    const vueLightboxTrigger = wrapper.find(
      '[data-stage-pane="vue"] [data-sc-vue-lb-trigger] .ae-picture__media',
    );
    await vueLightboxTrigger.trigger("click");
    await nextTick();
    const vueDialog = wrapper.find('[data-stage-pane="vue"] dialog.ae-lightbox')
      .element as HTMLDialogElement;
    expect(vueDialog.open).toBe(true);
    expect(vueDialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 3");
    vueDialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await nextTick();
    expect(vueDialog.querySelector(".ae-lightbox__count")?.textContent).toBe("2 / 3");
    vueDialog.close();
    await nextTick();

    const vuePlayBtn = wrapper.find(
      '[data-stage-pane="vue"] .ae-audio__controls button[aria-label="Play"]',
    );
    await vuePlayBtn.trigger("click");
    expect(
      wrapper
        .find('[data-stage-pane="vue"] .ae-audio__controls button[aria-label="Pause"]')
        .attributes("aria-pressed"),
    ).toBe("true");

    const nativeLightboxLink = wrapper.find<HTMLAnchorElement>(
      '[data-stage-pane="native"] [data-ae-lightbox="showcase-lb"]',
    );
    nativeLightboxLink.element.click();
    const nativeDialog = document.querySelector<HTMLDialogElement>("body > dialog.ae-lightbox")!;
    expect(nativeDialog).toBeTruthy();
    expect(nativeDialog.open).toBe(true);
    nativeDialog.close();
  });
});
