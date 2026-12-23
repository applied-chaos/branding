import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { h } from "vue";
import { AeAppShell, AeSidebar } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

async function reduceMotion(): Promise<void> {
  const setMotion = (value: string) =>
    cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value }],
    });
  await setMotion("reduce");
  cleanups.push(() => void setMotion(""));
  await vi.waitFor(() => expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true));
}

async function render(width: number, links: number, current: number) {
  await page.viewport(width, 600);
  const items = Array.from({ length: links }, (_, i) => ({
    label: `Page ${i}`,
    href: `#p${i}`,
    current: i === current,
  }));
  const wrapper = mount(AeAppShell, {
    attachTo: document.body,
    slots: {
      sidebar: () => h(AeSidebar, { items }),
      default: () => h("button", { type: "button" }, "Behind"),
    },
  });
  cleanups.push(() => wrapper.unmount());
  return {
    wrapper,
    side: wrapper.find<HTMLElement>(".ae-app__sidebar").element,
    main: wrapper.find<HTMLElement>(".ae-app__main").element,
    toggle: wrapper.find<HTMLElement>(".ae-app__toggle").element,
  };
}

describe("AeAppShell drawer", () => {
  it("takes focus and keeps Tab out of the page behind it", async () => {
    const { side, main, toggle } = await render(390, 4, 1);
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(side.contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 8; i++) {
      await userEvent.keyboard("{Tab}");
      expect(main.contains(document.activeElement)).toBe(false);
    }
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(main.inert).toBe(false));
    expect(document.activeElement).toBe(toggle);
  });

  it("takes and returns focus with reduced motion", async () => {
    await reduceMotion();
    const { side, main, toggle } = await render(390, 4, 1);
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(main.inert).toBe(true));
    await vi.waitFor(() => expect(side.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(main.inert).toBe(false));
    expect(document.activeElement).toBe(toggle);
  });

  it("closes when the page behind it is pressed", async () => {
    const { wrapper, main, toggle } = await render(390, 4, 1);
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(main.inert).toBe(true));
    await userEvent.click(wrapper.element, { position: { x: 370, y: 400 } });
    await vi.waitFor(() => expect(main.inert).toBe(false));
    expect(wrapper.emitted("update:drawerOpen")?.at(-1)).toEqual([false]);
    expect(document.activeElement).toBe(toggle);
  });

  it("frees the page when the screen grows past the drawer", async () => {
    const { main, toggle } = await render(390, 4, 1);
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(main.inert).toBe(true));
    await page.viewport(1280, 600);
    await vi.waitFor(() => expect(main.inert).toBe(false));
  });
});

describe("AeSidebar", () => {
  it("brings the current page into view, and follows it", async () => {
    await page.viewport(1280, 600);
    const items = (current: number) =>
      Array.from({ length: 60 }, (_, i) => ({ label: `Page ${i}`, current: i === current }));
    const host = document.createElement("div");
    host.style.height = "500px";
    document.body.append(host);
    const wrapper = mount(AeSidebar, { attachTo: host, props: { items: items(50) } });
    cleanups.push(
      () => host.remove(),
      () => wrapper.unmount(),
    );
    const nav = wrapper.element as HTMLElement;
    nav.style.height = "500px";
    const body = wrapper.find<HTMLElement>(".ae-sidebar__body").element;
    const visible = () => {
      const link = wrapper.find("[aria-current]").element.getBoundingClientRect();
      const area = body.getBoundingClientRect();
      return link.top >= area.top && link.bottom <= area.bottom;
    };
    await wrapper.setProps({ items: items(55) });
    expect(visible()).toBe(true);
    await wrapper.setProps({ items: items(2) });
    expect(visible()).toBe(true);
  });

  it("opens an app shell on the current page", async () => {
    const { side } = await render(1280, 60, 50);
    const area = side.querySelector(".ae-sidebar__body")!.getBoundingClientRect();
    const link = side.querySelector("[aria-current]")!.getBoundingClientRect();
    expect(link.top).toBeGreaterThanOrEqual(area.top);
    expect(link.bottom).toBeLessThanOrEqual(area.bottom);
  });
});
