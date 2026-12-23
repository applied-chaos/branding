import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createColorInput,
  createCombobox,
  createDatePicker,
  createDropzone,
  createFileInput,
  createOtpInput,
  createRating,
  createStepper,
  createTagsInput,
  init,
  mountFilterSelect,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

function assignFiles(input: HTMLInputElement, files: File[]): void {
  const dt = new DataTransfer();
  for (const file of files) {
    dt.items.add(file);
  }
  input.files = dt.files;
}

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
  document.documentElement.lang = "en-GB";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("Native Helpers: rich form controls", () => {
  it("Stepper supports click stepping, min/max clamping, keyboard nav, and idempotent init", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="st-1">Seats</label>
          <div class="ae-stepper ae-stepper--sm" id="stepper-box" data-ae-stepper>
            <button type="button" data-ae-step="down" aria-label="Decrease seats"><i class="ae-i ae-i-minus" aria-hidden="true"></i></button>
            <input id="st-1" type="number" min="0" max="16" step="8" value="8">
            <button type="button" data-ae-step="up" aria-label="Increase seats"><i class="ae-i ae-i-plus" aria-hidden="true"></i></button>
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

    const box = fixture.root.querySelector<HTMLElement>("#stepper-box")!;
    const input = fixture.root.querySelector<HTMLInputElement>("#st-1")!;
    const down = box.querySelector<HTMLButtonElement>('[data-ae-step="down"]')!;
    const up = box.querySelector<HTMLButtonElement>('[data-ae-step="up"]')!;

    up.click();
    expect(input.value).toBe("16");
    expect(up.disabled).toBe(true);
    expect(down.disabled).toBe(false);

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(input.value).toBe("0");
    expect(down.disabled).toBe(true);

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(input.value).toBe("16");

    const handle = createStepper(box);
    handle.setValue(8);
    expect(handle.getValue()).toBe(8);
    expect(down.disabled).toBe(false);
    expect(up.disabled).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("ColorInput syncs swatch and hex input bi-directionally with validation", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="co-1">Brand colour</label>
          <div class="ae-input-group ae-color-input" id="color-box" data-ae-color-input>
            <input class="ae-color-input__swatch" type="color" value="#06b6d4" aria-label="Pick a colour">
            <input class="ae-input ae-input--mono" id="co-1" value="#06B6D4" maxlength="7" spellcheck="false" autocomplete="off">
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const box = fixture.root.querySelector<HTMLElement>("#color-box")!;
    const handle = createColorInput(box);
    cleanups.push(() => handle.destroy());

    const swatch = box.querySelector<HTMLInputElement>('input[type="color"]')!;
    const text = fixture.root.querySelector<HTMLInputElement>("#co-1")!;

    swatch.value = "#ff2d8a";
    swatch.dispatchEvent(new Event("input", { bubbles: true }));
    expect(text.value).toBe("#FF2D8A");
    expect(text.getAttribute("aria-invalid")).toBeNull();

    text.value = "#0af";
    text.dispatchEvent(new Event("input", { bubbles: true }));
    expect(swatch.value).toBe("#00aaff");
    text.dispatchEvent(new Event("change", { bubbles: true }));
    expect(text.value).toBe("#00AAFF");

    text.value = "#BAD";
    text.dispatchEvent(new Event("input", { bubbles: true }));
    expect(text.getAttribute("aria-invalid")).toBeNull();

    text.value = "#ZZZZZZ";
    text.dispatchEvent(new Event("input", { bubbles: true }));
    expect(text.getAttribute("aria-invalid")).toBe("true");

    await assertAccessible(fixture.root);
  });

  it("TagsInput adds, dedupes, removes on Backspace, splits paste, and validates limits", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="tg-1">Topics</label>
          <div class="ae-tags-input" id="tags-box" data-ae-tags="topics" data-max-tags="3" data-max-length="12">
            <span class="ae-tag" data-value="lancache"><span class="ae-tag__text">lancache</span><button class="ae-tag__remove" type="button" aria-label="Remove lancache"><i class="ae-i ae-i-x" aria-hidden="true"></i></button><input type="hidden" name="topics" value="lancache"></span>
            <input class="ae-tags-input__field" id="tg-1" placeholder="Add a topic" autocomplete="off">
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const box = fixture.root.querySelector<HTMLElement>("#tags-box")!;
    const handle = createTagsInput(box);
    cleanups.push(() => handle.destroy());

    const field = fixture.root.querySelector<HTMLInputElement>("#tg-1")!;

    field.value = "LANCACHE";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(handle.getTags()).toEqual(["lancache"]);

    field.value = "waytoolongtagvalue";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(box.hasAttribute("data-invalid")).toBe(true);
    expect(fixture.root.querySelector(".ae-tags-input__error")?.textContent).toContain(
      "limit is 12",
    );

    field.value = "aperture";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: ",", bubbles: true }));
    expect(handle.getTags()).toEqual(["lancache", "aperture"]);
    expect(box.hasAttribute("data-invalid")).toBe(false);

    const paste = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData: new DataTransfer(),
    });
    paste.clipboardData?.setData("text/plain", "musicparty, extra");
    field.dispatchEvent(paste);
    expect(handle.getTags()).toEqual(["lancache", "aperture", "musicparty"]);
    expect(box.hasAttribute("data-invalid")).toBe(true);
    expect(fixture.root.querySelector(".ae-tags-input__error")?.textContent).toContain(
      "Up to 3 tags",
    );

    field.value = "";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    expect(handle.getTags()).toEqual(["lancache", "aperture"]);
    expect(box.hasAttribute("data-invalid")).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("Combobox supports searchable single and multi selection, keyboard ARIA, and anchor fallback", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="cb-1">Find a node</label>
          <div class="ae-combobox" id="combo-single" data-ae-combobox>
            <div class="ae-input-group ae-search">
              <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
              <input class="ae-input" id="cb-1" role="combobox" aria-expanded="false" aria-controls="cb-1-list" aria-autocomplete="list" autocomplete="off" placeholder="Name or IP">
            </div>
            <ul class="ae-combobox__list" id="cb-1-list" role="listbox" aria-label="Nodes" popover="manual" hidden>
              <li class="ae-combobox__option" role="option" id="cb-1-o1" data-value="lancache-01" data-keywords="cache"><span class="ae-combobox__label">lancache-01</span><span class="ae-combobox__meta">10.20.0.14</span></li>
              <li class="ae-combobox__option" role="option" id="cb-1-o2" data-value="aperture-gw-01" data-keywords="gateway"><span class="ae-combobox__label">aperture-gw-01</span><span class="ae-combobox__meta">10.20.1.1</span></li>
              <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
            </ul>
          </div>
        </div>
        <div class="ae-field">
          <label class="ae-label" for="cb-2">Assign nodes</label>
          <div class="ae-combobox" id="combo-multi" data-ae-combobox data-multiple>
            <div class="ae-combobox__tags">
              <input class="ae-combobox__input" id="cb-2" role="combobox" aria-expanded="false" aria-controls="cb-2-list" aria-autocomplete="list" autocomplete="off" placeholder="Pick nodes">
            </div>
            <ul class="ae-combobox__list" id="cb-2-list" role="listbox" aria-label="Nodes" aria-multiselectable="true" popover="manual" hidden>
              <li class="ae-combobox__option" role="option" id="cb-2-o1" data-value="n1"><span class="ae-combobox__label">Node 1</span></li>
              <li class="ae-combobox__option" role="option" id="cb-2-o2" data-value="n2"><span class="ae-combobox__label">Node 2</span></li>
              <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
            </ul>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const singleEl = fixture.root.querySelector<HTMLElement>("#combo-single")!;
    const multiEl = fixture.root.querySelector<HTMLElement>("#combo-multi")!;
    const single = createCombobox(singleEl, { forceFallback: true });
    const multi = createCombobox(multiEl, { multiple: true });
    cleanups.push(() => {
      single.destroy();
      multi.destroy();
    });

    const input1 = fixture.root.querySelector<HTMLInputElement>("#cb-1")!;
    input1.value = "gw";
    input1.dispatchEvent(new Event("input", { bubbles: true }));
    expect(input1.getAttribute("aria-expanded")).toBe("true");
    expect(singleEl.querySelector("#cb-1-o2 mark")?.textContent).toBe("gw");

    input1.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(input1.getAttribute("aria-activedescendant")).toBe("cb-1-o2");
    input1.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(single.getValue()).toBe("aperture-gw-01");
    expect(input1.getAttribute("aria-expanded")).toBe("false");

    const input2 = fixture.root.querySelector<HTMLInputElement>("#cb-2")!;
    input2.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    input2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    input2.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    input2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(multi.getValue()).toEqual(["n1", "n2"]);
    expect(multiEl.querySelectorAll(".ae-tag")).toHaveLength(2);

    input2.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(input2.getAttribute("aria-expanded")).toBe("false");

    await assertAccessible(fixture.root);
  });

  it("Combobox groups options under labelled headings, hides empty groups on filter, and skips headings and disabled options", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="cbg">Network</label>
          <div class="ae-combobox" id="combo-groups" data-ae-combobox>
            <div class="ae-input-group ae-search">
              <input class="ae-input" id="cbg" role="combobox" aria-expanded="false" aria-controls="cbg-list" aria-autocomplete="list" autocomplete="off">
            </div>
            <ul class="ae-combobox__list" id="cbg-list" role="listbox" aria-label="Networks" popover="manual" hidden>
              <li class="ae-combobox__group" role="presentation"><div role="group" aria-labelledby="cbg-h1">
                <span class="ae-combobox__heading" id="cbg-h1" role="presentation">Acme</span>
                <ul class="ae-combobox__group-list" role="presentation">
                  <li class="ae-combobox__option" role="option" id="cbg-o1" data-value="a1"><span class="ae-combobox__label">Alpha one</span></li>
                  <li class="ae-combobox__option" role="option" id="cbg-o2" data-value="a2" aria-disabled="true"><span class="ae-combobox__label">Alpha joined</span></li>
                </ul>
              </div></li>
              <li class="ae-combobox__group" role="presentation"><div role="group" aria-labelledby="cbg-h2">
                <span class="ae-combobox__heading" id="cbg-h2" role="presentation">Bolt</span>
                <ul class="ae-combobox__group-list" role="presentation">
                  <li class="ae-combobox__option" role="option" id="cbg-o3" data-value="b1"><span class="ae-combobox__label">Beta one</span></li>
                </ul>
              </div></li>
              <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
            </ul>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const el = fixture.root.querySelector<HTMLElement>("#combo-groups")!;
    const handle = createCombobox(el, { forceFallback: true });
    cleanups.push(() => handle.destroy());
    const input = fixture.root.querySelector<HTMLInputElement>("#cbg")!;
    const groups = [...el.querySelectorAll<HTMLElement>(".ae-combobox__group")];

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(input.getAttribute("aria-activedescendant")).toBe("cbg-o1");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(input.getAttribute("aria-activedescendant")).toBe("cbg-o3");

    input.value = "bolt";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(groups.map((g) => g.hidden)).toEqual([true, false]);

    expect(getComputedStyle(groups[1]!).borderTopWidth).toBe("0px");

    input.value = "alpha";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(groups.map((g) => g.hidden)).toEqual([false, true]);

    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(getComputedStyle(groups[1]!).borderTopWidth).toBe("1px");

    input.value = "zzz";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(groups.every((g) => g.hidden)).toBe(true);
    expect(el.querySelector<HTMLElement>(".ae-combobox__empty")!.hidden).toBe(false);

    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(groups.some((g) => g.hidden)).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("Combobox opens with all options and the selected one active, and filters only after editing", () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-combobox" id="combo-sel" data-ae-combobox>
          <div class="ae-input-group ae-search">
            <input class="ae-input" id="cbs" role="combobox" aria-expanded="false" aria-controls="cbs-list" aria-autocomplete="list" autocomplete="off" aria-label="Pick">
          </div>
          <ul class="ae-combobox__list" id="cbs-list" role="listbox" aria-label="Items" popover="manual" hidden>
            <li class="ae-combobox__option" role="option" id="cbs-o1" data-value="a"><span class="ae-combobox__label">Alpha</span></li>
            <li class="ae-combobox__option" role="option" id="cbs-o2" data-value="b"><span class="ae-combobox__label">Beta</span></li>
            <li class="ae-combobox__option" role="option" id="cbs-o3" data-value="c"><span class="ae-combobox__label">Gamma</span></li>
            <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
          </ul>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const el = fixture.root.querySelector<HTMLElement>("#combo-sel")!;
    const handle = createCombobox(el, { forceFallback: true });
    cleanups.push(() => handle.destroy());
    const input = fixture.root.querySelector<HTMLInputElement>("#cbs")!;
    handle.setValue("b");
    expect(input.value).toBe("Beta");

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(el.querySelectorAll("[role=option]:not([hidden])")).toHaveLength(3);
    expect(input.getAttribute("aria-activedescendant")).toBe("cbs-o2");

    input.value = "Gam";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(el.querySelectorAll("[role=option]:not([hidden])")).toHaveLength(1);
  });

  it("Combobox opens on pointer down with the selected option active, and closes on the next one", () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-combobox" id="combo-click" data-ae-combobox>
          <div class="ae-input-group ae-search">
            <input class="ae-input" id="cbc" role="combobox" aria-expanded="false" aria-controls="cbc-list" aria-autocomplete="list" autocomplete="off" aria-label="Pick">
          </div>
          <ul class="ae-combobox__list" id="cbc-list" role="listbox" aria-label="Items" popover="manual" hidden>
            <li class="ae-combobox__option" role="option" id="cbc-o1" data-value="a"><span class="ae-combobox__label">Alpha</span></li>
            <li class="ae-combobox__option" role="option" id="cbc-o2" data-value="b"><span class="ae-combobox__label">Beta</span></li>
            <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
          </ul>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const el = fixture.root.querySelector<HTMLElement>("#combo-click")!;
    const handle = createCombobox(el, { forceFallback: true });
    cleanups.push(() => handle.destroy());
    const input = fixture.root.querySelector<HTMLInputElement>("#cbc")!;
    handle.setValue("b");

    input.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(el.querySelectorAll("[role=option]:not([hidden])")).toHaveLength(2);
    expect(input.getAttribute("aria-activedescendant")).toBe("cbc-o2");

    input.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("Combobox tracks selection by value so duplicate labels across groups stay distinct, and submits the value via a named hidden input", () => {
    const fixture = mountFixture(`
      <main>
        <form id="cbv-form">
          <div class="ae-combobox" id="combo-val" data-ae-combobox data-name="network" data-value="acc2-home">
            <div class="ae-input-group ae-search">
              <input class="ae-input" id="cbv" role="combobox" aria-expanded="false" aria-controls="cbv-list" aria-autocomplete="list" autocomplete="off" aria-label="Network">
            </div>
            <ul class="ae-combobox__list" id="cbv-list" role="listbox" aria-label="Networks" popover="manual" hidden>
              <li class="ae-combobox__group" role="presentation"><div role="group" aria-labelledby="cbv-h1">
                <span class="ae-combobox__heading" id="cbv-h1" role="presentation">Account one</span>
                <ul class="ae-combobox__group-list" role="presentation">
                  <li class="ae-combobox__option" role="option" id="cbv-o1" data-value="acc1-home"><span class="ae-combobox__label">Home LAN</span></li>
                </ul>
              </div></li>
              <li class="ae-combobox__group" role="presentation"><div role="group" aria-labelledby="cbv-h2">
                <span class="ae-combobox__heading" id="cbv-h2" role="presentation">Account two</span>
                <ul class="ae-combobox__group-list" role="presentation">
                  <li class="ae-combobox__option" role="option" id="cbv-o2" data-value="acc2-home"><span class="ae-combobox__label">Home LAN</span></li>
                </ul>
              </div></li>
            </ul>
          </div>
        </form>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const el = fixture.root.querySelector<HTMLElement>("#combo-val")!;
    const form = fixture.root.querySelector<HTMLFormElement>("#cbv-form")!;
    const handle = createCombobox(el, { forceFallback: true });
    cleanups.push(() => handle.destroy());
    const input = fixture.root.querySelector<HTMLInputElement>("#cbv")!;

    expect(handle.getValue()).toBe("acc2-home");
    expect(input.value).toBe("Home LAN");
    expect(new FormData(form).get("network")).toBe("acc2-home");

    input.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(el.querySelectorAll("[role=option]:not([hidden])")).toHaveLength(2);
    expect(input.getAttribute("aria-activedescendant")).toBe("cbv-o2");
    expect(el.querySelector("#cbv-o1")!.getAttribute("aria-selected")).toBe("false");
    expect(el.querySelector("#cbv-o2")!.getAttribute("aria-selected")).toBe("true");

    el.querySelector<HTMLElement>("#cbv-o1")!.click();
    expect(handle.getValue()).toBe("acc1-home");
    expect(new FormData(form).get("network")).toBe("acc1-home");

    input.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(input.getAttribute("aria-activedescendant")).toBe("cbv-o1");
    expect(el.querySelector("#cbv-o2")!.getAttribute("aria-selected")).toBe("false");
  });

  it("FilterSelect works via mountFilterSelect with groups, indeterminate state, search threshold, and clear", async () => {
    const fixture = mountFixture(`<main><div id="fs-host"></div></main>`);
    cleanups.push(fixture.cleanup);

    const host = fixture.root.querySelector<HTMLElement>("#fs-host")!;
    const changed: string[][] = [];
    const options = [
      { value: "a.1", label: "Alpha one", group: "Alpha" },
      { value: "a.2", label: "Alpha two", group: "Alpha" },
      { value: "b.1", label: "Beta one", group: "Beta" },
    ];

    const handle = mountFilterSelect(host, {
      label: "Action",
      options,
      value: ["a.1"],
      searchThreshold: 2,
      forceFallback: true,
      onChange: (next) => changed.push([...next]),
    });
    cleanups.push(() => handle.destroy());

    const trigger = host.querySelector<HTMLButtonElement>(".ae-filter-select__trigger")!;
    expect(trigger.textContent).toContain("Alpha one");

    handle.open();
    const search = host.querySelector<HTMLInputElement>('input[type="search"]');
    expect(search).not.toBeNull();

    const groupAll = host.querySelector<HTMLInputElement>(".ae-filter-select__all")!;
    expect(groupAll.indeterminate).toBe(true);

    groupAll.checked = true;
    groupAll.dispatchEvent(new Event("change", { bubbles: true }));
    expect(handle.getValue()).toEqual(["a.1", "a.2"]);
    expect(trigger.querySelector(".ae-badge--count")?.textContent).toBe("2");
    expect(trigger.textContent?.replace(/\s+/g, " ").trim()).toBe("Action2 selected");

    search!.value = "beta";
    search!.dispatchEvent(new Event("input", { bubbles: true }));
    expect(host.querySelectorAll(".ae-filter-select__option input")).toHaveLength(1);

    const clearBtn = host.querySelector<HTMLButtonElement>(".ae-filter-select__clear")!;
    clearBtn.click();
    expect(handle.getValue()).toEqual([]);
    expect(trigger.textContent).toContain("Any");
    expect(changed.at(-1)).toEqual([]);

    handle.close();
    await assertAccessible(fixture.root);
  });

  it("OtpInput distributes paste, navigates arrows, steps back on Backspace, and emits complete", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <span class="ae-label" id="otp-l">Verification code</span>
          <div class="ae-otp" id="otp-box" role="group" aria-labelledby="otp-l" data-ae-otp>
            <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder=" " aria-label="Digit 1 of 6">
            <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 2 of 6">
            <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 3 of 6">
            <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 4 of 6">
            <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 5 of 6">
            <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 6 of 6">
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const box = fixture.root.querySelector<HTMLElement>("#otp-box")!;
    let completed = "";
    box.addEventListener("ae:otp-complete", (e) => {
      completed = (e as CustomEvent<{ code: string }>).detail.code;
    });

    const handle = createOtpInput(box);
    cleanups.push(() => handle.destroy());

    const digits = [...box.querySelectorAll<HTMLInputElement>(".ae-otp__digit")];
    const paste = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData: new DataTransfer(),
    });
    paste.clipboardData?.setData("text/plain", "481-902");
    digits[0]!.dispatchEvent(paste);

    expect(handle.getValue()).toBe("481902");
    expect(box.hasAttribute("data-complete")).toBe(true);
    expect(completed).toBe("481902");

    digits[5]!.focus();
    digits[5]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(document.activeElement).toBe(digits[4]);

    digits[5]!.value = "";
    digits[5]!.focus();
    digits[5]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    expect(document.activeElement).toBe(digits[4]);
    expect(digits[4]!.value).toBe("");
    expect(box.hasAttribute("data-complete")).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("Rating and FileInput (.ae-file-input) work cleanly with zero .ae-file collision", async () => {
    const fixture = mountFixture(`
      <main>
        <fieldset class="ae-fieldset">
          <legend class="ae-legend">Event rating</legend>
          <div class="ae-rating" id="rt-box" data-ae-rating>
            <label><input type="radio" name="rt-1" value="1" aria-label="1 star"></label>
            <label><input type="radio" name="rt-1" value="2" aria-label="2 stars"></label>
            <label><input type="radio" name="rt-1" value="3" aria-label="3 stars" checked></label>
            <label><input type="radio" name="rt-1" value="4" aria-label="4 stars"></label>
            <label><input type="radio" name="rt-1" value="5" aria-label="5 stars"></label>
          </div>
        </fieldset>
        <div class="ae-field">
          <label class="ae-label" for="fl-1">Config file</label>
          <input class="ae-input ae-file-input" id="fl-1" type="file" accept=".json">
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const ratingHandle = createRating(fixture.root.querySelector<HTMLElement>("#rt-box")!);
    const fileInput = fixture.root.querySelector<HTMLInputElement>("#fl-1")!;
    const fileHandle = createFileInput(fileInput);
    cleanups.push(() => {
      ratingHandle.destroy();
      fileHandle.destroy();
    });

    expect(ratingHandle.getValue()).toBe(3);
    ratingHandle.setValue(5);
    expect(ratingHandle.getValue()).toBe(5);

    const computed = getComputedStyle(fileInput);
    expect(computed.paddingLeft).toBe("0px");
    expect(computed.paddingRight).toBe("12px");

    assignFiles(fileInput, [new File(["{}"], "config.json", { type: "application/json" })]);
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    expect(fileHandle.getFiles()).toHaveLength(1);
    fileHandle.clear();
    expect(fileHandle.getFiles()).toHaveLength(0);

    await assertAccessible(fixture.root);
  });

  it("Dropzone validates accept, maxSize, and maxFiles with clear inline error feedback", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <span class="ae-label" id="dz-l">Portal background</span>
          <label class="ae-dropzone" id="dz-box" aria-labelledby="dz-l">
            <input type="file" accept="image/png" data-max-size="1 KB" data-max-files="1" multiple title="">
            <i class="ae-i ae-i-upload ae-dropzone__icon" aria-hidden="true"></i>
            <span class="ae-dropzone__title">Drop an image here or <u>choose a file</u></span>
            <span class="ae-dropzone__status" aria-live="polite"></span>
          </label>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const zone = fixture.root.querySelector<HTMLElement>("#dz-box")!;
    const input = zone.querySelector<HTMLInputElement>('input[type="file"]')!;
    const handle = createDropzone(zone);
    cleanups.push(() => handle.destroy());

    assignFiles(input, [new File(["hello"], "bad.txt", { type: "text/plain" })]);
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(zone.querySelector(".ae-error")?.textContent).toContain("not an accepted file type");

    assignFiles(input, [new File([new Uint8Array(2048)], "huge.png", { type: "image/png" })]);
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(zone.querySelector(".ae-error")?.textContent).toContain("over the 1 KB limit");

    assignFiles(input, [new File([new Uint8Array(512)], "ok.png", { type: "image/png" })]);
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(zone.querySelector(".ae-error")).toBeNull();
    expect(zone.querySelector(".ae-dropzone__status")?.textContent).toContain("ok.png");

    await assertAccessible(fixture.root);
  });

  it("DatePicker supports single & range modes, keyboard grid navigation, and popover fallback", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-field">
          <label class="ae-label" for="dp-1">Doors open</label>
          <div class="ae-date-picker" id="dp-single" data-ae-date-picker data-today="2026-12-13">
            <div class="ae-date-picker__field">
              <input class="ae-input" id="dp-1" type="text" value="18 Dec 2026" autocomplete="off">
              <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm ae-date-picker__trigger" type="button" popovertarget="dp-1-pop" aria-label="Choose date"><i class="ae-i ae-i-calendar" aria-hidden="true"></i></button>
            </div>
            <div class="ae-popover ae-date-picker__popover" id="dp-1-pop" popover aria-label="Choose date">
              <div class="ae-date-picker__panel"></div>
            </div>
          </div>
        </div>
        <div class="ae-field">
          <label class="ae-label" for="dp-2">Event weekend</label>
          <div class="ae-date-picker ae-date-picker--range ae-date-picker--inline" id="dp-range" data-ae-date-picker data-range data-today="2026-12-13">
            <div class="ae-date-picker__field">
              <input class="ae-input" id="dp-2" type="text" value="18 Dec 2026 to 20 Dec 2026" autocomplete="off">
            </div>
            <div class="ae-date-picker__panel ae-date-picker__panel--inline"></div>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const singleEl = fixture.root.querySelector<HTMLElement>("#dp-single")!;
    const rangeEl = fixture.root.querySelector<HTMLElement>("#dp-range")!;
    const single = createDatePicker(singleEl, { forceFallback: true });
    const range = createDatePicker(rangeEl, { range: true });
    cleanups.push(() => {
      single.destroy();
      range.destroy();
    });

    expect(single.getValue()).toBe("2026-12-18");
    expect(range.getValue()).toEqual({ start: "2026-12-18", end: "2026-12-20" });

    single.open();
    const focused = singleEl.querySelector<HTMLButtonElement>(
      '.ae-date-picker__day[tabindex="0"]',
    )!;
    expect(focused.dataset.date).toBe("2026-12-18");

    focused.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    const nextFocused = singleEl.querySelector<HTMLButtonElement>(
      '.ae-date-picker__day[tabindex="0"]',
    )!;
    expect(nextFocused.dataset.date).toBe("2026-12-19");

    nextFocused.click();
    expect(single.getValue()).toBe("2026-12-19");
    expect(fixture.root.querySelector<HTMLInputElement>("#dp-1")!.value).toBe("19 Dec 2026");

    rangeEl
      .querySelector<HTMLButtonElement>('.ae-date-picker__day[data-date="2026-12-15"]')!
      .click();
    expect(rangeEl.querySelector(".ae-date-picker__hint")?.textContent).toBe("Choose the end date");
    rangeEl
      .querySelector<HTMLButtonElement>('.ae-date-picker__day[data-date="2026-12-17"]')!
      .click();
    expect(range.getValue()).toEqual({ start: "2026-12-15", end: "2026-12-17" });
    expect(fixture.root.querySelector<HTMLInputElement>("#dp-2")!.value).toBe(
      "15 Dec 2026 to 17 Dec 2026",
    );

    await assertAccessible(fixture.root);
  });
});

