import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { AeAlert, AeChart, AeCommand, AeMenu, AeModal, AeStepper, AeSteps, AeTabs, AeToasts, AeWizardRail, dismissToast, toast } from "../src";
import { toasts } from "../src/toast";

describe("AeAlert", () => {
  it("renders tone markup and dismisses", async () => {
    const w = mount(AeAlert, { props: { tone: "warning", title: "Degraded", dismissible: true }, slots: { default: "Disk full" } });
    expect(w.classes()).toContain("ae-alert--warning");
    expect(w.find(".ae-alert__icon").classes()).toContain("ae-i-alert-triangle");
    await w.find("button").trigger("click");
    expect(w.emitted("dismiss")).toHaveLength(1);
    expect(w.find(".ae-alert").exists()).toBe(false);
  });
});

describe("AeAlert roles and layout", () => {
  it("is role=alert for danger or assertive, status otherwise", () => {
    expect(mount(AeAlert, { props: { tone: "danger" } }).attributes("role")).toBe("alert");
    expect(mount(AeAlert, { props: { tone: "warning", assertive: true } }).attributes("role")).toBe("alert");
    expect(mount(AeAlert, { props: { tone: "info" } }).attributes("role")).toBe("status");
  });
  it("stacks title over body and wraps the action slot", () => {
    const w = mount(AeAlert, { props: { title: "T" }, slots: { default: "Body", action: "<a>Go</a>" } });
    expect(w.classes()).toContain("ae-alert--stacked");
    expect(w.find(".ae-alert__actions a").exists()).toBe(true);
    const t = mount(AeAlert, { props: { title: "T" } });
    expect(t.classes()).not.toContain("ae-alert--stacked");
    expect(t.find("p").exists()).toBe(false);
    expect(t.find(".ae-alert__actions").exists()).toBe(false);
  });
});

describe("AeTabs", () => {
  const tabs = [{ id: "a", label: "A" }, { id: "b", label: "B", count: 3 }, { id: "c", label: "C", disabled: true }, { id: "d", label: "D" }];
  const make = (vertical = false) => mount(AeTabs, {
    attachTo: document.body,
    props: { tabs, label: "demo", vertical, modelValue: "a", "onUpdate:modelValue": (v: string) => w.setProps({ modelValue: v }) },
    slots: { a: "pa", b: "pb", c: "pc", d: "pd" },
  });
  let w: ReturnType<typeof make>;

  it("selects on click and hides other panels", async () => {
    w = make();
    await w.findAll('[role="tab"]')[1].trigger("click");
    const panels = w.findAll('[role="tabpanel"]');
    expect(panels.map(p => p.attributes("hidden") !== undefined)).toEqual([true, false, true, true]);
    expect(w.findAll('[role="tab"]')[1].attributes("aria-selected")).toBe("true");
    expect(w.findAll('[role="tab"]')[0].attributes("tabindex")).toBe("-1");
    expect(w.find(".ae-tabs__count").text()).toBe("3");
  });
  it("ignores disabled tabs and wraps with arrow keys", async () => {
    w = make();
    await w.findAll('[role="tab"]')[2].trigger("click");
    expect(w.findAll('[role="tab"]')[0].attributes("aria-selected")).toBe("true");
    const list = w.find('[role="tablist"]');
    await list.trigger("keydown", { key: "ArrowRight" });
    await list.trigger("keydown", { key: "ArrowRight" });
    expect(w.findAll('[role="tab"]')[3].attributes("aria-selected")).toBe("true");
    await list.trigger("keydown", { key: "ArrowRight" });
    expect(w.findAll('[role="tab"]')[0].attributes("aria-selected")).toBe("true");
    await list.trigger("keydown", { key: "End" });
    expect(w.findAll('[role="tab"]')[3].attributes("aria-selected")).toBe("true");
  });
  it("uses up/down when vertical", async () => {
    w = make(true);
    await w.find('[role="tablist"]').trigger("keydown", { key: "ArrowDown" });
    expect(w.findAll('[role="tab"]')[1].attributes("aria-selected")).toBe("true");
    expect(w.find('[role="tablist"]').attributes("aria-orientation")).toBe("vertical");
  });
});

