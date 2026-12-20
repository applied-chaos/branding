import "@applied-entropy/styles/all.css";
import type { AeTreeNode } from "@applied-entropy/core";
import { moveTableRow, renameTreeNode } from "@applied-entropy/core";
import { createTable } from "@applied-entropy/web";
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
  AeTable,
  AeTree,
  createAppliedEntropy,
  type AeTableColumn,
  type AeTableReorderDetail,
} from "../src/index.js";

interface EventRow extends Record<string, unknown> {
  id: string;
  name: string;
  clients: number;
  servedLabel: string;
  servedGb: number;
}

const SAMPLE_EVENTS: EventRow[] = [
  { id: "severn", name: "Severn LAN 12", clients: 412, servedLabel: "1.2 TB", servedGb: 1200 },
  { id: "thornbury", name: "Thornbury Tuesday", clients: 96, servedLabel: "188 GB", servedGb: 188 },
  { id: "brum", name: "Brum Bash 7", clients: 268, servedLabel: "640 GB", servedGb: 640 },
];

const SAMPLE_COLUMNS: AeTableColumn<EventRow>[] = [
  { key: "name", label: "Event", rowHeader: true, sortable: true },
  { key: "clients", label: "Clients", numeric: true, sortable: true },
  {
    key: "servedLabel",
    label: "Served",
    numeric: true,
    sortable: true,
    sortValue: (row) => row.servedGb,
  },
];

const SAMPLE_TREE: AeTreeNode[] = [
  {
    id: "lancache",
    label: "lancache",
    children: [
      {
        id: "config",
        label: "config",
        children: [
          { id: "env", label: "lancache.env", icon: "file-text" },
          { id: "nginx", label: "nginx.conf", icon: "code" },
        ],
      },
      {
        id: "scripts",
        label: "scripts",
        children: [{ id: "prefill", label: "prefill.sh", icon: "terminal-2" }],
      },
      { id: "readme", label: "README.md", icon: "file-text" },
    ],
  },
];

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

