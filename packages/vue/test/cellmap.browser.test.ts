import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeCellmap, type AeCellmapCell } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(async () => {
  document.documentElement.dataset.theme = "light";
  // The real pointer persists across test files; a stray hover over a legend item dims cells via :has()
  await userEvent.unhover(document.body);
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

const cells: AeCellmapCell[] = [
  { key: "a", label: "a · Network", tone: "reserved" },
  { key: "b", label: "b · Gateway", tone: 1 },
  { key: "c", label: "c · VM", tone: 2, href: "#c" },
  { key: "d", label: "d · Free" },
  { key: "e", label: "e · 60% used", fill: 0.6 },
];

const nativeHtml = `
  <figure class="ae-cellmap" style="--ae-cellmap-cols: 4" aria-labelledby="native-cap">
    <figcaption id="native-cap" class="ae-cellmap__caption">Sample</figcaption>
    <ul class="ae-cellmap__legend" role="list">
      <li class="ae-cellmap__legend-item" data-tone="1"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Gateway <span class="ae-cellmap__count">1</span></li>
      <li class="ae-cellmap__legend-item" data-tone="2"><span class="ae-cellmap__swatch" aria-hidden="true"></span>VM <span class="ae-cellmap__count">1</span></li>
    </ul>
    <ol class="ae-cellmap__grid" role="list">
      <li class="ae-cellmap__cell" data-key="a" data-tone="reserved"><span class="ae-visually-hidden">a · Network</span></li>
      <li class="ae-cellmap__cell" data-key="b" data-tone="1"><span class="ae-visually-hidden">b · Gateway</span></li>
      <li class="ae-cellmap__cell" data-key="c" data-tone="2"><a class="ae-cellmap__link" href="#c"><span class="ae-visually-hidden">c · VM</span></a></li>
      <li class="ae-cellmap__cell" data-key="d" data-tone="free"><span class="ae-visually-hidden">d · Free</span></li>
      <li class="ae-cellmap__cell" data-key="e" data-level="3"><span class="ae-visually-hidden">e · 60% used</span></li>
    </ol>
  </figure>`;

function mountBoth(props: Record<string, unknown> = {}) {
  const fixture = mountFixture(`
    <main style="display:grid; grid-template-columns: 200px 200px; gap: 24px">
      <div id="native">${nativeHtml}</div>
      <div id="vue"></div>
    </main>
  `);
  cleanups.push(fixture.cleanup);
  const wrapper = mount(AeCellmap, {
    props: {
      cells,
      columns: 4,
      caption: "Sample",
      legend: [
        { tone: 1, label: "Gateway" },
        { tone: 2, label: "VM" },
      ],
      ...props,
    },
    attachTo: fixture.root.querySelector("#vue")!,
  });
  cleanups.push(() => wrapper.unmount());
  return { native: fixture.root.querySelector<HTMLElement>("#native")!, wrapper };
}

describe("AeCellmap", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const { native, wrapper } = mountBoth();
      const vue = wrapper.element as HTMLElement;
      const pairs = [
        ".ae-cellmap",
        ".ae-cellmap__caption",
        ".ae-cellmap__legend",
        ".ae-cellmap__legend-item",
        ".ae-cellmap__swatch",
        ".ae-cellmap__count",
        ".ae-cellmap__grid",
        '[data-key="a"]',
        '[data-key="b"]',
        '[data-key="c"]',
        '[data-key="d"]',
        '[data-key="e"]',
        ".ae-cellmap__link",
      ];
      for (const selector of pairs) {
        const nativeEl = native.querySelector(selector)!;
        const vueEl = vue.matches(selector) ? vue : vue.querySelector(selector)!;
        assertVisualParity(nativeEl, vueEl, { properties: ["backgroundImage", "width", "height"] });
        assertVisualParity(nativeEl, vueEl);
      }
      expect(vue.querySelector('[data-key="e"]')!.getAttribute("data-level")).toBe("3");
      expect(vue.querySelector('[data-key="d"]')!.getAttribute("data-tone")).toBe("free");
      expect([...vue.querySelectorAll(".ae-cellmap__count")].map((el) => el.textContent)).toEqual([
        "1",
        "1",
      ]);
      await assertAccessible(native);
      await assertAccessible(vue);
    });
  }

  it("emits cell-click and cell-hover, shows the tooltip and dims un-highlighted cells", async () => {
    const { wrapper } = mountBoth();
    const vue = wrapper.element as HTMLElement;
    const link = vue.querySelector<HTMLAnchorElement>(".ae-cellmap__link")!;
    link.focus();
    const tip = vue.querySelector(".ae-cellmap__tooltip")!;
    expect(tip.hasAttribute("data-open")).toBe(true);
    expect(tip.textContent).toBe("c · VM");
    expect(wrapper.emitted("cell-hover")?.[0]?.[0]).toMatchObject({ key: "c" });

    await wrapper.find('[data-key="b"]').trigger("click");
    expect(wrapper.emitted("cell-click")?.[0]?.[0]).toMatchObject({ key: "b" });

    await wrapper.setProps({ highlighted: ["c"] });
    expect(vue.hasAttribute("data-highlight")).toBe(true);
    await expect
      .poll(() => getComputedStyle(vue.querySelector('[data-key="b"]')!).opacity)
      .toBe("0.2");
    expect(getComputedStyle(vue.querySelector('[data-key="c"]')!).opacity).toBe("1");
  });
});
