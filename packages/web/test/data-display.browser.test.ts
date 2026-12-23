import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { createTable, createTree, init } from "../src/index.js";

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

describe("Native Helpers: Table", () => {
  it("sorts columns with aria-sort, swaps sort icons, honours data-sort, and emits ae:sort", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-table-wrap" role="region" aria-label="Events" tabindex="0">
          <table class="ae-table ae-table--hover" data-ae-sortable>
            <caption class="ae-visually-hidden">Events</caption>
            <thead>
              <tr>
                <th scope="col" aria-sort="none"><button class="ae-table__sort" type="button">Event <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
                <th scope="col" class="ae-table__num" aria-sort="none"><button class="ae-table__sort" type="button">Clients <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
                <th scope="col" class="ae-table__num" aria-sort="descending"><button class="ae-table__sort" type="button">Served <i class="ae-i ae-i--sm ae-i-sort-descending" aria-hidden="true"></i></button></th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Severn LAN 12</th><td class="ae-table__num">412</td><td class="ae-table__num" data-sort="1200">1.2 TB</td></tr>
              <tr><th scope="row">Thornbury Tuesday</th><td class="ae-table__num">96</td><td class="ae-table__num" data-sort="188">188 GB</td></tr>
              <tr><th scope="row">Brum Bash 7</th><td class="ae-table__num">268</td><td class="ae-table__num" data-sort="640">640 GB</td></tr>
            </tbody>
          </table>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const table = fixture.root.querySelector<HTMLTableElement>("table")!;
    const events: Array<{ columnIndex: number; direction: string }> = [];
    table.addEventListener("ae:sort", (ev) => {
      events.push((ev as CustomEvent<{ columnIndex: number; direction: string }>).detail);
    });

    const getRowNames = () =>
      Array.from(table.querySelectorAll("tbody th")).map((th) => th.textContent?.trim());

    const servedBtn = table.querySelectorAll<HTMLButtonElement>(".ae-table__sort")[2]!;
    servedBtn.click();
    expect(servedBtn.closest("th")?.getAttribute("aria-sort")).toBe("ascending");
    expect(servedBtn.querySelector(".ae-i")?.className).toContain("ae-i-sort-ascending");
    expect(getRowNames()).toEqual(["Thornbury Tuesday", "Brum Bash 7", "Severn LAN 12"]);

    const clientsBtn = table.querySelectorAll<HTMLButtonElement>(".ae-table__sort")[1]!;
    clientsBtn.click();
    expect(clientsBtn.closest("th")?.getAttribute("aria-sort")).toBe("ascending");
    expect(servedBtn.closest("th")?.getAttribute("aria-sort")).toBe("none");
    expect(servedBtn.querySelector(".ae-i")?.className).toContain("ae-i-arrows-sort");
    expect(getRowNames()).toEqual(["Thornbury Tuesday", "Brum Bash 7", "Severn LAN 12"]);

    clientsBtn.click();
    expect(clientsBtn.closest("th")?.getAttribute("aria-sort")).toBe("descending");
    expect(getRowNames()).toEqual(["Severn LAN 12", "Brum Bash 7", "Thornbury Tuesday"]);
    expect(events).toHaveLength(3);
  });

  it("synchronises row selection, indeterminate select-all, bulk action bar visibility, and createTable handle", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-table-root">
          <div class="ae-table-bulk" id="bulk-nodes" role="region" aria-label="Bulk actions">
            <span class="ae-table-bulk__count" data-count aria-live="polite">0 selected</span>
            <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button">Drain</button>
          </div>
          <div class="ae-table-wrap" role="region" aria-label="Nodes" tabindex="0">
            <table class="ae-table ae-table--hover" data-ae-bulk="bulk-nodes">
              <caption class="ae-visually-hidden">Nodes</caption>
              <thead>
                <tr>
                  <th scope="col" class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select all nodes"></label></th>
                  <th scope="col">Node</th>
                </tr>
              </thead>
              <tbody>
                <tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select cache-01"></label></td><th scope="row">cache-01</th></tr>
                <tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select cache-02" checked></label></td><th scope="row">cache-02</th></tr>
                <tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select cache-03"></label></td><th scope="row">cache-03</th></tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const table = fixture.root.querySelector<HTMLTableElement>("table")!;
    const bulkBar = fixture.root.querySelector<HTMLElement>("#bulk-nodes")!;
    const countEl = bulkBar.querySelector<HTMLElement>("[data-count]")!;
    const selectAll = table.querySelector<HTMLInputElement>("thead input[type=checkbox]")!;
    const rowChecks = Array.from(
      table.querySelectorAll<HTMLInputElement>("tbody input[type=checkbox]"),
    );

    const handle = createTable(table);
    cleanups.push(() => handle.destroy());

    expect(selectAll.checked).toBe(false);
    expect(selectAll.indeterminate).toBe(true);
    expect(bulkBar.hidden).toBe(false);
    expect(countEl.textContent).toBe("1 selected");

    selectAll.click();
    expect(selectAll.checked).toBe(true);
    expect(selectAll.indeterminate).toBe(false);
    expect(rowChecks.every((c) => c.checked)).toBe(true);
    expect(countEl.textContent).toBe("3 selected");

    selectAll.click();
    expect(selectAll.checked).toBe(false);
    expect(selectAll.indeterminate).toBe(false);
    expect(rowChecks.every((c) => !c.checked)).toBe(true);
    expect(bulkBar.hidden).toBe(true);
    expect(countEl.textContent).toBe("0 selected");

    rowChecks[0]!.click();
    expect(bulkBar.hidden).toBe(false);
    expect(selectAll.indeterminate).toBe(true);
    expect(countEl.textContent).toBe("1 selected");
  });

  it("stacks .ae-table--stack rows and shows data-label prefixes below 720px", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-table-wrap" role="region" aria-label="Quotas" tabindex="0">
          <table class="ae-table ae-table--stack">
            <caption class="ae-visually-hidden">Quotas</caption>
            <thead><tr><th scope="col">Quota</th><th scope="col">Suspended first</th></tr></thead>
            <tbody>
              <tr><th scope="row">Nodes</th><td data-label="Suspended first">lan-cache-04</td></tr>
            </tbody>
          </table>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const prevW = window.innerWidth;
    const prevH = window.innerHeight;
    try {
      await page.viewport(420, 800);
      const thead = fixture.root.querySelector("thead")!;
      const row = fixture.root.querySelector("tbody tr")!;
      const cell = fixture.root.querySelector("tbody td")!;
      expect(getComputedStyle(thead).display).toBe("none");
      expect(getComputedStyle(row).display).toBe("flex");
      expect(getComputedStyle(cell, "::before").content).toBe('"Suspended first"');
    } finally {
      await page.viewport(prevW, prevH);
    }
  });

  it("wraps an unbroken long name in a stacked row and keeps short words, numbers, and states whole", async () => {
    const name = "homelabmonitoringgrafanadashboardsstagingcluster";
    const fixture = mountFixture(`
      <main>
        <div class="ae-table-wrap" role="region" aria-label="Hosts" tabindex="0">
          <table class="ae-table ae-table--stack">
            <caption class="ae-visually-hidden">Hosts</caption>
            <thead><tr><th scope="col">Host</th><th scope="col">State</th><th scope="col">Size</th><th scope="col">Address</th></tr></thead>
            <tbody>
              <tr>
                <th scope="row">${name}</th>
                <td><span class="ae-status ae-status--warning">Unreachable</span></td>
                <td class="ae-table__num" data-label="Size">1,048,576</td>
                <td data-label="Address">${name}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const prevW = window.innerWidth;
    const prevH = window.innerHeight;
    try {
      await page.viewport(320, 800);
      const wrap = fixture.root.querySelector<HTMLElement>(".ae-table-wrap")!;
      expect(wrap.scrollWidth).toBeLessThanOrEqual(wrap.clientWidth);

      const linesOf = (el: Element): number => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
      };
      expect(linesOf(fixture.root.querySelector("tbody th")!)).toBeGreaterThan(1);
      const [state, size] = fixture.root.querySelectorAll("tbody td");
      expect(linesOf(state!)).toBe(1);
      expect(linesOf(size!)).toBe(1);
    } finally {
      await page.viewport(prevW, prevH);
    }
  });
});

function reorderFixture(): string {
  const grip = (name: string) =>
    `<td class="ae-table__handle"><button type="button" class="ae-table__grip" aria-label="Move ${name}" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"><i class="ae-i ae-i-grip-vertical" aria-hidden="true"></i></button></td>`;
  const rows = ["Web", "SSH", "DNS", "Deny all"]
    .map(
      (name, index) =>
        `<tr data-key="r${index + 1}">${grip(name)}<th scope="row"><a class="ae-table__link" href="#r${index + 1}">${name}</a></th><td data-label="Action">Allow</td></tr>`,
    )
    .join("");
  return `
    <main>
      <div class="ae-table-wrap" role="region" aria-label="Firewall rules" tabindex="0">
        <table class="ae-table ae-table--links ae-table--stack" data-ae-reorder>
          <caption class="ae-visually-hidden">Firewall rules</caption>
          <thead><tr><th scope="col" class="ae-table__handle"><span class="ae-visually-hidden">Reorder</span></th><th scope="col">Rule</th><th scope="col">Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </main>
  `;
}

describe("Native Helpers: Table reorder", () => {
  it("moves rows with Alt+Arrow keys, keeps focus, announces, and emits ae:reorder", async () => {
    const fixture = mountFixture(reorderFixture());
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const table = fixture.root.querySelector<HTMLTableElement>("table")!;
    const events: unknown[] = [];
    table.addEventListener("ae:reorder", (ev) => events.push((ev as CustomEvent).detail));
    const names = () =>
      Array.from(table.querySelectorAll("tbody th")).map((th) => th.textContent?.trim());

    const grip = table.querySelectorAll<HTMLButtonElement>(".ae-table__grip")[0]!;
    grip.focus();
    grip.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }),
    );
    expect(names()).toEqual(["SSH", "Web", "DNS", "Deny all"]);
    expect(document.activeElement).toBe(grip);
    expect(events[0]).toEqual({ from: 0, to: 1, order: ["r2", "r1", "r3", "r4"] });
    expect(document.querySelector('[data-ae-live-region="polite"]')?.textContent).toBe(
      "Moved Web to position 2 of 4.",
    );

    grip.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    grip.dispatchEvent(new KeyboardEvent("keydown", { key: "End", altKey: true, bubbles: true }));
    expect(names()).toEqual(["SSH", "DNS", "Deny all", "Web"]);
    expect(events).toHaveLength(2);

    await assertAccessible(fixture.root);
  });

  it("drags a row by its grip with the pointer, above the stretched row link", async () => {
    const fixture = mountFixture(reorderFixture());
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const table = fixture.root.querySelector<HTMLTableElement>("table")!;
    const events: Array<{ from: number; to: number }> = [];
    table.addEventListener("ae:reorder", (ev) => events.push((ev as CustomEvent).detail));
    const grips = table.querySelectorAll<HTMLButtonElement>(".ae-table__grip");
    const box = grips[0]!.getBoundingClientRect();
    expect(
      document
        .elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        ?.closest(".ae-table__grip"),
    ).toBe(grips[0]);

    // Drop just below the midpoint of the third row.
    const target = table.querySelectorAll<HTMLElement>(".ae-table__link")[2]!;
    const row = target.closest("tr")!.getBoundingClientRect();
    const link = target.getBoundingClientRect();
    await userEvent.dragAndDrop(grips[0]!, target, {
      targetPosition: { x: 4, y: row.top + row.height / 2 - link.top + 2 },
    });
    expect(
      Array.from(table.querySelectorAll<HTMLTableRowElement>("tbody tr")).map(
        (tr) => tr.dataset.key,
      ),
    ).toEqual(["r2", "r3", "r1", "r4"]);
    expect(events[0]).toMatchObject({ from: 0, to: 2 });
    expect(table.querySelector("[data-dragging], [data-drop]")).toBeNull();
    expect(window.location.hash).not.toBe("#r1");
  });

  it("keeps the grip beside the row name in the stacked layout", async () => {
    const fixture = mountFixture(reorderFixture());
    cleanups.push(fixture.cleanup);
    const prevW = window.innerWidth;
    const prevH = window.innerHeight;
    try {
      await page.viewport(420, 800);
      const row = fixture.root.querySelector("tbody tr")!;
      const grip = row.querySelector(".ae-table__handle")!.getBoundingClientRect();
      const name = row.querySelector("th")!.getBoundingClientRect();
      expect(Math.abs(grip.top - name.top)).toBeLessThan(12);
      expect(name.left).toBeGreaterThanOrEqual(grip.right - 1);
    } finally {
      await page.viewport(prevW, prevH);
    }
  });
});

