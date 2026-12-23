import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/logs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { init } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

async function render(width: number, html: string): Promise<HTMLElement> {
  await page.viewport(width, 800);
  const fixture = mountFixture(`<main>${html}</main>`);
  const handle = init(fixture.root);
  cleanups.push(fixture.cleanup, () => handle.destroy());
  return fixture.root;
}

const box = (el: Element | null) => el!.getBoundingClientRect();
const LONG_NAME = "a".repeat(63);

describe("wizard rail on phones", () => {
  it("keeps connectors clear of the step markers", async () => {
    const step = (state: string, label: string) =>
      `<li class="ae-wizard__step" data-state="${state}"><button class="ae-wizard__tab" type="button"><span class="ae-wizard__marker"><span class="ae-wizard__num">1</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span><span class="ae-wizard__label">${label}</span></button></li>`;
    const root = await render(
      390,
      `<div class="ae-wizard"><ol class="ae-wizard__rail">${step("complete", "Agent")}${step("complete", "Install")}${step("current", "Provisioners")}${step("upcoming", "Review")}</ol></div>`,
    );
    for (const tab of root.querySelectorAll(".ae-wizard__step .ae-wizard__tab")) {
      expect(box(tab).right).toBeGreaterThanOrEqual(
        box(tab.querySelector(".ae-wizard__marker")).right,
      );
    }
  });
});

describe("tabs that overflow", () => {
  it("fade the edge that has more tabs", async () => {
    const tab = (i: number) =>
      `<button class="ae-tabs__tab" type="button" role="tab" aria-selected="${i === 0}">Section number ${i}</button>`;
    const root = await render(
      390,
      `<div class="ae-tabs"><div class="ae-tabs__list" role="tablist" aria-label="Sections">${[0, 1, 2, 3, 4, 5].map(tab).join("")}</div></div>`,
    );
    const list = root.querySelector<HTMLElement>(".ae-tabs__list")!;
    const fade = (side: string) => getComputedStyle(list).getPropertyValue(`--ae-fade-${side}`);
    await vi.waitFor(() => expect(fade("r")).toBe("28px"));
    expect(fade("l")).toBe("0px");
    list.scrollLeft = list.scrollWidth;
    await vi.waitFor(() => expect(fade("r")).toBe("0px"));
    expect(fade("l")).toBe("28px");
  });
});

