import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createAutoGrow,
  createCharacterCounter,
  createCheckAllGroup,
  createPasswordReveal,
  createRange,
  createSaveBar,
  createSearch,
  init,
} from "../src/index.js";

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

describe("Native Helpers: standard form controls and SaveBar", () => {
  it("toggles PasswordReveal visibility, aria-pressed, and aria-label idempotently", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="pw-input">Password</label>
          <div class="ae-input-group ae-password">
            <input class="ae-input" id="pw-input" type="password" value="hunter2">
            <button
              id="pw-btn"
              class="ae-input-group__action ae-reveal"
              type="button"
              aria-pressed="false"
              aria-label="Show password"
              data-ae-password-toggle="pw-input"
            >
              <i class="ae-i ae-reveal__show ae-i-eye" aria-hidden="true"></i>
              <i class="ae-i ae-reveal__hide ae-i-eye-off" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const h1 = init(fixture.root);
    const h2 = init(fixture.root);
    cleanups.push(() => {
      h1.destroy();
      h2.destroy();
    });

    const input = fixture.root.querySelector<HTMLInputElement>("#pw-input")!;
    const button = fixture.root.querySelector<HTMLButtonElement>("#pw-btn")!;

    button.click();
    expect(input.type).toBe("text");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.getAttribute("aria-label")).toBe("Hide password");

    button.click();
    expect(input.type).toBe("password");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("aria-label")).toBe("Show password");

    await assertAccessible(fixture.root);
  });

  it("supports Search clear button visibility, clearing, focus return, and programmatic handle", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="search-input">Search nodes</label>
          <div class="ae-input-group ae-search">
            <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
            <input class="ae-input" id="search-input" type="search" placeholder="Name or IP" value="">
            <button
              id="search-clear"
              class="ae-input-group__action ae-search__clear"
              type="button"
              aria-label="Clear search"
              data-ae-search-clear
              hidden
            >
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const input = fixture.root.querySelector<HTMLInputElement>("#search-input")!;
    const clearBtn = fixture.root.querySelector<HTMLButtonElement>("#search-clear")!;

    expect(clearBtn.hidden).toBe(true);

    input.value = "lancache-01";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(clearBtn.hidden).toBe(false);

    let inputFired = false;
    input.addEventListener("input", () => {
      inputFired = true;
    });

    clearBtn.click();
    expect(input.value).toBe("");
    expect(clearBtn.hidden).toBe(true);
    expect(inputFired).toBe(true);
    expect(document.activeElement).toBe(input);

    await assertAccessible(fixture.root);
  });

  it("auto-grows Textarea with content and updates character counter + over-limit state", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="notes">Notes</label>
          <textarea
            class="ae-textarea ae-textarea--auto"
            id="notes"
            data-ae-autogrow
            data-ae-counter="notes-count"
            data-max="20"
          ></textarea>
          <div class="ae-field__foot">
            <p class="ae-help" id="notes-help">Short note.</p>
            <span class="ae-field__counter" id="notes-count" aria-live="polite"></span>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const textarea = fixture.root.querySelector<HTMLTextAreaElement>("#notes")!;
    const counter = fixture.root.querySelector<HTMLElement>("#notes-count")!;

    const initialHeight = textarea.getBoundingClientRect().height;
    expect(counter.textContent).toBe("0 / 20");
    expect(counter.hasAttribute("data-over")).toBe(false);

    textarea.value = "Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));

    expect(textarea.getBoundingClientRect().height).toBeGreaterThan(initialHeight);
    expect(counter.textContent).toBe("21 over");
    expect(counter.hasAttribute("data-over")).toBe(true);
    expect(textarea.getAttribute("aria-invalid")).toBe("true");

    await assertAccessible(fixture.root);
  });

  it("syncs check-all indeterminate state and toggles child checkboxes", async () => {
    const fixture = mountFixture(`
      <main>
        <fieldset class="ae-fieldset">
          <legend class="ae-legend">Services</legend>
          <div class="ae-check-group" id="svc-group">
            <label class="ae-check"><input id="all" type="checkbox" data-ae-check-all="svc-group"> All services</label>
            <label class="ae-check"><input id="c1" type="checkbox" checked> Steam</label>
            <label class="ae-check"><input id="c2" type="checkbox"> Epic Games</label>
            <label class="ae-check"><input id="c3" type="checkbox" disabled> Locked</label>
          </div>
        </fieldset>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const all = fixture.root.querySelector<HTMLInputElement>("#all")!;
    const c1 = fixture.root.querySelector<HTMLInputElement>("#c1")!;
    const c2 = fixture.root.querySelector<HTMLInputElement>("#c2")!;
    const c3 = fixture.root.querySelector<HTMLInputElement>("#c3")!;

    expect(all.checked).toBe(false);
    expect(all.indeterminate).toBe(true);

    c2.checked = true;
    c2.dispatchEvent(new Event("change", { bubbles: true }));
    expect(all.checked).toBe(true);
    expect(all.indeterminate).toBe(false);

    all.click();
    expect(all.checked).toBe(false);
    expect(c1.checked).toBe(false);
    expect(c2.checked).toBe(false);
    expect(c3.checked).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("tracks range fill CSS variable, output display, and SaveBar dirty/discard/commit flow", async () => {
    const fixture = mountFixture(`
      <main>
        <form id="settings-form" data-ae-dirty-form="settings-bar">
          <div class="ae-field">
            <label class="ae-label" for="node-name">Node name</label>
            <input class="ae-input" id="node-name" name="name" value="lancache-01">
          </div>
          <div class="ae-field">
            <label class="ae-label" for="cache-size">Cache size</label>
            <div class="ae-range-row">
              <input class="ae-range" id="cache-size" name="size" type="range" min="1" max="16" value="6" data-unit="TB">
              <output class="ae-range__value" for="cache-size"></output>
            </div>
          </div>
          <label class="ae-switch"><input id="prefill" type="checkbox" role="switch" name="prefill" checked> Prefill overnight</label>
          <div class="ae-savebar" id="settings-bar" role="region" aria-label="Unsaved changes" hidden>
            <span class="ae-savebar__text" data-count aria-live="polite">0 unsaved changes</span>
            <button id="discard-btn" class="ae-btn ae-btn--ghost" type="button" data-ae-discard>Discard</button>
            <button id="save-btn" class="ae-btn ae-btn--primary" type="submit">Save changes</button>
          </div>
        </form>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const nameInput = fixture.root.querySelector<HTMLInputElement>("#node-name")!;
    const rangeInput = fixture.root.querySelector<HTMLInputElement>("#cache-size")!;
    const rangeOut = fixture.root.querySelector<HTMLOutputElement>('output[for="cache-size"]')!;
    const bar = fixture.root.querySelector<HTMLElement>("#settings-bar")!;
    const countLabel = bar.querySelector<HTMLElement>("[data-count]")!;
    const discardBtn = fixture.root.querySelector<HTMLButtonElement>("#discard-btn")!;

    expect(rangeOut.textContent).toBe("6 TB");
    expect(parseFloat(rangeInput.style.getPropertyValue("--ae-range-pos"))).toBeCloseTo(33.33, 1);
    expect(bar.hidden).toBe(true);

    nameInput.value = "lancache-02";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    expect(bar.hidden).toBe(false);
    expect(countLabel.textContent).toBe("1 unsaved change");

    rangeInput.value = "16";
    rangeInput.dispatchEvent(new Event("input", { bubbles: true }));
    expect(rangeOut.textContent).toBe("16 TB");
    expect(rangeInput.style.getPropertyValue("--ae-range-pos")).toBe("100%");
    expect(countLabel.textContent).toBe("2 unsaved changes");

    await assertAccessible(fixture.root);

    discardBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(nameInput.value).toBe("lancache-01");
    expect(rangeInput.value).toBe("6");
    expect(rangeOut.textContent).toBe("6 TB");
    expect(bar.hidden).toBe(true);
  });

  it("supports programmatic factories with update and clean destroy", () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-input-group ae-password">
          <input class="ae-input" id="p-pw" type="password" value="secret">
          <button id="p-pw-btn" class="ae-input-group__action ae-reveal" type="button" aria-pressed="false" aria-label="Show password">Toggle</button>
        </div>
        <div id="p-search" class="ae-input-group ae-search">
          <input class="ae-input" id="p-search-in" type="search" value="abc">
          <button id="p-search-clear" class="ae-input-group__action ae-search__clear" type="button" aria-label="Clear">X</button>
        </div>
        <textarea id="p-ta" class="ae-textarea ae-textarea--auto"></textarea>
        <span id="p-count" class="ae-field__counter"></span>
        <div id="p-grp">
          <input id="p-all" type="checkbox">
          <input id="p-k1" type="checkbox">
        </div>
        <input id="p-range" class="ae-range" type="range" min="0" max="100" value="50">
        <output id="p-range-out" for="p-range"></output>
        <form id="p-form">
          <input id="p-field" name="x" value="a">
          <div id="p-bar" class="ae-savebar" hidden><span data-count></span></div>
        </form>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const pwInput = fixture.root.querySelector<HTMLInputElement>("#p-pw")!;
    const pwBtn = fixture.root.querySelector<HTMLButtonElement>("#p-pw-btn")!;
    const pwHandle = createPasswordReveal(pwBtn, { input: pwInput });
    pwBtn.click();
    expect(pwInput.type).toBe("text");
    pwHandle.destroy();
    pwBtn.click();
    expect(pwInput.type).toBe("text");

    const searchHandle = createSearch(fixture.root.querySelector<HTMLElement>("#p-search")!);
    expect(fixture.root.querySelector<HTMLButtonElement>("#p-search-clear")!.hidden).toBe(false);
    searchHandle.clear();
    expect(fixture.root.querySelector<HTMLInputElement>("#p-search-in")!.value).toBe("");
    searchHandle.destroy();

    const ta = fixture.root.querySelector<HTMLTextAreaElement>("#p-ta")!;
    const growHandle = createAutoGrow(ta, { maxHeight: 200 });
    const countHandle = createCharacterCounter(ta, {
      output: fixture.root.querySelector<HTMLElement>("#p-count")!,
      max: 10,
    });
    ta.value = "hello";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    expect(fixture.root.querySelector<HTMLElement>("#p-count")!.textContent).toBe("5 / 10");
    growHandle.destroy();
    countHandle.destroy();

    const grpHandle = createCheckAllGroup(fixture.root.querySelector<HTMLInputElement>("#p-all")!, {
      group: fixture.root.querySelector<HTMLElement>("#p-grp")!,
    });
    grpHandle.setAll(true);
    expect(fixture.root.querySelector<HTMLInputElement>("#p-k1")!.checked).toBe(true);
    grpHandle.destroy();

    const rangeHandle = createRange(fixture.root.querySelector<HTMLInputElement>("#p-range")!, {
      output: fixture.root.querySelector<HTMLElement>("#p-range-out")!,
      unit: "%",
    });
    expect(fixture.root.querySelector<HTMLElement>("#p-range-out")!.textContent).toBe("50%");
    rangeHandle.destroy();

    const form = fixture.root.querySelector<HTMLFormElement>("#p-form")!;
    const field = fixture.root.querySelector<HTMLInputElement>("#p-field")!;
    const bar = fixture.root.querySelector<HTMLElement>("#p-bar")!;
    const saveHandle = createSaveBar(form, { saveBar: bar });
    field.value = "b";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    expect(saveHandle.getDiff().dirty).toBe(true);
    expect(bar.hidden).toBe(false);
    saveHandle.commit();
    expect(saveHandle.getDiff().dirty).toBe(false);
    expect(bar.hidden).toBe(true);
    saveHandle.destroy();
  });
});
