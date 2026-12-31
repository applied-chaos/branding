import "@applied-entropy/styles/all.css";
import { mountFilterSelect } from "@applied-entropy/web";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeColorInput,
  AeCombobox,
  AeDatePicker,
  AeDropzone,
  AeField,
  AeFileInput,
  AeFilterSelect,
  AeOtpInput,
  AeRating,
  AeStepper,
  AeTagsInput,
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

describe("Vue rich form controls", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main style="width: 720px">
          <div id="native-stepper">
            <div class="ae-field">
              <label class="ae-label" for="n-st">Seats</label>
              <div class="ae-stepper ae-stepper--sm">
                <button type="button" aria-label="Decrease"><i class="ae-i ae-i-minus" aria-hidden="true"></i></button>
                <input id="n-st" type="number" min="0" max="128" step="8" value="96">
                <button type="button" aria-label="Increase"><i class="ae-i ae-i-plus" aria-hidden="true"></i></button>
              </div>
            </div>
          </div>
          <div id="vue-stepper"></div>

          <div id="native-color">
            <div class="ae-field">
              <label class="ae-label" for="n-co">Brand colour</label>
              <div class="ae-input-group ae-color-input">
                <input class="ae-color-input__swatch" type="color" value="#06b6d4" aria-label="Pick a colour">
                <input class="ae-input ae-input--mono" id="n-co" value="#06B6D4" maxlength="7" spellcheck="false" autocomplete="off">
              </div>
            </div>
          </div>
          <div id="vue-color"></div>

          <div id="native-tags">
            <div class="ae-field">
              <label class="ae-label" for="n-tg">Topics</label>
              <div class="ae-tags-input">
                <span class="ae-tag" data-value="lancache" title="lancache"><span class="ae-tag__text">lancache</span><button class="ae-tag__remove" type="button" aria-label="Remove lancache"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span>
                <input class="ae-tags-input__field" id="n-tg" placeholder="Add a topic" autocomplete="off">
              </div>
            </div>
          </div>
          <div id="vue-tags"></div>

          <div id="native-combo">
            <div class="ae-field">
              <label class="ae-label" for="n-cb">Find a node</label>
              <div class="ae-combobox">
                <div class="ae-input-group ae-search">
                  <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
                  <input class="ae-input" id="n-cb" role="combobox" aria-expanded="false" aria-controls="n-cb-list" aria-autocomplete="list" autocomplete="off" placeholder="Name or IP">
                </div>
                <ul class="ae-combobox__list" id="n-cb-list" role="listbox" aria-label="Options" popover="manual" hidden></ul>
              </div>
            </div>
          </div>
          <div id="vue-combo"></div>

          <div id="native-fs"></div>
          <div id="vue-fs"></div>

          <div id="native-otp">
            <div class="ae-field">
              <span class="ae-label" id="n-otp-l">Verification code</span>
              <div class="ae-otp" role="group" aria-labelledby="n-otp-l">
                <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder=" " aria-label="Digit 1 of 4">
                <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 2 of 4">
                <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 3 of 4">
                <input class="ae-input ae-otp__digit" inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit 4 of 4">
              </div>
            </div>
          </div>
          <div id="vue-otp"></div>

          <div id="native-rating">
            <div class="ae-field">
              <span class="ae-label" id="n-rt-l">Rating</span>
              <div class="ae-rating" role="radiogroup" aria-labelledby="n-rt-l">
                <label><input type="radio" name="n-rt" value="1" aria-label="1 star"></label>
                <label><input type="radio" name="n-rt" value="2" aria-label="2 stars"></label>
                <label><input type="radio" name="n-rt" value="3" aria-label="3 stars" checked></label>
                <label><input type="radio" name="n-rt" value="4" aria-label="4 stars"></label>
                <label><input type="radio" name="n-rt" value="5" aria-label="5 stars"></label>
              </div>
            </div>
          </div>
          <div id="vue-rating"></div>

          <div id="native-file">
            <div class="ae-field">
              <label class="ae-label" for="n-fl">Config</label>
              <input class="ae-input ae-file-input" id="n-fl" type="file" accept=".json">
            </div>
          </div>
          <div id="vue-file"></div>

          <div id="native-dropzone">
            <div class="ae-field">
              <span class="ae-label" id="n-dz-l">Upload</span>
              <label class="ae-dropzone" aria-labelledby="n-dz-l">
                <input type="file" accept="image/png" title="">
                <i class="ae-i ae-i-upload ae-dropzone__icon" aria-hidden="true"></i>
                <span class="ae-dropzone__title">Drop a file here or <u>choose a file</u></span>
                <span class="ae-dropzone__hint">PNG up to 8 MB</span>
                <span class="ae-dropzone__status" aria-live="polite"></span>
              </label>
            </div>
          </div>
          <div id="vue-dropzone"></div>

          <div id="native-dp">
            <div class="ae-field">
              <label class="ae-label" for="n-dp">Doors open</label>
              <div class="ae-date-picker">
                <div class="ae-date-picker__field">
                  <input class="ae-input" id="n-dp" type="text" value="18 Dec 2026" autocomplete="off">
                  <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm ae-date-picker__trigger" type="button" aria-label="Choose date"><i class="ae-i ae-i-calendar" aria-hidden="true"></i></button>
                </div>
              </div>
            </div>
          </div>
          <div id="vue-dp"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const fsOptions = [
        { value: "a.1", label: "Alpha one", group: "Alpha" },
        { value: "a.2", label: "Alpha two", group: "Alpha" },
        { value: "b.1", label: "Beta one", group: "Beta" },
      ];
      const nativeFs = mountFilterSelect(fixture.root.querySelector<HTMLElement>("#native-fs")!, {
        label: "Action",
        options: fsOptions,
        value: ["a.1", "b.1"],
      });
      cleanups.push(() => nativeFs.destroy());

      const mountInto = (selector: string, renderFn: () => ReturnType<typeof h>) => {
        const w = mount(defineComponent({ render: renderFn }), {
          attachTo: fixture.root.querySelector<HTMLElement>(selector)!,
        });
        cleanups.push(() => w.unmount());
        return w;
      };

      mountInto("#vue-stepper", () =>
        h(AeField, { label: "Seats" }, () =>
          h(AeStepper, { modelValue: 96, min: 0, max: 128, step: 8, size: "sm" }),
        ),
      );
      mountInto("#vue-color", () =>
        h(AeField, { label: "Brand colour" }, () => h(AeColorInput, { modelValue: "#06B6D4" })),
      );
      mountInto("#vue-tags", () =>
        h(AeField, { label: "Topics" }, () =>
          h(AeTagsInput, { modelValue: ["lancache"], placeholder: "Add a topic" }),
        ),
      );
      mountInto("#vue-combo", () =>
        h(AeField, { label: "Find a node" }, () =>
          h(AeCombobox, { options: [], placeholder: "Name or IP" }),
        ),
      );
      mountInto("#vue-fs", () =>
        h(AeFilterSelect, { label: "Action", options: fsOptions, modelValue: ["a.1", "b.1"] }),
      );
      mountInto("#vue-otp", () =>
        h(AeField, { label: "Verification code", labelTag: "span" }, () =>
          h(AeOtpInput, { length: 4 }),
        ),
      );
      mountInto("#vue-rating", () =>
        h(AeField, { label: "Rating", labelTag: "span" }, () => h(AeRating, { modelValue: 3 })),
      );
      mountInto("#vue-file", () =>
        h(AeField, { label: "Config" }, () => h(AeFileInput, { accept: ".json" })),
      );
      mountInto("#vue-dropzone", () =>
        h(AeField, { label: "Upload", labelTag: "span" }, () =>
          h(AeDropzone, { accept: "image/png", hint: "PNG up to 8 MB" }),
        ),
      );
      mountInto("#vue-dp", () =>
        h(AeField, { label: "Doors open" }, () =>
          h(AeDatePicker, { modelValue: "2026-12-18", today: "2026-12-13" }),
        ),
      );

      await nextTick();

      const pairs: Array<[string, string]> = [
        ["#native-stepper .ae-stepper", "#vue-stepper .ae-stepper"],
        ["#native-color .ae-color-input", "#vue-color .ae-color-input"],
        ["#native-tags .ae-tags-input", "#vue-tags .ae-tags-input"],
        ["#native-combo .ae-combobox", "#vue-combo .ae-combobox"],
        ["#native-fs .ae-filter-select__trigger", "#vue-fs .ae-filter-select__trigger"],
        ["#native-otp .ae-otp", "#vue-otp .ae-otp"],
        ["#native-rating .ae-rating", "#vue-rating .ae-rating"],
        ["#native-file .ae-file-input", "#vue-file .ae-file-input"],
        ["#native-dropzone .ae-dropzone", "#vue-dropzone .ae-dropzone"],
        ["#native-dp .ae-date-picker", "#vue-dp .ae-date-picker"],
      ];

      for (const [nativeSel, vueSel] of pairs) {
        const nativeEl = fixture.root.querySelector<HTMLElement>(nativeSel)!;
        const vueEl = fixture.root.querySelector<HTMLElement>(vueSel)!;
        assertVisualParity(nativeEl, vueEl);
      }

      await assertAccessible(fixture.root);
    });
  }

  it("auto-wires AeField id, aria-describedby, aria-invalid, and disabled across rich controls", async () => {
    const fixture = mountFixture(`<main><div id="app"></div></main>`);
    cleanups.push(fixture.cleanup);

    const w = mount(
      defineComponent({
        render() {
          return h("div", [
            h(AeField, { label: "Seats", hint: "In steps of 8", error: "Too many" }, () =>
              h(AeStepper, { modelValue: 8, size: "lg" }),
            ),
            h(AeField, { label: "Brand colour", error: "Invalid hex" }, () =>
              h(AeColorInput, { modelValue: "#06B6D4" }),
            ),
            h(AeField, { label: "Topics", hint: "Comma adds" }, () =>
              h(AeTagsInput, { modelValue: [] }),
            ),
            h(AeField, { label: "Node", required: true }, () =>
              h(AeCombobox, { options: [{ value: "a", label: "Alpha" }] }),
            ),
            h(AeField, { label: "Config", disabled: true }, () => h(AeFileInput)),
            h(AeField, { label: "Doors open", hint: "YYYY-MM-DD" }, () =>
              h(AeDatePicker, { modelValue: "2026-12-18" }),
            ),
          ]);
        },
      }),
      { attachTo: fixture.root.querySelector<HTMLElement>("#app")! },
    );
    cleanups.push(() => w.unmount());
    await nextTick();

    const fields = w.findAll(".ae-field");
    const stLabel = fields[0]!.find("label");
    const stInput = fields[0]!.find("input");
    expect(stLabel.attributes("for")).toBe(stInput.attributes("id"));
    expect(stInput.attributes("aria-invalid")).toBe("true");
    expect(stInput.attributes("aria-describedby")).toContain("-error");
    expect(fields[0]!.find(".ae-stepper").classes()).toContain("ae-stepper--lg");

    const coInput = fields[1]!.find('input:not([type="color"])');
    expect(fields[1]!.find("label").attributes("for")).toBe(coInput.attributes("id"));
    expect(coInput.attributes("aria-invalid")).toBe("true");

    const tgInput = fields[2]!.find(".ae-tags-input__field");
    expect(fields[2]!.find("label").attributes("for")).toBe(tgInput.attributes("id"));
    expect(tgInput.attributes("aria-describedby")).toContain("-help");

    const cbInput = fields[3]!.find('[role="combobox"]');
    expect(fields[3]!.find("label").attributes("for")).toBe(cbInput.attributes("id"));
    expect(cbInput.attributes("required")).toBeDefined();

    const flInput = fields[4]!.find('input[type="file"]');
    expect(flInput.classes()).toContain("ae-file-input");
    expect(flInput.attributes("disabled")).toBeDefined();

    const dpInput = fields[5]!.find("input");
    expect(fields[5]!.find("label").attributes("for")).toBe(dpInput.attributes("id"));
    expect(dpInput.attributes("aria-describedby")).toContain("-help");

    await assertAccessible(fixture.root);
  });

  it("supports AeStepper, AeColorInput, AeTagsInput, AeOtpInput, and AeDropzone interactions", async () => {
    const fixture = mountFixture(`<main><div id="app"></div></main>`);
    cleanups.push(fixture.cleanup);

    const seats = ref(8);
    const colour = ref("#06B6D4");
    const tags = ref<string[]>(["lancache"]);
    const otp = ref("");
    const otpCompleted = ref("");
    const dropFiles = ref<File[]>([]);
    const dropError = ref("");

    const w = mount(
      defineComponent({
        render() {
          return h("div", [
            h(AeField, { label: "Seats" }, () =>
              h(AeStepper<number>, {
                modelValue: seats.value,
                "onUpdate:modelValue": (v: number) => (seats.value = v),
                min: 0,
                max: 16,
                step: 8,
              }),
            ),
            h(AeField, { label: "Colour" }, () =>
              h(AeColorInput, {
                modelValue: colour.value,
                "onUpdate:modelValue": (v: string) => (colour.value = v),
              }),
            ),
            h(AeField, { label: "Topics" }, () =>
              h(AeTagsInput, {
                modelValue: tags.value,
                "onUpdate:modelValue": (v: string[]) => (tags.value = v),
                maxTags: 2,
                maxLength: 10,
              }),
            ),
            h(AeField, { label: "Code", labelTag: "span" }, () =>
              h(AeOtpInput, {
                modelValue: otp.value,
                "onUpdate:modelValue": (v: string) => (otp.value = v),
                onComplete: (code: string) => (otpCompleted.value = code),
                length: 4,
              }),
            ),
            h(AeField, { label: "Archive", labelTag: "span" }, () =>
              h(AeDropzone, {
                modelValue: dropFiles.value,
                "onUpdate:modelValue": (v: File[]) => (dropFiles.value = v),
                accept: ".zip",
                maxSize: "1 KB",
                onError: (msg: string) => (dropError.value = msg),
              }),
            ),
          ]);
        },
      }),
      { attachTo: fixture.root.querySelector<HTMLElement>("#app")! },
    );
    cleanups.push(() => w.unmount());

    await w.find(".ae-stepper button:last-child").trigger("click");
    expect(seats.value).toBe(16);
    await w.find(".ae-stepper input").trigger("keydown", { key: "Home" });
    expect(seats.value).toBe(0);

    const hexInput = w.find<HTMLInputElement>('.ae-color-input input:not([type="color"])');
    await hexInput.setValue("#0af");
    await hexInput.trigger("change");
    expect(colour.value).toBe("#00AAFF");

    const tagField = w.find<HTMLInputElement>(".ae-tags-input__field");
    await tagField.setValue("waytoolongtag");
    await tagField.trigger("keydown", { key: "Enter" });
    expect(w.find(".ae-tags-input__error").text()).toContain("limit is 10");

    await tagField.setValue("aperture");
    await tagField.trigger("keydown", { key: "Enter" });
    expect(tags.value).toEqual(["lancache", "aperture"]);
    expect(w.find(".ae-tags-input__error").exists()).toBe(false);

    const otpFirst = w.find<HTMLInputElement>(".ae-otp__digit");
    const paste = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData: new DataTransfer(),
    });
    paste.clipboardData?.setData("text/plain", "7391");
    otpFirst.element.dispatchEvent(paste);
    await nextTick();
    expect(otp.value).toBe("7391");
    expect(otpCompleted.value).toBe("7391");

    const dzInput = w.find<HTMLInputElement>('.ae-dropzone input[type="file"]');
    assignFiles(dzInput.element, [new File(["x"], "bad.txt", { type: "text/plain" })]);
    await dzInput.trigger("change");
    expect(dropError.value).toContain("not an accepted file type");
    expect(w.find(".ae-dropzone .ae-error").exists()).toBe(true);

    assignFiles(dzInput.element, [new File(["ok"], "backup.zip", { type: "application/zip" })]);
    await dzInput.trigger("change");
    expect(dropFiles.value).toHaveLength(1);
    expect(w.find(".ae-dropzone__status").text()).toContain("backup.zip");
  });

  it("supports AeCombobox<T>, AeFilterSelect<T>, and AeDatePicker single & range with keyboard nav", async () => {
    const fixture = mountFixture(`<main><div id="app"></div></main>`);
    cleanups.push(fixture.cleanup);

    const selectedNode = ref<number | null>(null);
    const filterValues = ref<string[]>(["a.1"]);
    const rangeVal = ref<{ start: string | null; end: string | null }>({
      start: "2026-12-18",
      end: "2026-12-20",
    });

    const w = mount(
      defineComponent({
        render() {
          return h("div", [
            h(AeField, { label: "Node" }, () =>
              h(AeCombobox<number>, {
                modelValue: selectedNode.value,
                "onUpdate:modelValue": (v: number | number[] | null) =>
                  (selectedNode.value = typeof v === "number" ? v : null),
                options: [
                  { value: 1, label: "lancache-01", meta: "10.0.0.1" },
                  { value: 2, label: "aperture-gw-01", meta: "10.0.0.2" },
                ],
                forceFallback: true,
              }),
            ),
            h(AeFilterSelect<string>, {
              label: "Action",
              modelValue: filterValues.value,
              "onUpdate:modelValue": (v: string[]) => (filterValues.value = v),
              options: [
                { value: "a.1", label: "Alpha one", group: "Alpha" },
                { value: "a.2", label: "Alpha two", group: "Alpha" },
                { value: "b.1", label: "Beta one", group: "Beta" },
              ],
              searchThreshold: 2,
              forceFallback: true,
            }),
            h(AeField, { label: "Event weekend" }, () =>
              h(AeDatePicker, {
                modelValue: rangeVal.value,
                "onUpdate:modelValue": (v: unknown) =>
                  (rangeVal.value = v as { start: string | null; end: string | null }),
                range: true,
                inline: true,
                today: "2026-12-13",
              }),
            ),
          ]);
        },
      }),
      { attachTo: fixture.root.querySelector<HTMLElement>("#app")! },
    );
    cleanups.push(() => w.unmount());
    await nextTick();

    const cbInput = w.find<HTMLInputElement>('[role="combobox"]');
    await cbInput.setValue("gw");
    await cbInput.trigger("keydown", { key: "ArrowDown" });
    await cbInput.trigger("keydown", { key: "Enter" });
    expect(selectedNode.value).toBe(2);

    const groupAll = w.find<HTMLInputElement>(".ae-filter-select__all");
    expect(groupAll.element.indeterminate).toBe(true);
    await groupAll.setValue(true);
    expect(filterValues.value).toEqual(["a.1", "a.2"]);
    expect(w.find(".ae-filter-select__trigger .ae-badge--count").text()).toBe("2");

    await w.find(".ae-filter-select__clear").trigger("click");
    expect(filterValues.value).toEqual([]);

    const activeDay = w.find<HTMLButtonElement>('.ae-date-picker__day[tabindex="0"]');
    expect(activeDay.attributes("data-date")).toBe("2026-12-18");
    await activeDay.trigger("keydown", { key: "ArrowRight" });
    expect(w.find('.ae-date-picker__day[tabindex="0"]').attributes("data-date")).toBe("2026-12-19");

    await w.find('.ae-date-picker__day[data-date="2026-12-15"]').trigger("click");
    expect(w.find(".ae-date-picker__hint").text()).toBe("Choose the end date");
    await w.find('.ae-date-picker__day[data-date="2026-12-17"]').trigger("click");
    expect(rangeVal.value).toEqual({ start: "2026-12-15", end: "2026-12-17" });

    await assertAccessible(fixture.root);
  });

  it("AeCombobox renders grouped options with labelled groups, filters within groups, and skips headings and disabled options", async () => {
    const fixture = mountFixture(`<main><div id="app"></div></main>`);
    cleanups.push(fixture.cleanup);

    const picked = ref<string | null>(null);
    const w = mount(
      defineComponent({
        render() {
          return h(AeField, { label: "Network" }, () =>
            h(AeCombobox<string>, {
              modelValue: picked.value,
              "onUpdate:modelValue": (v: string | string[] | null) =>
                (picked.value = typeof v === "string" ? v : null),
              options: [
                { value: "a1", label: "Alpha one", group: "Acme" },
                { value: "a2", label: "Alpha joined", group: "Acme", disabled: true },
                { value: "b1", label: "Beta one", group: "Bolt" },
              ],
              forceFallback: true,
            }),
          );
        },
      }),
      { attachTo: fixture.root.querySelector<HTMLElement>("#app")! },
    );
    cleanups.push(() => w.unmount());
    await nextTick();

    const input = w.find<HTMLInputElement>('[role="combobox"]');
    await input.trigger("keydown", { key: "ArrowDown" });
    await nextTick();

    const groups = w.findAll('[role="group"]');
    expect(groups.map((g) => g.find(".ae-combobox__heading").text())).toEqual(["Acme", "Bolt"]);
    for (const group of groups) {
      const heading = group.find(".ae-combobox__heading").element;
      expect(group.attributes("aria-labelledby")).toBe(heading.id);
    }
    expect(w.findAll('[role="option"]')).toHaveLength(3);

    expect(input.attributes("aria-activedescendant")).toBe(
      w.findAll('[role="option"]')[0]!.attributes("id"),
    );
    await input.trigger("keydown", { key: "ArrowDown" });
    expect(input.attributes("aria-activedescendant")).toBe(
      w.findAll('[role="option"]')[2]!.attributes("id"),
    );

    await input.setValue("bolt");
    expect(w.findAll('[role="group"]').map((g) => g.find(".ae-combobox__heading").text())).toEqual([
      "Bolt",
    ]);

    await input.setValue("alpha");
    expect(w.findAll('[role="group"]')).toHaveLength(1);
    await input.trigger("keydown", { key: "ArrowDown" });
    await input.trigger("keydown", { key: "Enter" });
    expect(picked.value).toBe("a1");

    await assertAccessible(fixture.root);
  });

  it("AeCombobox shows all options on open with the selected one active, and filters only after editing", async () => {
    const fixture = mountFixture(`<main><div id="app"></div></main>`);
    cleanups.push(fixture.cleanup);
    const w = mount(
      defineComponent({
        render() {
          return h(AeCombobox<string>, {
            modelValue: "b",
            options: [
              { value: "a", label: "Alpha" },
              { value: "b", label: "Beta" },
              { value: "c", label: "Gamma" },
            ],
            forceFallback: true,
          });
        },
      }),
      { attachTo: fixture.root.querySelector<HTMLElement>("#app")! },
    );
    cleanups.push(() => w.unmount());
    await nextTick();

    const input = w.find<HTMLInputElement>('[role="combobox"]');
    expect(input.element.value).toBe("Beta");
    await input.trigger("keydown", { key: "ArrowDown" });
    await nextTick();
    const opts = w.findAll('[role="option"]');
    expect(opts).toHaveLength(3);
    expect(input.attributes("aria-activedescendant")).toBe(opts[1]!.attributes("id"));

    await input.setValue("Gam");
    expect(w.findAll('[role="option"]')).toHaveLength(1);

    await input.trigger("keydown", { key: "Escape" });
    await input.trigger("pointerdown");
    await nextTick();
    expect(input.attributes("aria-expanded")).toBe("true");
    const reopened = w.findAll('[role="option"]');
    expect(reopened).toHaveLength(3);
    expect(input.attributes("aria-activedescendant")).toBe(reopened[1]!.attributes("id"));

    await input.trigger("pointerdown");
    expect(input.attributes("aria-expanded")).toBe("false");
  });

  it("AeCombobox keeps duplicate labels in different groups distinct and submits the value via name", async () => {
    const fixture = mountFixture(`<main><form id="f"><div id="app"></div></form></main>`);
    cleanups.push(fixture.cleanup);
    const picked = ref<string | null>("two");
    const w = mount(
      defineComponent({
        render() {
          return h(AeCombobox<string>, {
            name: "network",
            modelValue: picked.value,
            "onUpdate:modelValue": (v: string | string[] | null) =>
              (picked.value = typeof v === "string" ? v : null),
            options: [
              { value: "one", label: "Home LAN", group: "Account one" },
              { value: "two", label: "Home LAN", group: "Account two" },
            ],
            forceFallback: true,
          });
        },
      }),
      { attachTo: fixture.root.querySelector<HTMLElement>("#app")! },
    );
    cleanups.push(() => w.unmount());
    await nextTick();

    const form = fixture.root.querySelector<HTMLFormElement>("#f")!;
    const input = w.find<HTMLInputElement>('[role="combobox"]');
    expect(input.element.value).toBe("Home LAN");
    expect(new FormData(form).get("network")).toBe("two");

    await input.trigger("pointerdown");
    await nextTick();
    const opts = w.findAll('[role="option"]');
    expect(opts).toHaveLength(2);
    expect(opts.map((o) => o.attributes("aria-selected"))).toEqual(["false", "true"]);

    await opts[0]!.trigger("click");
    expect(picked.value).toBe("one");
    await nextTick();
    expect(new FormData(form).get("network")).toBe("one");
  });
});