describe("Native Helpers: Tree", () => {
  const buildTreeMarkup = () => `
    <main>
      <div class="ae-tree-box" style="width:320px">
        <ul class="ae-tree" data-ae-tree aria-label="lancache project files">
          <li>
            <details open>
              <summary class="ae-tree__row" data-ae-tree-id="lancache" style="--ae-tree-depth:0">
                <i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i>
                <i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i>
                <span class="ae-tree__name">lancache</span>
              </summary>
              <ul>
                <li>
                  <details open>
                    <summary class="ae-tree__row" data-ae-tree-id="config" style="--ae-tree-depth:1">
                      <i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i>
                      <i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i>
                      <span class="ae-tree__name">config</span>
                    </summary>
                    <ul>
                      <li>
                        <button class="ae-tree__row" type="button" data-ae-tree-id="env" style="--ae-tree-depth:2">
                          <span class="ae-tree__spacer"></span>
                          <i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i>
                          <span class="ae-tree__name">lancache.env</span>
                        </button>
                      </li>
                      <li>
                        <button class="ae-tree__row" type="button" data-ae-tree-id="nginx" style="--ae-tree-depth:2" aria-current="true">
                          <span class="ae-tree__spacer"></span>
                          <i class="ae-i ae-i-code ae-tree__icon" aria-hidden="true"></i>
                          <span class="ae-tree__name">nginx.conf</span>
                        </button>
                      </li>
                    </ul>
                  </details>
                </li>
                <li>
                  <details>
                    <summary class="ae-tree__row" data-ae-tree-id="scripts" style="--ae-tree-depth:1">
                      <i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i>
                      <i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i>
                      <span class="ae-tree__name">scripts</span>
                    </summary>
                    <ul>
                      <li>
                        <button class="ae-tree__row" type="button" data-ae-tree-id="prefill" style="--ae-tree-depth:2">
                          <span class="ae-tree__spacer"></span>
                          <i class="ae-i ae-i-terminal-2 ae-tree__icon" aria-hidden="true"></i>
                          <span class="ae-tree__name">prefill.sh</span>
                        </button>
                      </li>
                    </ul>
                  </details>
                </li>
                <li>
                  <button class="ae-tree__row" type="button" data-ae-tree-id="readme" style="--ae-tree-depth:1">
                    <span class="ae-tree__spacer"></span>
                    <i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i>
                    <span class="ae-tree__name">README.md</span>
                  </button>
                </li>
              </ul>
            </details>
          </li>
        </ul>
      </div>
    </main>
  `;

  it("supports keyboard navigation (ArrowDown/Up/Left/Right/Home/End) and aria-current selection", () => {
    const fixture = mountFixture(buildTreeMarkup());
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const row = (id: string) =>
      fixture.root.querySelector<HTMLElement>(`[data-ae-tree-id="${id}"]`)!;
    const key = (el: HTMLElement, k: string) =>
      el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

    row("lancache").focus();
    key(row("lancache"), "ArrowDown");
    expect(document.activeElement).toBe(row("config"));

    key(row("config"), "ArrowLeft");
    expect((row("config").parentElement as HTMLDetailsElement).open).toBe(false);

    key(row("config"), "ArrowDown");
    expect(document.activeElement).toBe(row("scripts"));

    key(row("scripts"), "ArrowRight");
    expect((row("scripts").parentElement as HTMLDetailsElement).open).toBe(true);
    key(row("scripts"), "ArrowRight");
    expect(document.activeElement).toBe(row("prefill"));

    key(row("prefill"), "ArrowLeft");
    expect(document.activeElement).toBe(row("scripts"));

    key(row("scripts"), "End");
    expect(document.activeElement).toBe(row("readme"));
    key(row("readme"), "Home");
    expect(document.activeElement).toBe(row("lancache"));

    row("readme").click();
    expect(row("readme").getAttribute("aria-current")).toBe("true");
    expect(row("nginx").getAttribute("aria-current")).toBeNull();
  });

  it("supports F2 and double-click inline rename with Enter commit, Escape cancel, and validation", () => {
    const fixture = mountFixture(buildTreeMarkup());
    cleanups.push(fixture.cleanup);
    const tree = fixture.root.querySelector<HTMLElement>("[data-ae-tree]")!;
    const renames: Array<{ oldLabel: string; newLabel: string }> = [];
    const handle = createTree(tree, {
      onRename: (detail) => renames.push({ oldLabel: detail.oldLabel, newLabel: detail.newLabel }),
    });
    cleanups.push(() => handle.destroy());

    const nginx = fixture.root.querySelector<HTMLElement>('[data-ae-tree-id="nginx"]')!;
    nginx.focus();
    nginx.dispatchEvent(
      new KeyboardEvent("keydown", { key: "F2", bubbles: true, cancelable: true }),
    );

    const input = nginx.querySelector<HTMLInputElement>("input.ae-tree__input")!;
    expect(input).not.toBeNull();
    expect(input.value).toBe("nginx.conf");
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(5);

    input.value = "discarded.conf";
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(nginx.querySelector("input")).toBeNull();
    expect(nginx.querySelector(".ae-tree__name")?.textContent).toBe("nginx.conf");
    expect(renames).toHaveLength(0);

    nginx.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    const input2 = nginx.querySelector<HTMLInputElement>("input.ae-tree__input")!;
    input2.value = "proxy.conf";
    input2.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(nginx.querySelector(".ae-tree__name")?.textContent).toBe("proxy.conf");
    expect(document.activeElement).toBe(nginx);
    expect(renames).toEqual([{ oldLabel: "nginx.conf", newLabel: "proxy.conf" }]);

    nginx.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    const input3 = nginx.querySelector<HTMLInputElement>("input.ae-tree__input")!;
    input3.value = "   ";
    input3.dispatchEvent(new Event("blur"));
    expect(nginx.querySelector(".ae-tree__name")?.textContent).toBe("proxy.conf");
    expect(renames).toHaveLength(1);
  });
});

