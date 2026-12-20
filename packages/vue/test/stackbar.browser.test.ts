import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { createStackbarGroup } from "@applied-entropy/web";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { defineComponent, h, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeStackbar, type AeStackbarSegment } from "../src/index.js";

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

const VMS = ["forgejo", "docker-1", "dns"];
const BARS = [
  { name: "vCPU", total: 24, values: [20, 8, 2] },
  { name: "Memory", total: 64, values: [4, 16, 2] },
];

const segmentsOf = (bar: (typeof BARS)[number]): AeStackbarSegment[] =>
  bar.values.map((value, i) => ({ key: VMS[i]!, label: `${VMS[i]} · ${value}`, value }));

const nativeHtml = BARS.map((bar) => {
  const segs = segmentsOf(bar)
    .map(
      (s, i) =>
        `<span role="img" aria-label="${s.label}" data-key="${s.key}" data-s="${i + 1}" style="--ae-stackbar-w: ${s.value}"></span>`,
    )
    .join("");
  return `<li><span>${bar.name}</span><span class="ae-stackbar" role="group" aria-label="${bar.name}" style="--ae-stackbar-total: ${bar.total}">${segs}</span></li>`;
}).join("");

const Card = defineComponent({
  setup() {
    const highlighted = ref<string[]>([]);
    return () =>
      h(
        "ul",
        { class: "ae-stackbars" },
        BARS.map((bar) =>
          h("li", [
            h("span", bar.name),
            h(AeStackbar, {
              label: bar.name,
              total: bar.total,
              segments: segmentsOf(bar),
              highlighted: highlighted.value,
              "onUpdate:highlighted": (keys: string[]) => (highlighted.value = keys),
            }),
          ]),
        ),
      );
  },
});

function mountBoth() {
  const fixture = mountFixture(`
    <main style="display:grid; grid-template-columns: 300px 300px; gap: 24px">
      <div id="native" data-ae-stackbar-group><ul class="ae-stackbars">${nativeHtml}</ul></div>
      <div id="vue"></div>
    </main>
  `);
  cleanups.push(fixture.cleanup);
  const native = fixture.root.querySelector<HTMLElement>("#native")!;
  const group = createStackbarGroup(native);
  cleanups.push(() => group.destroy());
  const wrapper = mount(Card, { attachTo: fixture.root.querySelector("#vue")! });
  cleanups.push(() => wrapper.unmount());
  return { native, vue: wrapper.element as HTMLElement, wrapper };
}

describe("AeStackbar", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const { native, vue } = mountBoth();
      const nativeBars = native.querySelectorAll<HTMLElement>(".ae-stackbar");
      const vueBars = vue.querySelectorAll<HTMLElement>(".ae-stackbar");
      expect(vueBars).toHaveLength(2);
      nativeBars.forEach((nativeBar, i) => {
        const vueBar = vueBars[i]!;
        assertVisualParity(nativeBar, vueBar, { properties: ["width", "height"] });
        assertVisualParity(nativeBar, vueBar);
        expect(vueBar.hasAttribute("data-over")).toBe(nativeBar.hasAttribute("data-over"));
        expect(vueBar.style.getPropertyValue("--ae-stackbar-cap")).toBe(
          nativeBar.style.getPropertyValue("--ae-stackbar-cap"),
        );
        for (const key of VMS) {
          const a = nativeBar.querySelector(`[data-key="${key}"]`)!;
          const b = vueBar.querySelector(`[data-key="${key}"]`)!;
          assertVisualParity(a, b, { properties: ["width", "height"] });
          assertVisualParity(a, b);
          expect(b.getAttribute("tabindex")).toBe(a.getAttribute("tabindex"));
        }
        for (const pseudo of ["::before", "::after"]) {
          expect(getComputedStyle(vueBar, pseudo).backgroundImage).toBe(
            getComputedStyle(nativeBar, pseudo).backgroundImage,
          );
        }
      });
      expect(vueBars[0]!.hasAttribute("data-over")).toBe(true);
      await assertAccessible(native);
      await assertAccessible(vue);
    });
  }

  it("links highlight across bars through v-model:highlighted and emits segment events", async () => {
    const { vue, wrapper } = mountBoth();
    const stackbars = wrapper.findAllComponents(AeStackbar);
    const forgejo = vue.querySelectorAll<HTMLElement>('[data-key="forgejo"]');
    await userEvent.hover(forgejo[1]!);
    const docker = vue.querySelectorAll<HTMLElement>('[data-key="docker-1"]');
    for (const el of docker) {
      await expect.poll(() => getComputedStyle(el).opacity).toBe("0.25");
    }
    expect(getComputedStyle(forgejo[0]!).opacity).toBe("1");
    expect(stackbars[1]!.emitted("segment-hover")?.[0]?.[0]).toMatchObject({ key: "forgejo" });
    expect(stackbars[1]!.emitted("update:highlighted")?.[0]?.[0]).toEqual(["forgejo"]);
    const tip = vue.querySelectorAll(".ae-stackbar__tooltip")[1]!;
    expect(tip.hasAttribute("data-open")).toBe(true);
    expect(tip.textContent).toBe("forgejo · 4");

    forgejo[0]!.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(docker[0]);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => vue.querySelectorAll("[data-highlight]").length).toBe(0);

    await stackbars[0]!.find('[data-key="dns"]').trigger("click");
    expect(stackbars[0]!.emitted("segment-click")?.[0]?.[0]).toMatchObject({ key: "dns" });
  });
});
