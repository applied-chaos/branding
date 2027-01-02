import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  AeCard,
  AeCheckGroup,
  AeChoiceCard,
  AeDrawer,
  AeEmpty,
  AeField,
  AeFieldset,
  AeInput,
  AeInputGroup,
  AeLinearGauge,
  AeListItem,
  AeMenu,
  AeModal,
  AeSearch,
  AeSegmented,
  AeSidebarSwitcher,
  AeStepper,
  AeTable,
  AeTableLink,
  AeWizardSummary,
  type AeTableColumn,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(async () => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  await page.viewport(1280, 720);
});

function render(component: Parameters<typeof mount>[0]): HTMLElement {
  const fixture = mountFixture("");
  const wrapper = mount(component, { attachTo: fixture.root });
  cleanups.push(() => {
    wrapper.unmount();
    fixture.cleanup();
  });
  return fixture.root;
}

interface Row extends Record<string, unknown> {
  id: string;
  name: string;
  note: string;
  locked: boolean;
}

const ROWS: Row[] = [
  { id: "a", name: "alpha", note: "Adopted", locked: false },
  { id: "b", name: "beta", note: "", locked: true },
  { id: "c", name: "gamma", note: "Adopted", locked: false },
];

const COLUMNS: AeTableColumn<Row>[] = [
  { key: "name", label: "VM", rowHeader: true },
  { key: "note", label: "Note" },
];

const all = <E extends Element = HTMLElement>(root: Element, selector: string): E[] =>
  Array.from(root.querySelectorAll<E>(selector));

describe("AeTable on phones", () => {
  it("shows no label, and takes no room, for an empty cell", async () => {
    await page.viewport(390, 720);
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeTable<Row>,
            { columns: COLUMNS, rows: ROWS, stack: true },
            {
              // A v-if slot leaves only a comment in the cell.
              "cell-note": ({ row }: { row: Row }) => (row.note ? h("span", row.note) : null),
              actions: () => null,
            },
          ),
      }),
    );
    const notes = all(root, 'td[data-label="Note"]');
    expect(getComputedStyle(notes[0]!).display).not.toBe("none");
    expect(getComputedStyle(notes[1]!).display).toBe("none");
    expect(getComputedStyle(all(root, "td.ae-table__actions")[0]!).display).toBe("none");
  });
});

describe("overlays opened from a table's actions cell", () => {
  it.each([
    ["drawer", AeDrawer],
    ["modal", AeModal],
  ])("do not inherit the cell's alignment, wrapping or cursor (%s)", async (_name, overlay) => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeTable<Row>,
            { columns: COLUMNS, rows: [ROWS[0]!], links: true },
            {
              actions: () =>
                h(overlay as Component, { open: true, title: "Edit" }, { default: () => "Text" }),
            },
          ),
      }),
    );
    await nextTick();
    const style = getComputedStyle(root.querySelector("dialog")!);
    expect(style.textAlign).toBe("start");
    expect(style.whiteSpace).toBe("normal");
    expect(style.cursor).toBe("auto");
  });
});

describe("AeTable columns and selection", () => {
  it("hides a column's header text and omits its phone label when labelHidden", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeTable<Row>, {
            columns: [COLUMNS[0]!, { key: "note", label: "Actions", labelHidden: true }],
            rows: ROWS,
            stack: true,
          }),
      }),
    );
    expect(all(root, "thead th")[1]!.querySelector(".ae-visually-hidden")!.textContent).toBe(
      "Actions",
    );
    expect(root.querySelector("tbody td")!.hasAttribute("data-label")).toBe(false);
  });

  it("takes a cell class per row", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeTable<Row>, {
            columns: [
              COLUMNS[0]!,
              { key: "note", label: "Note", cellClass: (row) => (row.locked ? "ae-muted" : "") },
            ],
            rows: ROWS,
          }),
      }),
    );
    expect(all(root, "tbody td").map((td) => td.classList.contains("ae-muted"))).toEqual([
      false,
      true,
      false,
    ]);
  });

  it("disables unselectable rows, skips them in select-all and can hide the bulk bar", async () => {
    const selected = ref<string[]>([]);
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeTable<Row>, {
            columns: COLUMNS,
            rows: ROWS,
            selectable: true,
            hideBulk: true,
            rowSelectable: (row: Row) => !row.locked,
            selectedKeys: selected.value,
            "onUpdate:selectedKeys": (keys: string[]) => (selected.value = keys),
          }),
      }),
    );
    const [header, ...boxes] = all<HTMLInputElement>(root, 'input[type="checkbox"]');
    expect(boxes.map((box) => box.disabled)).toEqual([false, true, false]);
    await userEvent.click(header!);
    expect(selected.value).toEqual(["a", "c"]);
    expect(header!.checked).toBe(true);
    expect(root.querySelector(".ae-table-bulk")).toBeNull();
  });

  it("AeTableLink is a link with a destination and a button without one", async () => {
    let clicks = 0;
    const root = render(
      defineComponent({
        setup: () => () => [
          h(AeTableLink, { href: "/vms/1" }, () => "alpha"),
          h(AeTableLink, { onClick: () => clicks++ }, () => "entry"),
        ],
      }),
    );
    const [link, button] = all(root, ".ae-table__link");
    expect(link!.getAttribute("href")).toBe("/vms/1");
    expect(button!.getAttribute("type")).toBe("button");
    await userEvent.click(button!);
    expect(clicks).toBe(1);
  });
});