describe("AeTabs links", () => {
  const tabs = [{ id: "a", label: "A", to: "/a" }, { id: "b", label: "B", to: { name: "b" } }];
  it("renders a nav of links with aria-current on the current tab and no panels", () => {
    const w = mount(AeTabs, { props: { tabs, label: "Sections", modelValue: "b" }, attrs: { class: "ae-page-header__tabs" } });
    expect(w.element.tagName).toBe("NAV");
    expect(w.classes()).toEqual(["ae-tabs", "ae-page-header__tabs"]);
    expect(w.attributes("aria-label")).toBe("Sections");
    expect(w.find('[role="tablist"]').exists()).toBe(false);
    expect(w.find('[role="tabpanel"]').exists()).toBe(false);
    const links = w.findAll("a.ae-tabs__tab");
    expect(links.map(l => l.attributes("href"))).toEqual(["/a", undefined]);
    expect(links.map(l => l.attributes("aria-current"))).toEqual([undefined, "page"]);
  });
  it("uses the app's RouterLink when one is registered", () => {
    const RouterLink = { props: ["to"], template: '<a :href="JSON.stringify(to)" data-router><slot /></a>' };
    const w = mount(AeTabs, { props: { tabs, label: "Sections", modelValue: "a" }, global: { components: { RouterLink } } });
    const links = w.findAll("a[data-router]");
    expect(links.map(l => l.attributes("href"))).toEqual(['"/a"', '{"name":"b"}']);
    expect(links[0].attributes("aria-current")).toBe("page");
    expect(links[0].classes()).toContain("ae-tabs__tab");
  });
});

describe("AeModal", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
  });
  it("opens and closes with v-model, including backdrop click", async () => {
    const w = mount(AeModal, { props: { title: "Hi", modelValue: false, "onUpdate:modelValue": (v: boolean) => w.setProps({ modelValue: v }) }, slots: { default: "body", footer: "foot" } });
    const d = w.find("dialog").element as HTMLDialogElement;
    expect(d.open).toBe(false);
    await w.setProps({ modelValue: true });
    expect(d.open).toBe(true);
    expect(d.getAttribute("aria-labelledby")).toBe(w.find(".ae-modal__title").attributes("id"));
    await w.find("dialog").trigger("click");
    expect(d.open).toBe(false);
    expect(w.props("modelValue")).toBe(false);
    await w.setProps({ modelValue: true });
    await w.find(".ae-modal__header button").trigger("click");
    expect(d.open).toBe(false);
    expect(w.find(".ae-modal__footer").text()).toBe("foot");
  });
});

describe("AeModal icon", () => {
  it("renders the toned icon tile and alertdialog semantics", () => {
    const w = mount(AeModal, { props: { title: "Delete?", description: "Sure", icon: "trash", tone: "danger", alert: true, modelValue: false } });
    expect(w.find(".ae-modal__icon--danger .ae-i-trash").exists()).toBe(true);
    expect(w.find("dialog").attributes("role")).toBe("alertdialog");
    expect(w.find("dialog").attributes("aria-describedby")).toBe(w.find(".ae-modal__desc").attributes("id"));
    const plain = mount(AeModal, { props: { title: "Hi", modelValue: false } });
    expect(plain.find(".ae-modal__icon").exists()).toBe(false);
    expect(plain.find("dialog").attributes("role")).toBeUndefined();
  });
});

describe("AeModal body", () => {
  it("stacks the body and always has a close button", () => {
    const w = mount(AeModal, { props: { title: "Hi", modelValue: false } });
    expect(w.find(".ae-modal__body").classes()).toContain("ae-stack");
    expect(w.find(".ae-modal__header button").exists()).toBe(true);
  });
});

