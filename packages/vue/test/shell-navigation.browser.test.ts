import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeAppShell,
  AeNavbar,
  AeSidebar,
  AeSkipLink,
  AeSubnav,
  createAppliedEntropy,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("AeSkipLink, AeNavbar, AeSubnav, AeSidebar, and AeAppShell", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main id="main">
          <h1>Shell parity</h1>
          <div id="native-skip" style="position:relative;overflow:hidden;min-height:60px">
            <a class="ae-skip-link" href="#main">Skip to content</a>
          </div>
          <div id="vue-skip" style="position:relative;overflow:hidden;min-height:60px"></div>

          <div id="native-navbar" style="width:1100px">
            <header class="ae-navbar">
              <div class="ae-navbar__inner">
                <a class="ae-navbar__brand ae-navbar__brand--mark" href="#home"><span>lancache</span></a>
                <nav class="ae-navbar__collapse" aria-label="Primary">
                  <ul class="ae-navbar__links">
                    <li><a href="#overview" aria-current="page"><i class="ae-i ae-i-layout-dashboard" aria-hidden="true"></i>Overview</a></li>
                    <li><a href="#nodes"><i class="ae-i ae-i-server" aria-hidden="true"></i>Nodes</a></li>
                  </ul>
                </nav>
              </div>
            </header>
          </div>
          <div id="vue-navbar" style="width:1100px"></div>

          <div id="native-subnav" style="width:1100px">
            <nav class="ae-subnav" aria-label="Subnav native">
              <div class="ae-subnav__inner">
                <ul class="ae-subnav__list">
                  <li><a href="#overview">Overview</a></li>
                  <li><a href="#games" aria-current="page">Games</a></li>
                </ul>
              </div>
            </nav>
          </div>
          <div id="vue-subnav" style="width:1100px"></div>

          <div id="native-sidebar" style="height:360px">
            <nav class="ae-sidebar ae-sidebar--ink" aria-label="Sidebar native">
              <div class="ae-sidebar__body">
                <ul class="ae-sidebar__list">
                  <li><a class="ae-sidebar__link" href="#overview" aria-current="page"><i class="ae-i ae-i-layout-dashboard ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Overview</span></a></li>
                  <li><a class="ae-sidebar__link" href="#nodes"><i class="ae-i ae-i-server ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Cache nodes</span><span class="ae-sidebar__badge ae-sidebar__badge--accent">3</span></a></li>
                </ul>
              </div>
            </nav>
          </div>
          <div id="vue-sidebar" style="height:360px"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const skip = mount(AeSkipLink, {
        props: { href: "#main", label: "Skip to content" },
        attachTo: fixture.root.querySelector("#vue-skip")!,
      });
      const navbar = mount(AeNavbar, {
        props: {
          brandHref: "#home",
          brandLabel: "lancache",
          brandMark: true,
          label: "Primary vue",
          items: [
            { label: "Overview", icon: "layout-dashboard", href: "#overview", current: true },
            { label: "Nodes", icon: "server", href: "#nodes" },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-navbar")!,
      });
      const subnav = mount(AeSubnav, {
        props: {
          label: "Subnav vue",
          items: [
            { label: "Overview", href: "#overview" },
            { label: "Games", href: "#games", current: true },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-subnav")!,
      });
      const sidebar = mount(AeSidebar, {
        props: {
          ink: true,
          label: "Sidebar vue",
          items: [
            { label: "Overview", icon: "layout-dashboard", href: "#overview", current: true },
            { label: "Cache nodes", icon: "server", href: "#nodes", badge: 3, badgeAccent: true },
          ],
        },
        attrs: { style: "height:360px" },
        attachTo: fixture.root.querySelector("#vue-sidebar")!,
      });
      cleanups.push(() => {
        skip.unmount();
        navbar.unmount();
        subnav.unmount();
        sidebar.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-skip .ae-skip-link")!, skip.element);
      assertVisualParity(fixture.root.querySelector("#native-navbar .ae-navbar")!, navbar.element);
      assertVisualParity(fixture.root.querySelector("#native-subnav .ae-subnav")!, subnav.element);
      assertVisualParity(
        fixture.root.querySelector("#native-sidebar .ae-sidebar")!,
        sidebar.element,
      );

      // Verify 2px cyan current-nav indicator on Navbar, Subnav, and Sidebar
      const currentNavLink = navbar.find('a[aria-current="page"]').element;
      const currentNavAfter = getComputedStyle(currentNavLink, "::after");
      expect(currentNavAfter.height).toBe("2px");

      const currentSidebarLink = sidebar.find('a[aria-current="page"]').element;
      const currentSidebarBefore = getComputedStyle(currentSidebarLink, "::before");
      expect(currentSidebarBefore.width).toBe("2px");

      await assertAccessible(fixture.root);
    });
  }

  it("resolves createAppliedEntropy({ linkComponent }), RouterLink auto-detection, and <a> fallback in Navbar and Sidebar", () => {
    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const CustomLink = defineComponent({
      name: "CustomLink",
      props: { to: { type: [String, Object], required: true } },
      setup(props, { slots, attrs }) {
        return () =>
          h(
            "a",
            { ...attrs, "data-custom-link": "yes", href: `#custom:${String(props.to)}` },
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
            { ...attrs, "data-router-link": "yes", href: `#router:${String(props.to)}` },
            slots.default?.(),
          );
      },
    });

    // 1. Explicit createAppliedEntropy({ linkComponent })
    const customNavbar = mount(AeNavbar, {
      props: {
        items: [{ label: "Nodes", to: "/nodes", current: true }],
      },
      global: {
        plugins: [createAppliedEntropy({ linkComponent: CustomLink })],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    expect(customNavbar.find('a[data-custom-link="yes"]').attributes("href")).toBe(
      "#custom:/nodes",
    );
    customNavbar.unmount();

    // 2. Automatic RouterLink detection
    const routerSidebar = mount(AeSidebar, {
      props: {
        items: [{ label: "Clients", to: "/clients", current: true }],
      },
      global: {
        components: { RouterLink: FakeRouterLink },
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    expect(routerSidebar.find('a[data-router-link="yes"]').attributes("href")).toBe(
      "#router:/clients",
    );
    routerSidebar.unmount();

    // 3. Plain <a> fallback with no stray to attribute
    const fallbackSubnav = mount(AeSubnav, {
      props: {
        items: [{ label: "Logs", to: "/logs", current: true }],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    const fallbackLink = fallbackSubnav.find("a");
    expect(fallbackLink.attributes("href")).toBe("/logs");
    expect(fallbackLink.attributes("to")).toBeUndefined();
    fallbackSubnav.unmount();
  });

  it("persists AeAppShell rail under ae-rail:<key>, responds to [ shortcut, and auto-collapses between 861px and 1279px", async () => {
    const fixture = mountFixture(`<div id="shell-host" style="width:1100px"></div>`);
    cleanups.push(fixture.cleanup);

    const widthSpy = vi.spyOn(window, "innerWidth", "get");
    widthSpy.mockReturnValue(1320);

    const wrapper = mount(AeAppShell, {
      props: {
        railKey: "vue-lancache",
        railMode: "auto",
        title: "Severn LAN 12",
      },
      slots: {
        sidebar: () =>
          h(AeSidebar, {
            collapsible: true,
            items: [
              { label: "Overview", icon: "layout-dashboard", href: "#overview", current: true },
              { label: "Nodes", icon: "server", href: "#nodes" },
            ],
          }),
        default: () => h("p", "Dashboard body"),
      },
      attrs: { style: "height:420px" },
      attachTo: fixture.root.querySelector("#shell-host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    // At 1320px: not auto-collapsed
    expect(wrapper.element.hasAttribute("data-rail-auto")).toBe(false);

    // Resize to 1100px: auto-collapses to rail
    widthSpy.mockReturnValue(1100);
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(wrapper.element.hasAttribute("data-rail-auto")).toBe(true);

    // Resize to 1280px: stays open
    widthSpy.mockReturnValue(1280);
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(wrapper.element.hasAttribute("data-rail-auto")).toBe(false);

    // Click collapse toggle persists "on" under ae-rail:vue-lancache
    await wrapper.find(".ae-sidebar__collapse").trigger("click");
    expect(localStorage.getItem("ae-rail:vue-lancache")).toBe("on");
    expect(wrapper.element.getAttribute("data-rail")).toBe("on");

    // "[" key expands back and persists "off"
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "[", bubbles: true }));
    await nextTick();
    expect(localStorage.getItem("ae-rail:vue-lancache")).toBe("off");
    expect(wrapper.element.getAttribute("data-rail")).toBe("off");

    await assertAccessible(fixture.root);
  });
});
