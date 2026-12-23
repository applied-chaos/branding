import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeAnchorNav,
  AeBreadcrumb,
  AePagination,
  AeSteps,
  AeTabs,
  AeWizard,
  AeWizardRail,
  createAppliedEntropy,
} from "../src/index.js";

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

describe("AeTabs, AeBreadcrumb, AePagination, AeAnchorNav, AeSteps, AeWizardRail, and AeWizard", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <h1>Wayfinding parity</h1>

          <div id="native-tabs">
            <div class="ae-tabs">
              <div class="ae-tabs__list" role="tablist" aria-label="Node sections native">
                <button class="ae-tabs__tab" type="button" role="tab" id="nt-0" aria-controls="np-0" aria-selected="true">Overview</button>
                <button class="ae-tabs__tab" type="button" role="tab" id="nt-1" aria-controls="np-1" aria-selected="false" tabindex="-1">Clients<span class="ae-tabs__count">412</span></button>
              </div>
              <div class="ae-tabs__panel" role="tabpanel" id="np-0" aria-labelledby="nt-0" tabindex="0">Overview body</div>
              <div class="ae-tabs__panel" role="tabpanel" id="np-1" aria-labelledby="nt-1" tabindex="0" hidden>Clients body</div>
            </div>
          </div>
          <div id="vue-tabs"></div>

          <div id="native-bc">
            <nav class="ae-breadcrumb" aria-label="Breadcrumb native">
              <ol class="ae-breadcrumb__list">
                <li class="ae-breadcrumb__item"><a href="#events">Events</a></li>
                <li class="ae-breadcrumb__item"><a href="#lan">Severn LAN 12</a></li>
                <li class="ae-breadcrumb__item"><span class="ae-breadcrumb__current" aria-current="page">Overview</span></li>
              </ol>
            </nav>
          </div>
          <div id="vue-bc"></div>

          <div id="native-pg">
            <nav class="ae-pagination ae-pagination--compact" aria-label="Pagination native">
              <ul class="ae-pagination__list">
                <li><button class="ae-pagination__link ae-pagination__link--edge" type="button" aria-label="Previous page"><i class="ae-i ae-i-chevron-left ae-i--sm" aria-hidden="true"></i><span class="ae-pagination__label">Previous</span></button></li>
                <li><p class="ae-pagination__status">Page <strong>3</strong> of 12</p></li>
                <li><button class="ae-pagination__link ae-pagination__link--edge" type="button" aria-label="Next page"><span class="ae-pagination__label">Next</span><i class="ae-i ae-i-chevron-right ae-i--sm" aria-hidden="true"></i></button></li>
              </ul>
            </nav>
          </div>
          <div id="vue-pg"></div>

          <div id="native-anchor">
            <nav class="ae-anchor-nav" aria-label="Anchor native">
              <p class="ae-anchor-nav__title">On this page</p>
              <ul>
                <li><a href="#s-install" aria-current="location">Install</a></li>
                <li><a href="#s-dns">Point DNS</a></li>
              </ul>
            </nav>
          </div>
          <div id="vue-anchor"></div>

          <div id="native-steps">
            <ol class="ae-steps" aria-label="Setup native">
              <li class="ae-steps__item ae-steps__item--complete">
                <span class="ae-steps__marker" aria-hidden="true"><i class="ae-i ae-i-check ae-i--sm" aria-hidden="true"></i></span>
                <span class="ae-steps__text"><span class="ae-steps__title"><span class="ae-visually-hidden">Complete: </span>Pick a disk</span><span class="ae-steps__desc">1 TB NVMe</span></span>
              </li>
              <li class="ae-steps__item" aria-current="step">
                <span class="ae-steps__marker" aria-hidden="true">2</span>
                <span class="ae-steps__text"><span class="ae-steps__title"><span class="ae-visually-hidden">Next: </span>Point DNS</span><span class="ae-steps__desc">214 hostnames</span></span>
              </li>
              <li class="ae-steps__item ae-steps__item--error">
                <span class="ae-steps__marker" aria-hidden="true"><i class="ae-i ae-i-x ae-i--sm" aria-hidden="true"></i></span>
                <span class="ae-steps__text"><span class="ae-steps__title"><span class="ae-visually-hidden">Error: </span>Warm cache</span><span class="ae-steps__desc">Upstream offline</span></span>
              </li>
            </ol>
          </div>
          <div id="vue-steps"></div>

          <div id="native-rail">
            <ol class="ae-wizard__rail" aria-label="Progress native">
              <li class="ae-wizard__step" data-state="complete">
                <button class="ae-wizard__tab" type="button" disabled>
                  <span class="ae-wizard__marker"><span class="ae-wizard__num">1</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
                  <span class="ae-wizard__label"><span class="ae-visually-hidden">Done: </span>Hardware</span>
                </button>
              </li>
              <li class="ae-wizard__step" data-state="current">
                <button class="ae-wizard__tab" type="button" aria-current="step">
                  <span class="ae-wizard__marker"><span class="ae-wizard__num">2</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
                  <span class="ae-wizard__label">Network</span>
                </button>
              </li>
            </ol>
          </div>
          <div id="vue-rail"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const tabs = mount(AeTabs, {
        props: {
          modelValue: "overview",
          label: "Node sections vue",
          tabs: [
            { id: "overview", label: "Overview" },
            { id: "clients", label: "Clients", count: 412 },
          ],
        },
        slots: {
          overview: () => "Overview body",
          clients: () => "Clients body",
        },
        attachTo: fixture.root.querySelector("#vue-tabs")!,
      });

      const bc = mount(AeBreadcrumb, {
        props: {
          label: "Breadcrumb vue",
          items: [
            { label: "Events", href: "#events" },
            { label: "Severn LAN 12", href: "#lan" },
            { label: "Overview", current: true },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-bc")!,
      });

      const pg = mount(AePagination, {
        props: {
          modelValue: 3,
          totalPages: 12,
          compact: true,
          label: "Pagination vue",
        },
        attachTo: fixture.root.querySelector("#vue-pg")!,
      });

      const anchor = mount(AeAnchorNav, {
        props: {
          label: "Anchor vue",
          activeId: "s-install",
          items: [
            { id: "s-install", label: "Install" },
            { id: "s-dns", label: "Point DNS" },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-anchor")!,
      });

      const steps = mount(AeSteps, {
        props: {
          label: "Setup vue",
          steps: [
            { title: "Pick a disk", description: "1 TB NVMe", state: "complete" },
            { title: "Point DNS", description: "214 hostnames", state: "current" },
            { title: "Warm cache", description: "Upstream offline", state: "error" },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-steps")!,
      });

      const rail = mount(AeWizardRail, {
        props: {
          label: "Progress vue",
          groups: [
            {
              steps: [
                { id: "hw", label: "Hardware", state: "complete" },
                { id: "net", label: "Network", state: "current" },
              ],
            },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-rail")!,
      });

      cleanups.push(() => {
        tabs.unmount();
        bc.unmount();
        pg.unmount();
        anchor.unmount();
        steps.unmount();
        rail.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-tabs .ae-tabs")!, tabs.element);
      assertVisualParity(fixture.root.querySelector("#native-bc .ae-breadcrumb")!, bc.element);
      assertVisualParity(fixture.root.querySelector("#native-pg .ae-pagination")!, pg.element);
      assertVisualParity(
        fixture.root.querySelector("#native-anchor .ae-anchor-nav")!,
        anchor.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-steps .ae-steps")!, steps.element);
      assertVisualParity(
        fixture.root.querySelector("#native-rail .ae-wizard__rail")!,
        rail.element,
      );

      const activeTab = tabs.find('[aria-selected="true"]').element;
      expect(getComputedStyle(activeTab, "::after").height).toBe("2px");
      const activeAnchor = anchor.find('a[aria-current="location"]').element;
      expect(getComputedStyle(activeAnchor, "::before").width).toBe("2px");

      await assertAccessible(fixture.root);
    });
  }

  it("supports keyboard roving focus in AeTabs and resolves linkComponent / RouterLink / <a> across Tabs, Breadcrumb, and WizardRail", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const active = ref("a");
    const panelTabs = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              AeTabs,
              {
                modelValue: active.value,
                "onUpdate:modelValue": (val: string) => {
                  active.value = val;
                },
                label: "Sections",
                tabs: [
                  { id: "a", label: "Alpha" },
                  { id: "b", label: "Beta", disabled: true },
                  { id: "c", label: "Gamma" },
                ],
              },
              { a: () => "Panel A", b: () => "Panel B", c: () => "Panel C" },
            );
        },
      }),
      { attachTo: fixture.root.querySelector("#host")! },
    );

    const buttons = panelTabs.findAll<HTMLButtonElement>('[role="tab"]');
    buttons[0]!.element.focus();
    await buttons[0]!.trigger("keydown", { key: "ArrowRight" });
    await nextTick();
    expect(active.value).toBe("c");
    expect(document.activeElement).toBe(buttons[2]!.element);
    panelTabs.unmount();

    const CustomLink = defineComponent({
      name: "CustomLink",
      props: { to: { type: [String, Object], required: true } },
      setup(props, { slots, attrs }) {
        return () =>
          h(
            "a",
            { ...attrs, "data-custom": "1", href: `#custom:${String(props.to)}` },
            slots.default?.(),
          );
      },
    });
    const FakeRouterLink = defineComponent({
      name: "RouterLink",
      props: { to: { type: [String, Object], required: true } },
      setup(props, { slots, attrs }) {
        return () =>
          h(
            "a",
            { ...attrs, "data-router": "1", href: `#router:${String(props.to)}` },
            slots.default?.(),
          );
      },
    });

    const linkTabsCustom = mount(AeTabs, {
      props: {
        modelValue: "billing",
        label: "Account",
        tabs: [
          { id: "general", label: "General", to: "/account/general" },
          { id: "billing", label: "Billing", to: "/account/billing" },
        ],
      },
      global: { plugins: [createAppliedEntropy({ linkComponent: CustomLink })] },
      attachTo: fixture.root.querySelector("#host")!,
    });
    expect(linkTabsCustom.find('a[aria-current="page"]').attributes("data-custom")).toBe("1");
    expect(linkTabsCustom.find('a[aria-current="page"]').attributes("href")).toBe(
      "#custom:/account/billing",
    );
    linkTabsCustom.unmount();

    const bcRouter = mount(AeBreadcrumb, {
      props: {
        items: [
          { label: "Events", to: "/events" },
          { label: "Severn LAN 12", current: true },
        ],
      },
      global: { components: { RouterLink: FakeRouterLink } },
      attachTo: fixture.root.querySelector("#host")!,
    });
    expect(bcRouter.find('a[data-router="1"]').attributes("href")).toBe("#router:/events");
    bcRouter.unmount();

    const railFallback = mount(AeWizardRail, {
      props: {
        groups: [
          {
            label: "Before you start",
            steps: [
              {
                id: "verify",
                label: "Verify email",
                state: "current",
                icon: "mail",
                to: "/setup/verify",
              },
            ],
          },
          {
            label: "Your network",
            steps: [{ id: "net", label: "Network", state: "upcoming", to: "/setup/network" }],
          },
        ],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    const firstStepLink = railFallback.find("a.ae-wizard__tab");
    expect(firstStepLink.attributes("href")).toBe("/setup/verify");
    expect(firstStepLink.attributes("to")).toBeUndefined();
    expect(railFallback.findAll(".ae-wizard__num")[1]?.text()).toBe("1");
    railFallback.unmount();
  });

  it("supports Breadcrumb collapse expansion, Pagination page changes, AnchorNav scroll spy, Steps slots, and Wizard flow", async () => {
    const fixture = mountFixture(`
      <main id="host">
        <div id="bc-host"></div>
        <div id="pg-host"></div>
        <div id="spy-wrap" style="display:grid;grid-template-columns:200px 1fr">
          <div id="anchor-host"></div>
          <div id="v-pane" tabindex="0" aria-label="Guide" style="height:180px;overflow:auto">
            <section id="v-sec-1" style="height:220px"><h2>First</h2></section>
            <section id="v-sec-2" style="height:220px"><h2>Second</h2></section>
          </div>
        </div>
        <div id="steps-host"></div>
        <div id="wizard-host"></div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const bc = mount(AeBreadcrumb, {
      props: {
        maxItems: 3,
        truncate: true,
        items: [
          { label: "Events", href: "#1" },
          { label: "Severn LAN 12", href: "#2" },
          { label: "Cache", href: "#3" },
          { label: "Steam", href: "#4" },
          { label: "Helldivers 2", current: true },
        ],
      },
      attachTo: fixture.root.querySelector("#bc-host")!,
    });
    expect(bc.find(".ae-breadcrumb__more").exists()).toBe(true);
    await bc.find(".ae-breadcrumb__more").trigger("click");
    expect(bc.find(".ae-breadcrumb__more").exists()).toBe(false);
    expect(bc.findAll(".ae-breadcrumb__item")).toHaveLength(5);

    const page = ref(1);
    const pg = mount(AePagination, {
      props: {
        modelValue: page.value,
        "onUpdate:modelValue": (next: number) => {
          page.value = next;
        },
        totalPages: 12,
        totalItems: 300,
        pageSize: 25,
        itemLabel: "clients",
      },
      attachTo: fixture.root.querySelector("#pg-host")!,
    });
    expect(pg.find(".ae-pagination__summary").text()).toBe("Showing 1 to 25 of 300 clients");
    await pg.find('button[aria-label="Next page"]').trigger("click");
    expect(page.value).toBe(2);

    const activeSection = ref("v-sec-1");
    const pane = fixture.root.querySelector<HTMLElement>("#v-pane")!;
    const anchor = mount(AeAnchorNav, {
      props: {
        activeId: activeSection.value,
        "onUpdate:activeId": (id: string) => {
          activeSection.value = id;
        },
        container: pane,
        offset: 40,
        items: [
          { id: "v-sec-1", label: "First" },
          { id: "v-sec-2", label: "Second" },
        ],
      },
      attachTo: fixture.root.querySelector("#anchor-host")!,
    });
    pane.scrollTop = 240;
    pane.dispatchEvent(new Event("scroll"));
    await nextTick();
    expect(activeSection.value).toBe("v-sec-2");

    const steps = mount(AeSteps, {
      props: {
        label: "Deploy steps",
        vertical: true,
        steps: [{ title: "Configure", state: "current", richDescription: true, action: true }],
      },
      slots: {
        description: () => h("code", "config.toml"),
        actions: () =>
          h("button", { class: "ae-btn ae-btn--primary ae-btn--sm", type: "button" }, "Run check"),
      },
      attachTo: fixture.root.querySelector("#steps-host")!,
    });
    expect(steps.find("code").text()).toBe("config.toml");
    expect(steps.find(".ae-steps__action button").text()).toBe("Run check");

    let allowStep1 = false;
    let completed = false;
    const wz = mount(AeWizard, {
      props: {
        label: "Setup wizard",
        finalLabel: "Create node",
        groups: [
          {
            label: "Setup",
            steps: [
              { id: "hw", label: "Hardware" },
              { id: "review", label: "Review" },
            ],
          },
        ],
        validateStep: (id: string) => (id === "hw" ? allowStep1 : true),
        onComplete: () => {
          completed = true;
        },
      },
      slots: {
        hw: () => h("p", "Hardware fields"),
        review: () => h("p", "Review summary"),
        success: () => h("p", "Done!"),
      },
      attachTo: fixture.root.querySelector("#wizard-host")!,
    });

    await wz.find("button.ae-btn--primary").trigger("click");
    await nextTick();
    expect(wz.find('.ae-wizard__step[data-state="error"]').exists()).toBe(true);

    allowStep1 = true;
    await wz.find("button.ae-btn--primary").trigger("click");
    await nextTick();
    expect(wz.find("button.ae-btn--primary").text()).toBe("Create node");

    await wz.find("button.ae-btn--primary").trigger("click");
    await nextTick();
    expect(completed).toBe(true);
    expect(wz.text()).toContain("Done!");

    cleanups.push(() => {
      bc.unmount();
      pg.unmount();
      anchor.unmount();
      steps.unmount();
      wz.unmount();
    });

    await assertAccessible(fixture.root);
  });

  it("starts an app header breadcrumb with its context once the sidebar is hidden", () => {
    const fixture = mountFixture(`
      <div id="frame">
        <div class="ae-app">
          <aside class="ae-app__sidebar"></aside>
          <header class="ae-app__header">
            <div class="ae-navbar__crumbs">
              <nav class="ae-breadcrumb" aria-label="Breadcrumb">
                <ol class="ae-breadcrumb__list">
                  <li class="ae-breadcrumb__item ae-breadcrumb__item--context"><a href="#account"><span class="ae-breadcrumb__text">severn-lan-party-2027-crew</span></a></li>
                  <li class="ae-breadcrumb__item"><a href="#overview">Overview</a></li>
                  <li class="ae-breadcrumb__item"><a href="#capacity">Capacity</a></li>
                  <li class="ae-breadcrumb__item"><span class="ae-breadcrumb__current" aria-current="page"><span class="ae-breadcrumb__text">Quota allocations</span></span></li>
                </ol>
              </nav>
            </div>
          </header>
          <main class="ae-app__main"></main>
        </div>
      </div>
    `);
    cleanups.push(fixture.cleanup);
    const frame = fixture.root.querySelector<HTMLElement>("#frame")!;
    const crumbs = fixture.root.querySelector<HTMLElement>(".ae-navbar__crumbs")!;

    const trailAt = (width: number): string => {
      frame.style.width = `${width}px`;
      const shown = [...crumbs.querySelectorAll("li")].filter((li) => li.offsetWidth > 0);
      expect(shown.at(-1)!.getBoundingClientRect().right).toBeLessThanOrEqual(
        crumbs.getBoundingClientRect().right + 0.5,
      );
      return shown
        .map((li) => {
          const separator = getComputedStyle(li, "::before");
          const hasSeparator = separator.content !== "none" && separator.display !== "none";
          return `${hasSeparator ? "/" : ""}${li.textContent}`;
        })
        .join("");
    };

    expect(trailAt(1280)).toBe("Overview/Capacity/Quota allocations");
    expect(trailAt(861)).toBe("Overview/Capacity/Quota allocations");
    expect(trailAt(860)).toBe("severn-lan-party-2027-crew/Overview/Capacity/Quota allocations");
    expect(trailAt(480)).toBe("severn-lan-party-2027-crew/Quota allocations");
    expect(trailAt(320)).toBe("severn-lan-party-2027-crew/Quota allocations");
  });

  it("renders AeBreadcrumb context like the native markup, outside the maxItems count", async () => {
    const fixture = mountFixture(`
      <div style="width: 390px">
        <div class="ae-app">
          <div class="ae-app__header"><div class="ae-navbar__crumbs" id="native-context">
            <nav class="ae-breadcrumb" aria-label="Native">
              <ol class="ae-breadcrumb__list">
                <li class="ae-breadcrumb__item ae-breadcrumb__item--context"><a href="#account"><span class="ae-breadcrumb__text" title="jess">jess</span></a></li>
                <li class="ae-breadcrumb__item"><a href="#overview">Overview</a></li>
                <li class="ae-breadcrumb__item"><span class="ae-breadcrumb__current" aria-current="page">VMs</span></li>
              </ol>
            </nav>
          </div></div>
        </div>
        <div class="ae-app">
          <div class="ae-app__header"><div class="ae-navbar__crumbs" id="vue-context"></div></div>
        </div>
      </div>
    `);
    cleanups.push(fixture.cleanup);
    const bc = mount(AeBreadcrumb, {
      props: {
        label: "Vue",
        context: "jess",
        contextHref: "#account",
        maxItems: 2,
        items: [{ label: "Overview", href: "#overview" }, { label: "VMs" }],
      },
      attachTo: fixture.root.querySelector("#vue-context")!,
    });
    cleanups.push(() => bc.unmount());

    expect(bc.findAll("li").map((li) => li.text())).toEqual(["jess", "Overview", "VMs"]);
    expect(bc.find("li a").attributes("href")).toBe("#account");
    assertVisualParity(fixture.root.querySelector("#native-context .ae-breadcrumb")!, bc.element);
    await assertAccessible(fixture.root);

    await bc.setProps({ context: undefined });
    expect(bc.findAll("li").map((li) => li.text())).toEqual(["Overview", "VMs"]);
  });
});