describe("filter list keyboard focus", () => {
  const OPTIONS = [
    { value: "off", label: "Offline", disabled: true },
    { value: "ready", label: "Ready", group: "Healthy" },
    { value: "busy", label: "Busy", group: "Healthy" },
    { value: "failed", label: "Failed" },
  ];

  async function openFilter(options: { searchable?: boolean; value?: string[] } = {}) {
    const fixture = mountFixture(`<main><div id="filter"></div></main>`);
    const handle = mountFilterSelect(fixture.root.querySelector<HTMLElement>("#filter")!, {
      label: "State",
      options: OPTIONS,
      ...options,
    });
    cleanups.push(fixture.cleanup, () => handle.destroy());
    const find = <T extends HTMLElement>(selector: string) =>
      fixture.root.querySelector<T>(selector)!;
    handle.open();
    await vi.waitFor(() =>
      expect(find(".ae-filter-select__trigger").getAttribute("aria-expanded")).toBe("true"),
    );
    return { handle, find };
  }

  it("moves to the first enabled option on opening without a search box", async () => {
    const { find } = await openFilter();
    expect(document.activeElement).toBe(find(".ae-filter-select__list input:not(:disabled)"));
  });

  it("stays on an option chosen with Space, and updates its group", async () => {
    const { handle, find } = await openFilter();
    const ready = find<HTMLInputElement>('input[value="ready"]');
    ready.focus();
    await userEvent.keyboard(" ");
    expect(document.activeElement).toBe(ready);
    expect(ready.checked).toBe(true);
    expect(handle.getValue()).toEqual(["ready"]);
    const all = find<HTMLInputElement>(".ae-filter-select__all");
    expect(all.indeterminate).toBe(true);

    all.focus();
    await userEvent.keyboard(" ");
    expect(document.activeElement).toBe(all);
    expect(handle.getValue()).toEqual(["ready", "busy"]);
    expect(find<HTMLInputElement>('input[value="busy"]').checked).toBe(true);
  });

  it.each([
    [false, ".ae-filter-select__list input:not(:disabled)"],
    [true, 'input[type="search"]'],
  ])("moves back into the list after Clear (search box: %s)", async (searchable, target) => {
    const { handle, find } = await openFilter({ searchable, value: ["failed"] });
    find(".ae-filter-select__clear").focus();
    await userEvent.keyboard("{Enter}");
    expect(handle.getValue()).toEqual([]);
    expect(find<HTMLInputElement>('input[value="failed"]').checked).toBe(false);
    expect(document.activeElement).toBe(find(target));
  });
});
