import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeBadge, AeTag } from "../src/index.js";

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

describe("AeBadge and AeTag", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-badge-tone"><span class="ae-badge ae-badge--success"><i class="ae-i ae-i-circle-check" aria-hidden="true"></i>Passing</span></div>
          <div id="vue-badge-tone"></div>

          <div id="native-badge-dot"><span class="ae-badge ae-badge--dot ae-badge--warning">Degraded</span></div>
          <div id="vue-badge-dot"></div>

          <div id="native-badge-bare"><span class="ae-badge ae-badge--dot ae-badge--success" role="img" aria-label="Online"></span></div>
          <div id="vue-badge-bare"></div>

          <div id="native-badge-count"><span class="ae-badge ae-badge--count ae-badge--accent">99+</span></div>
          <div id="vue-badge-count"></div>

          <div id="native-badge-caps"><span class="ae-badge ae-badge--caps ae-badge--outline ae-badge--danger">Production</span></div>
          <div id="vue-badge-caps"></div>

          <div id="native-tag-static"><span class="ae-tag"><i class="ae-i ae-i-tag" aria-hidden="true"></i>lancache</span></div>
          <div id="vue-tag-static"></div>

          <div id="native-tag-link"><a class="ae-tag" href="#net"><i class="ae-i ae-i-server" aria-hidden="true"></i>AS204776</a></div>
          <div id="vue-tag-link"></div>

          <div id="native-tag-rm"><span class="ae-tag">oled<button class="ae-tag__remove" type="button" aria-label="Remove oled"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span></div>
          <div id="vue-tag-rm"></div>

          <div id="native-tag-sel"><button class="ae-tag" type="button" aria-pressed="true"><i class="ae-i ae-i-check ae-tag__check" aria-hidden="true"></i>Broadcast</button></div>
          <div id="vue-tag-sel"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const badgeTone = mount(AeBadge, {
        props: { tone: "success", icon: "circle-check" },
        slots: { default: () => "Passing" },
        attachTo: fixture.root.querySelector("#vue-badge-tone")!,
      });
      const badgeDot = mount(AeBadge, {
        props: { tone: "warning", dot: true },
        slots: { default: () => "Degraded" },
        attachTo: fixture.root.querySelector("#vue-badge-dot")!,
      });
      const badgeBare = mount(AeBadge, {
        props: { tone: "success", dot: true, label: "Online" },
        attachTo: fixture.root.querySelector("#vue-badge-bare")!,
      });
      const badgeCount = mount(AeBadge, {
        props: { tone: "accent", count: 142 },
        attachTo: fixture.root.querySelector("#vue-badge-count")!,
      });
      const badgeCaps = mount(AeBadge, {
        props: { tone: "danger", caps: true, outline: true },
        slots: { default: () => "Production" },
        attachTo: fixture.root.querySelector("#vue-badge-caps")!,
      });
      const tagStatic = mount(AeTag, {
        props: { icon: "tag" },
        slots: { default: () => "lancache" },
        attachTo: fixture.root.querySelector("#vue-tag-static")!,
      });
      const tagLink = mount(AeTag, {
        props: { href: "#net", icon: "server" },
        slots: { default: () => "AS204776" },
        attachTo: fixture.root.querySelector("#vue-tag-link")!,
      });
      const tagRm = mount(AeTag, {
        props: { removable: true, removeLabel: "Remove oled" },
        slots: { default: () => "oled" },
        attachTo: fixture.root.querySelector("#vue-tag-rm")!,
      });
      const tagSel = mount(AeTag, {
        props: { selectable: true, selected: true },
        slots: { default: () => "Broadcast" },
        attachTo: fixture.root.querySelector("#vue-tag-sel")!,
      });

      cleanups.push(() => {
        badgeTone.unmount();
        badgeDot.unmount();
        badgeBare.unmount();
        badgeCount.unmount();
        badgeCaps.unmount();
        tagStatic.unmount();
        tagLink.unmount();
        tagRm.unmount();
        tagSel.unmount();
      });

      assertVisualParity(
        fixture.root.querySelector("#native-badge-tone .ae-badge")!,
        badgeTone.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-badge-dot .ae-badge")!,
        badgeDot.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-badge-bare .ae-badge")!,
        badgeBare.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-badge-count .ae-badge")!,
        badgeCount.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-badge-caps .ae-badge")!,
        badgeCaps.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-tag-static .ae-tag")!,
        tagStatic.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-tag-link .ae-tag")!, tagLink.element);
      assertVisualParity(fixture.root.querySelector("#native-tag-rm .ae-tag")!, tagRm.element);
      assertVisualParity(fixture.root.querySelector("#native-tag-sel .ae-tag")!, tagSel.element);

      // Ink-on-Cyan check for solid accent count badge.
      expect(getComputedStyle(badgeCount.element).color).toBe("rgb(11, 13, 23)");
      expect(badgeBare.element.childNodes).toHaveLength(0);

      await assertAccessible(fixture.root);
    });
  }

  it("emits remove on removable AeTag and toggles v-model:selected on selectable AeTag", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const selected = ref(false);
    let removed = 0;

    const Harness = defineComponent({
      setup() {
        return () =>
          h("div", [
            h(
              AeTag,
              {
                id: "rm-tag",
                removable: true,
                removeLabel: "Remove python",
                tone: "info",
                onRemove: () => {
                  removed += 1;
                },
              },
              () => "python",
            ),
            h(
              AeTag,
              {
                id: "sel-tag",
                selectable: true,
                selected: selected.value,
                "onUpdate:selected": (value: boolean) => {
                  selected.value = value;
                },
              },
              () => "Networking",
            ),
          ]);
      },
    });

    const wrapper = mount(Harness, {
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    await wrapper.find("#rm-tag .ae-tag__remove").trigger("click");
    expect(removed).toBe(1);

    const sel = wrapper.find("#sel-tag");
    expect(sel.attributes("aria-pressed")).toBe("false");
    await sel.trigger("click");
    expect(selected.value).toBe(true);
    expect(sel.attributes("aria-pressed")).toBe("true");

    await assertAccessible(fixture.root);
  });
});
