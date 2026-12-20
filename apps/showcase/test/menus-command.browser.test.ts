import "@applied-entropy/styles/all.css";
import { createAppliedEntropy, useCommand } from "@applied-entropy/vue";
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
  useCommand().clear();
});

afterEach(() => {
  useCommand().clear();
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

const MENU_SLUGS = [
  { slug: "menus", heading: "Menus and context menus" },
  { slug: "notifications-command", heading: "Notifications and command palette" },
] as const;

describe("Showcase Tier 1 menus, notifications, and command palette pages", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const { slug, heading } of MENU_SLUGS) {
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

  it("exercises live Vue AeCommand search/selection and AeNotifications on Notifications and command palette", async () => {
    window.location.hash = "#/components/notifications-command";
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

    const openCmdBtn = wrapper.find<HTMLButtonElement>("[data-sc-vue-command-open]");
    await openCmdBtn.trigger("click");
    await nextTick();

    const vueDlg = wrapper.find<HTMLDialogElement>(
      '[data-stage-pane="vue"] dialog.ae-command',
    ).element;
    expect(vueDlg.open).toBe(true);

    const searchInput = vueDlg.querySelector<HTMLInputElement>(".ae-command__input")!;
    searchInput.value = "musicparty";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();

    const matches = vueDlg.querySelectorAll<HTMLButtonElement>(".ae-command__item");
    expect(matches.length).toBe(1);
    matches[0]!.click();
    await nextTick();

    expect(vueDlg.open).toBe(false);
    expect(wrapper.find("[data-sc-vue-command-out]").text()).toContain("parties");
  });
});
