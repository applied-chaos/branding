import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { assertAccessible } from "../../../tooling/test-helpers/index.js";
import { AeTable } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

const ALL = Array.from({ length: 12 }, (_, i) => i + 1);

async function renderTable(props: Record<string, unknown> = {}, width = 390) {
  await page.viewport(width, 800);
  const wrapper = mount(AeTable, {
    props: {
      columns: [
        { key: "name", label: "Node", rowHeader: true },
        { key: "order", label: "Order" },
      ],
      rows: ALL.map((n) => ({ id: `n${n}`, name: `node-${n}`, order: n })),
      caption: "Nodes",
      stack: true,
      rowAttention: (row: Record<string, unknown>) => row.order === 3 || row.order === 9,
      ...props,
    },
    attachTo: document.body,
  });
  cleanups.push(() => wrapper.unmount());
  const shown = () =>
    wrapper
      .findAll<HTMLTableRowElement>("tbody tr")
      .filter((tr) => tr.element.checkVisibility())
      .map((tr) => Number(tr.find('[data-label="Order"]').text()));
  const button = () => wrapper.find<HTMLButtonElement>(".ae-table__more");
  return { wrapper, shown, button };
}

describe("AeTable rowAttention", () => {
  it("shows only the rows needing attention on phones, then every row in order", async () => {
    const { wrapper, shown, button } = await renderTable({ showAllLabel: "Show all 12 nodes" });
    expect(shown()).toEqual([3, 9]);
    expect(button().text()).toBe("Show all 12 nodes");
    await assertAccessible(wrapper.element as HTMLElement);
    button().element.focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(shown).toEqual(ALL);
    expect(button().exists()).toBe(false);
    expect(document.activeElement).toBe(wrapper.find("tbody tr").element);
    expect(wrapper.find('[role="status"]').text()).toBe("Showing all 12 rows");
  });

  it("shows the first 5 rows when none need attention", async () => {
    const { shown, button } = await renderTable({ rowAttention: () => false });
    expect(shown()).toEqual([1, 2, 3, 4, 5]);
    expect(button().text()).toBe("Show all 12 rows");
  });

  it("keeps selected rows in view", async () => {
    const { shown } = await renderTable({ selectable: true, selectedKeys: ["n7"] });
    expect(shown()).toEqual([3, 7, 9]);
  });

  it.each([
    ["without rowAttention", { rowAttention: undefined }, 390],
    ["when reorderable", { reorderable: true }, 390],
    ["at 720px", {}, 720],
  ])("shows every row %s", async (_, props, width) => {
    const { shown, button } = await renderTable(props, width);
    expect(shown()).toEqual(ALL);
    expect(button().exists() && button().element.checkVisibility()).toBe(false);
  });
});