describe("AeAlert icon", () => {
  it("overrides the tone icon", () => {
    expect(mount(AeAlert, { props: { tone: "danger", icon: "alert-triangle" } }).find(".ae-alert__icon").classes()).toContain("ae-i-alert-triangle");
    expect(mount(AeAlert, { props: { tone: "danger" } }).find(".ae-alert__icon").classes()).toContain("ae-i-alert-circle");
  });
});

describe("AeMenu current item", () => {
  it("marks checked items as menuitemradio with a check icon", () => {
    const w = mount(AeMenu, { props: { label: "Networks", items: [{ type: "item", id: "a", label: "A", checked: true }, { type: "item", id: "b", label: "B", checked: false }, { type: "item", id: "c", label: "C" }] } });
    const items = w.findAll(".ae-menu__item");
    expect(items.map((i) => i.attributes("role"))).toEqual(["menuitemradio", "menuitemradio", "menuitem"]);
    expect(items.map((i) => i.attributes("aria-checked"))).toEqual(["true", "false", undefined]);
    expect(items[0].find(".ae-menu__check").exists()).toBe(true);
    expect(items[2].find(".ae-menu__check").exists()).toBe(false);
  });
  it("renders the identity slot before the items", () => {
    const w = mount(AeMenu, { props: { label: "Account", items: [{ type: "item", id: "a", label: "A" }] }, slots: { identity: '<div class="who">Ann</div>' } });
    expect(w.find('[role="menu"]').element.firstElementChild?.className).toBe("who");
  });
});

describe("AeMenu", () => {
  it("emits select, hides popover, skips disabled, navigates with keys", async () => {
    const w = mount(AeMenu, {
      attachTo: document.body,
      props: { label: "Actions", items: [{ type: "header", label: "node" }, { type: "item", id: "r", label: "Rename" }, { type: "item", id: "x", label: "Nope", disabled: true }, { type: "divider" }, { type: "item", id: "d", label: "Delete", danger: true }] },
      slots: { trigger: '<template #trigger="{ target }"><button :popovertarget="target">Open</button></template>' },
    });
    const menu = w.find('[role="menu"]');
    const hide = vi.fn();
    (menu.element as HTMLElement).hidePopover = hide;
    const items = w.findAll('[role="menuitem"]');
    expect(items[1].attributes("aria-disabled")).toBe("true");
    expect(items[2].classes()).toContain("ae-menu__item--danger");
    expect(w.find("button[popovertarget]").attributes("popovertarget")).toBe(menu.attributes("id"));

    (items[0].element as HTMLElement).focus();
    await menu.trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[2].element);
    await menu.trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[0].element);

    await items[1].trigger("click");
    expect(w.emitted("select")).toBeUndefined();
    await items[2].trigger("click");
    expect(w.emitted("select")).toEqual([["d"]]);
    expect(hide).toHaveBeenCalledOnce();
  });
});

describe("AeSteps", () => {
  it("marks complete, current and error states", () => {
    const w = mount(AeSteps, { props: { label: "Setup", steps: [{ title: "One", state: "complete" }, { title: "Two", state: "current", description: "now" }, { title: "Three", state: "error" }, { title: "Four" }] } });
    const li = w.findAll("li");
    expect(li[0].classes()).toContain("ae-steps__item--complete");
    expect(li[0].text()).toContain("Complete: One");
    expect(li[1].attributes("aria-current")).toBe("step");
    expect(li[1].text()).toContain("Next: Two");
    expect(li[1].find(".ae-steps__marker").text()).toBe("2");
    expect(li[2].classes()).toContain("ae-steps__item--error");
    expect(li[2].find(".ae-i-x").exists()).toBe(true);
    expect(li[2].text()).toContain("Error: Three");
    expect(li[3].attributes("aria-current")).toBeUndefined();
  });
});

describe("AeSteps slots", () => {
  it("renders rich descriptions and actions per step", () => {
    const w = mount(AeSteps, {
      props: { label: "Setup", steps: [{ title: "One", richDescription: true }, { title: "Two", action: true }, { title: "Three", description: "plain" }] },
      slots: { description: `<template #description="{ step }"><b>{{ step.title }}</b></template>`, action: `<template #action="{ index }"><button>go {{ index }}</button></template>` },
    });
    const li = w.findAll("li");
    expect(li[0].find(".ae-steps__desc b").text()).toBe("One");
    expect(li[1].find(".ae-steps__action button").text()).toBe("go 1");
    expect(li[2].find(".ae-steps__desc").text()).toBe("plain");
    expect(li[2].find(".ae-steps__action").exists()).toBe(false);
  });
});

