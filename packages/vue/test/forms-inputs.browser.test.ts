import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeButton,
  AeField,
  AeFieldset,
  AeFormActions,
  AeFormGrid,
  AeFormSection,
  AeInput,
  AeInputGroup,
  AePasswordReveal,
  AeSearch,
  AeSelect,
  AeTextarea,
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

describe("Vue form structure, AeField auto-wiring, and text inputs", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main style="width: 720px">
          <div id="native-field">
            <div class="ae-field">
              <label class="ae-label" for="n-host">Hostname<span class="ae-label__req" aria-hidden="true">*</span></label>
              <input class="ae-input ae-input--mono" id="n-host" required value="cache-01" aria-describedby="n-host-help">
              <p class="ae-help" id="n-host-help">Lowercase letters, numbers and hyphens.</p>
            </div>
          </div>
          <div id="vue-field"></div>

          <div id="native-group">
            <div class="ae-field">
              <label class="ae-label" for="n-url">Portal address</label>
              <div class="ae-input-group">
                <span class="ae-input-group__addon">https://</span>
                <input class="ae-input" id="n-url" value="wifi.example.net">
                <span class="ae-input-group__addon">.lan</span>
              </div>
            </div>
          </div>
          <div id="vue-group"></div>

          <div id="native-search">
            <div class="ae-field">
              <label class="ae-label" for="n-search">Search nodes</label>
              <div class="ae-input-group ae-search">
                <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
                <input class="ae-input" id="n-search" type="search" placeholder="Name or IP">
                <kbd class="ae-search__kbd">/</kbd>
              </div>
            </div>
          </div>
          <div id="vue-search"></div>

          <div id="native-pw">
            <div class="ae-field">
              <label class="ae-label" for="n-pw">Password</label>
              <div class="ae-input-group ae-password">
                <input class="ae-input" id="n-pw" type="password" value="hunter2">
                <button class="ae-input-group__action ae-reveal" type="button" aria-pressed="false" aria-label="Show password">
                  <i class="ae-i ae-reveal__show ae-i-eye" aria-hidden="true"></i>
                  <i class="ae-i ae-reveal__hide ae-i-eye-off" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
          <div id="vue-pw"></div>

          <div id="native-select">
            <div class="ae-field">
              <label class="ae-label" for="n-sel">Cache role</label>
              <select class="ae-select" id="n-sel">
                <option value="both" selected>Cache and DNS</option>
                <option value="cache">Cache only</option>
              </select>
            </div>
          </div>
          <div id="vue-select"></div>

          <div id="native-ta">
            <div class="ae-field">
              <label class="ae-label" for="n-ta">Notes</label>
              <textarea class="ae-textarea ae-textarea--mono" id="n-ta" rows="3">slice 1m;</textarea>
            </div>
          </div>
          <div id="vue-ta"></div>

          <div id="native-fieldset">
            <fieldset class="ae-fieldset ae-fieldset--boxed">
              <legend class="ae-legend">Options</legend>
              <div class="ae-form-grid ae-form-grid--2">
                <div class="ae-field"><label class="ae-label" for="n-g1">First</label><input class="ae-input" id="n-g1" value="Priya"></div>
                <div class="ae-field"><label class="ae-label" for="n-g2">Last</label><input class="ae-input" id="n-g2" value="Raman"></div>
              </div>
            </fieldset>
          </div>
          <div id="vue-fieldset"></div>

          <div id="native-actions">
            <div class="ae-form-actions ae-form-actions--end">
              <button class="ae-btn ae-btn--ghost" type="button">Cancel</button>
              <button class="ae-btn ae-btn--primary" type="button">Save</button>
            </div>
          </div>
          <div id="vue-actions"></div>

          <div id="native-section">
            <section class="ae-form-section" aria-labelledby="n-sec-h">
              <div class="ae-form-section__head"><h3 id="n-sec-h">Event</h3><p>Shown on the captive portal.</p></div>
              <div class="ae-form-section__body">
                <div class="ae-field"><label class="ae-label" for="n-ev">Name</label><input class="ae-input" id="n-ev" value="Severn LAN"></div>
              </div>
            </section>
          </div>
          <div id="vue-section"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const vField = mount(AeField, {
        props: {
          label: "Hostname",
          required: true,
          hint: "Lowercase letters, numbers and hyphens.",
        },
        slots: { default: () => h(AeInput, { modelValue: "cache-01", mono: true }) },
        attachTo: fixture.root.querySelector("#vue-field")!,
      });

      const vGroup = mount(AeField, {
        props: { label: "Portal address" },
        slots: {
          default: () =>
            h(
              AeInputGroup,
              { prefix: "https://", suffix: ".lan" },
              { default: () => h(AeInput, { modelValue: "wifi.example.net" }) },
            ),
        },
        attachTo: fixture.root.querySelector("#vue-group")!,
      });

      const vSearch = mount(AeField, {
        props: { label: "Search nodes" },
        slots: {
          default: () =>
            h(AeSearch, { placeholder: "Name or IP", shortcut: "/", clearable: false }),
        },
        attachTo: fixture.root.querySelector("#vue-search")!,
      });

      const vPw = mount(AeField, {
        props: { label: "Password" },
        slots: { default: () => h(AePasswordReveal, { modelValue: "hunter2" }) },
        attachTo: fixture.root.querySelector("#vue-pw")!,
      });

      const vSelect = mount(AeField, {
        props: { label: "Cache role" },
        slots: {
          default: () =>
            h(AeSelect, {
              modelValue: "both",
              options: [
                { value: "both", label: "Cache and DNS" },
                { value: "cache", label: "Cache only" },
              ],
            }),
        },
        attachTo: fixture.root.querySelector("#vue-select")!,
      });

      const vTa = mount(AeField, {
        props: { label: "Notes" },
        slots: { default: () => h(AeTextarea, { modelValue: "slice 1m;", mono: true, rows: 3 }) },
        attachTo: fixture.root.querySelector("#vue-ta")!,
      });

      const vFieldset = mount(AeFieldset, {
        props: { legend: "Options", boxed: true },
        slots: {
          default: () =>
            h(AeFormGrid, { columns: 2 }, () => [
              h(AeField, { label: "First" }, () => h(AeInput, { modelValue: "Priya" })),
              h(AeField, { label: "Last" }, () => h(AeInput, { modelValue: "Raman" })),
            ]),
        },
        attachTo: fixture.root.querySelector("#vue-fieldset")!,
      });

      const vActions = mount(AeFormActions, {
        props: { align: "end" },
        slots: {
          default: () => [
            h(AeButton, { variant: "ghost" }, () => "Cancel"),
            h(AeButton, { variant: "primary" }, () => "Save"),
          ],
        },
        attachTo: fixture.root.querySelector("#vue-actions")!,
      });

      const vSection = mount(AeFormSection, {
        props: { title: "Nodes", description: "Shown on the captive portal." },
        slots: {
          default: () =>
            h(AeField, { label: "Name" }, () => h(AeInput, { modelValue: "Severn LAN" })),
        },
        attachTo: fixture.root.querySelector("#vue-section")!,
      });

      cleanups.push(() => {
        vField.unmount();
        vGroup.unmount();
        vSearch.unmount();
        vPw.unmount();
        vSelect.unmount();
        vTa.unmount();
        vFieldset.unmount();
        vActions.unmount();
        vSection.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-field .ae-field")!, vField.element);
      assertVisualParity(
        fixture.root.querySelector("#native-field .ae-input")!,
        vField.find(".ae-input").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-group .ae-input-group")!,
        vGroup.find(".ae-input-group").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-search .ae-search")!,
        vSearch.find(".ae-search").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-pw .ae-password")!,
        vPw.find(".ae-password").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-select .ae-select")!,
        vSelect.find(".ae-select").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-ta .ae-textarea")!,
        vTa.find(".ae-textarea").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-fieldset .ae-fieldset")!,
        vFieldset.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-actions .ae-form-actions")!,
        vActions.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-section .ae-form-section")!,
        vSection.element,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("auto-wires label[for], aria-describedby, aria-invalid, disabled, required and honours explicit overrides", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const hostVal = ref("cache_01");
    const overrideVal = ref("ok");

    const Harness = defineComponent({
      setup() {
        return () =>
          h("div", [
            h(
              AeField,
              {
                label: "Node name",
                hint: "Becomes the hostname.",
                error: "Use hyphens only.",
                required: true,
              },
              () =>
                h(AeInput, {
                  modelValue: hostVal.value,
                  "onUpdate:modelValue": (v: string) => {
                    hostVal.value = v;
                  },
                }),
            ),
            h(
              AeField,
              {
                label: "Overridden field",
                hint: "Field hint",
                error: "Field error",
                disabled: true,
              },
              () =>
                h(AeInput, {
                  id: "explicit-id",
                  modelValue: overrideVal.value,
                  invalid: false,
                  disabled: false,
                  ariaDescribedby: "custom-desc",
                  "onUpdate:modelValue": (v: string) => {
                    overrideVal.value = v;
                  },
                }),
            ),
            h("p", { id: "custom-desc" }, "External description"),
          ]);
      },
    });

    const wrapper = mount(Harness, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const fields = wrapper.findAll(".ae-field");
    const autoLabel = fields[0]!.find("label");
    const autoInput = fields[0]!.find("input");
    const autoError = fields[0]!.find(".ae-error");
    const autoHelp = fields[0]!.find(".ae-help");

    expect(autoInput.attributes("id")).toBeTruthy();
    expect(autoLabel.attributes("for")).toBe(autoInput.attributes("id"));
    expect(autoInput.attributes("aria-invalid")).toBe("true");
    expect(autoInput.attributes("required")).toBeDefined();

    const describedBy = autoInput.attributes("aria-describedby") ?? "";
    expect(describedBy.split(" ")).toContain(autoError.attributes("id"));
    expect(describedBy.split(" ")).toContain(autoHelp.attributes("id"));

    const overrideLabel = fields[1]!.find("label");
    const overrideInput = fields[1]!.find("input");
    expect(overrideInput.attributes("id")).toBe("explicit-id");
    expect(overrideLabel.attributes("for")).toBe("explicit-id");
    expect(overrideInput.attributes("aria-invalid")).toBeUndefined();
    expect(overrideInput.attributes("disabled")).toBeUndefined();
    expect(overrideInput.attributes("aria-describedby")).toBe("custom-desc");

    await assertAccessible(fixture.root);
  });

  it("supports defineModel, character counters, Search clear, PasswordReveal, autoGrow Textarea, and FormData submission", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const query = ref("lancache");
    const secret = ref("hunter2");
    const secretVisible = ref(false);
    const notes = ref("Short note");
    const role = ref("cache");
    let submitted: Record<string, string> | null = null;

    const Harness = defineComponent({
      setup() {
        return () =>
          h(
            "form",
            {
              id: "test-form",
              onSubmit: (event: Event) => {
                event.preventDefault();
                const fd = new FormData(event.target as HTMLFormElement);
                submitted = Object.fromEntries(
                  Array.from(fd.entries()).map(([k, v]) => [k, String(v)]),
                );
              },
            },
            [
              h(AeField, { label: "Search" }, () =>
                h(AeSearch, {
                  name: "query",
                  modelValue: query.value,
                  "onUpdate:modelValue": (v: string) => {
                    query.value = v;
                  },
                }),
              ),
              h(AeField, { label: "Password" }, () =>
                h(AePasswordReveal, {
                  name: "secret",
                  modelValue: secret.value,
                  visible: secretVisible.value,
                  "onUpdate:modelValue": (v: string) => {
                    secret.value = v;
                  },
                  "onUpdate:visible": (v: boolean) => {
                    secretVisible.value = v;
                  },
                }),
              ),
              h(AeField, { label: "Notes", maxCount: 15, hint: "Admin only." }, () =>
                h(AeTextarea, {
                  name: "notes",
                  autoGrow: true,
                  modelValue: notes.value,
                  "onUpdate:modelValue": (v: string) => {
                    notes.value = v;
                  },
                }),
              ),
              h(AeField, { label: "Role" }, () =>
                h(AeSelect, {
                  name: "role",
                  modelValue: role.value,
                  "onUpdate:modelValue": (v: string) => {
                    role.value = v;
                  },
                  options: [
                    { value: "both", label: "Cache and DNS" },
                    { value: "cache", label: "Cache only" },
                  ],
                }),
              ),
              h(AeButton, { variant: "primary", type: "submit" }, () => "Submit"),
            ],
          );
      },
    });

    const wrapper = mount(Harness, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const clearBtn = wrapper.find(".ae-search__clear");
    expect(clearBtn.exists()).toBe(true);
    await clearBtn.trigger("click");
    expect(query.value).toBe("");
    expect(wrapper.find(".ae-search__clear").exists()).toBe(false);

    const pwInput = wrapper.find<HTMLInputElement>(".ae-password input");
    const pwBtn = wrapper.find(".ae-password .ae-reveal");
    expect(pwInput.element.type).toBe("password");
    expect(pwBtn.attributes("aria-pressed")).toBe("false");
    await pwBtn.trigger("click");
    expect(secretVisible.value).toBe(true);
    expect(pwInput.element.type).toBe("text");
    expect(pwBtn.attributes("aria-pressed")).toBe("true");
    expect(pwBtn.attributes("aria-label")).toBe("Hide password");

    const ta = wrapper.find<HTMLTextAreaElement>("textarea");
    const initialHeight = ta.element.getBoundingClientRect().height;
    const counter = wrapper.find(".ae-field__counter");
    expect(counter.text()).toBe("10 / 15");

    notes.value = "Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6";
    await nextTick();
    expect(ta.element.getBoundingClientRect().height).toBeGreaterThan(initialHeight);
    expect(counter.text()).toBe("26 over");
    expect(counter.attributes("data-over")).toBe("");
    expect(ta.attributes("aria-invalid")).toBe("true");

    query.value = "steam";
    await nextTick();
    await wrapper.find("form").trigger("submit");
    expect(submitted).toEqual({
      query: "steam",
      secret: "hunter2",
      notes: "Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6",
      role: "cache",
    });

    await assertAccessible(fixture.root);
  });

  it("AeInputGroup autoWidth renders ae-input-group--auto", () => {
    const wrapper = mount(AeInputGroup, { props: { autoWidth: true } });
    expect(wrapper.classes()).toContain("ae-input-group--auto");
    expect(mount(AeInputGroup).classes()).not.toContain("ae-input-group--auto");
  });

  it("AeInput autoWidth renders ae-input--auto with native parity", () => {
    const fixture = mountFixture(`
      <div style="width: 440px">
        <input class="ae-input ae-input--auto" id="native-auto" type="number" value="10" aria-label="Priority (Native)" />
        <div id="vue-auto"></div>
      </div>
    `);
    cleanups.push(fixture.cleanup);
    const wrapper = mount(AeInput, {
      props: { autoWidth: true, type: "number", modelValue: "10" },
      attrs: { "aria-label": "Priority (Vue)" },
      attachTo: fixture.root.querySelector("#vue-auto")!,
    });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.classes()).toContain("ae-input--auto");
    expect(mount(AeInput).classes()).not.toContain("ae-input--auto");
    assertVisualParity(
      fixture.root.querySelector<HTMLElement>("#native-auto")!,
      wrapper.element as HTMLElement,
    );
  });
});
