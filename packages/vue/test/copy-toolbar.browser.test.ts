import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeButton, AeCopyButton, AeToolbar } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

describe("AeCopyButton and AeToolbar", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-copy">
            <button class="ae-btn ae-btn--ghost ae-copy" type="button">
              <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i>Copy command</span>
              <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i>Copied</span>
            </button>
          </div>
          <div id="vue-copy"></div>

          <div id="native-copy-icon">
            <button class="ae-btn ae-btn--ghost ae-btn--icon ae-copy" type="button" aria-label="Copy IP">
              <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
              <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
            </button>
          </div>
          <div id="vue-copy-icon"></div>

          <div id="native-toolbar">
            <div class="ae-toolbar" role="group" aria-label="Log actions">
              <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Refresh"><i class="ae-i ae-i-refresh" aria-hidden="true"></i></button>
              <span class="ae-toolbar__sep" role="separator"></span>
              <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button">Clear</button>
            </div>
          </div>
          <div id="vue-toolbar"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const copyWrapper = mount(AeCopyButton, {
        props: { value: "docker pull test", label: "Copy command" },
        attachTo: fixture.root.querySelector("#vue-copy")!,
      });
      const iconCopyWrapper = mount(AeCopyButton, {
        props: { value: "10.20.0.14", iconOnly: true, label: "Copy IP" },
        attachTo: fixture.root.querySelector("#vue-copy-icon")!,
      });
      const toolbarWrapper = mount(AeToolbar, {
        props: { label: "Log actions" },
        slots: {
          default: () => [
            h(AeButton, {
              variant: "quiet",
              size: "sm",
              icon: "refresh",
              iconOnly: true,
              "aria-label": "Refresh",
            }),
            h("span", { class: "ae-toolbar__sep", role: "separator" }),
            h(AeButton, { variant: "ghost", size: "sm" }, () => "Clear"),
          ],
        },
        attachTo: fixture.root.querySelector("#vue-toolbar")!,
      });

      cleanups.push(() => {
        copyWrapper.unmount();
        iconCopyWrapper.unmount();
        toolbarWrapper.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-copy .ae-copy")!, copyWrapper.element);
      assertVisualParity(
        fixture.root.querySelector("#native-copy-icon .ae-copy")!,
        iconCopyWrapper.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-toolbar .ae-toolbar")!,
        toolbarWrapper.element,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("copies text, shows temporary confirmation feedback, announces politely, and resets", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const written: string[] = [];
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(async (text) => {
      written.push(text);
    });

    const wrapper = mount(AeCopyButton, {
      props: {
        value: "10.20.0.14",
        label: "Copy IP",
        copiedLabel: "Copied",
        timeout: 80,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    await wrapper.find("button").trigger("click");
    await nextTick();
    await new Promise((r) => setTimeout(r, 15));

    expect(written).toEqual(["10.20.0.14"]);
    expect(wrapper.emitted("copy")).toEqual([["10.20.0.14"]]);
    expect(wrapper.find("button").attributes("data-copied")).toBe("");
    expect(wrapper.find('[aria-live="polite"]').text()).toContain("Copied");

    await assertAccessible(fixture.root);

    await new Promise((r) => setTimeout(r, 100));
    await nextTick();
    expect(wrapper.find("button").attributes("data-copied")).toBeUndefined();
  });

  it("supports roving focus in AeToolbar when rovingFocus is enabled", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeToolbar, {
      props: { label: "Formatting", rovingFocus: true },
      slots: {
        default: () => [
          h(AeButton, {
            id: "tb-1",
            variant: "quiet",
            size: "sm",
            icon: "bold",
            iconOnly: true,
            "aria-label": "Bold",
          }),
          h(AeButton, {
            id: "tb-2",
            variant: "quiet",
            size: "sm",
            icon: "italic",
            iconOnly: true,
            disabled: true,
            "aria-label": "Italic",
          }),
          h(AeButton, {
            id: "tb-3",
            variant: "quiet",
            size: "sm",
            icon: "code",
            iconOnly: true,
            "aria-label": "Code",
          }),
        ],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.attributes("role")).toBe("toolbar");
    const b1 = fixture.root.querySelector<HTMLButtonElement>("#tb-1")!;
    const b3 = fixture.root.querySelector<HTMLButtonElement>("#tb-3")!;
    expect(b1.tabIndex).toBe(0);
    expect(b3.tabIndex).toBe(-1);

    b1.focus();
    b1.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.activeElement).toBe(b3);
    expect(b3.tabIndex).toBe(0);
    expect(b1.tabIndex).toBe(-1);

    await assertAccessible(fixture.root);
  });
});
