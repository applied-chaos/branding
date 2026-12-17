import "@applied-entropy/styles/all.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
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

function mountShowcase(hash: string, width = 1280) {
  window.location.hash = hash;
  const fixture = mountFixture(`<div id="app-host" style="width: ${width}px;"></div>`);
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

async function waitForImages(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll<HTMLImageElement>("img")).filter((img) => {
    const style = getComputedStyle(img);
    return style.display !== "none" && style.visibility !== "hidden";
  });
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const done = () => {
            img.removeEventListener("load", done);
            img.removeEventListener("error", done);
            resolve();
          };
          img.addEventListener("load", done);
          img.addEventListener("error", done);
        }),
    ),
  );
  for (const img of images) {
    expect(img.complete, `Image not complete: ${img.src}`).toBe(true);
    expect(img.naturalWidth, `Broken image (naturalWidth=0): ${img.src}`).toBeGreaterThan(0);
  }
}

async function waitForTransitions(): Promise<void> {
  const finite = document.getAnimations().filter((anim) => {
    const timing = anim.effect?.getComputedTiming();
    return timing && timing.iterations !== Infinity;
  });
  if (finite.length > 0) {
    await Promise.race([
      Promise.allSettled(finite.map((anim) => anim.finished)),
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]);
  }
}

interface ExampleSpec {
  slug: string;
  expectedHeading: string;
  expectedText: string;
}

const ACCOUNT_EXAMPLES: readonly ExampleSpec[] = [
  {
    slug: "sign-in",
    expectedHeading: "Sign in",
    expectedText: "Admin console for the event captive portal.",
  },
  {
    slug: "sign-in-cover",
    expectedHeading: "Welcome back",
    expectedText: "Making something useful out of chaos.",
  },
  {
    slug: "sign-up",
    expectedHeading: "Create your account",
    expectedText: "Use 12 or more characters.",
  },
  {
    slug: "forgot-password",
    expectedHeading: "Forgotten your password?",
    expectedText: "Send reset link",
  },
  {
    slug: "reset-password",
    expectedHeading: "Choose a new password",
    expectedText: "Set new password",
  },
  {
    slug: "verify",
    expectedHeading: "Check your authenticator",
    expectedText: "Verification code",
  },
  {
    slug: "lock-screen",
    expectedHeading: "Sam Okafor",
    expectedText: "Locked after 15 minutes idle.",
  },
];

const MARKETING_AND_ERROR_EXAMPLES: readonly ExampleSpec[] = [
  { slug: "pricing", expectedHeading: "Hosted lancache", expectedText: "Illustrative pricing." },
  {
    slug: "not-found",
    expectedHeading: "This page wandered off.",
    expectedText: "Back to the start",
  },
  {
    slug: "server-error",
    expectedHeading: "We broke something.",
    expectedText: "INC-20261213-7F3A",
  },
  { slug: "maintenance", expectedHeading: "Back in a bit.", expectedText: "Expected end" },
];

const APP_EXAMPLES_BATCH_1: readonly ExampleSpec[] = [
  { slug: "dashboard", expectedHeading: "Severn LAN 12", expectedText: "Cache hit rate" },
  {
    slug: "settings",
    expectedHeading: "Settings",
    expectedText: "How this event's cache behaves.",
  },
  { slug: "profile", expectedHeading: "Jess Smith", expectedText: "Runs 4 events" },
  { slug: "search", expectedHeading: "Search", expectedText: "steam-deck-14" },
  { slug: "empty", expectedHeading: "Severn LAN 13", expectedText: "No cache nodes yet" },
];

const APP_EXAMPLES_BATCH_2: readonly ExampleSpec[] = [
  { slug: "logs", expectedHeading: "Logs", expectedText: "lan-cache-02" },
  { slug: "tasks", expectedHeading: "Setup board", expectedText: "Confirm catering numbers" },
  { slug: "calendar", expectedHeading: "Calendar", expectedText: "Venue walkthrough" },
  { slug: "chat", expectedHeading: "Inbox", expectedText: "Marcus Webb" },
  { slug: "files", expectedHeading: "Files", expectedText: "nginx.conf" },
];

const APP_EXAMPLES_BATCH_3: readonly ExampleSpec[] = [
  { slug: "gallery", expectedHeading: "Photos", expectedText: "Placeholder 01" },
  { slug: "music", expectedHeading: "Saturday night", expectedText: "Static Between Stations" },
  {
    slug: "status",
    expectedHeading: "Applied Entropy status",
    expectedText: "Some systems degraded",
  },
  { slug: "invoice", expectedHeading: "Invoice", expectedText: "INV-2026-0147" },
  {
    slug: "onboarding",
    expectedHeading: "Set up your first lancache node",
    expectedText: "Hardware",
  },
];

const ALL_IMPLEMENTED_EXAMPLES: readonly ExampleSpec[] = [
  ...APP_EXAMPLES_BATCH_1,
  ...APP_EXAMPLES_BATCH_2,
  ...APP_EXAMPLES_BATCH_3,
  ...ACCOUNT_EXAMPLES,
  ...MARKETING_AND_ERROR_EXAMPLES,
];

