import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createCopyButton,
  createPressGroup,
  createTag,
  createToggleButton,
  createToolbar,
  init,
  observe,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  document.querySelectorAll("[data-ae-live-region]").forEach((el) => el.remove());
});

describe("Native Helpers: buttons, press groups, copy, tags, and toolbar", () => {
  it("toggles aria-pressed declaratively and exclusively inside data-ae-press-group", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="solo" class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="false">
          Notify me
        </button>
        <div class="ae-btn-group" role="group" aria-label="Range" data-ae-press-group>
          <button id="g1" class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="true">Day</button>
          <button id="g2" class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="false">Week</button>
          <button id="g3" class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="false" disabled>Month</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    // Double init must remain idempotent (no double-flipping back to original state).
    const h1 = init(fixture.root);
    const h2 = init(fixture.root);
    cleanups.push(() => {
      h1.destroy();
      h2.destroy();
    });

    const solo = fixture.root.querySelector<HTMLButtonElement>("#solo")!;
    const g1 = fixture.root.querySelector<HTMLButtonElement>("#g1")!;
    const g2 = fixture.root.querySelector<HTMLButtonElement>("#g2")!;
    const g3 = fixture.root.querySelector<HTMLButtonElement>("#g3")!;

    let lastPressed: boolean | undefined;
    solo.addEventListener("ae:change", (event) => {
      lastPressed = (event as CustomEvent<{ pressed: boolean }>).detail.pressed;
    });

    solo.click();
    expect(solo.getAttribute("aria-pressed")).toBe("true");
    expect(lastPressed).toBe(true);

    solo.click();
    expect(solo.getAttribute("aria-pressed")).toBe("false");
    expect(lastPressed).toBe(false);

    g2.click();
    expect(g1.getAttribute("aria-pressed")).toBe("false");
    expect(g2.getAttribute("aria-pressed")).toBe("true");
    expect(g3.getAttribute("aria-pressed")).toBe("false");

    await assertAccessible(fixture.root);
  });

  it("supports programmatic createToggleButton and createPressGroup with clean teardown", () => {
    const fixture = mountFixture(`
      <main>
        <button id="t" class="ae-btn ae-btn--ghost" type="button">Pin</button>
        <div id="grp" class="ae-btn-group" role="group" aria-label="Mode">
          <button id="m1" class="ae-btn ae-btn--ghost" type="button" aria-pressed="true">List</button>
          <button id="m2" class="ae-btn ae-btn--ghost" type="button" aria-pressed="false">Grid</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const t = fixture.root.querySelector<HTMLButtonElement>("#t")!;
    const grp = fixture.root.querySelector<HTMLElement>("#grp")!;
    const m1 = fixture.root.querySelector<HTMLButtonElement>("#m1")!;
    const m2 = fixture.root.querySelector<HTMLButtonElement>("#m2")!;

    const changes: boolean[] = [];
    const toggleHandle = createToggleButton(t, {
      pressed: false,
      onChange: (pressed) => changes.push(pressed),
    });
    const groupHandle = createPressGroup(grp);
    cleanups.push(() => {
      toggleHandle.destroy();
      groupHandle.destroy();
    });

    expect(t.getAttribute("aria-pressed")).toBe("false");
    t.click();
    expect(toggleHandle.isPressed()).toBe(true);
    expect(changes).toEqual([true]);

    toggleHandle.update({ pressed: false });
    expect(t.getAttribute("aria-pressed")).toBe("false");

    m2.click();
    expect(m1.getAttribute("aria-pressed")).toBe("false");
    expect(m2.getAttribute("aria-pressed")).toBe("true");

    toggleHandle.destroy();
    t.click();
    expect(t.getAttribute("aria-pressed")).toBe("false");
  });

  it("copies literal text and referenced element text declaratively and programmatically with live feedback", async () => {
    const fixture = mountFixture(`
      <main>
        <code id="copy-src">docker pull appliedentropy/php:8.4</code>
        <button
          id="copy-ref"
          class="ae-btn ae-btn--ghost ae-copy"
          type="button"
          data-ae-copy="copy-src"
          data-ae-copy-timeout="80"
        >
          <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i>Copy</span>
          <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i>Copied</span>
        </button>
        <button
          id="copy-prog"
          class="ae-btn ae-btn--ghost ae-btn--icon ae-copy"
          type="button"
          aria-label="Copy IP address"
        >
          <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
          <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
        </button>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const clipboardWrites: string[] = [];
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(async (text) => {
      clipboardWrites.push(text);
    });

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const refBtn = fixture.root.querySelector<HTMLButtonElement>("#copy-ref")!;
    const progBtn = fixture.root.querySelector<HTMLButtonElement>("#copy-prog")!;

    let copiedEventText = "";
    refBtn.addEventListener("ae:copy", (event) => {
      copiedEventText = (event as CustomEvent<{ text: string; ok: boolean }>).detail.text;
    });

    refBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(clipboardWrites).toEqual(["docker pull appliedentropy/php:8.4"]);
    expect(copiedEventText).toBe("docker pull appliedentropy/php:8.4");
    expect(refBtn.hasAttribute("data-copied")).toBe(true);

    const live = document.querySelector("[data-ae-live-region='polite']");
    expect(live?.textContent).toContain("Copied");

    await new Promise((r) => setTimeout(r, 100));
    expect(refBtn.hasAttribute("data-copied")).toBe(false);

    let progCopied = "";
    const copyHandle = createCopyButton(progBtn, {
      value: "10.20.0.14",
      timeout: 80,
      onCopy: (text) => {
        progCopied = text;
      },
    });
    cleanups.push(() => copyHandle.destroy());

    const ok = await copyHandle.copy();
    expect(ok).toBe(true);
    expect(progCopied).toBe("10.20.0.14");
    expect(progBtn.hasAttribute("data-copied")).toBe(true);
    expect(progBtn.getAttribute("aria-label")).toBe("Copied");

    await new Promise((r) => setTimeout(r, 110));
    expect(progBtn.hasAttribute("data-copied")).toBe(false);
    expect(progBtn.getAttribute("aria-label")).toBe("Copy IP address");

    await assertAccessible(fixture.root);
  });

  it("handles removable and selectable tags declaratively, via observe(), and programmatically", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="tag-list">
          <span id="tag-1" class="ae-tag">
            raspberry-pi
            <button id="rm-1" class="ae-tag__remove" type="button" data-ae-tag-remove aria-label="Remove raspberry-pi">
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </span>
          <span id="tag-2" class="ae-tag">
            oled
            <button id="rm-2" class="ae-tag__remove" type="button" data-ae-tag-remove aria-label="Remove oled">
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </span>
        </div>
        <button id="sel-tag" class="ae-tag" type="button" data-ae-tag-toggle aria-pressed="false">
          <i class="ae-i ae-i-check ae-tag__check" aria-hidden="true"></i>Hardware
        </button>
        <button id="prog-tag" class="ae-tag" type="button">
          <i class="ae-i ae-i-check ae-tag__check" aria-hidden="true"></i>Broadcast
        </button>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const stopObserve = observe(fixture.root);
    cleanups.push(stopObserve);

    const tag1 = fixture.root.querySelector<HTMLElement>("#tag-1")!;
    const rm1 = fixture.root.querySelector<HTMLButtonElement>("#rm-1")!;
    const rm2 = fixture.root.querySelector<HTMLButtonElement>("#rm-2")!;
    const selTag = fixture.root.querySelector<HTMLButtonElement>("#sel-tag")!;
    const progTag = fixture.root.querySelector<HTMLButtonElement>("#prog-tag")!;

    let removedFired = false;
    tag1.addEventListener("ae:remove", () => {
      removedFired = true;
    });

    rm1.focus();
    rm1.click();
    expect(removedFired).toBe(true);
    expect(tag1.hidden).toBe(true);
    // Focus moves cleanly to the remaining removable tag button.
    expect(document.activeElement).toBe(rm2);

    selTag.click();
    expect(selTag.getAttribute("aria-pressed")).toBe("true");
    selTag.click();
    expect(selTag.getAttribute("aria-pressed")).toBe("false");

    const tagHandle = createTag(progTag, { selectable: true, selected: true });
    cleanups.push(() => tagHandle.destroy());
    expect(progTag.getAttribute("aria-pressed")).toBe("true");
    progTag.click();
    expect(progTag.getAttribute("aria-pressed")).toBe("false");

    // Dynamically inserted tag works via observe().
    const dynamicTag = document.createElement("button");
    dynamicTag.type = "button";
    dynamicTag.className = "ae-tag";
    dynamicTag.setAttribute("data-ae-tag-toggle", "");
    dynamicTag.setAttribute("aria-pressed", "false");
    dynamicTag.textContent = "Dynamic";
    fixture.root.querySelector("main")!.append(dynamicTag);
    await new Promise((r) => setTimeout(r, 20));
    dynamicTag.click();
    expect(dynamicTag.getAttribute("aria-pressed")).toBe("true");

    await assertAccessible(fixture.root);
  });

  it("wires roving focus in toolbars skipping disabled controls", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="tb" class="ae-toolbar" role="toolbar" aria-label="Formatting" data-ae-toolbar>
          <button id="b1" class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Bold">
            <i class="ae-i ae-i-bold" aria-hidden="true"></i>
          </button>
          <button id="b2" class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Italic" disabled>
            <i class="ae-i ae-i-italic" aria-hidden="true"></i>
          </button>
          <button id="b3" class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Code">
            <i class="ae-i ae-i-code" aria-hidden="true"></i>
          </button>
          <button id="b4" class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Link">
            <i class="ae-i ae-i-link" aria-hidden="true"></i>
          </button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const tb = fixture.root.querySelector<HTMLElement>("#tb")!;
    const tbHandle = createToolbar(tb);
    cleanups.push(() => tbHandle.destroy());

    const b1 = fixture.root.querySelector<HTMLButtonElement>("#b1")!;
    const b3 = fixture.root.querySelector<HTMLButtonElement>("#b3")!;
    const b4 = fixture.root.querySelector<HTMLButtonElement>("#b4")!;

    expect(b1.tabIndex).toBe(0);
    expect(b3.tabIndex).toBe(-1);
    expect(b4.tabIndex).toBe(-1);

    b1.focus();
    b1.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.activeElement).toBe(b3);
    expect(b3.tabIndex).toBe(0);
    expect(b1.tabIndex).toBe(-1);

    b3.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement).toBe(b4);

    b4.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.activeElement).toBe(b1);

    b1.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(b1);

    await assertAccessible(fixture.root);
  });
});