describe("Native Helpers: Data display accessibility", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`passes axe-core for table, list, dl, stats, timeline, and tree in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:720px">
          <div class="ae-table-wrap" role="region" aria-label="Repositories" tabindex="0">
            <table class="ae-table ae-table--links">
              <caption class="ae-visually-hidden">Repositories</caption>
              <thead><tr><th scope="col">Repository</th><th scope="col" class="ae-table__num">Issues</th></tr></thead>
              <tbody>
                <tr><th scope="row"><a class="ae-table__link" href="#atemlib">atemlib</a></th><td class="ae-table__num">6</td></tr>
              </tbody>
            </table>
          </div>

          <ul class="ae-list" aria-label="Projects">
            <li><a class="ae-list__item" href="#lancache" aria-current="true"><span class="ae-list__lead"><i class="ae-i ae-i-server" aria-hidden="true"></i></span><span class="ae-list__body"><span class="ae-list__title">lancache</span><span class="ae-list__meta">LAN cache</span></span><span class="ae-list__trail">87%</span></a></li>
          </ul>

          <dl class="ae-dl ae-dl--cols">
            <div><dt>Hostname</dt><dd>cache-01.severn.lan</dd></div>
            <div><dt>Uptime</dt><dd>41 days</dd></div>
          </dl>

          <dl class="ae-stats" aria-label="Key metrics">
            <div class="ae-stat">
              <dt class="ae-stat__label">Cache hit rate</dt>
              <dd class="ae-stat__value">87<span class="ae-stat__unit">%</span></dd>
              <dd class="ae-stat__trend ae-stat__trend--good"><span class="ae-stat__delta"><i class="ae-i ae-i--sm ae-i-arrow-up" aria-hidden="true"></i><span class="ae-visually-hidden">Up </span>4.2 pts</span> vs Brum Bash 7</dd>
            </div>
            <div class="ae-stat">
              <dt class="ae-stat__label">Active clients</dt>
              <dd class="ae-stat__value">412</dd>
            </div>
          </dl>

          <ol class="ae-timeline" aria-label="Recent activity">
            <li>
              <span class="ae-timeline__marker ae-timeline__marker--success"><i class="ae-i ae-i-rocket" aria-hidden="true"></i></span>
              <div class="ae-timeline__body">
                <div class="ae-timeline__head"><span class="ae-timeline__title">Deployed aperture 2.4.1</span><time class="ae-timeline__time" datetime="2026-12-13T11:05">Today, 11:05</time></div>
                <p class="ae-timeline__text">No sessions dropped.</p>
              </div>
            </li>
          </ol>

          <div class="ae-tree-box">
            <ul class="ae-tree" data-ae-tree aria-label="Project files">
              <li>
                <details open>
                  <summary class="ae-tree__row" style="--ae-tree-depth:0"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">lancache</span></summary>
                  <ul>
                    <li><button class="ae-tree__row" type="button" style="--ae-tree-depth:1" aria-current="true"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-code ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">nginx.conf</span></button></li>
                  </ul>
                </details>
              </li>
            </ul>
          </div>
        </main>
      `);
      cleanups.push(fixture.cleanup);
      const handle = init(fixture.root);
      cleanups.push(() => handle.destroy());

      await assertAccessible(fixture.root);
    });
  }
});

