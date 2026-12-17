import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeButton, AeButtonGroup, AeSplitButton, createAppliedEntropy } from "../src/index.js";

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

describe("AeButton, AeButtonGroup, and AeSplitButton", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-primary"><button class="ae-btn ae-btn--primary" type="button"><i class="ae-i ae-i-plus" aria-hidden="true"></i>New client</button></div>
          <div id="vue-primary"></div>

          <div id="native-ghost"><button class="ae-btn ae-btn--ghost ae-btn--sm" type="button">Alerts<span class="ae-btn__count">12</span></button></div>
          <div id="vue-ghost"></div>

          <div id="native-icon"><button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--lg" type="button" aria-label="Settings"><i class="ae-i ae-i-settings" aria-hidden="true"></i></button></div>
          <div id="vue-icon"></div>

          <div id="native-group">
            <div class="ae-btn-group" role="group" aria-label="Range">
              <button class="ae-btn ae-btn--ghost" type="button" aria-pressed="true">Day</button>
              <button class="ae-btn ae-btn--ghost" type="button" aria-pressed="false">Week</button>
            </div>
          </div>
          <div id="vue-group"></div>

          <div id="native-split">
            <div class="ae-split-btn">
              <button class="ae-btn ae-btn--primary" type="button">Deploy</button>
              <button class="ae-btn ae-btn--primary ae-btn--icon" type="button" aria-label="Deploy options" aria-haspopup="menu" aria-expanded="false"><i class="ae-i ae-i-chevron-down" aria-hidden="true"></i></button>
            </div>
          </div>
          <div id="vue-split"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const primary = mount(AeButton, {
        props: { variant: "primary", icon: "plus" },
        slots: { default: () => "New client" },
        attachTo: fixture.root.querySelector("#vue-primary")!,
      });
      const ghost = mount(AeButton, {
        props: { variant: "ghost", size: "sm", count: 12 },
        slots: { default: () => "Alerts" },
        attachTo: fixture.root.querySelector("#vue-ghost")!,
      });
      const iconOnly = mount(AeButton, {
        props: { variant: "quiet", size: "lg", icon: "settings", iconOnly: true },
        attrs: { "aria-label": "Settings" },
        attachTo: fixture.root.querySelector("#vue-icon")!,
      });
      const group = mount(AeButtonGroup, {
        props: { label: "Range" },
        slots: {
          default: () => [
            h(AeButton, { variant: "ghost", pressed: true }, () => "Day"),
            h(AeButton, { variant: "ghost", pressed: false }, () => "Week"),
          ],
        },
        attachTo: fixture.root.querySelector("#vue-group")!,
      });
      const split = mount(AeSplitButton, {
        props: { label: "Deploy", menuLabel: "Deploy options", variant: "primary" },
        attachTo: fixture.root.querySelector("#vue-split")!,
      });

      cleanups.push(() => {
        primary.unmount();
        ghost.unmount();
        iconOnly.unmount();
        group.unmount();
        split.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-primary .ae-btn")!, primary.element);
      assertVisualParity(fixture.root.querySelector("#native-ghost .ae-btn")!, ghost.element);
      assertVisualParity(fixture.root.querySelector("#native-icon .ae-btn")!, iconOnly.element);
      assertVisualParity(fixture.root.querySelector("#native-group .ae-btn-group")!, group.element);
      assertVisualParity(fixture.root.querySelector("#native-split .ae-split-btn")!, split.element);

      // Ink-on-Cyan rule: primary button always carries Ink (#0b0d17 -> rgb(11, 13, 23)) text.
      expect(getComputedStyle(primary.element).color).toBe("rgb(11, 13, 23)");

      await assertAccessible(fixture.root);
    });
  }

  it("supports v-model:pressed, busy, disabled links, custom linkComponent, #icon slot, and split events", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const CustomLink = defineComponent({
      name: "CustomLink",
      props: { to: { type: String, required: true } },
      setup(props, { slots, attrs }) {
        return () => h("a", { ...attrs, href: `#custom:${props.to}` }, slots.default?.());
      },
    });

    const pressed = ref(false);
    let actionCount = 0;
    let toggleCount = 0;

    const Harness = defineComponent({
      setup() {
        return () =>
          h("div", [
            h(
              AeButton,
              {
                id: "toggle-btn",
                variant: "ghost",
                pressed: pressed.value,
                "onUpdate:pressed": (val: boolean | undefined) => {
                  pressed.value = Boolean(val);
                },
              },
              {
                icon: () => h("span", { class: "custom-icon-slot" }, "*"),
                default: () => "Notify me",
              },
            ),
            h(AeButton, { id: "busy-btn", variant: "primary", busy: true }, () => "Saving"),
            h(
              AeButton,
              { id: "disabled-link", variant: "secondary", href: "/draft", disabled: true },
              () => "Unpublished",
            ),
            h(AeButton, { id: "router-link", variant: "link", to: "/docs" }, () => "Read docs"),
            h(AeSplitButton, {
              id: "split-test",
              label: "Deploy",
              menuLabel: "Deploy options",
              popoverTarget: "menu-1",
              onAction: () => {
                actionCount += 1;
              },
              onToggle: () => {
                toggleCount += 1;
              },
            }),
          ]);
      },
    });

    const wrapper = mount(Harness, {
      attachTo: fixture.root.querySelector("#host")!,
      global: { plugins: [createAppliedEntropy({ linkComponent: CustomLink })] },
    });
    cleanups.push(() => wrapper.unmount());

    const toggleBtn = wrapper.find("#toggle-btn");
    expect(toggleBtn.attributes("aria-pressed")).toBe("false");
    expect(toggleBtn.find(".custom-icon-slot").exists()).toBe(true);
    await toggleBtn.trigger("click");
    expect(pressed.value).toBe(true);
    expect(toggleBtn.attributes("aria-pressed")).toBe("true");

    const busyBtn = wrapper.find("#busy-btn");
    expect(busyBtn.attributes("aria-busy")).toBe("true");
    expect(busyBtn.attributes("aria-disabled")).toBe("true");

    const disabledLink = wrapper.find("#disabled-link");
    expect(disabledLink.element.tagName).toBe("A");
    expect(disabledLink.attributes("href")).toBeUndefined();
    expect(disabledLink.attributes("role")).toBe("link");
    expect(disabledLink.attributes("aria-disabled")).toBe("true");

    const routerLink = wrapper.find("#router-link");
    expect(routerLink.attributes("href")).toBe("#custom:/docs");
    expect(routerLink.classes()).toContain("ae-btn--link");

    const splitBtns = wrapper.findAll("#split-test > button");
    expect(splitBtns).toHaveLength(2);
    expect(splitBtns[1]!.attributes("popovertarget")).toBe("menu-1");
    await splitBtns[0]!.trigger("click");
    await splitBtns[1]!.trigger("click");
    expect(actionCount).toBe(1);
    expect(toggleCount).toBe(1);

    await assertAccessible(fixture.root);
  });
});
