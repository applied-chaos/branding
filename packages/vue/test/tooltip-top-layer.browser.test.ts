import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { h, nextTick } from "vue";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { AeButton, AeMenu, AeTabs, AeTooltip, type AeMenuEntry } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

function topmostAt(el: HTMLElement): Element | null {
  const rect = el.getBoundingClientRect();
  return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

const items: AeMenuEntry[] = [
  { type: "item", id: "rename", label: "Rename" },
  { type: "item", id: "delete", label: "Delete", disabled: true, tooltip: "Needs the owner role" },
  { type: "item", id: "archive", label: "Archive", disabled: true },
  { type: "item", id: "share", label: "Share" },
];

describe("AeMenu item tooltip", () => {
  it("shows the reason above the open menu on hover and keyboard focus", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);
    const wrapper = mount(AeMenu, {
      props: { label: "Actions", items },
      slots: {
        trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
          h(AeButton, { ...attrs }, () => "Actions"),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const menu = wrapper.find(".ae-menu").element as HTMLElement;
    menu.showPopover();
    menu.getAnimations().forEach((a) => a.finish());
    await nextTick();

    const off = wrapper.findAll('[role="menuitem"]')[1]!.element as HTMLElement;
    expect(off.getAttribute("aria-disabled")).toBe("true");
    const tip = document.getElementById(off.getAttribute("aria-describedby")!)!;
    expect(tip.textContent?.trim()).toBe("Needs the owner role");

    off.parentElement!.dispatchEvent(new PointerEvent("pointerenter"));
    await nextTick();
    await new Promise((r) => setTimeout(r, 250));
    expect(tip.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(tip).visibility).toBe("visible");
    const hit = topmostAt(tip);
    expect(hit === tip || tip.contains(hit)).toBe(true);
    off.parentElement!.dispatchEvent(new PointerEvent("pointerleave"));
    await new Promise((r) => setTimeout(r, 50));
    expect(tip.matches(":popover-open")).toBe(false);

    const key = (k: string) =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key: k, bubbles: true }),
      );
    (wrapper.findAll('[role="menuitem"]')[0]!.element as HTMLElement).focus();
    key("ArrowDown");
    expect(document.activeElement).toBe(off);
    await nextTick();
    expect(tip.matches(":popover-open")).toBe(true);
    key("ArrowDown");
    expect(document.activeElement?.textContent?.trim()).toBe("Share");
  });
});

describe("AeTooltip in a top-layer popover", () => {
  it("renders above an open popover menu", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);
    const wrapper = mount(AeMenu, {
      props: { label: "Actions" },
      slots: {
        trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
          h(AeButton, { ...attrs }, () => "Actions"),
        default: () =>
          h(AeTooltip, { content: "Hint" }, () =>
            h("button", { role: "menuitem", class: "ae-menu__item" }, "Item"),
          ),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    const menu = wrapper.find(".ae-menu").element as HTMLElement;
    menu.showPopover();
    menu.getAnimations().forEach((a) => a.finish());
    const btn = wrapper.find('[role="menuitem"]').element as HTMLElement;
    btn.parentElement!.dispatchEvent(new PointerEvent("pointerenter"));
    await nextTick();
    await new Promise((r) => setTimeout(r, 250));
    const tip = wrapper.find('[role="tooltip"]').element as HTMLElement;
    expect(tip.matches(":popover-open")).toBe(true);
    const hit = topmostAt(tip);
    expect(hit === tip || tip.contains(hit)).toBe(true);
  });
});

describe("AeTabs reveal", () => {
  it("scrolls the list to a preselected last tab and follows selection, not the page", async () => {
    const fixture = mountFixture(
      `<main style="width: 375px; height: 2000px"><div id="host"></div></main>`,
    );
    cleanups.push(fixture.cleanup);
    window.scrollTo(0, 0);
    const tabs = Array.from({ length: 12 }, (_, i) => ({
      id: `s${i}`,
      label: `Section number ${i}`,
    }));
    const wrapper = mount(AeTabs, {
      props: {
        tabs,
        label: "Sections",
        modelValue: "s11",
        "onUpdate:modelValue": (v: string) => wrapper.setProps({ modelValue: v }),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const list = wrapper.find(".ae-tabs__list").element as HTMLElement;
    const visible = (i: number): boolean => {
      const l = list.getBoundingClientRect();
      const t = (
        wrapper.findAll('[role="tab"]')[i]!.element as HTMLElement
      ).getBoundingClientRect();
      return t.left >= l.left - 0.5 && t.right <= l.right + 0.5;
    };
    expect(list.scrollLeft).toBeGreaterThan(0);
    expect(visible(11)).toBe(true);
    await wrapper.setProps({ modelValue: "s1" });
    await nextTick();
    expect(visible(1)).toBe(true);
    expect(window.scrollY).toBe(0);
  });
});