describe("Vue Components: AeTable<T>", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;

      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:720px">
          <div id="native-table">
            <div class="ae-table-root">
              <div class="ae-table-wrap" role="region" aria-label="Events" tabindex="0">
                <table class="ae-table ae-table--hover ae-table--bordered">
                  <caption class="ae-visually-hidden">Events</caption>
                  <thead>
                    <tr>
                      <th scope="col" aria-sort="none"><button class="ae-table__sort" type="button">Event <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
                      <th scope="col" class="ae-table__num" aria-sort="none"><button class="ae-table__sort" type="button">Clients <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
                      <th scope="col" class="ae-table__num" aria-sort="descending"><button class="ae-table__sort" type="button">Served <i class="ae-i ae-i--sm ae-i-sort-descending" aria-hidden="true"></i></button></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Severn LAN 12</th><td class="ae-table__num">412</td><td class="ae-table__num">1.2 TB</td></tr>
                    <tr><th scope="row">Brum Bash 7</th><td class="ae-table__num">268</td><td class="ae-table__num">640 GB</td></tr>
                    <tr><th scope="row">Thornbury Tuesday</th><td class="ae-table__num">96</td><td class="ae-table__num">188 GB</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div id="vue-table"></div>

          <div id="native-links">
            <div class="ae-table-wrap" role="region" aria-label="Repositories" tabindex="0">
              <table class="ae-table ae-table--links ae-table--compact">
                <caption class="ae-visually-hidden">Repositories</caption>
                <thead><tr><th scope="col">Repository</th><th scope="col" class="ae-table__num">Issues</th></tr></thead>
                <tbody>
                  <tr><th scope="row"><a class="ae-table__link" href="#atemlib">atemlib</a></th><td class="ae-table__num">6</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div id="vue-links"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const tableW = mount(AeTable, {
        props: {
          columns: SAMPLE_COLUMNS as AeTableColumn[],
          rows: SAMPLE_EVENTS,
          caption: "Events",
          label: "Events (Vue)",
          hover: true,
          bordered: true,
          sortColumn: "servedLabel",
          sortDirection: "descending",
        },
        attachTo: fixture.root.querySelector("#vue-table")!,
      });
      cleanups.push(() => tableW.unmount());

      const linksW = mount(AeTable, {
        props: {
          columns: [
            { key: "name", label: "Repository", rowHeader: true },
            { key: "issues", label: "Issues", numeric: true },
          ],
          rows: [{ id: "atemlib", name: "atemlib", issues: 6 }],
          caption: "Repositories",
          label: "Repositories (Vue)",
          links: true,
          compact: true,
          rowHref: (row) => `#${String(row.id)}`,
        },
        attachTo: fixture.root.querySelector("#vue-links")!,
      });
      cleanups.push(() => linksW.unmount());

      assertVisualParity(
        fixture.root.querySelector("#native-table .ae-table-wrap")!,
        fixture.root.querySelector("#vue-table .ae-table-wrap")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-table thead th")!,
        fixture.root.querySelector("#vue-table thead th")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-links .ae-table__link")!,
        fixture.root.querySelector("#vue-links .ae-table__link")!,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("sorts columns with aria-sort, supports row selection + indeterminate master + bulk bar, empty & stack modes", async () => {
    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const Host = defineComponent({
      setup() {
        const sortColumn = ref("servedLabel");
        const sortDirection = ref<"none" | "ascending" | "descending">("descending");
        const selectedKeys = ref<string[]>(["brum"]);
        return () =>
          h(
            AeTable as unknown as ReturnType<typeof defineComponent>,
            {
              columns: SAMPLE_COLUMNS,
              rows: SAMPLE_EVENTS,
              caption: "Events",
              selectable: true,
              stack: true,
              sortColumn: sortColumn.value,
              "onUpdate:sortColumn": (v: string) => (sortColumn.value = v),
              sortDirection: sortDirection.value,
              "onUpdate:sortDirection": (v: "none" | "ascending" | "descending") =>
                (sortDirection.value = v),
              selectedKeys: selectedKeys.value,
              "onUpdate:selectedKeys": (v: string[]) => (selectedKeys.value = v),
            },
            {
              bulk: ({ clearSelection }: { clearSelection: () => void }) =>
                h(
                  "button",
                  {
                    type: "button",
                    class: "ae-btn ae-btn--ghost ae-btn--sm",
                    "data-clear-bulk": "true",
                    onClick: clearSelection,
                  },
                  "Clear",
                ),
            },
          );
      },
    });

    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const rowNames = () => wrapper.findAll("tbody th").map((th) => th.text().trim());
    expect(rowNames()).toEqual(["Severn LAN 12", "Brum Bash 7", "Thornbury Tuesday"]);

    const firstTd = wrapper.find("tbody td[data-label]");
    expect(firstTd.exists()).toBe(true);
    expect(firstTd.attributes("data-label")).toBe("Clients");

    const sortButtons = wrapper.findAll(".ae-table__sort");
    await sortButtons[2]!.trigger("click");
    await nextTick();
    expect(sortButtons[2]!.element.closest("th")?.getAttribute("aria-sort")).toBe("ascending");
    expect(rowNames()).toEqual(["Thornbury Tuesday", "Brum Bash 7", "Severn LAN 12"]);

    const master = wrapper.find<HTMLInputElement>('thead input[type="checkbox"]').element;
    const bulkBar = wrapper.find<HTMLElement>(".ae-table-bulk").element;
    expect(master.checked).toBe(false);
    expect(master.indeterminate).toBe(true);
    expect(bulkBar.hidden).toBe(false);
    expect(wrapper.find(".ae-table-bulk__count").text()).toBe("1 selected");

    await wrapper.find('thead input[type="checkbox"]').setValue(true);
    await nextTick();
    expect(master.checked).toBe(true);
    expect(master.indeterminate).toBe(false);
    expect(wrapper.find(".ae-table-bulk__count").text()).toBe("3 selected");

    await wrapper.find('[data-clear-bulk="true"]').trigger("click");
    await nextTick();
    expect(bulkBar.hidden).toBe(true);
    expect(master.checked).toBe(false);
    expect(master.indeterminate).toBe(false);

    const emptyW = mount(AeTable, {
      props: {
        columns: SAMPLE_COLUMNS as AeTableColumn[],
        rows: [],
        caption: "Empty events",
        emptyTitle: "No events yet",
        emptyText: "Create an event to get started.",
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => emptyW.unmount());
    expect(emptyW.find(".ae-table__empty .ae-empty__title").text()).toBe("No events yet");
  });

  it("alignTop renders ae-table--top and top-aligns body cells only", () => {
    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeTable, {
      props: {
        columns: [
          { key: "name", label: "Interface", rowHeader: true },
          { key: "addresses", label: "Addresses" },
        ],
        rows: [{ id: "net0", name: "net0", addresses: "10.20.0.12 2a0f:85c1:d91:4::12" }],
        alignTop: true,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    const table = wrapper.find("table").element;
    expect(table.classList.contains("ae-table--top")).toBe(true);
    expect(getComputedStyle(table.querySelector("tbody td")!).verticalAlign).toBe("top");
    expect(getComputedStyle(table.querySelector("tbody th")!).verticalAlign).toBe("top");
    expect(getComputedStyle(table.querySelector("thead th")!).verticalAlign).toBe("middle");
  });

  it("fixed renders ae-table--fixed and applies column widths", () => {
    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeTable, {
      props: {
        columns: [
          { key: "name", label: "Provisioner", rowHeader: true, width: "30%" },
          { key: "load", label: "Load" },
        ],
        rows: [{ id: "wallmarket", name: "wallmarket", load: "10 of 24" }],
        fixed: true,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    const table = wrapper.find("table").element;
    expect(table.classList.contains("ae-table--fixed")).toBe(true);
    expect(getComputedStyle(table).tableLayout).toBe("fixed");
    expect((table.querySelector("thead th") as HTMLElement).style.width).toBe("30%");
  });

  it("fixed name columns and actions line up across separate tables", () => {
    const fixture = mountFixture(
      `<div style="width: 900px"><div id="a"></div><div id="b"></div></div>`,
    );
    cleanups.push(fixture.cleanup);

    const columns = [
      { key: "name", label: "Provisioner", rowHeader: true, name: true },
      { key: "load", label: "Load" },
      { key: "site", label: "Site" },
    ];
    const tables = (
      [
        ["#a", "wallmarket-proxmox-provisioner-long-name"],
        ["#b", "pve"],
      ] as const
    ).map(([host, name]) => {
      const wrapper = mount(AeTable, {
        props: { columns, rows: [{ id: name, name, load: "10 of 24", site: "Home" }], fixed: true },
        slots: { actions: "<button type='button'>…</button>" },
        attachTo: fixture.root.querySelector(host)!,
      });
      cleanups.push(() => wrapper.unmount());
      return wrapper.find("table").element;
    });

    const [first, second] = tables.map((table) =>
      [...table.querySelectorAll("thead th")].map((th) => th.getBoundingClientRect().width),
    );
    expect(tables[0]!.querySelector("thead th")!.classList.contains("ae-table__name")).toBe(true);
    expect(first).toEqual(second);
    expect(first![0]).toBeCloseTo(tables[0]!.getBoundingClientRect().width * 0.3, 0);
    expect(first![3]).toBe(64);
  });

  it("reorders rows by grip with Alt+Arrow keys and pointer drag, matching the native grip", async () => {
    const fixture = mountFixture(`
      <div id="native-grip">
        <table class="ae-table"><tbody><tr>
          <td class="ae-table__handle"><button type="button" class="ae-table__grip" aria-label="Move Web"><i class="ae-i ae-i-grip-vertical" aria-hidden="true"></i></button></td>
          <th scope="row">Web</th>
        </tr><tr>
          <td class="ae-table__handle"><button type="button" class="ae-table__grip" aria-label="Move SSH"><i class="ae-i ae-i-grip-vertical" aria-hidden="true"></i></button></td>
          <th scope="row">SSH</th>
        </tr></tbody></table>
      </div>
      <div id="host"></div>
    `);
    cleanups.push(fixture.cleanup);

    const details: AeTableReorderDetail[] = [];
    const Host = defineComponent({
      setup() {
        const rows = ref([
          { id: "web", name: "Web" },
          { id: "ssh", name: "SSH" },
          { id: "dns", name: "DNS" },
          { id: "deny", name: "Deny all" },
        ]);
        return () =>
          h(AeTable as unknown as ReturnType<typeof defineComponent>, {
            columns: [{ key: "name", label: "Rule", rowHeader: true }],
            rows: rows.value,
            caption: "Firewall rules",
            links: true,
            rowHref: (row: { id: string }) => `#${row.id}`,
            reorderable: true,
            onReorder: (detail: AeTableReorderDetail) => {
              details.push(detail);
              rows.value = moveTableRow(rows.value, detail.from, detail.to);
            },
          });
      },
    });
    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const host = fixture.root.querySelector<HTMLElement>("#host")!;
    const names = () =>
      Array.from(host.querySelectorAll("tbody th")).map((th) => th.textContent?.trim());
    const grips = () => host.querySelectorAll<HTMLButtonElement>(".ae-table__grip");

    assertVisualParity(fixture.root.querySelector("#native-grip .ae-table__grip")!, grips()[0]!);
    expect(host.querySelector("thead .ae-table__handle")?.textContent?.trim()).toBe("Reorder");
    expect(grips()[0]!.getAttribute("aria-label")).toBe("Move Web");

    grips()[0]!.focus();
    grips()[0]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }),
    );
    await nextTick();
    await nextTick();
    expect(names()).toEqual(["SSH", "Web", "DNS", "Deny all"]);
    expect(details[0]).toEqual({ from: 0, to: 1, order: ["ssh", "web", "dns", "deny"] });
    expect(document.activeElement).toBe(grips()[1]);
    expect(host.querySelector('[role="status"]')?.textContent).toBe(
      "Moved Web to position 2 of 4.",
    );

    const target = host.querySelectorAll<HTMLElement>(".ae-table__link")[3]!;
    const row = target.closest("tr")!.getBoundingClientRect();
    const link = target.getBoundingClientRect();
    await userEvent.dragAndDrop(grips()[0]!, target, {
      targetPosition: { x: 4, y: row.top + row.height / 2 - link.top + 2 },
    });
    await nextTick();
    expect(details[1]).toMatchObject({ from: 0, to: 3 });
    expect(names()).toEqual(["Web", "DNS", "Deny all", "SSH"]);
    expect(host.querySelector("[data-dragging], [data-drop]")).toBeNull();

    await assertAccessible(fixture.root);
  });

  it("resolves rowTo via createAppliedEntropy({ linkComponent })", () => {
    const CustomLink = defineComponent({
      name: "CustomLink",
      props: { to: { type: [String, Object], required: true } },
      render() {
        return h(
          "a",
          { "data-custom-link": "true", href: String(this.to) },
          this.$slots.default?.(),
        );
      },
    });

    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeTable, {
      props: {
        columns: [{ key: "name", label: "Node", rowHeader: true }],
        rows: [{ id: "cache-01", name: "cache-01" }],
        links: true,
        rowTo: (row) => `/nodes/${String(row.id)}`,
      },
      attachTo: fixture.root.querySelector("#host")!,
      global: { plugins: [createAppliedEntropy({ linkComponent: CustomLink })] },
    });
    cleanups.push(() => wrapper.unmount());

    const link = wrapper.find('a.ae-table__link[data-custom-link="true"]');
    expect(link.exists()).toBe(true);
    expect(link.attributes("href")).toBe("/nodes/cache-01");
  });
});

describe("Vue Components: AeTree", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;

      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:360px">
          <div id="native-tree">
            <div class="ae-tree-box">
              <ul class="ae-tree" aria-label="lancache project files">
                <li>
                  <details open>
                    <summary class="ae-tree__row" style="--ae-tree-depth:0"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">lancache</span></summary>
                    <ul>
                      <li>
                        <details open>
                          <summary class="ae-tree__row" style="--ae-tree-depth:1"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">config</span></summary>
                          <ul>
                            <li><button class="ae-tree__row" type="button" style="--ae-tree-depth:2"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">lancache.env</span></button></li>
                            <li><button class="ae-tree__row" type="button" style="--ae-tree-depth:2" aria-current="true"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-code ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">nginx.conf</span></button></li>
                          </ul>
                        </details>
                      </li>
                      <li>
                        <details>
                          <summary class="ae-tree__row" style="--ae-tree-depth:1"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">scripts</span></summary>
                          <ul>
                            <li><button class="ae-tree__row" type="button" style="--ae-tree-depth:2"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-terminal-2 ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">prefill.sh</span></button></li>
                          </ul>
                        </details>
                      </li>
                      <li><button class="ae-tree__row" type="button" style="--ae-tree-depth:1"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">README.md</span></button></li>
                    </ul>
                  </details>
                </li>
              </ul>
            </div>
          </div>
          <div id="vue-tree"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const treeW = mount(AeTree, {
        props: {
          nodes: SAMPLE_TREE,
          label: "lancache project files",
          selected: "nginx",
          expanded: ["lancache", "config"],
        },
        attachTo: fixture.root.querySelector("#vue-tree")!,
      });
      cleanups.push(() => treeW.unmount());

      assertVisualParity(
        fixture.root.querySelector("#native-tree .ae-tree-box")!,
        fixture.root.querySelector("#vue-tree .ae-tree-box")!,
      );
      assertVisualParity(
        fixture.root.querySelector('#native-tree .ae-tree__row[aria-current="true"]')!,
        fixture.root.querySelector('#vue-tree .ae-tree__row[aria-current="true"]')!,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("supports keyboard navigation (Arrow/Home/End/Left/Right) and F2/double-click inline rename", async () => {
    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const Host = defineComponent({
      setup() {
        const nodes = ref<AeTreeNode[]>(SAMPLE_TREE);
        const selected = ref<string | null>("nginx");
        const expanded = ref<string[]>(["lancache", "config"]);
        const renames = ref<Array<{ id: string; oldLabel: string; newLabel: string }>>([]);

        return () =>
          h(AeTree, {
            nodes: nodes.value,
            label: "Project files",
            selected: selected.value,
            "onUpdate:selected": (v: string | null) => (selected.value = v),
            expanded: expanded.value,
            "onUpdate:expanded": (v: string[]) => (expanded.value = v),
            onRename: (payload: { id: string; oldLabel: string; newLabel: string }) => {
              renames.value.push({
                id: payload.id,
                oldLabel: payload.oldLabel,
                newLabel: payload.newLabel,
              });
              nodes.value = renameTreeNode(nodes.value, payload.id, payload.newLabel);
            },
          });
      },
    });

    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const row = (id: string) =>
      (wrapper.element as Element).querySelector<HTMLElement>(`[data-tree-id="${id}"]`)!;
    const press = async (el: HTMLElement, key: string) => {
      el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      await nextTick();
    };

    row("lancache").focus();
    await press(row("lancache"), "ArrowDown");
    expect(document.activeElement).toBe(row("config"));

    await press(row("config"), "ArrowLeft");
    expect((row("config").parentElement as HTMLDetailsElement).open).toBe(false);

    await press(row("config"), "ArrowDown");
    expect(document.activeElement).toBe(row("scripts"));

    await press(row("scripts"), "ArrowRight");
    expect((row("scripts").parentElement as HTMLDetailsElement).open).toBe(true);
    await press(row("scripts"), "ArrowRight");
    expect(document.activeElement).toBe(row("prefill"));

    await press(row("prefill"), "ArrowLeft");
    expect(document.activeElement).toBe(row("scripts"));

    await press(row("scripts"), "End");
    expect(document.activeElement).toBe(row("readme"));
    await press(row("readme"), "Home");
    expect(document.activeElement).toBe(row("lancache"));

    await wrapper.find('[data-tree-id="readme"]').trigger("click");
    await nextTick();
    expect(row("readme").getAttribute("aria-current")).toBe("true");

    row("readme").focus();
    await press(row("readme"), "F2");
    const input1 = wrapper.find<HTMLInputElement>("input.ae-tree__input");
    expect(input1.exists()).toBe(true);
    expect(input1.element.value).toBe("README.md");
    expect(input1.element.selectionStart).toBe(0);
    expect(input1.element.selectionEnd).toBe(6);

    await input1.setValue("NOTES.md");
    await input1.trigger("keydown", { key: "Escape" });
    await nextTick();
    expect(wrapper.find("input.ae-tree__input").exists()).toBe(false);
    expect(row("readme").querySelector(".ae-tree__name")?.textContent).toBe("README.md");

    await wrapper.find('[data-tree-id="readme"]').trigger("dblclick");
    await nextTick();
    const input2 = wrapper.find<HTMLInputElement>("input.ae-tree__input");
    await input2.setValue("GUIDE.md");
    await input2.trigger("keydown", { key: "Enter" });
    await nextTick();
    expect(wrapper.find("input.ae-tree__input").exists()).toBe(false);
    expect(row("readme").querySelector(".ae-tree__name")?.textContent).toBe("GUIDE.md");
    expect(document.activeElement).toBe(row("readme"));
  });
});

describe("Vue Components: AeTable range selection parity", () => {
  const HOSTS = ["alpha", "bravo", "charlie", "delta", "echo"].map((name) => ({ id: name, name }));

  it("matches native shift-click ranges and cmd/ctrl-click row toggles without following links", async () => {
    const rows = HOSTS.map(
      ({ name }) =>
        `<tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select ${name}"></label></td><th scope="row"><a class="ae-table__link" href="#${name}">${name}</a></th></tr>`,
    ).join("");
    const fixture = mountFixture(`
      <main>
        <div id="native-range" class="ae-table-root">
          <div class="ae-table-bulk" id="native-range-bulk" role="region" aria-label="Bulk actions (Native)" hidden>
            <span class="ae-table-bulk__count" data-count aria-live="polite">0 selected</span>
          </div>
          <div class="ae-table-wrap" role="region" aria-label="Hosts (Native)" tabindex="0">
            <table class="ae-table ae-table--links" data-ae-bulk="native-range-bulk">
              <caption class="ae-visually-hidden">Hosts</caption>
              <thead><tr>
                <th scope="col" class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select all rows"></label></th>
                <th scope="col">Host</th>
              </tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
        <div id="vue-range"></div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const nativeTable = fixture.root.querySelector<HTMLTableElement>("#native-range table")!;
    const handle = createTable(nativeTable);
    cleanups.push(() => handle.destroy());

    const updates: string[][] = [];
    const Host = defineComponent({
      setup() {
        const selectedKeys = ref<string[]>([]);
        return () =>
          h(AeTable as unknown as ReturnType<typeof defineComponent>, {
            columns: [{ key: "name", label: "Host", rowHeader: true }],
            rows: HOSTS,
            caption: "Hosts",
            label: "Hosts (Vue)",
            bulkLabel: "Bulk actions (Vue)",
            links: true,
            selectable: true,
            rowHref: (row: { id: string }) => `#${row.id}`,
            selectedKeys: selectedKeys.value,
            "onUpdate:selectedKeys": (v: string[]) => {
              updates.push(v);
              selectedKeys.value = v;
            },
          });
      },
    });
    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#vue-range")! });
    cleanups.push(() => wrapper.unmount());

    const sides = ["#native-range", "#vue-range"].map((id) => {
      const root = fixture.root.querySelector<HTMLElement>(id)!;
      return {
        checks: () => Array.from(root.querySelectorAll<HTMLInputElement>("tbody input")),
        link: (name: string) => root.querySelector<HTMLElement>(`a[href="#${name}"]`)!,
        count: () => root.querySelector(".ae-table-bulk__count")!.textContent,
        selected: () =>
          Array.from(root.querySelectorAll<HTMLInputElement>("tbody input")).map((c) => c.checked),
      };
    });
    const startHash = location.hash;

    for (const side of sides) {
      await userEvent.click(side.checks()[1]!);
      await userEvent.click(side.checks()[3]!, { modifiers: ["Shift"] });
      await userEvent.click(side.link("echo"), { modifiers: ["ControlOrMeta"] });
      await userEvent.click(side.checks()[2]!);
      await userEvent.click(side.checks()[1]!, { modifiers: ["Shift"] });
      await nextTick();
    }
    expect(location.hash).toBe(startHash);
    expect(updates).toHaveLength(5);
    for (const side of sides) {
      expect(side.selected()).toEqual([false, false, false, true, true]);
      expect(side.count()).toBe("2 selected");
    }

    for (const side of sides) {
      side.checks()[4]!.focus();
      await userEvent.keyboard(" ");
      side.checks()[2]!.focus();
      await userEvent.keyboard("{Shift>} {/Shift}");
      await nextTick();
      expect(side.selected()).toEqual([false, false, true, true, true]);
    }

    assertVisualParity(
      fixture.root.querySelector("#native-range tbody tr:nth-child(3) th")!,
      fixture.root.querySelector("#vue-range tbody tr:nth-child(3) th")!,
    );
    await assertAccessible(fixture.root);
  });
});
