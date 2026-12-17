import "@applied-entropy/styles/all.css";
import "@applied-entropy/tv/styles.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import App from "../src/App.vue";
import "../src/styles/showcase.css";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("ae-theme", "light");
  document.documentElement.dataset.theme = "light";
  window.location.hash = "";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.location.hash = "";
});

function mountShowcase(hash: string) {
  window.location.hash = hash;
  const fixture = mountFixture(`<div id="app-host" style="width: 1280px;"></div>`);
  cleanups.push(fixture.cleanup);

  const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  cleanups.push(() => errorSpy.mockRestore());

  const wrapper = mount(App, {
    attachTo: fixture.root.querySelector("#app-host")!,
    global: {
      plugins: [createAppliedEntropy()],
    },
  });
  cleanups.push(() => wrapper.unmount());

  return { fixture, wrapper, errorSpy };
}

describe("Showcase TV (10-foot) reference and 5 screen examples", () => {
  it("renders the TV (10-foot) reference page with scaled stages, zero console errors, and axe compliance", async () => {
    const { fixture, wrapper, errorSpy } = mountShowcase("#/components/tv");
    await nextTick();

    expect(wrapper.find("h1").text()).toBe("TV (10-foot)");
    expect(wrapper.text()).toContain("Stage, safe area and chrome");
    expect(wrapper.text()).toContain("Cross bar");
    expect(wrapper.text()).toContain("Single-purpose shell, shelves and drawer");
    expect(wrapper.text()).toContain("Sign-in");
    expect(wrapper.text()).toContain("Browse hero and details");

    const stages = fixture.root.querySelectorAll<HTMLElement>(".ae-tv-stage[data-ae-tv-fit]");
    expect(stages.length).toBeGreaterThanOrEqual(10);
    for (const s of stages) {
      expect(s.dataset.aeInit).toBe("1");
      expect(s.style.transform).toMatch(/^scale\(/);
    }

    // Never reference legacy root css/ or js/ files.
    expect(fixture.root.innerHTML).not.toContain("css/applied-entropy-tv.css");
    expect(fixture.root.innerHTML).not.toContain("js/ae-tv.js");
    expect(errorSpy).not.toHaveBeenCalled();

    await assertAccessible(fixture.root);
  });

  it("lists all 5 TV screen examples on #/examples and links to them cleanly", async () => {
    const { fixture, wrapper, errorSpy } = mountShowcase("#/examples");
    await nextTick();

    for (const slug of ["tv-menu", "tv-sign-in", "tv-music", "tv-video", "tv-browse"]) {
      const link = wrapper.find(`a[href="#/examples/${slug}"]`);
      expect(link.exists(), `Missing example link for ${slug}`).toBe(true);
    }
    expect(errorSpy).not.toHaveBeenCalled();
    await assertAccessible(fixture.root);
  });

  const tvExamples = [
    { slug: "tv-menu", expectedText: "Music", interactiveSelector: '[data-tv-shell="single"]' },
    {
      slug: "tv-sign-in",
      expectedText: "Sign in",
      interactiveSelector: '[data-tv-state="expired"]',
    },
    {
      slug: "tv-music",
      expectedText: "Midnight Static",
      interactiveSelector: "[data-tv-ambient-toggle]",
    },
    {
      slug: "tv-video",
      expectedText: "The Long Tail",
      interactiveSelector: "[data-tv-credits-btn]",
    },
    {
      slug: "tv-browse",
      expectedText: "Overview",
      interactiveSelector: '[data-tv-view="library"]',
    },
  ] as const;

  for (const ex of tvExamples) {
    it(`renders ${ex.slug} cleanly in Showcase with scaled 1920x1080 stage, interactivity, and axe compliance`, async () => {
      const { fixture, wrapper, errorSpy } = mountShowcase(`#/examples/${ex.slug}`);
      await nextTick();

      expect(wrapper.text()).toContain(ex.expectedText);

      const stageEl = fixture.root.querySelector<HTMLElement>(".ae-tv-stage[data-ae-tv-fit]");
      expect(stageEl).not.toBeNull();
      expect(stageEl?.dataset.aeInit).toBe("1");
      expect(stageEl?.style.transform).toMatch(/^scale\(/);

      const control = wrapper.find(ex.interactiveSelector);
      expect(control.exists()).toBe(true);
      await control.trigger("click");
      await nextTick();

      expect(errorSpy).not.toHaveBeenCalled();
      await assertAccessible(fixture.root);
    });
  }
});
