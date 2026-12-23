import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { AeBreadcrumb, AeDatePicker } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("AeBreadcrumb titles", () => {
  it("follow whether the name is cut short", async () => {
    const fixture = mountFixture(`<div style="width: 160px"></div>`);
    const host = fixture.root.firstElementChild as HTMLElement;
    const wrapper = mount(AeBreadcrumb, {
      props: { items: [{ label: "Unmanaged projects on the first host" }] },
      attachTo: host,
    });
    cleanups.push(fixture.cleanup, () => wrapper.unmount());
    const current = () => wrapper.find<HTMLElement>(".ae-breadcrumb__current").element;
    await vi.waitFor(() => expect(current().title).toBe("Unmanaged projects on the first host"));
    await wrapper.setProps({ items: [{ label: "Hosts" }] });
    await vi.waitFor(() => expect(current().hasAttribute("title")).toBe(false));
  });
});

describe("AeDatePicker popover", () => {
  it("is a named dialog", () => {
    const wrapper = mount(AeDatePicker, { attachTo: document.body });
    cleanups.push(() => wrapper.unmount());
    const popover = wrapper.find("[popover]");
    expect(popover.attributes("role")).toBe("dialog");
    expect(popover.attributes("aria-label")).toBeTruthy();
  });
});
