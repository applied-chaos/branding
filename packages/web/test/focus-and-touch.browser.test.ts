import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/diagram";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { init } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

async function render(width: number, html: string, height = 800): Promise<HTMLElement> {
  await page.viewport(width, height);
  const fixture = mountFixture(html);
  const handle = init(fixture.root);
  cleanups.push(fixture.cleanup, () => handle.destroy());
  return fixture.root;
}

async function reduceMotion(): Promise<void> {
  const setMotion = (value: string) =>
    cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value }],
    });
  await setMotion("reduce");
  cleanups.push(() => void setMotion(""));
  await vi.waitFor(() => expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true));
}

const box = (el: Element | null) => el!.getBoundingClientRect();
const LONG_NAME = "a".repeat(63);

describe("app shell navigation drawer", () => {
  const shell = (links: number, current: number) => `
    <div class="ae-app" style="height: 600px">
      <aside class="ae-app__sidebar" id="side"><nav class="ae-sidebar" aria-label="Main navigation"><div class="ae-sidebar__body"><ul class="ae-sidebar__list" role="list">${Array.from(
        { length: links },
        (_, i) =>
          `<li><a class="ae-sidebar__link" href="#p${i}"${i === current ? ' aria-current="page"' : ""}><span class="ae-sidebar__label">Page ${i}</span></a></li>`,
      ).join("")}</ul></div></nav></aside>
      <header class="ae-app__header"><button class="ae-btn ae-btn--icon ae-btn--quiet ae-app__toggle" type="button" data-ae-toggle="side" aria-controls="side" aria-expanded="false" aria-label="Navigation"><i class="ae-i ae-i-menu-2" aria-hidden="true"></i></button></header>
      <main class="ae-app__main" id="main" tabindex="-1"><h1>Overview</h1><button type="button" id="behind">Behind</button></main>
    </div>`;
  const parts = (root: HTMLElement) => ({
    side: root.querySelector<HTMLElement>("#side")!,
    main: root.querySelector<HTMLElement>("#main")!,
    toggle: root.querySelector<HTMLElement>(".ae-app__toggle")!,
  });

  it("takes focus and keeps Tab out of the page behind it", async () => {
    const { side, main, toggle } = parts(await render(390, shell(4, 1)));
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(side.contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 8; i++) {
      await userEvent.keyboard("{Tab}");
      expect(main.contains(document.activeElement)).toBe(false);
    }
    await assertAccessible(side);

    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(main.inert).toBe(false));
    expect(document.activeElement).toBe(toggle);
  });

  it("takes and returns focus with reduced motion", async () => {
    await reduceMotion();
    const { side, main, toggle } = parts(await render(390, shell(4, 1)));
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(main.inert).toBe(true));
    await vi.waitFor(() => expect(side.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(main.inert).toBe(false));
    expect(document.activeElement).toBe(toggle);
  });

  it("closes when the page behind it is pressed", async () => {
    const root = await render(390, shell(4, 1));
    const { side, main, toggle } = parts(root);
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(main.inert).toBe(true));
    await userEvent.click(root.querySelector(".ae-app")!, { position: { x: 370, y: 400 } });
    await vi.waitFor(() => expect(main.inert).toBe(false));
    expect(side.hasAttribute("data-open")).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });

  it("frees the page when the screen grows past the drawer", async () => {
    const { main, toggle } = parts(await render(390, shell(4, 1)));
    await userEvent.click(toggle);
    await vi.waitFor(() => expect(main.inert).toBe(true));
    await page.viewport(1280, 800);
    await vi.waitFor(() => expect(main.inert).toBe(false));
  });

  it("brings the current page into view in a long sidebar", async () => {
    const root = await render(1280, shell(60, 50));
    const current = box(root.querySelector("[aria-current]"));
    const body = box(root.querySelector(".ae-sidebar__body"));
    expect(current.top).toBeGreaterThanOrEqual(body.top);
    expect(current.bottom).toBeLessThanOrEqual(body.bottom);
  });

  it("leaves a sidebar alone when the current page already shows", async () => {
    const root = await render(1280, shell(60, 2));
    expect(root.querySelector(".ae-sidebar__body")!.scrollTop).toBe(0);
  });
});