describe("Showcase full-page web examples", () => {
  it("lists all registered full-page web examples on #/examples", async () => {
    const { fixture, wrapper, errorSpy } = mountShowcase("#/examples");
    await nextTick();

    for (const ex of ALL_IMPLEMENTED_EXAMPLES) {
      const link = wrapper.find(`a[href="#/examples/${ex.slug}"]`);
      expect(link.exists(), `Missing example link for ${ex.slug}`).toBe(true);
    }

    expect(errorSpy).not.toHaveBeenCalled();
    await assertAccessible(fixture.root);
  });

  for (const ex of ALL_IMPLEMENTED_EXAMPLES) {
    it(`renders ${ex.slug} in full-page mode cleanly in light and dark themes`, async () => {
      const { fixture, wrapper, errorSpy } = mountShowcase(`#/examples/${ex.slug}`);
      await nextTick();

      expect(wrapper.find("[data-example-fullpage]").exists()).toBe(true);
      expect(wrapper.find("h1").text()).toContain(ex.expectedHeading);
      expect(wrapper.text()).toContain(ex.expectedText);

      // Exactly one top-level <main> landmark and zero nested <main> landmarks.
      const mains = fixture.root.querySelectorAll("main");
      expect(mains.length).toBe(1);
      expect(fixture.root.querySelector("main main")).toBeNull();

      // Zero legacy root CSS/JS/asset references.
      const html = fixture.root.innerHTML;
      expect(html).not.toContain("css/applied-entropy.css");
      expect(html).not.toContain("js/ae.js");
      expect(html).not.toContain("../../assets/");

      await waitForImages(fixture.root);
      await assertAccessible(fixture.root);

      // Switch to dark theme via Showcase preview bar and wait for CSS transitions to settle.
      const themeToggle = wrapper.find("[data-shell-theme-toggle]");
      expect(themeToggle.exists()).toBe(true);
      await themeToggle.trigger("click");
      await nextTick();
      expect(document.documentElement.dataset.theme).toBe("dark");
      await waitForTransitions();

      await waitForImages(fixture.root);
      await assertAccessible(fixture.root);
      expect(errorSpy).not.toHaveBeenCalled();
    });
  }

  it("supports collapsible sidebar rail toggle and responsive auto-collapse on sidebar apps", async () => {
    await page.viewport(1440, 900);
    const { fixture, wrapper, errorSpy } = mountShowcase("#/examples/dashboard", 1440);
    await nextTick();

    const appEl = fixture.root.querySelector<HTMLElement>(".ae-app");
    expect(appEl).not.toBeNull();
    expect(appEl?.classList.contains("ae-app--rail-auto")).toBe(true);

    const collapseBtn = wrapper.find(".ae-sidebar__collapse");
    expect(collapseBtn.exists()).toBe(true);
    expect(appEl?.dataset.rail).toBeUndefined();

    await collapseBtn.trigger("click");
    await nextTick();
    expect(appEl?.dataset.rail).toBe("on");
    expect(localStorage.getItem("ae-rail:lancache")).toBe("on");

    await collapseBtn.trigger("click");
    await nextTick();
    expect(appEl?.dataset.rail).toBe("off");

    // Clear saved preference and verify narrow desktop viewport (1024px) auto-collapses the rail.
    localStorage.removeItem("ae-rail:lancache");
    await page.viewport(1024, 800);
    const narrowRun = mountShowcase("#/examples/dashboard", 1024);
    await nextTick();
    const narrowApp = narrowRun.fixture.root.querySelector<HTMLElement>(".ae-app");
    expect(narrowApp?.hasAttribute("data-rail-auto")).toBe(true);

    expect(errorSpy).not.toHaveBeenCalled();
    expect(narrowRun.errorSpy).not.toHaveBeenCalled();
    await page.viewport(1280, 800);
  });

  it("verifies live interactive flows across search, sign-in, status and settings", async () => {
    // 1. Search empty-state preview toggle.
    const searchRun = mountShowcase("#/examples/search");
    await nextTick();
    expect(searchRun.wrapper.text()).toContain("steam-deck-14");
    await searchRun.wrapper.find("[data-preview-empty]").trigger("click");
    await nextTick();
    expect(searchRun.wrapper.text()).toContain("No results for");
    expect(searchRun.errorSpy).not.toHaveBeenCalled();

    // 2. Sign-in error preview toggle.
    const signInRun = mountShowcase("#/examples/sign-in");
    await nextTick();
    expect(signInRun.wrapper.find(".ae-alert--danger").exists()).toBe(false);
    await signInRun.wrapper.find("[data-signin-error-toggle]").trigger("click");
    await nextTick();
    expect(signInRun.wrapper.find(".ae-alert--danger").exists()).toBe(true);
    expect(signInRun.errorSpy).not.toHaveBeenCalled();

    // 3. Status scenario switcher (degraded -> major outage -> all operational).
    const statusRun = mountShowcase("#/examples/status");
    await nextTick();
    expect(statusRun.wrapper.text()).toContain("Some systems degraded");
    const majorRadio = statusRun.wrapper.find('input[type="radio"][value="major"]');
    expect(majorRadio.exists()).toBe(true);
    await majorRadio.setValue(true);
    await nextTick();
    expect(statusRun.wrapper.text()).toContain("Wi-Fi sign-in unavailable");
    expect(statusRun.errorSpy).not.toHaveBeenCalled();

    // 4. Settings dirty form triggers AeSaveBar.
    const settingsRun = mountShowcase("#/examples/settings");
    await nextTick();
    const savebar = settingsRun.fixture.root.querySelector<HTMLElement>(".ae-savebar");
    expect(savebar?.hidden).toBe(true);
    const nameInput = settingsRun.wrapper.find('input[name="name"]');
    await nameInput.setValue("Severn LAN 13");
    await nextTick();
    expect(savebar?.hidden).toBe(false);
    expect(settingsRun.errorSpy).not.toHaveBeenCalled();
  });
});
