import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeAccordion, AeAccordionItem, AeCard, AeDivider } from "../src/index.js";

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

describe("AeCard, AeDivider, AeAccordion, and AeAccordionItem", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:560px">
          <div id="native-card">
            <article class="ae-card ae-card--success">
              <header class="ae-card__header">
                <h3 class="ae-card__title">Cache storage</h3>
                <div class="ae-card__actions">
                  <a class="ae-card__more" href="#nodes">All nodes<i class="ae-i ae-i-chevron-right ae-i--sm" aria-hidden="true"></i></a>
                </div>
              </header>
              <div class="ae-card__body"><p>3.8 TB of 8 TB used across 2 disks.</p></div>
              <footer class="ae-card__footer"><p>Hit rate 87%</p></footer>
            </article>
          </div>
          <div id="vue-card"></div>

          <div id="native-card-link">
            <a class="ae-card" href="#aperture">
              <header class="ae-card__header">
                <h3 class="ae-card__title">aperture</h3>
                <i class="ae-i ae-i-arrow-up-right ae-card__arrow" aria-hidden="true"></i>
              </header>
              <div class="ae-card__body"><p class="ae-muted">Captive portal for LAN events.</p></div>
            </a>
          </div>
          <div id="vue-card-link"></div>

          <div id="native-div-plain"><hr class="ae-divider"></div>
          <div id="vue-div-plain"></div>

          <div id="native-div-label"><div class="ae-divider ae-divider--label" role="separator"><span>or</span></div></div>
          <div id="vue-div-label"></div>

          <div id="native-acc">
            <div class="ae-accordion">
              <details open>
                <summary><i class="ae-i ae-i-server ae-accordion__icon" aria-hidden="true"></i>Storage<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
                <div class="ae-accordion__body"><p>Disks and eviction rules.</p></div>
              </details>
              <details>
                <summary><i class="ae-i ae-i-network ae-accordion__icon" aria-hidden="true"></i>Network<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
                <div class="ae-accordion__body"><p>DNS and upstream resolvers.</p></div>
              </details>
            </div>
          </div>
          <div id="vue-acc"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const card = mount(AeCard, {
        props: {
          title: "Cache storage",
          tone: "success",
          moreLabel: "All nodes",
          moreHref: "#nodes",
        },
        slots: {
          default: () => h("p", "3.8 TB of 8 TB used across 2 disks."),
          footer: () => h("p", "Hit rate 87%"),
        },
        attachTo: fixture.root.querySelector("#vue-card")!,
      });

      const cardLink = mount(AeCard, {
        props: {
          title: "aperture",
          href: "#aperture",
        },
        slots: {
          default: () => h("p", { class: "ae-muted" }, "Captive portal for LAN events."),
        },
        attachTo: fixture.root.querySelector("#vue-card-link")!,
      });

      const divPlain = mount(AeDivider, {
        attachTo: fixture.root.querySelector("#vue-div-plain")!,
      });

      const divLabel = mount(AeDivider, {
        props: { label: "or" },
        attachTo: fixture.root.querySelector("#vue-div-label")!,
      });

      const AccordionDemo = defineComponent({
        setup() {
          return () =>
            h(AeAccordion, null, {
              default: () => [
                h(
                  AeAccordionItem,
                  { title: "Storage", icon: "server", open: true },
                  { default: () => h("p", "Disks and eviction rules.") },
                ),
                h(
                  AeAccordionItem,
                  { title: "Network", icon: "network" },
                  { default: () => h("p", "DNS and upstream resolvers.") },
                ),
              ],
            });
        },
      });
      const acc = mount(AccordionDemo, {
        attachTo: fixture.root.querySelector("#vue-acc")!,
      });

      cleanups.push(() => {
        card.unmount();
        cardLink.unmount();
        divPlain.unmount();
        divLabel.unmount();
        acc.unmount();
      });

      // Cards must stay flat (no box shadow).
      expect(getComputedStyle(card.element).boxShadow).toBe("none");

      assertVisualParity(fixture.root.querySelector("#native-card .ae-card")!, card.element);
      assertVisualParity(
        fixture.root.querySelector("#native-card-link .ae-card")!,
        cardLink.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-div-plain .ae-divider")!,
        divPlain.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-div-label .ae-divider")!,
        divLabel.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-acc .ae-accordion")!, acc.element);

      await assertAccessible(fixture.root);
    });
  }

  it("syncs AeAccordionItem v-model:open, exclusive groups, and roving summary keyboard focus", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const openFirst = ref(true);
    const openSecond = ref(false);

    const Harness = defineComponent({
      setup() {
        return () =>
          h(
            AeAccordion,
            { exclusive: true, plain: true },
            {
              default: () => [
                h(
                  AeAccordionItem,
                  {
                    title: "First",
                    open: openFirst.value,
                    "onUpdate:open": (v: boolean) => {
                      openFirst.value = v;
                    },
                  },
                  { default: () => h("p", "First panel") },
                ),
                h(
                  AeAccordionItem,
                  {
                    title: "Second",
                    open: openSecond.value,
                    "onUpdate:open": (v: boolean) => {
                      openSecond.value = v;
                    },
                  },
                  { default: () => h("p", "Second panel") },
                ),
              ],
            },
          );
      },
    });

    const wrapper = mount(Harness, {
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.classes()).toContain("ae-accordion--plain");
    const details = wrapper.findAll("details");
    const summaries = wrapper.findAll("summary");

    // Both details share the exclusive group name attribute.
    const nameA = details[0]!.attributes("name");
    const nameB = details[1]!.attributes("name");
    expect(nameA).toBeTruthy();
    expect(nameA).toBe(nameB);

    // Keyboard roving focus across summaries.
    (summaries[0]!.element as HTMLElement).focus();
    await summaries[0]!.trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(summaries[1]!.element);

    // Opening second closes first via native exclusive details name.
    (summaries[1]!.element as HTMLElement).click();
    await nextTick();
    await new Promise((r) => setTimeout(r, 20));
    expect((details[1]!.element as HTMLDetailsElement).open).toBe(true);
    expect((details[0]!.element as HTMLDetailsElement).open).toBe(false);
    expect(openSecond.value).toBe(true);
    expect(openFirst.value).toBe(false);

    await assertAccessible(fixture.root);
  });
});
