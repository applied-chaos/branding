import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/diagram";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { initDiagrams, mountDiagram, type AeDiagramData } from "../src/diagram.js";
import * as webRoot from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.lang = "en-GB";
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  delete document.documentElement.dataset.theme;
});

export const networkData: AeDiagramData = {
  groups: [{ id: "vnet", label: "apps", sub: "VXLAN 4012" }],
  nodes: [
    { id: "internet", label: "Internet", icon: "world" },
    { id: "proxy", label: "Edge proxy route", sub: "apps.example", href: "#proxy" },
    {
      id: "gw",
      label: "Gateway",
      sub: "10.40.12.1",
      group: "vnet",
      status: "online",
      emphasis: "current",
    },
    { id: "vm1", label: "web-1", sub: "VM", group: "vnet", href: "#vm1", status: "degraded" },
    { id: "db", label: "postgres", sub: "Database", badge: { tone: "warning", text: "backup" } },
  ],
  edges: [
    { from: "internet", to: "proxy", label: "443/tcp" },
    { from: "proxy", to: "gw" },
    { from: "gw", to: "vm1", label: "http" },
    { from: "vm1", to: "db", tone: "warning", dashed: true },
  ],
};

function figureMarkup(data: unknown): string {
  return `<main><figure class="ae-diagram" data-ae-diagram aria-labelledby="d1-cap">
    <figcaption id="d1-cap" class="ae-diagram__caption">apps network</figcaption>
    <script type="application/json">${JSON.stringify(data)}</script>
  </figure></main>`;
}

async function settled(figure: Element): Promise<void> {
  await vi.waitFor(() => {
    expect(figure.querySelector(".ae-diagram__skeleton")).toBeNull();
  });
}

