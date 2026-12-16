import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { AeFilterSelect } from "../src";

const opts = [
  { value: "a.1", label: "Alpha one", group: "Alpha" },
  { value: "a.2", label: "Alpha two", group: "Alpha" },
  { value: "b.1", label: "Beta one", group: "Beta" },
];
const make = (props: Record<string, unknown> = {}) =>
  mount(AeFilterSelect, { props: { label: "Action", options: opts, modelValue: [], ...props } });

describe("AeFilterSelect", () => {
  it("summarises the selection on the trigger", async () => {
    const w = make();
    const trigger = () => w.find("button.ae-btn");
    expect(trigger().text()).toContain("Any");
    await w.setProps({ modelValue: ["b.1"] });
    expect(trigger().text()).toContain("Beta one");
    await w.setProps({ modelValue: ["a.1", "b.1"] });
    expect(trigger().find(".ae-badge--count").text()).toBe("2");
    expect(trigger().attributes("aria-label")).toBe("Action, 2 selected");
  });

  it("groups options under headings", () => {
    const w = make();
    expect(w.findAll(".ae-filter-select__heading").map((h) => h.text())).toEqual(["Alpha", "Beta"]);
    expect(w.findAll('input[type="checkbox"]')).toHaveLength(4);
  });

  it("emits the selection in option order", async () => {
    const w = make({ modelValue: ["b.1"] });
    await w.find('input[value="a.2"]').setValue(true);
    expect(w.emitted("update:modelValue")![0]).toEqual([["a.2", "b.1"]]);
    await w.setProps({ modelValue: ["a.2", "b.1"] });
    await w.find('input[value="b.1"]').setValue(false);
    expect(w.emitted("update:modelValue")![1]).toEqual([["a.2"]]);
  });

  it("toggles a whole group with an indeterminate heading box", async () => {
    const w = make({ modelValue: ["a.1"] });
    const box = w.find<HTMLInputElement>(".ae-filter-select__heading input");
    expect(box.element.indeterminate).toBe(true);
    await box.setValue(true);
    expect(w.emitted("update:modelValue")![0]).toEqual([["a.1", "a.2"]]);
    await w.setProps({ modelValue: ["a.1", "a.2"] });
    await box.setValue(false);
    expect(w.emitted("update:modelValue")![1]).toEqual([[]]);
  });

  it("searches option and group labels only when the list is long", async () => {
    expect(make().find('input[type="search"]').exists()).toBe(false);
    const w = make({ searchable: true });
    const search = w.find('input[type="search"]');
    await search.setValue("beta");
    expect(w.findAll('input[type="checkbox"]:not(.ae-filter-select__all)').map((i) => i.attributes("value"))).toEqual(["b.1"]);
    await search.setValue("zzz");
    expect(w.find(".ae-filter-select__empty").text()).toBe("No matches");
  });

  it("turns search on automatically past eight options", () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }));
    expect(make({ options: many }).find('input[type="search"]').exists()).toBe(true);
  });

  it("clears the selection", async () => {
    const w = make({ modelValue: ["a.1"] });
    await w.find(".ae-filter-select__clear").trigger("click");
    expect(w.emitted("update:modelValue")![0]).toEqual([[]]);
  });

  it("keeps a selected value that is not in the options visible", () => {
    const w = make({ modelValue: ["gone"] });
    expect(w.find("button.ae-btn").text()).toContain("gone");
  });
});