describe("AeStepper", () => {
  it("steps within bounds and disables at the ends", async () => {
    const w = mount(AeStepper, { props: { label: "Seats", min: 0, max: 16, step: 8, modelValue: 8, "onUpdate:modelValue": (v: number) => w.setProps({ modelValue: v }) } });
    const [down, up] = w.findAll("button");
    await up.trigger("click");
    expect(w.props("modelValue")).toBe(16);
    expect(up.attributes("disabled")).toBeDefined();
    await down.trigger("click");
    await down.trigger("click");
    expect(w.props("modelValue")).toBe(0);
    expect(down.attributes("disabled")).toBeDefined();
    await w.find("input").setValue("5");
    expect(w.props("modelValue")).toBe(5);
  });
});

describe("toast", () => {
  beforeEach(() => { [...toasts].forEach(t => dismissToast(t.id)); vi.useFakeTimers(); });
  it("shows, caps at four, auto-dismisses and manually dismisses", async () => {
    const w = mount(AeToasts);
    for (let i = 0; i < 5; i++) toast({ title: `t${i}`, tone: "success" });
    await nextTick();
    expect(w.findAll(".ae-toast").map(t => t.find("strong").text())).toEqual(["t1", "t2", "t3", "t4"]);
    expect(w.find(".ae-toast--success i").classes()).toContain("ae-i-circle-check");
    await w.find(".ae-toast button").trigger("click");
    expect(w.findAll(".ae-toast")).toHaveLength(3);
    vi.advanceTimersByTime(5000);
    await nextTick();
    expect(w.findAll(".ae-toast")).toHaveLength(0);
    const close = toast({ title: "sticky", timeout: 0 });
    vi.advanceTimersByTime(60000);
    expect(toasts).toHaveLength(1);
    close();
    expect(toasts).toHaveLength(0);
    vi.useRealTimers();
  });
});

describe("AeChart legend", () => {
  it("renders the legend before the plot", () => {
    const pts = [{ t: 0, v: 1 }, { t: 1, v: 2 }];
    const w = mount(AeChart, { props: { title: "T", from: 0, to: 1, series: [{ name: "A", points: pts }, { name: "B", points: pts }] } });
    const kids = [...w.find("figure").element.children].map((c) => c.className);
    expect(kids.indexOf("ae-legend ae-legend--lines")).toBeLessThan(kids.indexOf("ae-chart__plot"));
  });
});