describe("@applied-entropy/web/diagram", () => {
  it("stays out of the root entrypoint and the IIFE bundle", () => {
    expect("initDiagrams" in webRoot).toBe(false);
    expect("mountDiagram" in webRoot).toBe(false);
  });

  it("renders nodes, links, edges, labels, groups and a text alternative from native markup", async () => {
    const fixture = mountFixture(figureMarkup(networkData));
    cleanups.push(fixture.cleanup);
    const figure = fixture.root.querySelector("figure")!;
    const handle = initDiagrams(fixture.root);
    cleanups.push(() => handle.destroy());

    expect(figure.querySelector('.ae-diagram__skeleton[role="status"]')).not.toBeNull();
    await settled(figure);

    expect(figure.querySelector("figcaption")?.textContent).toBe("apps network");
    expect(figure.querySelector('script[type="application/json"]')).not.toBeNull();

    const nodes = figure.querySelectorAll<HTMLElement>(".ae-diagram__node");
    expect(nodes).toHaveLength(5);
    expect(figure.querySelectorAll("a.ae-diagram__node")).toHaveLength(2);
    expect(figure.querySelector<HTMLAnchorElement>('[data-id="proxy"]')!.getAttribute("href")).toBe(
      "#proxy",
    );
    const internet = figure.querySelector<HTMLElement>('[data-id="internet"]')!;
    expect(internet.tagName).toBe("DIV");
    expect(internet.tabIndex).toBe(-1);
    expect(internet.querySelector(".ae-i.ae-i-world")).not.toBeNull();
    expect(figure.querySelector('[data-id="gw"]')!.classList).toContain(
      "ae-diagram__node--current",
    );
    expect(figure.querySelector('[data-id="vm1"] .ae-status--degraded')).not.toBeNull();
    expect(figure.querySelector('[data-id="db"] .ae-badge--warning')?.textContent).toBe("backup");

    for (const node of nodes) {
      expect(node.getBoundingClientRect().width).toBe(216);
      expect(parseFloat(getComputedStyle(node).fontSize)).toBeGreaterThanOrEqual(13);
    }

    expect(figure.querySelectorAll(".ae-diagram__edge")).toHaveLength(4);
    expect(
      figure.querySelectorAll(".ae-diagram__edge--dashed.ae-diagram__edge--warning"),
    ).toHaveLength(1);
    expect(
      [...figure.querySelectorAll(".ae-diagram__edge-label")].map((el) => el.textContent),
    ).toEqual(["443/tcp", "http"]);
    expect(
      figure.querySelector<HTMLElement>('.ae-diagram__edge-label[data-depth="0"]')?.textContent,
    ).toBe("http");

    const group = figure.querySelector<HTMLElement>(".ae-diagram__group")!.getBoundingClientRect();
    for (const id of ["gw", "vm1"]) {
      const r = figure.querySelector(`[data-id="${id}"]`)!.getBoundingClientRect();
      expect(r.left).toBeGreaterThanOrEqual(group.left);
      expect(r.right).toBeLessThanOrEqual(group.right);
      expect(r.top).toBeGreaterThanOrEqual(group.top);
      expect(r.bottom).toBeLessThanOrEqual(group.bottom);
    }
    expect(figure.querySelector(".ae-diagram__group-label")?.textContent).toBe("appsVXLAN 4012");

    const list = figure.querySelector("ul.ae-visually-hidden")!;
    expect([...list.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
      "Internet → Edge proxy route: 443/tcp",
      "Edge proxy route → Gateway",
      "Gateway → web-1: http",
      "web-1 → postgres",
    ]);

    const viewport = figure.querySelector<HTMLElement>(".ae-diagram__viewport")!;
    expect(viewport.getAttribute("role")).toBe("group");
    expect(viewport.getAttribute("aria-label")).toBe("apps network");
    expect(viewport.tabIndex).toBe(0);

    await assertAccessible(fixture.root);
  });

  it("dims everything but a hovered or focused node's neighbourhood, and restores on leave", async () => {
    const fixture = mountFixture(figureMarkup(networkData));
    cleanups.push(fixture.cleanup);
    const figure = fixture.root.querySelector("figure")!;
    const handle = initDiagrams(fixture.root);
    cleanups.push(() => handle.destroy());
    await settled(figure);

    const canvas = figure.querySelector<HTMLElement>(".ae-diagram__canvas")!;
    const opacity = (sel: string) => getComputedStyle(figure.querySelector(sel)!).opacity;
    const gw = figure.querySelector<HTMLElement>('[data-id="gw"]')!;

    gw.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    expect(canvas.dataset.focus).toBe("gw");
    await vi.waitFor(() => expect(opacity('[data-id="internet"]')).toBe("0.25"));
    expect(opacity('[data-id="gw"]')).toBe("1");
    expect(opacity('[data-id="proxy"]')).toBe("1");
    expect(opacity('[data-id="vm1"]')).toBe("1");
    expect(opacity('.ae-diagram__edge[data-edge^="gw->vm1"]')).toBe("1");
    expect(opacity('.ae-diagram__edge[data-edge^="internet->proxy"]')).toBe("0.25");
    expect(opacity('.ae-diagram__edge-label[data-edge^="internet->proxy"]')).toBe("0.25");

    canvas.dispatchEvent(new PointerEvent("pointerleave"));
    expect(canvas.dataset.focus).toBeUndefined();
    await vi.waitFor(() => expect(opacity('[data-id="internet"]')).toBe("1"));

    const vm1 = figure.querySelector<HTMLAnchorElement>('[data-id="vm1"]')!;
    vm1.focus();
    expect(canvas.dataset.focus).toBe("vm1");
    expect(figure.querySelector('[data-id="db"]')!.hasAttribute("data-related")).toBe(true);
    expect(figure.querySelector('[data-id="internet"]')!.hasAttribute("data-related")).toBe(false);
    const probe = document.createElement("div");
    probe.style.color = "var(--ae-focus)";
    fixture.root.append(probe);
    expect(getComputedStyle(vm1).outlineColor).toBe(getComputedStyle(probe).color);
    vm1.blur();
    expect(canvas.dataset.focus).toBeUndefined();
  });

  it("scrolls inside the figure instead of shrinking when the container is narrow", async () => {
    await page.viewport(420, 800);
    cleanups.push(() => void page.viewport(1280, 800));
    const fixture = mountFixture(figureMarkup(networkData));
    cleanups.push(fixture.cleanup);
    const figure = fixture.root.querySelector("figure")!;
    const handle = initDiagrams(fixture.root);
    cleanups.push(() => handle.destroy());
    await settled(figure);

    const viewport = figure.querySelector<HTMLElement>(".ae-diagram__viewport")!;
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth);
    expect(figure.getBoundingClientRect().width).toBeLessThanOrEqual(420);
    expect(figure.querySelector(".ae-diagram__node")!.getBoundingClientRect().width).toBe(216);
    await assertAccessible(fixture.root);
  });

  it("shows empty, invalid-reference and invalid-JSON states", async () => {
    const fixture = mountFixture(`<main>
      <figure class="ae-diagram" id="empty"><figcaption>empty</figcaption></figure>
      <figure class="ae-diagram" id="bad"><figcaption>bad</figcaption></figure>
      <figure class="ae-diagram" data-ae-diagram id="json"><figcaption>json</figcaption><script type="application/json">{nope</script></figure>
    </main>`);
    cleanups.push(fixture.cleanup);
    const empty = mountDiagram(fixture.root.querySelector("#empty")!, { nodes: [] });
    const bad = mountDiagram(fixture.root.querySelector("#bad")!, {
      nodes: [{ id: "a", label: "A" }],
      edges: [{ from: "a", to: "ghost" }],
    });
    const json = initDiagrams(fixture.root.querySelector("#json")!);
    cleanups.push(() => [empty, bad, json].forEach((h) => h.destroy()));

    expect(fixture.root.querySelector("#empty .ae-empty__title")?.textContent).toBe(
      "Nothing to show",
    );
    await vi.waitFor(() =>
      expect(
        fixture.root.querySelector('#bad .ae-alert--danger[role="alert"]')?.textContent,
      ).toContain('unknown id "ghost"'),
    );
    expect(fixture.root.querySelector("#json .ae-alert")?.textContent).toContain("not valid JSON");
    await assertAccessible(fixture.root);
  });

  it("keeps tokens readable in the dark theme", async () => {
    document.documentElement.dataset.theme = "dark";
    const fixture = mountFixture(figureMarkup(networkData));
    cleanups.push(fixture.cleanup);
    const figure = fixture.root.querySelector("figure")!;
    const handle = initDiagrams(fixture.root);
    cleanups.push(() => handle.destroy());
    await settled(figure);

    const probe = document.createElement("div");
    fixture.root.append(probe);
    const token = (name: string) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    const node = figure.querySelector<HTMLElement>('[data-id="internet"]')!;
    expect(getComputedStyle(node).backgroundColor).toBe(token("--ae-panel"));
    expect(getComputedStyle(node).color).toBe(token("--ae-fg"));
    expect(getComputedStyle(figure.querySelector(".ae-diagram__group")!).backgroundColor).toBe(
      token("--ae-panel-sunken"),
    );
    expect(getComputedStyle(figure.querySelector(".ae-diagram__line")!).stroke).toBe(
      token("--ae-muted"),
    );
    await assertAccessible(fixture.root);
  });
});
