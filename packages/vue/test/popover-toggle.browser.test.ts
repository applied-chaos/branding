import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { defineComponent, h, ref, type Component } from "vue";
import { AeMenu, AeNotifications, AePopover } from "../src/index.js";

const pageErrors: unknown[] = [];
const recordError = (event: ErrorEvent | PromiseRejectionEvent) => {
  pageErrors.push("reason" in event ? event.reason : event.error);
  event.preventDefault();
};
let unmount: (() => void) | undefined;

beforeEach(() => {
  pageErrors.length = 0;
  window.addEventListener("error", recordError);
  window.addEventListener("unhandledrejection", recordError);
});

afterEach(() => {
  unmount?.();
  unmount = undefined;
  window.removeEventListener("error", recordError);
  window.removeEventListener("unhandledrejection", recordError);
});

interface Exposed {
  open: () => void;
  close: () => void;
  toggle: () => void;
}

const cases: Array<[string, Component, Record<string, unknown>]> = [
  ["AeMenu", AeMenu, { label: "Actions", items: [{ type: "item", id: "a", label: "Rename" }] }],
  ["AePopover", AePopover, { label: "Details" }],
  ["AeNotifications", AeNotifications, {}],
];

const frames = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 20)));

function setup(component: Component, props: Record<string, unknown>) {
  const open = ref(false);
  const child = ref<Exposed | null>(null);
  const wrapper = mount(
    defineComponent(() => () => [
      h(
        component,
        {
          ...props,
          ref: child,
          open: open.value,
          "onUpdate:open": (value: boolean) => (open.value = value),
        },
        {
          trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
            h("button", { ...attrs, type: "button", class: "trigger" }, "Trigger"),
        },
      ),
      h("p", { class: "outside", style: "margin-top: 300px" }, "Outside"),
    ]),
    { attachTo: document.body },
  );
  unmount = () => wrapper.unmount();
  const trigger = document.querySelector<HTMLButtonElement>(".trigger")!;
  const panel = document.querySelector<HTMLElement>("[popover]")!;
  const expectState = async (expected: boolean) => {
    await frames();
    expect(panel.matches(":popover-open")).toBe(expected);
    expect(open.value).toBe(expected);
    expect(trigger.getAttribute("aria-expanded")).toBe(String(expected));
    expect(pageErrors).toEqual([]);
  };
  return { open, child, trigger, expectState };
}

describe.each(cases)("%s open state", (_name, component, props) => {
  it("follows its popovertarget trigger without a page error", async () => {
    const { trigger, expectState } = setup(component, props);
    await userEvent.click(trigger);
    await expectState(true);
    await userEvent.click(trigger);
    await expectState(false);
  });

  it("closes on Escape and on light dismiss", async () => {
    const { trigger, expectState } = setup(component, props);
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    await expectState(false);
    await userEvent.click(trigger);
    await userEvent.click(document.querySelector(".outside")!);
    await expectState(false);
  });

  it("follows v-model and the exposed methods", async () => {
    const { open, child, expectState } = setup(component, props);
    open.value = true;
    await expectState(true);
    open.value = false;
    await expectState(false);
    child.value!.open();
    await expectState(true);
    child.value!.close();
    await expectState(false);
    child.value!.toggle();
    await expectState(true);
    child.value!.toggle();
    await expectState(false);
  });

  it("settles after toggling quickly", async () => {
    const { open, child, trigger, expectState } = setup(component, props);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await expectState(true);
    child.value!.close();
    child.value!.open();
    await expectState(true);
    open.value = false;
    await userEvent.click(trigger);
    await expectState(true);
    trigger.click();
    trigger.click();
    await expectState(true);
  });
});
