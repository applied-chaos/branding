import "@applied-entropy/styles";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h, inject } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AE_OPTIONS_KEY, AeTracer, createAppliedEntropy } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("@applied-entropy/vue browser harness", () => {
  it("provides plugin options via createAppliedEntropy", () => {
    const CustomLink = defineComponent({
      name: "CustomLink",
      setup(_, { slots }) {
        return () => h("a", slots.default?.());
      },
    });
    const Consumer = defineComponent({
      setup() {
        const opts = inject(AE_OPTIONS_KEY);
        return () => h("span", String(opts?.linkComponent === CustomLink));
      },
    });

    const wrapper = mount(Consumer, {
      global: {
        plugins: [createAppliedEntropy({ linkComponent: CustomLink })],
      },
    });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.text()).toBe("true");
  });

  it("matches Native Helpers visually and passes axe-core in Chromium", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="native-slot"><span class="ae-tracer">Applied Entropy</span></div>
        <div id="vue-slot"></div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeTracer, {
      props: { label: "Applied Entropy" },
      attachTo: fixture.root.querySelector("#vue-slot")!,
    });
    cleanups.push(() => wrapper.unmount());

    const nativeEl = fixture.root.querySelector("#native-slot .ae-tracer")!;
    const vueEl = wrapper.element;

    await assertAccessible(fixture.root);
    assertVisualParity(nativeEl, vueEl);
  });
});
