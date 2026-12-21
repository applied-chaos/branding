import "@applied-entropy/styles/all.css";
import { init } from "@applied-entropy/web";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { h, nextTick } from "vue";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  AeAccordion,
  AeAccordionItem,
  AeButton,
  AeCommand,
  AeDrawer,
  AeMenu,
  AeModal,
  AePopover,
  AeRating,
  AeStepper,
  AeTabs,
  AeTooltip,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

const trigger = ({ attrs }: { attrs: Record<string, unknown> }) =>
  h(AeButton, { ...attrs }, () => "Open");

describe("web auto-init alongside Vue components", () => {
  it("moves focus exactly one item per ArrowDown in a Vue AeMenu", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);
    const wrapper = mount(AeMenu, {
      props: {
        label: "Add",
        items: [
          { type: "item", id: "a", label: "Add device" },
          { type: "item", id: "b", label: "Add network" },
        ],
      },
      slots: { trigger },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    const handle = init(document);
    cleanups.push(() => handle.destroy());
    init(document).destroy();

    const menu = wrapper.find(".ae-menu").element as HTMLElement;
    menu.showPopover();
    const items = wrapper.findAll('[role="menuitem"]').map((w) => w.element as HTMLElement);
    items[0]!.focus();
    items[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(items[1]);
  });

  it("leaves every Vue-owned widget uninitialised by the web auto-init", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);
    const host = fixture.root.querySelector("#host")!;
    const mounted = [
      mount(AeMenu, { props: { label: "m", items: [] }, slots: { trigger }, attachTo: host }),
      mount(AePopover, { props: { label: "p" }, slots: { trigger }, attachTo: host }),
      mount(AeTabs, {
        props: { tabs: [{ id: "a", label: "A" }], label: "t", modelValue: "a" },
        attachTo: host,
      }),
      mount(AeTooltip, {
        props: { content: "x" },
        slots: { default: () => h("button", "b") },
        attachTo: host,
      }),
      mount(AeModal, { props: { title: "m" }, attachTo: host }),
      mount(AeDrawer, { props: { title: "d" }, attachTo: host }),
      mount(AeCommand, { props: { label: "c" }, attachTo: host }),
      mount(AeAccordion, {
        slots: { default: () => h(AeAccordionItem, { title: "i" }, () => "x") },
        attachTo: host,
      }),
      mount(AeRating, { props: { label: "r", modelValue: 2 }, attachTo: host }),
      mount(AeStepper, { props: { label: "s", modelValue: 1 }, attachTo: host }),
    ];
    cleanups.push(() => mounted.forEach((w) => w.unmount()));
    await nextTick();

    const handle = init(document);
    cleanups.push(() => handle.destroy());

    const owned = host.querySelectorAll("[data-ae-vue]");
    expect(owned.length).toBeGreaterThanOrEqual(mounted.length);
    expect(host.querySelectorAll("[data-ae-vue][data-ae-init]").length).toBe(0);
  });
});