describe("focus", () => {
  it("shows on read-only fields", async () => {
    const root = await render(
      1280,
      `<label>Name <input class="ae-input" readonly value="x"></label><label>Notes <textarea class="ae-textarea" readonly>x</textarea></label>`,
    );
    for (const field of root.querySelectorAll<HTMLElement>("input, textarea")) {
      expect(getComputedStyle(field).boxShadow).toBe("none");
      field.focus();
      await vi.waitFor(() => expect(getComputedStyle(field).boxShadow).toContain("3px"));
    }
  });

  it.each(["ghost", "primary", "danger", "danger-ghost"])(
    "outlines a %s button in the solid focus colour",
    async (variant) => {
      const root = await render(
        1280,
        `<button class="ae-btn ae-btn--${variant}" type="button">Save</button>`,
      );
      await userEvent.keyboard("{Tab}");
      const style = getComputedStyle(root.querySelector("button")!);
      expect(document.activeElement).toBe(root.querySelector("button"));
      expect(style.outlineStyle).toBe("solid");
      expect(style.outlineWidth).toBe("3px");
      expect(style.outlineColor).toBe("rgb(8, 145, 178)");
    },
  );
});

describe("address map on phones", () => {
  const map = (inner: string) =>
    `<main><div style="width: 324px"><figure class="ae-cellmap" data-ae-cellmap aria-label="Addresses" style="--ae-cellmap-cols: 16"><ol class="ae-cellmap__grid" role="list">${Array.from({ length: 32 }, (_, i) => `<li class="ae-cellmap__cell" data-key="${i}">${inner}</li>`).join("")}</ol></figure></div></main>`;
  const LINK = `<a class="ae-cellmap__link" href="#a"><span class="ae-visually-hidden">Address</span></a>`;

  it("gives linked cells a 44px target and keeps 16 to a row", async () => {
    const root = await render(390, map(LINK));
    const cells = [...root.querySelectorAll(".ae-cellmap__cell")];
    expect(box(cells[0]!).width).toBeGreaterThanOrEqual(44);
    expect(box(cells[0]!).height).toBeGreaterThanOrEqual(44);
    expect(box(cells[15]!).top).toBe(box(cells[0]!).top);
    expect(box(cells[16]!).top).toBeGreaterThan(box(cells[0]!).top);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  });

  it("still fits a map with nothing to tap", async () => {
    const root = await render(390, map(""));
    const grid = root.querySelector(".ae-cellmap__grid")!;
    expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth);
  });
});

describe("wide diagrams", () => {
  it("fade the edge that has more to see", async () => {
    const root = await render(
      390,
      `<main><figure class="ae-diagram"><div class="ae-diagram__viewport" tabindex="0" role="region" aria-label="Traffic"><div class="ae-diagram__canvas" style="width: 940px; height: 100px"></div></div></figure></main>`,
    );
    const viewport = root.querySelector<HTMLElement>(".ae-diagram__viewport")!;
    const fade = (side: string) => getComputedStyle(viewport).getPropertyValue(`--ae-fade-${side}`);
    await vi.waitFor(() => expect(fade("r")).toBe("28px"));
    expect(getComputedStyle(viewport).maskImage).toContain("gradient");
    viewport.scrollLeft = viewport.scrollWidth;
    await vi.waitFor(() => expect(fade("r")).toBe("0px"));
  });
});

describe("long names", () => {
  it("wrap inside checkbox and radio labels", async () => {
    const root = await render(
      390,
      `<main style="width: 280px"><label class="ae-check"><input type="checkbox"><span>${LONG_NAME}</span></label><label class="ae-radio"><input type="radio"><span class="ae-radio__text">${LONG_NAME}</span></label></main>`,
    );
    for (const label of root.querySelectorAll("label")) {
      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    }
  });

  it.each(["modal", "drawer"])("wrap inside a %s footer button", async (kind) => {
    const root = await render(
      390,
      `<dialog class="ae-${kind}" aria-label="Delete"><div class="ae-${kind}__footer"><button class="ae-btn ae-btn--ghost" type="button">Cancel</button><button class="ae-btn ae-btn--danger" type="button">Delete ${LONG_NAME}</button></div></dialog>`,
    );
    const dialog = root.querySelector("dialog")!;
    dialog.showModal();
    const button = root.querySelector<HTMLElement>(".ae-btn--danger")!;
    expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
    expect(box(button).right).toBeLessThanOrEqual(box(dialog).right);
    const text = document.createRange();
    text.selectNodeContents(button);
    expect(text.getBoundingClientRect().top - box(button).top).toBeGreaterThanOrEqual(4);
  });
});
