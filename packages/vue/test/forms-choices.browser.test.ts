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
  AeCheckbox,
  AeChoiceCard,
  AeChoiceGrid,
  AeField,
  AeFieldset,
  AeInput,
  AeRadio,
  AeRange,
  AeSaveBar,
  AeSegmented,
  AeSwitch,
  useCheckAll,
  useDirtyForm,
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

describe("Vue selection controls, Range, and SaveBar", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main style="width: 720px">
          <div id="native-check">
            <label class="ae-check">
              <input type="checkbox" checked>
              <span class="ae-check__text">Prefill overnight<span class="ae-help">Queue top games at 02:00.</span></span>
            </label>
          </div>
          <div id="vue-check"></div>

          <div id="native-radio">
            <label class="ae-radio"><input type="radio" name="n-slice" value="1" checked> 1 MB</label>
          </div>
          <div id="vue-radio"></div>

          <div id="native-switch">
            <label class="ae-switch ae-switch--spread">
              <input type="checkbox" role="switch" checked>
              <span class="ae-switch__text">Throttle during events<span class="ae-help">Cap each client at 100 Mbit/s.</span></span>
            </label>
          </div>
          <div id="vue-switch"></div>

          <div id="native-choice">
            <div class="ae-choice-grid">
              <label class="ae-choice-card">
                <input type="radio" name="n-mode" value="mono" checked>
                <span class="ae-choice-card__title">Monolithic</span>
                <span class="ae-choice-card__desc">One container for every service.</span>
                <span class="ae-choice-card__meta">Up to 2 Gbit/s</span>
              </label>
              <label class="ae-choice-card">
                <input type="radio" name="n-mode" value="sni">
                <span class="ae-choice-card__title">Sniproxy</span>
                <span class="ae-choice-card__desc">Passes HTTPS through untouched.</span>
                <span class="ae-choice-card__meta">No disk needed</span>
              </label>
            </div>
          </div>
          <div id="vue-choice"></div>

          <div id="native-seg">
            <div class="ae-segmented ae-segmented--block" role="radiogroup" aria-label="Time range">
              <label><input type="radio" name="n-seg" value="1h"> 1 h</label>
              <label><input type="radio" name="n-seg" value="24h" checked> 24 h</label>
              <label><input type="radio" name="n-seg" value="7d"> 7 d</label>
            </div>
          </div>
          <div id="vue-seg"></div>

          <div id="native-range">
            <div class="ae-field">
              <label class="ae-label" for="n-rg">Cache size</label>
              <div class="ae-range-row">
                <input class="ae-range" id="n-rg" type="range" min="1" max="16" value="6" style="--ae-range-pos: 33.33333333333333%;">
                <output class="ae-range__value" for="n-rg">6 TB</output>
              </div>
            </div>
          </div>
          <div id="vue-range"></div>

          <div id="native-savebar">
            <div class="ae-savebar" role="region" aria-label="Native unsaved changes" style="position: static; animation: none">
              <span class="ae-savebar__text" aria-live="polite">2 unsaved changes</span>
              <button class="ae-btn ae-btn--ghost" type="button">Discard</button>
              <button class="ae-btn ae-btn--primary" type="button">Save changes</button>
            </div>
          </div>
          <div id="vue-savebar"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const vCheck = mount(AeCheckbox, {
        props: {
          modelValue: true,
          label: "Prefill overnight",
          description: "Queue top games at 02:00.",
        },
        attachTo: fixture.root.querySelector("#vue-check")!,
      });

      const vRadio = mount(AeRadio, {
        props: { modelValue: "1", value: "1", name: "v-slice", label: "1 MB" },
        attachTo: fixture.root.querySelector("#vue-radio")!,
      });

      const vSwitch = mount(AeSwitch, {
        props: {
          modelValue: true,
          spread: true,
          label: "Throttle during events",
          description: "Cap each client at 100 Mbit/s.",
        },
        attachTo: fixture.root.querySelector("#vue-switch")!,
      });

      const vChoice = mount(AeChoiceGrid, {
        slots: {
          default: () => [
            h(AeChoiceCard, {
              modelValue: "mono",
              value: "mono",
              name: "v-mode",
              title: "Monolithic",
              description: "One container for every service.",
              meta: "Up to 2 Gbit/s",
            }),
            h(AeChoiceCard, {
              modelValue: "mono",
              value: "sni",
              name: "v-mode",
              title: "Sniproxy",
              description: "Passes HTTPS through untouched.",
              meta: "No disk needed",
            }),
          ],
        },
        attachTo: fixture.root.querySelector("#vue-choice")!,
      });

      const vSeg = mount(AeSegmented, {
        props: {
          modelValue: "24h",
          label: "Vue time range",
          block: true,
          options: [
            { value: "1h", label: "1 h" },
            { value: "24h", label: "24 h" },
            { value: "7d", label: "7 d" },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-seg")!,
      });

      const vRange = mount(AeField, {
        props: { label: "Cache size" },
        slots: { default: () => h(AeRange, { modelValue: 6, min: 1, max: 16, unit: "TB" }) },
        attachTo: fixture.root.querySelector("#vue-range")!,
      });

      const vSaveBar = mount(AeSaveBar, {
        props: { open: true, count: 2, label: "Vue unsaved changes" },
        attrs: { style: "position: static; animation: none" },
        attachTo: fixture.root.querySelector("#vue-savebar")!,
      });

      cleanups.push(() => {
        vCheck.unmount();
        vRadio.unmount();
        vSwitch.unmount();
        vChoice.unmount();
        vSeg.unmount();
        vRange.unmount();
        vSaveBar.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-check .ae-check")!, vCheck.element);
      assertVisualParity(fixture.root.querySelector("#native-radio .ae-radio")!, vRadio.element);
      assertVisualParity(fixture.root.querySelector("#native-switch .ae-switch")!, vSwitch.element);
      assertVisualParity(
        fixture.root.querySelector("#native-choice .ae-choice-grid")!,
        vChoice.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-choice .ae-choice-card")!,
        vChoice.find(".ae-choice-card").element,
      );
      assertVisualParity(fixture.root.querySelector("#native-seg .ae-segmented")!, vSeg.element);
      assertVisualParity(
        fixture.root.querySelector("#native-range .ae-range-row")!,
        vRange.find(".ae-range-row").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-savebar .ae-savebar")!,
        vSaveBar.element,
      );

      // SaveBar stays ink surface in both themes with Ink-on-Cyan primary button.
      expect(getComputedStyle(vSaveBar.find(".ae-btn--primary").element).color).toBe(
        "rgb(11, 13, 23)",
      );

      await assertAccessible(fixture.root);
    });
  }

  it("supports useCheckAll indeterminate tri-state and checkbox array bindings", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const services = ["steam", "epic", "bnet"] as const;
    const selected = ref<string[]>(["steam"]);

    const Harness = defineComponent({
      setup() {
        const { allChecked, indeterminate, toggleAll } = useCheckAll(services, selected);
        return () =>
          h(AeFieldset, { legend: "Services" }, () =>
            h("div", { class: "ae-check-group" }, [
              h(AeCheckbox, {
                id: "master",
                modelValue: allChecked.value,
                indeterminate: indeterminate.value,
                label: "All services",
                "onUpdate:modelValue": (val: boolean | readonly (string | number)[]) => {
                  toggleAll(Boolean(val));
                },
              }),
              ...services.map((svc) =>
                h(AeCheckbox, {
                  key: svc,
                  value: svc,
                  label: svc,
                  modelValue: selected.value,
                  "onUpdate:modelValue": (val: boolean | readonly (string | number)[]) => {
                    if (Array.isArray(val)) {
                      selected.value = val.map(String);
                    }
                  },
                }),
              ),
            ]),
          );
      },
    });

    const wrapper = mount(Harness, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const masterInput = wrapper.find<HTMLInputElement>("#master").element;
    expect(masterInput.checked).toBe(false);
    expect(masterInput.indeterminate).toBe(true);

    // Clicking master from indeterminate selects all
    await wrapper.find("#master").setValue(true);
    await nextTick();
    expect(selected.value).toEqual(["steam", "epic", "bnet"]);
    expect(masterInput.checked).toBe(true);
    expect(masterInput.indeterminate).toBe(false);

    // Clicking master from checked clears all
    await wrapper.find("#master").setValue(false);
    await nextTick();
    expect(selected.value).toEqual([]);
    expect(masterInput.checked).toBe(false);
    expect(masterInput.indeterminate).toBe(false);

    await assertAccessible(fixture.root);
  });

  it("tracks dirty state via useDirtyForm + AeSaveBar, discards cleanly, commits, and submits FormData", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    let savedPayload: Record<string, string> | null = null;

    const Harness = defineComponent({
      setup() {
        const form = useDirtyForm({
          name: "lancache-01",
          mode: "mono",
          slice: "1",
          size: 6,
          prefill: true,
        });

        const handleSave = () => {
          form.commit();
        };

        return () =>
          h(
            "form",
            {
              onSubmit: (event: Event) => {
                event.preventDefault();
                const fd = new FormData(event.target as HTMLFormElement);
                savedPayload = Object.fromEntries(
                  Array.from(fd.entries()).map(([k, v]) => [k, String(v)]),
                );
              },
            },
            [
              h(AeField, { label: "Node name" }, () =>
                h(AeInput, {
                  name: "name",
                  modelValue: form.values.value.name,
                  "onUpdate:modelValue": (v: string) => {
                    form.values.value.name = v;
                  },
                }),
              ),
              h(AeField, { label: "Slice size", labelTag: "span" }, () =>
                h(AeSegmented, {
                  name: "slice",
                  modelValue: form.values.value.slice,
                  "onUpdate:modelValue": (v: string) => {
                    form.values.value.slice = v;
                  },
                  options: [
                    { value: "1", label: "1 MB" },
                    { value: "4", label: "4 MB" },
                  ],
                }),
              ),
              h(AeField, { label: "Cache size" }, () =>
                h(AeRange, {
                  name: "size",
                  min: 1,
                  max: 16,
                  unit: "TB",
                  showScale: true,
                  modelValue: form.values.value.size,
                  "onUpdate:modelValue": (v: number) => {
                    form.values.value.size = v;
                  },
                }),
              ),
              h(AeSwitch, {
                name: "prefill",
                label: "Prefill overnight",
                modelValue: form.values.value.prefill,
                "onUpdate:modelValue": (v: boolean) => {
                  form.values.value.prefill = v;
                },
              }),
              h(AeSaveBar, {
                open: form.dirty.value,
                count: form.dirtyCount.value,
                onDiscard: form.discard,
                onSave: handleSave,
              }),
            ],
          );
      },
    });

    const wrapper = mount(Harness, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const bar = wrapper.find<HTMLElement>(".ae-savebar");
    expect(bar.element.hidden).toBe(true);

    // Edit input + range + switch
    const input = wrapper.find<HTMLInputElement>('input[name="name"]');
    await input.setValue("lancache-02");
    const range = wrapper.find<HTMLInputElement>('input[type="range"]');
    await range.setValue("12");
    await nextTick();

    expect(bar.element.hidden).toBe(false);
    expect(bar.find(".ae-savebar__text").text()).toBe("2 unsaved changes");
    expect(wrapper.find(".ae-range__value").text()).toBe("12 TB");

    // Verify segmented auto-wired aria-labelledby from AeField labelTag="span"
    const seg = wrapper.find(".ae-segmented");
    const segLabelId = seg.attributes("aria-labelledby");
    expect(segLabelId).toBeTruthy();
    expect(wrapper.find(`#${segLabelId}`).text()).toBe("Slice size");

    // Discard restores all fields and hides savebar
    await bar.find(".ae-btn--ghost").trigger("click");
    await nextTick();
    expect(input.element.value).toBe("lancache-01");
    expect(range.element.value).toBe("6");
    expect(bar.element.hidden).toBe(true);

    // Edit again and save (commit)
    await input.setValue("lancache-03");
    await nextTick();
    expect(bar.element.hidden).toBe(false);
    await bar.find(".ae-btn--primary").trigger("click");
    await nextTick();
    expect(bar.element.hidden).toBe(true);
    expect(input.element.value).toBe("lancache-03");

    // Submit form and confirm FormData
    await wrapper.find("form").trigger("submit");
    expect(savedPayload).toEqual({
      name: "lancache-03",
      slice: "1",
      size: "6",
      prefill: "on",
    });

    await assertAccessible(fixture.root);
  });
});