describe("AeFilterSelect keyboard focus", () => {
  it.each([
    [false, ".ae-filter-select__list input:not(:disabled)"],
    [true, 'input[type="search"]'],
  ])("moves back into the list after Clear (search box: %s)", async (searchable, target) => {
    const wrapper = mount(AeFilterSelect, {
      props: {
        label: "State",
        searchable,
        modelValue: ["failed"],
        options: [
          { value: "off", label: "Offline", disabled: true },
          { value: "ready", label: "Ready" },
          { value: "failed", label: "Failed" },
        ],
      },
      attachTo: document.body,
    });
    cleanups.push(() => wrapper.unmount());
    wrapper.find<HTMLElement>("[popover]").element.showPopover();
    await expect.poll(() => document.activeElement?.tagName).toBe("INPUT");
    const option = wrapper.find<HTMLInputElement>('input[value="ready"]').element;
    option.focus();
    await userEvent.keyboard(" ");
    expect(document.activeElement).toBe(option);

    wrapper.find<HTMLElement>(".ae-filter-select__clear").element.focus();
    await userEvent.keyboard("{Enter}");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([[]]);
    expect(document.activeElement).toBe(wrapper.find(target).element);
  });

  it("skips a disabled first option on opening", async () => {
    const wrapper = mount(AeFilterSelect, {
      props: {
        label: "State",
        options: [
          { value: "off", label: "Offline", disabled: true },
          { value: "ready", label: "Ready" },
        ],
      },
      attachTo: document.body,
    });
    cleanups.push(() => wrapper.unmount());
    wrapper.find<HTMLElement>("[popover]").element.showPopover();
    await expect
      .poll(() => document.activeElement)
      .toBe(wrapper.find('input[value="ready"]').element);
  });
});
