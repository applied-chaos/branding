import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
});

describe("Showcase Tier 2 /planning page", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`renders #/components/planning side by side and passes axe-core in ${theme} theme`, async () => {
      localStorage.setItem("ae-theme", theme);
      document.documentElement.dataset.theme = theme;
      window.location.hash = "#/components/planning";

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

      expect(wrapper.find("h1").text()).toBe("Planning");
      expect(wrapper.findAll('[data-stage-pane="native"]').length).toBeGreaterThanOrEqual(4);
      expect(wrapper.findAll('[data-stage-pane="vue"]').length).toBeGreaterThanOrEqual(4);
      expect(wrapper.text()).toContain("API reference");

      await assertAccessible(fixture.root);
    });
  }

  it("auto-discovers /planning under Tier 2 and wires interactive Native and Vue demos", async () => {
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

    const planningLink = wrapper.find('a[href="#/components/calendar"]');
    expect(planningLink.exists()).toBe(true);
    expect(wrapper.text()).toContain("Tier 2 · /planning");

    await planningLink.trigger("click");
    await nextTick();

    await vi.waitFor(() =>
      expect(wrapper.find('[data-stage-pane="native"] .ae-calendar').exists()).toBe(true),
    );
    const nativeCal = wrapper.find('[data-stage-pane="native"] .ae-calendar');
    expect(nativeCal.find(".ae-calendar__month").exists()).toBe(true);
    await nativeCal.find('input[value="week"]').setValue(true);
    expect(nativeCal.find(".ae-calendar__week").exists()).toBe(true);

    const vueCal = wrapper.find('[data-stage-pane="vue"] .ae-calendar');
    expect(vueCal.find(".ae-calendar__month").exists()).toBe(true);
    await vueCal.find('input[value="week"]').setValue(true);
    await nextTick();
    expect(vueCal.find(".ae-calendar__week").exists()).toBe(true);

    window.location.hash = "#/components/kanban-board";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    const vueKanban = wrapper.find('[data-stage-pane="vue"] .ae-kanban');
    const firstCard = vueKanban.find<HTMLElement>(".ae-kanban__card");
    firstCard.element.focus();
    await firstCard.trigger("keydown", { key: "ArrowRight", altKey: true });
    await nextTick();
    expect(vueKanban.find(".ae-kanban__live").text()).toContain("Moved");

    window.location.hash = "#/components/task-list";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    const vueTasks = wrapper.find('[data-stage-pane="vue"] .ae-tasks');
    const progressBefore = vueTasks.find(".ae-tasks__progress").text();
    const unchecked = vueTasks.find<HTMLInputElement>('input[type="checkbox"]:not(:checked)');
    await unchecked.setValue(true);
    await nextTick();
    expect(vueTasks.find(".ae-tasks__progress").text()).not.toBe(progressBefore);

    await assertAccessible(fixture.root);
  });
});