describe("tables", () => {
  const row = (name: string) =>
    `<tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select ${name}" checked></label></td><th scope="row">${name}</th><td data-label="State"><span class="ae-status ae-status--online">Backed up</span></td><td data-label="Target">nightly-store</td></tr>`;
  const table = (classes: string, rows: string) =>
    `<div class="ae-table-wrap"><table class="ae-table ${classes}"><thead><tr><th></th><th>Name</th><th>State</th><th>Target</th></tr></thead><tbody>${rows}</tbody></table></div>`;

  it("line up the first field of every stacked row that has a checkbox", async () => {
    const root = await render(
      390,
      table("ae-table--stack", row("db") + row("home-assistant") + row("mail-relay")),
    );
    const starts = [...root.querySelectorAll('[data-label="State"]')].map((el) => box(el).left);
    expect(new Set(starts).size).toBe(1);
    const [check, name] = [root.querySelector(".ae-table__check"), root.querySelector("tbody th")];
    expect(box(name).left).toBeGreaterThanOrEqual(box(check).right);
    expect(box(name).top).toBeLessThan(box(check).bottom);
  });

  it("paint a selected stacked row without gaps", async () => {
    const root = await render(390, table("ae-table--stack", row("db")));
    const tr = root.querySelector("tbody tr")!;
    expect(getComputedStyle(tr).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    for (const cell of tr.children) {
      expect(getComputedStyle(cell).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    }
  });

  it.each(["", "ae-table--stack"])("wrap a long unbroken name (%s)", async (classes) => {
    const root = await render(
      1200,
      `<div style="width:760px">${table(classes, row(LONG_NAME) + row("db"))}</div>`,
    );
    const wrap = root.querySelector(".ae-table-wrap")!;
    expect(wrap.scrollWidth).toBe(wrap.clientWidth);
  });

  it("wrap stacking tables on tablets instead of scrolling", async () => {
    const heads = ["Name", "State", "Account", "Role", "Expires", "Last used"];
    const root = await render(
      768,
      `<div style="width:600px"><div class="ae-table-wrap"><table class="ae-table ae-table--stack"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">deploy pipeline</th><td><span class="ae-status">Expires soon</span></td><td>events and streaming</td><td>Project operator</td><td>31 January 2027</td><td>Yesterday at 22:10</td></tr></tbody></table></div></div>`,
    );
    const wrap = root.querySelector(".ae-table-wrap")!;
    expect(wrap.scrollWidth).toBe(wrap.clientWidth);
  });

  it("keep text inside the columns of a fixed table", async () => {
    const root = await render(
      1200,
      `<div style="width:560px"><div class="ae-table-wrap"><table class="ae-table ae-table--fixed ae-table--stack"><tbody><tr><th scope="row" class="ae-table__name">edge</th><td>Waiting for the agent to connect</td><td>events, streaming, community</td><td>Ready</td></tr></tbody></table></div></div>`,
    );
    for (const cell of root.querySelectorAll("tbody > tr > *")) {
      const text = document.createRange();
      text.selectNodeContents(cell);
      expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(box(cell).right);
    }
  });
});

describe("column description lists", () => {
  it("leave room for the value in a narrow card", async () => {
    const root = await render(
      900,
      `<dl class="ae-dl ae-dl--cols" style="width:248px"><div><dt>Owned by</dt><dd>platform</dd></div></dl>`,
    );
    expect(box(root.querySelector("dd")).width).toBeGreaterThan(110);
  });
});

describe("alert actions on phones", () => {
  it("sit clear of the text and are easy to tap", async () => {
    const root = await render(
      390,
      `<div class="ae-alert ae-alert--warning"><i class="ae-i ae-i-alert-triangle ae-alert__icon" aria-hidden="true"></i><div class="ae-alert__body"><strong>2 changes are waiting</strong><p>They apply after the next restart, whenever that happens.</p></div><div class="ae-alert__actions"><button class="ae-btn ae-btn--secondary ae-btn--sm" type="button">Apply</button></div></div>`,
    );
    const button = root.querySelector(".ae-btn");
    expect(
      box(button).top - box(root.querySelector(".ae-alert__body")).bottom,
    ).toBeGreaterThanOrEqual(8);
    expect(box(button).height).toBeGreaterThanOrEqual(44);
  });
});

describe("build log on phones", () => {
  it("wraps long lines", async () => {
    const root = await render(
      390,
      `<div class="ae-build-log"><pre class="ae-build-log__out"><span class="ae-build-log__line">pulling registry.example.com/${LONG_NAME}:latest and unpacking it</span></pre></div>`,
    );
    const out = root.querySelector(".ae-build-log__out")!;
    expect(out.scrollWidth).toBe(out.clientWidth);
  });
});

describe("breadcrumbs", () => {
  const crumbs = `<div class="ae-app"><header class="ae-app__header"><div class="ae-navbar__crumbs" style="width:200px;flex:none"><nav class="ae-breadcrumb" aria-label="Breadcrumb"><ol class="ae-breadcrumb__list"><li class="ae-breadcrumb__item"><a href="#home">Home</a></li><li class="ae-breadcrumb__item"><span class="ae-breadcrumb__current" aria-current="page">Unmanaged projects on the first host</span></li></ol></nav></div></header></div>`;

  it("give a shortened name its full text as a title, and drop it when it fits", async () => {
    const root = await render(1200, crumbs);
    const current = root.querySelector<HTMLElement>(".ae-breadcrumb__current")!;
    await vi.waitFor(() => expect(current.title).toBe("Unmanaged projects on the first host"));
    root.querySelector<HTMLElement>(".ae-navbar__crumbs")!.style.width = "600px";
    await vi.waitFor(() => expect(current.hasAttribute("title")).toBe(false));
  });

  it("draw the focus ring inside the link so the header cannot clip it", async () => {
    const root = await render(1200, crumbs);
    const link = root.querySelector<HTMLElement>("a")!;
    link.focus({ focusVisible: true } as FocusOptions);
    const style = getComputedStyle(link);
    expect(parseFloat(style.outlineWidth)).toBeGreaterThan(0);
    expect(parseFloat(style.outlineOffset)).toBeLessThanOrEqual(-parseFloat(style.outlineWidth));
  });
});

describe("user menu in an app header", () => {
  it("keeps its accessible name when the visible name is hidden", async () => {
    const root = await render(
      390,
      `<div class="ae-app"><header class="ae-app__header"><button class="ae-usermenu" type="button"><span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span><span class="ae-usermenu__name">Priya Nair</span></button></header></div>`,
    );
    const name = root.querySelector(".ae-usermenu__name");
    expect(box(name).width).toBeLessThanOrEqual(1);
    await expect.element(page.getByRole("button", { name: "Priya Nair" })).toBeInTheDocument();
    await assertAccessible(root);
  });
});

describe("date picker popover", () => {
  it("is a named dialog even when the markup leaves the role out", async () => {
    const root = await render(
      1200,
      `<div class="ae-date-picker" data-ae-date-picker><div class="ae-date-picker__field"><input class="ae-input" type="text" aria-label="Date"><button class="ae-btn ae-date-picker__trigger" type="button" popovertarget="nl-dp" aria-label="Choose date">Open</button></div><div class="ae-popover ae-date-picker__popover" id="nl-dp" popover aria-label="Choose date"><div class="ae-date-picker__panel"></div></div></div>`,
    );
    const popover = root.querySelector<HTMLElement>("#nl-dp")!;
    expect(popover.getAttribute("role")).toBe("dialog");
    popover.showPopover();
    await assertAccessible(popover);
  });
});

describe("stackbar shares table", () => {
  const seg = (key: string, share: string, weight: number) =>
    `<span role="img" aria-label="${key} · ${share}" data-key="${key}" data-s="1" style="--ae-stackbar-w: ${weight}"></span>`;
  const group = `<div data-ae-stackbar-group><ul class="ae-stackbars" data-ae-stackbar-table data-category-label="App"><li><span>CPU</span><span class="ae-stackbar" role="group" aria-label="CPU" style="--ae-stackbar-total: 8">${seg("web", "2 cores · 25%", 2)}${seg("db", "4 cores · 50%", 4)}</span></li><li><span>Memory</span><span class="ae-stackbar" role="group" aria-label="Memory" style="--ae-stackbar-total: 16">${seg("db", "8 GiB · 50%", 8)}</span></li></ul></div>`;

  it("lists every segment's share without pointing at the bar", async () => {
    const root = await render(390, group);
    const details = root.querySelector<HTMLDetailsElement>("ul + details")!;
    expect(details.querySelector("summary")!.textContent).toBe("View as table");
    details.open = true;
    const rows = [...details.querySelectorAll("tr")].map((tr) =>
      [...tr.children].map((cell) => cell.textContent),
    );
    expect(rows).toEqual([
      ["App", "CPU", "Memory"],
      ["web", "2 cores · 25%", "–"],
      ["db", "4 cores · 50%", "8 GiB · 50%"],
    ]);
    await assertAccessible(root);
  });

  it("is only added when asked for, and goes away with the group", async () => {
    const plain = await render(390, group.replace(" data-ae-stackbar-table", ""));
    expect(plain.querySelector("details")).toBeNull();
    await page.viewport(390, 800);
    const fixture = mountFixture(group);
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    expect(fixture.root.querySelector("details")).not.toBeNull();
    handle.destroy();
    expect(fixture.root.querySelector("details")).toBeNull();
  });
});

describe("row actions", () => {
  it.each([768, 1280])("stay on one line at %ipx", async (width) => {
    const button = `<button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Open"><i class="ae-i ae-i-dots" aria-hidden="true"></i></button>`;
    const root = await render(
      width,
      `<div class="ae-table-wrap"><table class="ae-table ae-table--stack"><tbody><tr><th scope="row">db</th><td>A long description that takes up the rest of the row and more besides, so every column is squeezed as far as it will go</td><td class="ae-table__actions">${button} ${button}</td></tr></tbody></table></div>`,
    );
    const [first, second] = root.querySelectorAll(".ae-table__actions .ae-btn");
    expect(box(first!).top).toBe(box(second!).top);
  });
});

describe("stacked rows with a second field", () => {
  const row = (state: string, target: string) =>
    `<tr><th scope="row">db</th><td data-label="State">${state}</td><td data-label="Target">${target}</td><td data-label="Size">4 GiB</td></tr>`;
  const table = (rows: string) =>
    `<div class="ae-table-wrap"><table class="ae-table ae-table--stack"><tbody>${rows}</tbody></table></div>`;

  it("start it at the same place in every row", async () => {
    const root = await render(
      390,
      table(row("Up", "nas") + row("Job failed", "nas") + row("Stopped", "nas")),
    );
    const cells = [...root.querySelectorAll('[data-label="Target"]')];
    expect(new Set(cells.map((el) => box(el).left)).size).toBe(1);
    expect(box(cells[0]!).top).toBe(box(root.querySelector('[data-label="State"]')).top);
  });

  it("give a field that needs more than half the row the room it needs", async () => {
    const root = await render(390, table(row("Up", "a-storage-target-with-a-long-name")));
    const target = root.querySelector<HTMLElement>('[data-label="Target"]')!;
    const range = document.createRange();
    range.selectNodeContents(target);
    expect(range.getClientRects()).toHaveLength(1);
    expect(box(target).right).toBeLessThanOrEqual(390);
  });
});

describe("empty tables", () => {
  it("fit a narrow card", async () => {
    const root = await render(
      768,
      `<div style="width: 350px"><div class="ae-table-wrap"><table class="ae-table"><thead><tr><th scope="col">Address</th><th scope="col">Used by</th></tr></thead><tbody><tr><td class="ae-table__empty" colspan="2"><div class="ae-empty ae-empty--sm"><p class="ae-empty__title">No addresses</p><p class="ae-empty__text">Only the owner of this network can add addresses to it from here.</p></div></td></tr></tbody></table></div></div>`,
    );
    const wrap = root.querySelector(".ae-table-wrap")!;
    expect(wrap.scrollWidth).toBeLessThanOrEqual(wrap.clientWidth);
  });
});

describe("linked cards", () => {
  it("keep the arrow on the title's line", async () => {
    const root = await render(
      1280,
      `<a class="ae-card" href="#a" style="width: 228px"><header class="ae-card__header"><h3 class="ae-card__title">Databases</h3><i class="ae-i ae-i-chevron-right ae-card__arrow" aria-hidden="true"></i></header></a>`,
    );
    const arrow = box(root.querySelector(".ae-card__arrow"));
    expect(arrow.top).toBeLessThan(box(root.querySelector(".ae-card__title")).bottom);
  });
});

describe("wizard footer", () => {
  it("keeps every button on a 320px screen", async () => {
    const root = await render(
      320,
      `<div class="ae-wizard"><footer class="ae-wizard__footer"><span class="ae-wizard__count">Step 3 of 3</span><button class="ae-btn ae-btn--ghost" type="button">Cancel</button><button class="ae-btn ae-btn--ghost" type="button">Back</button><button class="ae-btn ae-btn--primary ae-nowrap" type="button">Add provisioners</button></footer></div>`,
    );
    const footer = box(root.querySelector("footer"));
    for (const button of root.querySelectorAll("button")) {
      expect(box(button).right).toBeLessThanOrEqual(footer.right);
    }
  });
});
