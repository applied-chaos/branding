import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { h } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeIcon, AeKbd } from "../src/index.js";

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

describe("AeIcon and AeKbd", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-icon">
            <i class="ae-i ae-i-flask ae-i--lg" aria-hidden="true"></i>
          </div>
          <div id="vue-icon"></div>
          <div id="native-kbd">
            <kbd class="ae-kbd-combo"><kbd>Ctrl</kbd>+<kbd>K</kbd></kbd>
          </div>
          <div id="vue-kbd"></div>
          <div id="native-single-kbd">
            <kbd class="ae-kbd">Esc</kbd>
          </div>
          <div id="vue-single-kbd"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const iconWrapper = mount(AeIcon, {
        props: { name: "flask", size: "lg" },
        attachTo: fixture.root.querySelector("#vue-icon")!,
      });
      const kbdWrapper = mount(AeKbd, {
        props: { keys: ["Ctrl", "K"] },
        attachTo: fixture.root.querySelector("#vue-kbd")!,
      });
      const singleKbdWrapper = mount(AeKbd, {
        slots: { default: () => "Esc" },
        attachTo: fixture.root.querySelector("#vue-single-kbd")!,
      });
      cleanups.push(() => {
        iconWrapper.unmount();
        kbdWrapper.unmount();
        singleKbdWrapper.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-icon .ae-i")!, iconWrapper.element);
      assertVisualParity(
        fixture.root.querySelector("#native-kbd .ae-kbd-combo")!,
        kbdWrapper.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-single-kbd .ae-kbd")!,
        singleKbdWrapper.element,
      );
      await assertAccessible(fixture.root);
    });
  }

  it("supports accessible label and custom SVG escape hatch on AeIcon, and icon keys on AeKbd", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const labelled = mount(AeIcon, {
      props: { name: "shield-check", label: "Verified" },
      attachTo: fixture.root.querySelector("#host")!,
    });
    const custom = mount(AeIcon, {
      props: { size: "sm", label: "Custom mark" },
      slots: {
        default: () => h("svg", { viewBox: "0 0 16 16" }, [h("circle", { cx: 8, cy: 8, r: 6 })]),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    const cmdKbd = mount(AeKbd, {
      props: { keys: [{ label: "Command", icon: "command" }, "K"] },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => {
      labelled.unmount();
      custom.unmount();
      cmdKbd.unmount();
    });

    expect(labelled.attributes("role")).toBe("img");
    expect(labelled.attributes("aria-label")).toBe("Verified");
    expect(labelled.attributes("aria-hidden")).toBeUndefined();

    expect(custom.classes()).toContain("ae-i--custom");
    expect(custom.find("svg").exists()).toBe(true);

    expect(cmdKbd.find(".ae-i-command").exists()).toBe(true);
    expect(cmdKbd.text()).toContain("Command");
    expect(cmdKbd.text()).toContain("K");

    await assertAccessible(fixture.root);
  });
});