describe("AeChart", () => {
  const from = Date.UTC(2026, 0, 1), to = from + 3600_000;
  const pts = (n: number) => Array.from({ length: n }, (_, i) => ({ t: from + i * 600_000, v: i + 1 }));
  it("draws lines, hit columns and a legend", () => {
    const w = mount(AeChart, { props: { title: "T", from, to, series: [{ name: "A", points: pts(4) }, { name: "B", points: pts(4) }] } });
    expect(w.findAll(".ae-chart__line")).toHaveLength(2);
    expect(w.findAll(".ae-chart__hit")).toHaveLength(4);
    expect(w.find(".ae-chart__hit").attributes("data-tip")).toContain("A|1|1;B|1|2");
    expect(w.findAll(".ae-legend li").map((l) => l.text())).toEqual(["A", "B"]);
  });
  it("breaks the line at a gap and shades it", () => {
    const w = mount(AeChart, { props: { title: "T", from, to, series: [{ name: "A", points: pts(4) }], gaps: [{ from: from + 700_000, to: from + 1_100_000 }] } });
    expect(w.find(".ae-chart__line").attributes("d")?.match(/M/g)).toHaveLength(2);
    expect(w.find("rect.ae-chart__area").attributes("data-tip")).toContain("From|");
  });
  it("spark mode is a bare line that breaks at gaps", () => {
    const w = mount(AeChart, { props: { title: "T", from, to, w: 240, h: 40, spark: true, series: [{ name: "A", points: pts(4) }], gaps: [{ from: from + 700_000, to: from + 1_100_000 }] } });
    expect(w.element.tagName.toLowerCase()).toBe("svg");
    expect(w.find(".ae-chart__line").attributes("d")?.match(/M/g)).toHaveLength(2);
    expect(w.find(".ae-chart__hit").exists()).toBe(false);
    expect(w.find(".ae-legend").exists()).toBe(false);
    expect(w.attributes("aria-hidden")).toBe("true");
  });
  it("draws bars and a data table", () => {
    const w = mount(AeChart, { props: { title: "T", from, to, bar: true, table: true, series: [{ name: "A", points: pts(4) }] } });
    expect(w.findAll(".ae-chart__bar")).toHaveLength(4);
    expect(w.find(".ae-chart__bar").attributes("data-tip")).toContain("A|1|");
    expect(w.find(".ae-chart__line").exists()).toBe(false);
    expect(w.findAll(".ae-chart__table tbody tr")).toHaveLength(4);
  });
  it("says so when empty", () => {
    const w = mount(AeChart, { props: { title: "T", from, to, series: [{ name: "A", points: [] }] } });
    expect(w.text()).toContain("No data yet");
  });
});

describe("AeWizardRail", () => {
  const groups = [
    { label: "Your account", steps: [{ id: "terms", label: "Terms", state: "complete" as const, icon: "file-text" }] },
    { label: "Set up", steps: [{ id: "net", label: "Network", state: "complete" as const, href: "/net" }, { id: "dev", label: "First device", state: "current" as const }] },
  ];
  it("numbers only steps without an icon, marks the current step and emits for linked ones", async () => {
    const w = mount(AeWizardRail, { props: { groups } });
    const steps = w.findAll(".ae-wizard__step");
    expect(steps.map((s) => s.attributes("data-state"))).toEqual(["complete", "complete", "current"]);
    expect(steps.map((x) => x.find(".ae-wizard__num").text())).toEqual(["", "1", "2"]);
    expect(steps[2].find("button").attributes("aria-current")).toBe("step");
    expect(steps[0].find("button").attributes("disabled")).toBeDefined();
    const a = steps[1].find("a");
    expect(a.attributes("href")).toBe("/net");
    await a.trigger("click");
    expect(w.emitted("select")).toEqual([["net"]]);
  });
  it("marks an error step with the alert icon and a hidden label", () => {
    const w = mount(AeWizardRail, { props: { groups: [{ label: "Set up", steps: [{ id: "n", label: "Network", state: "error" as const }] }] } });
    expect(w.find(".ae-wizard__step").attributes("data-state")).toBe("error");
    expect(w.find(".ae-wizard__marker > .ae-i-alert-circle").exists()).toBe(true);
    expect(w.find(".ae-visually-hidden").text()).toBe("Needs attention:");
    expect(w.find("button").attributes("aria-current")).toBe("step");
  });
});

describe("AeCommand", () => {
  it("lists grouped items, filters by list id and emits the picked id", async () => {
    HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
    const w = mount(AeCommand, { props: { placeholder: "Search or jump to", groups: [{ label: "Jump to", items: [{ id: "a", label: "Alpha", icon: "server", detail: "x" }, { id: "b", label: "Beta" }] }] } });
    const list = w.find(".ae-command__list").attributes("id");
    expect(w.find("input").attributes("data-ae-filter")).toBe(list);
    expect(w.findAll("[data-ae-filter-item]").map((b) => b.text())).toEqual(["Alphax", "Beta"]);
    expect(w.find(".ae-command__group").attributes("aria-labelledby")).toBe(w.find(".ae-command__heading").attributes("id"));
    await w.findAll("button")[1].trigger("click");
    expect(w.emitted("select")).toEqual([["b"]]);
  });
});