describe("Native Helpers: Table range selection", () => {
  const rowsHtml = ["alpha", "bravo", "charlie", "delta", "echo"]
    .map(
      (name) =>
        `<tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select ${name}"></label></td><th scope="row"><a class="ae-table__link" href="#${name}">${name}</a></th><td><button class="ae-btn ae-btn--ghost ae-btn--sm" type="button">Edit ${name}</button></td></tr>`,
    )
    .join("");

  function mountRangeTable() {
    const fixture = mountFixture(`
      <main>
        <div class="ae-table-root">
          <div class="ae-table-bulk" id="bulk-range" role="region" aria-label="Bulk actions" hidden>
            <span class="ae-table-bulk__count" data-count aria-live="polite">0 selected</span>
          </div>
          <div class="ae-table-wrap" role="region" aria-label="Hosts" tabindex="0">
            <table class="ae-table ae-table--hover ae-table--links" data-ae-bulk="bulk-range">
              <caption class="ae-visually-hidden">Hosts</caption>
              <thead><tr>
                <th scope="col" class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select all hosts"></label></th>
                <th scope="col">Host</th><th scope="col"><span class="ae-visually-hidden">Actions</span></th>
              </tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());
    const table = fixture.root.querySelector<HTMLTableElement>("table")!;
    const checks = Array.from(table.querySelectorAll<HTMLInputElement>("tbody input"));
    const count = fixture.root.querySelector<HTMLElement>("[data-count]")!;
    const events: number[] = [];
    table.addEventListener("ae:selection-change", (ev) => {
      events.push((ev as CustomEvent<{ selectedCount: number }>).detail.selectedCount);
    });
    const selected = () => checks.map((c) => c.checked);
    return { fixture, table, checks, count, events, selected };
  }

  it("shift-clicks select and deselect ranges from the anchor with one event per gesture", async () => {
    const { fixture, checks, count, events, selected } = mountRangeTable();

    await userEvent.click(checks[1]!);
    await userEvent.click(checks[3]!, { modifiers: ["Shift"] });
    expect(selected()).toEqual([false, true, true, true, false]);
    expect(count.textContent).toBe("3 selected");
    expect(events).toEqual([1, 3]);
    expect(window.getSelection()?.toString()).toBe("");

    await userEvent.click(checks[0]!, { modifiers: ["Shift"] });
    expect(selected()).toEqual([true, true, true, true, false]);

    await userEvent.click(checks[2]!);
    await userEvent.click(checks[3]!, { modifiers: ["Shift"] });
    expect(selected()).toEqual([true, true, false, false, false]);
    expect(count.textContent).toBe("2 selected");

    checks[4]!.focus();
    await userEvent.keyboard(" ");
    expect(checks[4]!.checked).toBe(true);
    checks[2]!.focus();
    await userEvent.keyboard("{Shift>} {/Shift}");
    expect(selected()).toEqual([true, true, true, true, true]);
    expect(count.textContent).toBe("5 selected");

    await assertAccessible(fixture.root);
  });

  it("cmd/ctrl-click toggles a row without following its link; anchor resets when its row goes", async () => {
    const { table, checks, count, events, selected } = mountRangeTable();
    const startHash = location.hash;
    const link = table.querySelector<HTMLAnchorElement>('a[href="#bravo"]')!;
    let edits = 0;
    table.querySelector("tbody button")!.addEventListener("click", () => (edits += 1));

    await userEvent.click(link, { modifiers: ["ControlOrMeta"] });
    expect(location.hash).toBe(startHash);
    expect(selected()).toEqual([false, true, false, false, false]);
    expect(count.textContent).toBe("1 selected");
    expect(events).toEqual([1]);

    await userEvent.click(table.querySelector('a[href="#delta"]')!, { modifiers: ["Shift"] });
    expect(location.hash).toBe(startHash);
    expect(selected()).toEqual([false, true, true, true, false]);

    await userEvent.click(link, { modifiers: ["ControlOrMeta"] });
    expect(selected()).toEqual([false, false, true, true, false]);

    await userEvent.click(table.querySelector("tbody button")!, { modifiers: ["ControlOrMeta"] });
    expect(edits).toBe(1);
    expect(checks[0]!.checked).toBe(false);

    checks[1]!.closest("tr")!.remove();
    await userEvent.click(checks[4]!, { modifiers: ["Shift"] });
    expect(checks[4]!.checked).toBe(true);
    expect(checks[0]!.checked).toBe(false);
    expect(count.textContent).toBe("3 selected");
  });
});
