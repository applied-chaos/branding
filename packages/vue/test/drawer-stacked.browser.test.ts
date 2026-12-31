import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { h } from "vue";
import { AeDrawer } from "../src/index.js";

let cleanup: (() => void) | undefined;

afterEach(() => cleanup?.());

async function gaps(stacked: boolean) {
  const wrapper = mount(AeDrawer, {
    attachTo: document.body,
    props: { open: true, title: "Maintenance", stacked },
    slots: { default: () => [h("h3", "Moving"), h("p", "3 VMs")] },
  });
  cleanup = () => wrapper.unmount();
  await wrapper.vm.$nextTick();
  const body = wrapper.find<HTMLElement>(".ae-drawer__body").element;
  const [heading, text] = body.children as unknown as HTMLElement[];
  return {
    top: getComputedStyle(heading!).marginTop,
    between: getComputedStyle(text!).marginTop,
  };
}

describe("AeDrawer stacked", () => {
  it("spaces what's in the body, with nothing above the first heading", async () => {
    expect(await gaps(true)).toEqual({ top: "0px", between: "16px" });
  });

  it("leaves the body alone unless asked", async () => {
    expect((await gaps(false)).between).toBe("0px");
  });
});
