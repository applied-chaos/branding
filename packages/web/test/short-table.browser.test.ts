import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { createTable, init } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  document.querySelectorAll("[data-ae-live-region]").forEach((el) => el.remove());
});

interface TableFixture {
  rows?: number;
  attention?: number[];
  checked?: number[];
  links?: boolean;
  width?: number;
  attrs?: string;
}

async function mountTable(options: TableFixture = {}) {
  const { rows = 12, attention = [], checked = [], links = false, width = 390 } = options;
  await page.viewport(width, 800);
  const row = (n: number) => {
    const name = links ? `<a class="ae-table__link" href="#node-${n}">node-${n}</a>` : `node-${n}`;
    return `<tr${attention.includes(n) ? " data-attention" : ""}><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select node-${n}"${checked.includes(n) ? " checked" : ""}></label></td><th scope="row">${name}</th><td data-label="Order" data-sort="${rows - n}">${n}</td></tr>`;
  };
  const fixture = mountFixture(
    `<main><div class="ae-table-wrap"><table class="ae-table ae-table--stack" id="nodes" data-ae-short ${options.attrs ?? ""}><thead><tr><td></td><th scope="col">Node</th><th scope="col" aria-sort="none"><button type="button" class="ae-table__sort">Order</button></th></tr></thead><tbody>${Array.from({ length: rows }, (_, i) => row(i + 1)).join("")}</tbody></table><button class="ae-btn ae-btn--ghost ae-table__more" type="button" aria-controls="nodes" data-ae-show-all hidden>Show all ${rows} nodes</button></div></main>`,
  );
  cleanups.push(fixture.cleanup);
  const table = fixture.root.querySelector<HTMLTableElement>("#nodes")!;
  const button = fixture.root.querySelector<HTMLButtonElement>("[data-ae-show-all]")!;
  const shown = () =>
    [...table.tBodies[0]!.rows]
      .filter((tr) => tr.checkVisibility())
      .map((tr) => Number(tr.cells[2]!.textContent));
  return { root: fixture.root, table, button, shown };
}

async function renderTable(options: TableFixture = {}) {
  const mounted = await mountTable(options);
  const handle = init(mounted.root);
  cleanups.push(() => handle.destroy());
  return { ...mounted, handle };
}

const ALL = Array.from({ length: 12 }, (_, i) => i + 1);

describe("shortened tables on phones", () => {
  it("show only the rows needing attention, then every row in its normal order", async () => {
    const { root, button, shown } = await renderTable({ attention: [3, 9] });
    expect(shown()).toEqual([3, 9]);
    expect(button.checkVisibility()).toBe(true);
    await assertAccessible(root);
    await userEvent.click(button);
    expect(shown()).toEqual(ALL);
    expect(button.checkVisibility()).toBe(false);
    expect(document.querySelector('[data-ae-live-region="polite"]')?.textContent).toBe(
      "Showing all 12 rows",
    );
    await assertAccessible(root);
  });

  it("show the first 5 rows when none need attention", async () => {
    const { shown } = await renderTable();
    expect(shown()).toEqual([1, 2, 3, 4, 5]);
  });

  it.each([
    ["10 rows or fewer", { rows: 10, attention: [3] }],
    ["tables where every row needs attention", { attention: ALL }],
    ["reorderable tables", { attention: [3], attrs: "data-ae-reorder" }],
  ])("leave %s whole", async (_, options) => {
    const { button, shown } = await renderTable(options);
    expect(shown()).toHaveLength("rows" in options ? 10 : 12);
    expect(button.checkVisibility()).toBe(false);
  });

  it("are whole at 720px and wider", async () => {
    const { button, shown } = await renderTable({ attention: [3], width: 720 });
    expect(shown()).toEqual(ALL);
    expect(button.checkVisibility()).toBe(false);
  });

  it("are whole without the helper, and again after it is destroyed", async () => {
    const { root, button, shown } = await mountTable({ attention: [3] });
    expect(shown()).toEqual(ALL);
    expect(button.checkVisibility()).toBe(false);
    const handle = init(root);
    expect(shown()).toEqual([3]);
    handle.destroy();
    expect(shown()).toEqual(ALL);
    expect(button.checkVisibility()).toBe(false);
  });

  it("keep selected rows in view", async () => {
    const { shown } = await renderTable({ attention: [3], checked: [7] });
    expect(shown()).toEqual([3, 7]);
  });

  it("keep a row in view while focus is inside it", async () => {
    const { table, shown } = await renderTable({ attention: [3], checked: [7] });
    const box = table.querySelector<HTMLInputElement>('[aria-label="Select node-7"]')!;
    box.focus();
    await userEvent.keyboard(" ");
    expect(box.checked).toBe(false);
    expect(document.activeElement).toBe(box);
    expect(shown()).toEqual([3, 7]);
  });

  it("move focus to the first revealed row's link", async () => {
    const { table, button } = await renderTable({ attention: [1, 3], links: true });
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(table.querySelector('a[href="#node-2"]'));
  });

  it("move focus to the first revealed row when it has no link", async () => {
    const { table, button } = await renderTable({ attention: [1, 3] });
    button.focus();
    await userEvent.keyboard("{Enter}");
    const row = table.tBodies[0]!.rows[1]!;
    expect(document.activeElement).toBe(row);
    await userEvent.tab();
    expect(row.hasAttribute("tabindex")).toBe(false);
  });

  it("follow a sort", async () => {
    const { table, shown } = await mountTable();
    const handle = createTable(table);
    cleanups.push(() => handle.destroy());
    handle.sortBy(2, "ascending");
    expect(shown()).toEqual([12, 11, 10, 9, 8]);
  });

  it("show every row through the handle without moving focus, and stay that way", async () => {
    const { root, table, button, shown } = await mountTable({ attention: [3] });
    const handle = createTable(table);
    cleanups.push(() => handle.destroy());
    expect(shown()).toEqual([3]);
    handle.showAll();
    expect(shown()).toEqual(ALL);
    expect(button.checkVisibility()).toBe(false);
    expect(document.activeElement).toBe(document.body);
    handle.update();
    const page = init(root);
    cleanups.push(() => page.destroy());
    expect(shown()).toEqual(ALL);
  });

  it("re-check the rows on update", async () => {
    const { table, button, shown } = await mountTable({ attention: [3] });
    const handle = createTable(table);
    cleanups.push(() => handle.destroy());
    table.tBodies[0]!.rows[11]!.remove();
    table.tBodies[0]!.rows[10]!.remove();
    handle.update();
    expect(shown()).toHaveLength(10);
    expect(button.checkVisibility()).toBe(false);
  });
});
