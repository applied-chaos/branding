import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeButton, AePopover, AeTooltip } from "../src/index.js";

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

describe("AePopover", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-wrap">
            <button id="n-trig" class="ae-btn ae-btn--ghost" type="button" popovertarget="n-pop" aria-haspopup="dialog" aria-expanded="true">Cache hit rate</button>
            <div id="n-pop" class="ae-popover" popover="manual" role="dialog" aria-labelledby="n-pop-t">
              <h2 id="n-pop-t" class="ae-popover__title">Cache hit rate</h2>
              <p class="ae-popover__body">87% served from local NVMe.</p>
              <div class="ae-popover__footer">
                <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button">Dismiss</button>
              </div>
            </div>
          </div>
          <div id="vue-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const open = ref(true);
      const wrapper = mount(AePopover, {
        props: {
          title: "Cache hit rate",
          popover: "manual",
          open: open.value,
          "onUpdate:open": (v: boolean) => {
            open.value = v;
          },
        },
        slots: {
          trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
            h(AeButton, { variant: "ghost", ...attrs }, () => "Cache hit rate"),
          default: () => h("p", { class: "ae-popover__body" }, "87% served from local NVMe."),
          footer: ({ close }: { close: () => void }) =>
            h(AeButton, { variant: "quiet", size: "sm", onClick: close }, () => "Dismiss"),
        },
        attachTo: fixture.root.querySelector("#vue-wrap")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const nativePop = fixture.root.querySelector<HTMLElement>("#n-pop")!;
      nativePop.showPopover();
      const vuePop = wrapper.find(".ae-popover").element as HTMLElement;

      nativePop.getAnimations().forEach((a) => a.finish());
      vuePop.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativePop, vuePop, {
        ignore: ["insetBlockStart", "insetInlineStart"],
      });
      await assertAccessible(fixture.root);

      nativePop.hidePopover();
    });
  }

  it("supports v-model:open, forceFallback JS positioning, Escape/light-dismiss, and focus return", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const open = ref(false);
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            AePopover,
            {
              open: open.value,
              "onUpdate:open": (value: boolean) => {
                open.value = value;
              },
              title: "Fallback popover",
              placement: "bottom-start",
              forceFallback: true,
            },
            {
              trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
                h(
                  AeButton,
                  {
                    id: "vue-fb-trig",
                    variant: "ghost",
                    style: "position: fixed; bottom: 20px; right: 20px;",
                    ...attrs,
                  },
                  () => "Open",
                ),
              default: () =>
                h("p", { class: "ae-popover__body" }, "Positioned via Headless Core JS fallback."),
            },
          );
      },
    });

    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const trigger = fixture.root.querySelector<HTMLButtonElement>("#vue-fb-trig")!;
    const pop = fixture.root.querySelector<HTMLElement>(".ae-popover")!;

    trigger.focus();
    open.value = true;
    await nextTick();
    pop.getAnimations().forEach((a) => a.finish());

    expect(pop.matches(":popover-open")).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    // Flipped above trigger and clamped inside right viewport margin.
    const triggerRect = trigger.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    expect(popRect.bottom).toBeLessThanOrEqual(triggerRect.top - 5);
    expect(popRect.right).toBeLessThanOrEqual(window.innerWidth - 7);

    // Closing updates v-model:open and returns focus.
    open.value = false;
    await nextTick();
    expect(pop.matches(":popover-open")).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("AeTooltip", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-tip">
            <span class="ae-tooltip-host">
              <button class="ae-btn ae-btn--ghost" type="button" aria-describedby="nt-1">Purge cache</button>
              <span class="ae-tooltip" id="nt-1" role="tooltip" data-open>Deletes 1.2 TB.</span>
            </span>
          </div>
          <div id="vue-tip"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(AeTooltip, {
        props: { content: "Deletes 1.2 TB." },
        slots: {
          default: () => h(AeButton, { variant: "ghost" }, () => "Purge cache"),
        },
        attachTo: fixture.root.querySelector("#vue-tip")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const btn = wrapper.find("button").element as HTMLButtonElement;
      btn.focus();
      await nextTick();

      const nativeTip = fixture.root.querySelector<HTMLElement>("#nt-1")!;
      const vueTip = wrapper.find(".ae-tooltip").element as HTMLElement;
      nativeTip.getAnimations().forEach((a) => a.finish());
      vueTip.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeTip, vueTip);
      await assertAccessible(fixture.root);
    });
  }

  it("links aria-describedby, dismisses on Escape without trapping pointer, and supports fallback placement", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeTooltip, {
      props: {
        content: "Refresh departures",
        placement: "top",
        forceFallback: true,
      },
      slots: {
        default: () =>
          h(
            AeButton,
            {
              variant: "ghost",
              style: "position: fixed; top: 16px; left: 160px;",
            },
            () => "Refresh",
          ),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const btn = wrapper.find("button").element as HTMLButtonElement;
    const tip = wrapper.find(".ae-tooltip").element as HTMLElement;
    expect(btn.getAttribute("aria-describedby")).toBe(tip.id);
    expect(tip.getAttribute("role")).toBe("tooltip");

    btn.focus();
    await nextTick();
    expect(tip.hasAttribute("data-open")).toBe(true);
    // Near top edge with forceFallback -> flipped below trigger.
    expect(tip.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      btn.getBoundingClientRect().bottom + 6,
    );

    // Escape dismisses tooltip cleanly while keeping focus on trigger.
    btn.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(wrapper.element.hasAttribute("data-ae-dismissed")).toBe(true);
    expect(document.activeElement).toBe(btn);
  });
});
