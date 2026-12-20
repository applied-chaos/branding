import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/diagram";
import { mountDiagram } from "@applied-entropy/web/diagram";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeDiagram, type AeDiagramProps } from "../src/diagram.js";
import * as vueRoot from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.lang = "en-GB";
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  delete document.documentElement.dataset.theme;
});

const props: AeDiagramProps = {
  caption: "nextcloud dependencies",
  groups: [{ id: "host", label: "docker-1", sub: "Docker host" }],
  nodes: [
    { id: "stack", label: "nextcloud", sub: "Stack", icon: "package", emphasis: "current" },
    {
      id: "vm",
      label: "docker-1",
      sub: "VM",
      icon: "server",
      group: "host",
      status: "online",
      href: "#vm",
    },
    {
      id: "vol",
      label: "nextcloud-data",
      sub: "Volume",
      group: "host",
      badge: { tone: "warning", text: "92%" },
    },
    { id: "db", label: "postgres", sub: "Database", icon: "database", status: "degraded" },
  ],
  edges: [
    { from: "stack", to: "vm", label: "runs on" },
    { from: "vm", to: "vol", label: "mounts" },
    { from: "stack", to: "db", tone: "danger", dashed: true },
  ],
};

async function settledVue(el: Element): Promise<void> {
  await vi.waitFor(() => expect(el.querySelector(".ae-diagram__node")).not.toBeNull());
}

describe("@applied-entropy/vue/diagram", () => {
  it("stays out of the root entrypoint", () => {
    expect("AeDiagram" in vueRoot).toBe(false);
  });

  for (const theme of ["light", "dark"] as const) {
    it(`matches the native render in the ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`<main>
        <figure class="ae-diagram" id="native" aria-labelledby="native-cap">
          <figcaption id="native-cap" class="ae-diagram__caption">nextcloud dependencies</figcaption>
        </figure>
        <div id="vue-host"></div>
      </main>`);
      cleanups.push(fixture.cleanup);
      const nativeFigure = fixture.root.querySelector<HTMLElement>("#native")!;
      const handle = mountDiagram(nativeFigure, props);
      cleanups.push(() => handle.destroy());
      const wrapper = mount(AeDiagram, {
        attachTo: fixture.root.querySelector("#vue-host")!,
        props,
      });
      cleanups.push(() => wrapper.unmount());
      const vueFigure = wrapper.element as HTMLElement;
      await settledVue(nativeFigure);
      await settledVue(vueFigure);
      await nextTick();

      assertVisualParity(nativeFigure, vueFigure);
      for (const sel of [
        "figcaption",
        ".ae-diagram__viewport",
        ".ae-diagram__canvas",
        ".ae-diagram__group",
        ".ae-diagram__group-label",
        ".ae-diagram__edge-label",
        '[data-id="stack"]',
        '[data-id="vm"]',
        '[data-id="vol"] .ae-badge',
        '[data-id="db"] .ae-status',
        ".ae-diagram__sub",
      ]) {
        assertVisualParity(nativeFigure.querySelector(sel)!, vueFigure.querySelector(sel)!);
      }

      const shape = (root: Element) => ({
        nodes: [...root.querySelectorAll<HTMLElement>(".ae-diagram__node")].map((n) => [
          n.tagName,
          n.dataset.id,
          n.className,
          n.style.left,
          n.style.top,
        ]),
        edges: [...root.querySelectorAll(".ae-diagram__edge")].map((g) => [
          g.getAttribute("class"),
          g.querySelector(".ae-diagram__line")!.getAttribute("d"),
        ]),
        labels: [...root.querySelectorAll(".ae-diagram__edge-label")].map((l) => l.textContent),
        list: [...root.querySelectorAll("ul.ae-visually-hidden li")].map((l) => l.textContent),
        viewport: root.querySelector(".ae-diagram__viewport")!.getAttribute("aria-label"),
      });
      expect(shape(vueFigure)).toEqual(shape(nativeFigure));
      expect(vueFigure.querySelector('a[data-id="vm"]')?.getAttribute("href")).toBe("#vm");
      expect(vueFigure.querySelector('div[data-id="stack"]')).not.toBeNull();

      await assertAccessible(fixture.root);
    });
  }

  it("emits node-click, dims on hover, renders router links for `to`, and shows empty/error states", async () => {
    const RouterLink = defineComponent({
      props: { to: { type: String, required: true } },
      setup:
        (p, { slots }) =>
        () =>
          h("a", { href: `#router${p.to}`, "data-router-link": "" }, slots.default?.()),
    });
    const fixture = mountFixture(`<main><div id="vue-host"></div></main>`);
    cleanups.push(fixture.cleanup);
    const wrapper = mount(AeDiagram, {
      attachTo: fixture.root.querySelector("#vue-host")!,
      props: {
        ...props,
        nodes: props.nodes!.map((n) => (n.id === "db" ? { ...n, to: "/databases/postgres" } : n)),
      },
      global: { components: { RouterLink } },
    });
    cleanups.push(() => wrapper.unmount());
    await settledVue(wrapper.element);

    const db = wrapper.find('[data-id="db"]');
    expect(db.attributes("data-router-link")).toBe("");
    expect(db.attributes("href")).toBe("#router/databases/postgres");

    await wrapper.find('[data-id="stack"]').trigger("click");
    expect(wrapper.emitted("node-click")?.[0]?.[0]).toMatchObject({ id: "stack" });

    await wrapper.find('[data-id="vm"]').trigger("pointerover");
    const canvas = wrapper.find(".ae-diagram__canvas");
    expect(canvas.attributes("data-focus")).toBe("vm");
    expect(wrapper.find('[data-id="vol"]').attributes("data-related")).toBe("");
    expect(wrapper.find('[data-id="db"]').attributes("data-related")).toBeUndefined();
    await canvas.trigger("pointerleave");
    expect(canvas.attributes("data-focus")).toBeUndefined();

    await wrapper.setProps({ nodes: [] });
    expect(wrapper.find(".ae-empty__title").text()).toBe("Nothing to show");

    await wrapper.setProps({
      nodes: [{ id: "a", label: "A" }],
      edges: [{ from: "a", to: "ghost" }],
      groups: [],
    });
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').text()).toContain("ghost"));
    await assertAccessible(fixture.root);
  });
});
