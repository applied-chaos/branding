import "@applied-entropy/styles";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { useTheme } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/vue useTheme()", () => {
  it("reads initial theme, toggles reactively, and persists to localStorage", async () => {
    localStorage.setItem("ae-theme", "light");

    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const ThemeButton = defineComponent({
      name: "ThemeButton",
      setup() {
        const { theme, isDark, toggleTheme } = useTheme();
        return () =>
          h(
            "button",
            {
              type: "button",
              "aria-pressed": String(isDark.value),
              onClick: () => toggleTheme(),
            },
            `Theme: ${theme.value}`,
          );
      },
    });

    const wrapper = mount(ThemeButton, {
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.text()).toBe("Theme: light");
    expect(wrapper.attributes("aria-pressed")).toBe("false");
    expect(document.documentElement.dataset.theme).toBe("light");

    await wrapper.trigger("click");
    expect(wrapper.text()).toBe("Theme: dark");
    expect(wrapper.attributes("aria-pressed")).toBe("true");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("ae-theme")).toBe("dark");

    await assertAccessible(fixture.root);
  });

  it("supports configurable storageKey and resetTheme()", async () => {
    const Consumer = defineComponent({
      name: "CustomKeyConsumer",
      setup() {
        const api = useTheme({ storageKey: "studio-theme" });
        return { api };
      },
      render() {
        return h("span", this.api.theme.value);
      },
    });

    const wrapper = mount(Consumer);
    cleanups.push(() => wrapper.unmount());

    wrapper.vm.api.setTheme("dark");
    await nextTick();
    expect(wrapper.text()).toBe("dark");
    expect(localStorage.getItem("studio-theme")).toBe("dark");
    expect(localStorage.getItem("ae-theme")).toBeNull();
    expect(document.documentElement.dataset.theme).toBe("dark");

    wrapper.vm.api.resetTheme();
    await nextTick();
    const expected = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    expect(localStorage.getItem("studio-theme")).toBeNull();
    expect(wrapper.text()).toBe(expected);
  });

  it("syncs reactively when documentElement data-theme changes externally", async () => {
    const Consumer = defineComponent({
      name: "ExternalSyncConsumer",
      setup() {
        const { theme } = useTheme();
        return () => h("span", theme.value);
      },
    });

    const wrapper = mount(Consumer);
    cleanups.push(() => wrapper.unmount());

    document.documentElement.dataset.theme = "dark";
    await Promise.resolve();
    await nextTick();
    expect(wrapper.text()).toBe("dark");

    document.documentElement.dataset.theme = "light";
    await Promise.resolve();
    await nextTick();
    expect(wrapper.text()).toBe("light");
  });
});
