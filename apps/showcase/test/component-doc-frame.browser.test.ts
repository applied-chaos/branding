import "@applied-entropy/styles/all.css";
import { AeButton } from "@applied-entropy/vue";
import { registerWidget } from "@applied-entropy/web";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import ComponentDocFrame from "../src/components/ComponentDocFrame.vue";
import "../src/styles/showcase.css";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("ae-theme", "light");
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("ComponentDocFrame & DemoStage", () => {
  it("renders Native Helpers and Vue Components side by side, runs init/destroy cleanly, switches code tabs, toggles theme, and passes axe-core", async () => {
    let cleanupCalls = 0;
    registerWidget("doc-frame-probe", (root) => {
      const probe = root.querySelector("[data-doc-probe]");
      if (!probe) {
        return;
      }
      probe.setAttribute("data-probe-mounted", "yes");
      return () => {
        cleanupCalls += 1;
      };
    });

    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const Harness = defineComponent({
      name: "DocFrameHarness",
      setup() {
        const label = ref("Alpha status");
        return () =>
          h(
            ComponentDocFrame,
            {
              title: "Button",
              description: "Reference component comparing Native Helpers and Vue Components.",
              packagePath: "@applied-entropy/vue",
              demoTitle: "Live parity preview",
              nativeHtml: `<button type="button" class="ae-btn ae-btn--primary" data-ae-press aria-pressed="false" data-doc-probe>${label.value}</button>`,
              vueCode: `<AeButton variant="primary">${label.value}</AeButton>`,
              propsApi: [
                {
                  name: "variant",
                  type: "string",
                  default: '"default"',
                  description: "Visual button variant.",
                },
              ],
              eventsApi: [
                {
                  name: "click",
                  payload: "MouseEvent",
                  description: "Emitted when the button is clicked.",
                },
              ],
              slotsApi: [
                {
                  name: "default",
                  description: "Visible button label content.",
                },
              ],
              attributesApi: [
                {
                  attribute: "data-ae-press",
                  description: "Marks a toggle button for Native Helpers initialisation.",
                },
              ],
              classesApi: [
                {
                  className: ".ae-btn",
                  description: "Applies Core Styles token styling to the button.",
                },
              ],
            },
            {
              controls: () =>
                h(
                  "button",
                  {
                    type: "button",
                    "data-test-toggle-label": "true",
                    onClick: () => {
                      label.value = label.value === "Alpha status" ? "Beta status" : "Alpha status";
                    },
                  },
                  "Change label",
                ),
              vue: () => h(AeButton, { variant: "primary" }, () => label.value),
            },
          );
      },
    });

    const wrapper = mount(Harness, {
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const nativePane = wrapper.find('[data-stage-pane="native"]');
    const vuePane = wrapper.find('[data-stage-pane="vue"]');

    expect(nativePane.exists()).toBe(true);
    expect(vuePane.exists()).toBe(true);

    // Native pane ran @applied-entropy/web init() on the fragment.
    const nativeEl = nativePane.element.querySelector("[data-ae-press]");
    expect(nativeEl?.textContent).toBe("Alpha status");
    expect(nativeEl?.getAttribute("data-ae-init")).toBe("1");
    expect(nativeEl?.getAttribute("data-probe-mounted")).toBe("yes");

    // Vue pane rendered AeButton independently without Native Helpers init().
    const vueEl = vuePane.element.querySelector(".ae-btn");
    expect(vueEl?.textContent).toBe("Alpha status");
    expect(vueEl?.getAttribute("data-ae-init")).toBeNull();

    // Updating a control re-renders both previews and tears down the previous native handle.
    await wrapper.find("[data-test-toggle-label]").trigger("click");
    await nextTick();
    expect(cleanupCalls).toBe(1);
    expect(nativePane.element.querySelector("[data-ae-press]")?.textContent).toBe("Beta status");
    expect(vuePane.element.querySelector(".ae-btn")?.textContent).toBe("Beta status");

    // Code tabs show HTML by default and switch to Vue code.
    const htmlTab = wrapper.find('button[role="tab"][data-code-tab="html"]');
    const vueTab = wrapper.find('button[role="tab"][data-code-tab="vue"]');
    expect(htmlTab.attributes("aria-selected")).toBe("true");
    expect(wrapper.find("[data-code-panel]").text()).toContain("data-ae-press");

    await vueTab.trigger("click");
    expect(vueTab.attributes("aria-selected")).toBe("true");
    expect(wrapper.find("[data-code-panel]").text()).toContain(
      '<AeButton variant="primary">Beta status</AeButton>',
    );

    // Structured API tables render all five sections.
    expect(wrapper.text()).toContain("Props");
    expect(wrapper.text()).toContain("Events");
    expect(wrapper.text()).toContain("Slots");
    expect(wrapper.text()).toContain("data-ae-* Attributes");
    expect(wrapper.text()).toContain("CSS Classes");
    expect(wrapper.text()).toContain(".ae-btn");

    // Passes axe-core in light theme.
    await assertAccessible(fixture.root);

    // Theme toggle switches to dark and passes axe-core once theme transitions settle.
    const themeToggle = wrapper.find("[data-doc-theme-toggle]");
    await themeToggle.trigger("click");
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe("dark");
    await Promise.all(fixture.root.getAnimations({ subtree: true }).map((a) => a.finished));
    await assertAccessible(fixture.root);

    // Unmounting cleans up the active Native Helpers handle.
    wrapper.unmount();
    expect(cleanupCalls).toBe(2);
  });
});
