import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { AeCard, AeFieldset, AeMenu, AeStackbars, AeStackbarsRow, AeTable } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

function render(component: Parameters<typeof mount>[0]): HTMLElement {
  const fixture = mountFixture("");
  const wrapper = mount(component, { attachTo: fixture.root });
  cleanups.push(() => {
    wrapper.unmount();
    fixture.cleanup();
  });
  return fixture.root;
}

describe("more of what the Panel needs", () => {
  it("styles an AeTable inside a flush card like a bare table", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeCard, { flush: true, title: "Hosts" }, () =>
            h(AeTable, { columns: [{ key: "name", label: "Host" }], rows: [{ name: "pve" }] }),
          ),
      }),
    );
    expect(getComputedStyle(root.querySelector(".ae-table-wrap")!).borderLeftStyle).toBe("none");
    expect(getComputedStyle(root.querySelector("thead th")!).borderTopWidth).toBe("1px");
  });

  it("AeStackbars lays out a labelled row with its value", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeStackbars, { stacked: true }, () =>
            h(AeStackbarsRow, { label: "vCPU" }, { default: () => h("i"), value: () => "4 of 8" }),
          ),
      }),
    );
    const row = root.querySelector("ul.ae-stackbars.ae-stackbars--stacked > li")!;
    expect(Array.from(row.children).map((el) => el.textContent)).toEqual(["vCPU", "", "4 of 8"]);
    expect(row.lastElementChild!.classList.contains("ae-stackbars__value")).toBe(true);
  });

  it("AeFieldset plain leaves the styling to what it sits in", () => {
    const root = render(
      defineComponent({ setup: () => () => h(AeFieldset, { plain: true, legend: "Keys" }) }),
    );
    expect(root.querySelector("fieldset")!.className).toBe("");
    expect(root.querySelector("legend")!.className).toBe("");
  });

  it("AeMenu draws the tick a radio item asks for", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeMenu, {
            label: "Accounts",
            items: [
              { type: "item", id: "a", label: "Home", role: "menuitemradio", checkIcon: "check" },
            ],
          }),
      }),
    );
    expect(root.querySelector(".ae-menu__check")!.classList.contains("ae-i-check")).toBe(true);
  });

  it("ae-tall fills three quarters of the screen's height", () => {
    const root = render(defineComponent({ setup: () => () => h("div", { class: "ae-tall" }) }));
    const box = root.querySelector(".ae-tall")!;
    expect(box.getBoundingClientRect().height).toBeCloseTo(window.innerHeight * 0.75, 0);
  });
});