describe("components the Panel wrote by hand", () => {
  it("AeLinearGauge labels its meter, and hides the label when asked", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeLinearGauge,
            { label: "CPU", valueText: "4 of 8", hideLabel: true },
            {
              default: ({ labelId }: { labelId: string }) =>
                h("meter", { "aria-labelledby": labelId, value: 0.5 }),
            },
          ),
      }),
    );
    const label = root.querySelector(".ae-gauge__head > .ae-gauge__label")!;
    expect(label.classList.contains("ae-visually-hidden")).toBe(true);
    expect(root.querySelector("meter")!.getAttribute("aria-labelledby")).toBe(label.id);
    expect(root.querySelector(".ae-gauge__value")!.textContent!.trim()).toBe("4 of 8");
  });

  it("AeCard takes a title slot, several subtitles, and a more link beside actions", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeCard,
            {
              headingTag: "h2",
              subtitle: ["Full", "Yours"],
              actionsLabel: "Selected VMs",
              moreLabel: "Open site",
              moreAriaLabel: "Open site Home",
              moreHref: "/sites/1",
            },
            { title: () => ["Home", h("b", "Offline")], actions: () => h("button", "Menu") },
          ),
      }),
    );
    expect(root.querySelector("h2.ae-card__title")!.textContent).toBe("HomeOffline");
    expect(all(root, ".ae-card__subtitle").map((p) => p.textContent)).toEqual(["Full", "Yours"]);
    const actions = root.querySelector(".ae-card__actions")!;
    expect(actions.getAttribute("role")).toBe("group");
    expect(actions.getAttribute("aria-label")).toBe("Selected VMs");
    expect(all(actions, ":scope > *").map((el) => el.textContent!.trim())).toEqual([
      "Open site",
      "Menu",
    ]);
    expect(actions.querySelector("a")!.getAttribute("aria-label")).toBe("Open site Home");
  });

  it("AeFieldset hides its legend visually, and AeCheckGroup wraps the choices", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeFieldset, { legend: "Cluster", hideLegend: true }, () =>
            h(AeCheckGroup, null, () => h("span", "choice")),
          ),
      }),
    );
    expect(root.querySelector("legend")!.classList.contains("ae-visually-hidden")).toBe(true);
    expect(root.querySelector(".ae-check-group > span")).not.toBeNull();
  });

  it("AeListItem shows a note as a second meta line", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h("ul", [h(AeListItem, { title: "pve", meta: "8 vCPU" }, { note: () => "Full" })]),
      }),
    );
    expect(all(root, ".ae-list__meta").map((el) => el.textContent)).toEqual(["8 vCPU", "Full"]);
  });

  it("AeListItem shows and hides a lead and trail given after it is mounted", async () => {
    const on = ref(false);
    const root = render(
      defineComponent({
        setup: () => () =>
          h("ul", [
            h(
              AeListItem,
              { title: "pve" },
              on.value ? { lead: () => "1", trail: () => "Remove" } : {},
            ),
          ]),
      }),
    );
    expect(all(root, ".ae-list__lead, .ae-list__trail")).toHaveLength(0);
    on.value = true;
    await nextTick();
    expect(all(root, ".ae-list__lead, .ae-list__trail").map((el) => el.textContent)).toEqual([
      "1",
      "Remove",
    ]);
    on.value = false;
    await nextTick();
    expect(all(root, ".ae-list__lead, .ae-list__trail")).toHaveLength(0);
  });

  it("AeField and AeFieldset announce an error that appears", async () => {
    const error = ref<string>();
    const root = render(
      defineComponent({
        setup: () => () =>
          h("div", [
            h(AeField, { label: "Name", error: error.value }, () => h(AeInput)),
            h(AeFieldset, { legend: "Mode", error: error.value }),
          ]),
      }),
    );
    expect(all(root, '[role="alert"]')).toHaveLength(0);
    error.value = "Pick one.";
    await nextTick();
    expect(all(root, '.ae-error[role="alert"]').map((el) => el.textContent?.trim())).toEqual([
      "Pick one.",
      "Pick one.",
    ]);
  });

  it("AeTable can leave the column labels off stacked rows", () => {
    const columns: AeTableColumn[] = [
      { key: "name", label: "Name", rowHeader: true },
      { key: "role", label: "Role" },
    ];
    const rows = [{ name: "Jess", role: "Owner" }];
    const root = render(
      defineComponent({
        setup: () => () =>
          h("div", [
            h(AeTable, { stack: true, columns, rows }),
            h(AeTable, { stack: true, stackLabels: false, columns, rows }),
          ]),
      }),
    );
    expect(all(root, "td").map((el) => el.getAttribute("data-label"))).toEqual(["Role", null]);
  });

  it("AeTable shows an actions column given after it is mounted", async () => {
    const on = ref(false);
    const columns: AeTableColumn[] = [{ key: "name", label: "Name" }];
    const root = render(
      defineComponent({
        setup: () => () =>
          h("div", [
            h(
              AeTable,
              { columns, rows: [{ name: "Jess" }] },
              on.value ? { actions: () => "Edit" } : {},
            ),
            h(AeTable, { columns, rows: [] }, on.value ? { actions: () => "Edit" } : {}),
          ]),
      }),
    );
    expect(all(root, ".ae-table__actions")).toHaveLength(0);
    on.value = true;
    await nextTick();
    expect(all(root, "td.ae-table__actions").map((el) => el.textContent)).toEqual(["Edit"]);
    expect(root.querySelector(".ae-table__empty")?.getAttribute("colspan")).toBe("2");
  });

  it("AeEmpty takes a heading and a note under its actions", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeEmpty,
            { title: "No devices yet", titleTag: "h2" },
            {
              actions: () => "Add",
              note: () => h("p", { class: "ae-help" }, "Your plan is full."),
            },
          ),
      }),
    );
    expect(root.querySelector("h2.ae-empty__title")?.textContent).toBe("No devices yet");
    expect(root.querySelector(".ae-empty__actions + .ae-help")?.textContent).toBe(
      "Your plan is full.",
    );
  });

  it("AeSegmented takes a slot for what an option shows", async () => {
    const period = ref("monthly");
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeSegmented,
            {
              label: "Billing period",
              modelValue: period.value,
              "onUpdate:modelValue": (value: string) => (period.value = value),
              options: [
                { value: "monthly", label: "Monthly" },
                { value: "annual", label: "Annual" },
              ],
            },
            {
              option: ({ option }: { option: { value: string; label: string } }) => [
                option.label,
                option.value === "annual"
                  ? h("span", { class: "ae-badge" }, "2 months free")
                  : null,
              ],
            },
          ),
      }),
    );
    expect(all(root, "label").map((el) => el.textContent?.trim())).toEqual([
      "Monthly",
      "Annual2 months free",
    ]);
    await userEvent.click(all(root, "input")[1]!);
    expect(period.value).toBe("annual");
  });

  it("AeStepper with clamp off keeps what was typed, so the field can say what is wrong", async () => {
    const count = ref(3);
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeStepper<number>, {
            clamp: false,
            min: 0,
            max: 10,
            modelValue: count.value,
            "onUpdate:modelValue": (value: number) => (count.value = value),
          }),
      }),
    );
    const input = root.querySelector("input")!;
    expect(input.inputMode).toBe("numeric");
    await userEvent.fill(input, "50");
    await userEvent.tab();
    expect(count.value).toBe(50);
    expect(input.value).toBe("50");
    await userEvent.click(root.querySelector("button")!);
    expect(count.value).toBe(10);
  });

  it("AeSearch can size to its content, use the mono font and take focus", () => {
    const search = ref<{ focus: () => void }>();
    const root = render(
      defineComponent({
        setup: () => () => h(AeSearch, { ref: search, autoWidth: true, mono: true }),
      }),
    );
    expect(root.querySelector(".ae-search")?.classList).toContain("ae-input-group--auto");
    expect(root.querySelector("input")?.classList).toContain("ae-input--mono");
    search.value?.focus();
    expect(document.activeElement).toBe(root.querySelector("input"));
  });

  it("AeField greys its label for a disabled control, not for a stepper at its limit", () => {
    const field = (disabled: boolean) =>
      h(AeField, { label: "Number", disabled }, () =>
        h(AeStepper<number>, { min: 0, modelValue: 0 }),
      );
    const root = render(
      defineComponent({ setup: () => () => h("div", [field(false), field(true)]) }),
    );
    const [on, off] = all(root, ".ae-label").map((el) => getComputedStyle(el).color);
    expect(on).toBe(getComputedStyle(root).color);
    expect(off).not.toBe(on);
  });

  it("AeStepper with allowEmpty can be blank and steps up from nothing", async () => {
    const count = ref<number | null>(3);
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeStepper<number | null>, {
            allowEmpty: true,
            min: 0,
            modelValue: count.value,
            "onUpdate:modelValue": (value: number | null) => (count.value = value),
          }),
      }),
    );
    const input = root.querySelector("input")!;
    await userEvent.clear(input);
    await userEvent.tab();
    expect(count.value).toBeNull();
    expect(input.value).toBe("");
    const [fewer, more] = all<HTMLButtonElement>(root, "button");
    expect(fewer!.disabled).toBe(true);
    await userEvent.click(more!);
    expect(count.value).toBe(1);
  });

  it("AeWizardSummary lists each group, marking what isn't set", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeWizardSummary,
            {
              groups: [
                { id: "vm", title: "VM", items: [{ term: "Name", description: "web" }] },
                { id: "net", title: "Network", items: [{ term: "Address" }] },
              ],
            },
            {
              actions: ({ group }: { group: { title: string } }) =>
                h("button", `Edit ${group.title}`),
            },
          ),
      }),
    );
    expect(all(root, ".ae-wizard__group-head").map((el) => el.textContent)).toEqual([
      "VMEdit VM",
      "NetworkEdit Network",
    ]);
    expect(all(root, "dd").map((dd) => [dd.textContent, dd.hasAttribute("data-empty")])).toEqual([
      ["web", false],
      ["Not set", true],
    ]);
  });

  it("AeSidebarSwitcher is a named button that takes the menu trigger's attributes", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(AeSidebarSwitcher, {
            product: "Midgar",
            context: "Home",
            logo: "/mark.svg",
            actionLabel: "switch account",
            "aria-haspopup": "menu",
          }),
      }),
    );
    const button = root.querySelector("button.ae-sidebar__switcher")!;
    expect(button.getAttribute("aria-haspopup")).toBe("menu");
    expect(button.querySelector("img")!.getAttribute("alt")).toBe("");
    expect(button.textContent!.replace(/\s+/g, " ").trim()).toBe("Midgar, Home, switch account");
  });

  it("AeInputGroup puts appended content after the suffix", () => {
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeInputGroup,
            { suffix: "GiB" },
            { default: () => h(AeInput), append: () => h("button", "Remove") },
          ),
      }),
    );
    expect(root.querySelector(".ae-input-group__addon + button")).not.toBeNull();
  });

  it("AeField can label with a heading", () => {
    const root = render(
      defineComponent({
        setup: () => () => h(AeField, { label: "Quota", labelTag: "h3", for: "quota" }),
      }),
    );
    expect(root.querySelector("h3.ae-label")!.id).toBe("quota-label");
  });

  it("AeChoiceCard spaces its body from the description as a stack does", () => {
    const wrapper = mount(AeChoiceCard, {
      props: { value: "a", title: "homelab", description: "3 hosts" },
      slots: { body: '<div id="load">Load</div>' },
      attachTo: document.body,
    });
    const box = (selector: string) => wrapper.find(selector).element.getBoundingClientRect();
    expect(box("#load").top - box(".ae-choice-card__desc").bottom).toBeCloseTo(16, 0);
    wrapper.unmount();
  });

  it("AeMenu names the items under a header by it, up to the next divider", () => {
    const wrapper = mount(AeMenu, {
      props: {
        label: "Switch account",
        items: [
          { type: "header", label: "Your accounts" },
          { type: "item", id: "jess", label: "jess" },
          { type: "divider" },
          { type: "item", id: "out", label: "Sign out" },
        ],
      },
      attachTo: document.body,
    });
    const groups = wrapper.findAll('[role="group"]');
    expect(groups).toHaveLength(1);
    const heading = document.getElementById(groups[0]!.attributes("aria-labelledby")!);
    expect(heading?.textContent?.trim()).toBe("Your accounts");
    expect(groups[0]!.findAll('[role="menuitem"]').map((item) => item.text())).toEqual(["jess"]);
    wrapper.unmount();
  });

  it("AeMenu closes when a radio item that goes somewhere is chosen", async () => {
    const open = ref(false);
    const root = render(
      defineComponent({
        setup: () => () =>
          h(
            AeMenu,
            {
              label: "Accounts",
              open: open.value,
              "onUpdate:open": (value: boolean) => (open.value = value),
              items: [
                { type: "item", id: "a", label: "Home", href: "#home", role: "menuitemradio" },
              ],
            },
            {
              trigger: ({ attrs }: { attrs: Record<string, string> }) =>
                h("button", { ...attrs, type: "button" }, "Switch"),
            },
          ),
      }),
    );
    await userEvent.click(root.querySelector("button")!);
    await expect.poll(() => open.value).toBe(true);
    await userEvent.click(root.querySelector('[role="menuitemradio"]')!);
    await expect.poll(() => root.querySelector("[popover]")!.matches(":popover-open")).toBe(false);
  });
});
