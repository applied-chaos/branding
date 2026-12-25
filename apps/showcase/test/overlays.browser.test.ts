import "@applied-entropy/styles/all.css";
import { createAppliedEntropy, useToast } from "@applied-entropy/vue";
import { clearToasts } from "@applied-entropy/web";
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
  clearToasts();
  useToast().clear();
});

afterEach(() => {
  clearToasts();
  useToast().clear();
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
  document.querySelectorAll(".ae-toasts, dialog[data-ae-confirm-dialog]").forEach((el) => {
    el.remove();
  });
});

const OVERLAY_SLUGS = [
  { slug: "overlays", heading: "Popovers and tooltips" },
  { slug: "modals-toasts", heading: "Modals, drawers, toasts, and confirm" },
] as const;

describe("Showcase Tier 1 overlay pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of OVERLAY_SLUGS) {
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

  it("exercises live Native and Vue overlay interactions on Modals, drawers, toasts, and confirm", async () => {
    window.location.hash = "#/components/modals-toasts";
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

    const vueModalBtn = wrapper.find('[data-stage-pane="vue"] button');
    await vueModalBtn.trigger("click");
    await nextTick();
    const vueDialog = wrapper.find('[data-stage-pane="vue"] dialog.ae-modal')
      .element as HTMLDialogElement;
    expect(vueDialog.open).toBe(true);

    const insideToastBtn = vueDialog.querySelector<HTMLButtonElement>(".ae-modal__body button")!;
    insideToastBtn.click();
    await nextTick();

    const vueToastRegion = wrapper.find(".ae-toasts").element as HTMLElement;
    expect(vueToastRegion.matches(":popover-open")).toBe(true);

    vueDialog.close();
    await nextTick();

    const vueConfirmBtn = wrapper
      .findAll('[data-stage-pane="vue"] button')
      .find((b) => b.text().includes("Confirm delete"))!;
    await vueConfirmBtn.trigger("click");
    await nextTick();

    const acceptBtn = document.querySelector<HTMLButtonElement>("[data-ae-confirm-accept]")!;
    expect(acceptBtn).toBeTruthy();
    acceptBtn.click();
    await nextTick();
    await nextTick();

    expect(wrapper.find("[data-sc-vue-confirm-out]").text()).toBe("Confirmed (true)");
  });
});

describe("Dialogs inside an ae-stack", () => {
  for (const kind of ["ae-modal", "ae-drawer"]) {
    it(`places ${kind} as it would outside the stack`, () => {
      const dialog = `<dialog class="${kind}"><p>Body</p></dialog>`;
      const box = (html: string) => {
        const fixture = mountFixture(html);
        const el = fixture.root.querySelector("dialog")!;
        el.showModal();
        el.getAnimations({ subtree: true }).forEach((a) => a.finish());
        const { top, bottom, left } = el.getBoundingClientRect();
        el.close();
        fixture.cleanup();
        return { top, bottom, left };
      };

      const outside = box(dialog);
      expect(box(`<div class="ae-stack"><p>First</p>${dialog}</div>`)).toEqual(outside);
    });
  }
});
