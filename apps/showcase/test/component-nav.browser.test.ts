import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "../src/App.vue";
import {
  COMPONENT_CATEGORIES,
  componentDocs,
  componentNavGroups,
  componentPages,
  toAnchor,
} from "../src/registry/components.js";
import "../src/styles/showcase.css";

const sources = import.meta.glob<string>("../src/pages/components/*.vue", {
  query: "?raw",
  import: "default",
  eager: true,
});

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("ae-theme", "light");
  document.documentElement.dataset.theme = "light";
  window.location.hash = "";
});

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

function mountApp() {
  const fixture = mountFixture(`<div id="app-host"></div>`);
  cleanups.push(fixture.cleanup);
  const wrapper = mount(App, {
    attachTo: fixture.root.querySelector("#app-host")!,
    global: { plugins: [createAppliedEntropy()] },
  });
  cleanups.push(() => wrapper.unmount());
  return { fixture, wrapper };
}

describe("Components navigation", () => {
  it("files every page under a known category and every entry anchor under a real section", () => {
    const allSource = Object.values(sources).join("\n");
    const known = new Set<string>([
      ...[...allSource.matchAll(/<DemoStage[^>]*?\s+title="([^"]+)"/gs)].map((m) =>
        toAnchor(m[1]!),
      ),
      ...[...allSource.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!),
    ]);

    for (const page of componentPages) {
      expect(COMPONENT_CATEGORIES, page.slug).toContain(page.category);
      for (const entry of page.components ?? []) {
        expect(known.has(entry.anchor), `${page.slug} → ${entry.anchor}`).toBe(true);
      }
    }
    expect(componentNavGroups().map((group) => group.name)).not.toContain("Other");
  });

  it("gives every demo exactly one component page with a unique slug", () => {
    const slugs = componentDocs.map((doc) => doc.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const source of Object.values(sources)) {
      const titles = [...source.matchAll(/<DemoStage[^>]*?\s+title="([^"]+)"/gs)].map((m) =>
        toAnchor(m[1]!),
      );
      const page = componentPages.find((p) =>
        p.components?.some((entry) => titles.includes(entry.anchor)),
      );
      if (!page) continue;
      const anchors = page.components!.map((entry) => entry.anchor);
      for (const title of titles) expect(anchors, `${page.slug}: ${title}`).toContain(title);
    }
  });

  it("renders one component per page and redirects old family URLs and aliases", async () => {
    window.location.hash = "#/components/steps-wizard?section=interactive-wizard";
    const { fixture, wrapper } = mountApp();
    await nextTick();
    await nextTick();

    expect(window.location.hash).toBe("#/components/wizard");
    expect(wrapper.find("h1").text()).toBe("Wizard");
    expect(wrapper.findAll(".sc-stage")).toHaveLength(1);
    expect(wrapper.find('.ae-sidebar a[aria-current="page"]').text()).toBe("Wizard");
    expect(wrapper.find(".ae-breadcrumb").text()).toContain("Navigation");
    expect(wrapper.find(".sc-doc__related").text()).toContain("Steps");
    await assertAccessible(fixture.root);

    const filter = wrapper.find("[data-component-filter] input, input[data-component-filter]");
    await filter.setValue("terminal");
    const labels = wrapper.findAll(".ae-sidebar__link").map((link) => link.text());
    expect(labels).toEqual(["Code block and terminal"]);

    for (const [from, to] of [
      ["#/components/lists-stats-timeline", "#/components/list"],
      [
        "#/components/lists-stats-timeline?section=description-lists",
        "#/components/description-list",
      ],
      ["#/components/interactive-wizard", "#/components/wizard"],
    ]) {
      window.location.hash = from!;
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      await nextTick();
      await nextTick();
      expect(window.location.hash).toBe(to);
    }
  });
});
