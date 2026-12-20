import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { createCellmap, init } from "../src/index.js";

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

const TONES: Record<number, string> = { 1: "1", 12: "2", 21: "2", 200: "3" };

function cellHtml(i: number): string {
  const tone = i === 0 || i === 255 ? "reserved" : (TONES[i] ?? "free");
  const label = `10.20.0.${i} · ${tone}`;
  const inner =
    tone === "2"
      ? `<a class="ae-cellmap__link" href="#vm-${i}"><span class="ae-visually-hidden">${label}</span></a>`
      : `<span class="ae-visually-hidden">${label}</span>`;
  return `<li class="ae-cellmap__cell" data-key="10.20.0.${i}" data-tone="${tone}">${inner}</li>`;
}

function mountCellmap(): HTMLElement {
  const fixture = mountFixture(`
    <main style="width:340px">
      <figure class="ae-cellmap" data-ae-cellmap style="--ae-cellmap-cols: 16" aria-labelledby="cm-cap">
        <figcaption id="cm-cap" class="ae-cellmap__caption">10.20.0.0/24 · 4 of 253 used</figcaption>
        <ul class="ae-cellmap__legend" role="list">
          <li class="ae-cellmap__legend-item" data-tone="1"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Gateway <span class="ae-cellmap__count">1</span></li>
          <li class="ae-cellmap__legend-item" data-tone="2"><span class="ae-cellmap__swatch" aria-hidden="true"></span>VM <span class="ae-cellmap__count">2</span></li>
          <li class="ae-cellmap__legend-item" data-tone="reserved"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Reserved <span class="ae-cellmap__count">2</span></li>
        </ul>
        <ol class="ae-cellmap__grid" role="list">${Array.from({ length: 256 }, (_, i) => cellHtml(i)).join("")}</ol>
      </figure>
    </main>
  `);
  cleanups.push(fixture.cleanup);
  const handle = init(fixture.root);
  cleanups.push(() => handle.destroy());
  return fixture.root.querySelector<HTMLElement>(".ae-cellmap")!;
}

const cell = (el: HTMLElement, i: number): HTMLElement =>
  el.querySelector<HTMLElement>(`[data-key="10.20.0.${i}"]`)!;

describe("Native Helpers: Cellmap", () => {
  it("renders 16 square columns of at least 15px in a 340px column", () => {
    const el = mountCellmap();
    const cells = el.querySelectorAll(".ae-cellmap__cell");
    expect(cells).toHaveLength(256);
    const first = cells[0]!.getBoundingClientRect();
    expect(first.width).toBeGreaterThanOrEqual(15);
    expect(first.height).toBeCloseTo(first.width, 1);
    expect(cells[15]!.getBoundingClientRect().top).toBe(first.top);
    expect(cells[16]!.getBoundingClientRect().top).toBeGreaterThan(first.top);
    expect(
      el.querySelector(".ae-cellmap__grid")!.getBoundingClientRect().width,
    ).toBeLessThanOrEqual(340);
  });

  it("colours tones from AE tokens in light and dark, with a hatch for reserved", () => {
    const el = mountCellmap();
    const free = (): string => getComputedStyle(cell(el, 5)).backgroundColor;
    const lightFree = free();
    expect(getComputedStyle(cell(el, 1)).backgroundColor).toBe("rgb(0, 200, 255)");
    expect(getComputedStyle(cell(el, 0)).backgroundImage).toContain("repeating-linear-gradient");
    document.documentElement.dataset.theme = "dark";
    expect(free()).not.toBe(lightFree);
    expect(getComputedStyle(cell(el, 12)).backgroundColor).toBe("rgb(194, 28, 240)");
    expect(
      getComputedStyle(el.querySelector('[data-tone="2"] .ae-cellmap__swatch')!).backgroundColor,
    ).toBe("rgb(194, 28, 240)");
  });

  it("dims other tones while a legend item is hovered", async () => {
    const el = mountCellmap();
    await userEvent.hover(el.querySelector('.ae-cellmap__legend-item[data-tone="2"]')!);
    await expect.poll(() => getComputedStyle(cell(el, 1)).opacity).toBe("0.2");
    expect(getComputedStyle(cell(el, 12)).opacity).toBe("1");
    await userEvent.unhover(el.querySelector(".ae-cellmap__legend")!);
    await expect.poll(() => getComputedStyle(cell(el, 1)).opacity).toBe("1");
  });

  it("highlights cells by key through createCellmap(el).highlight", async () => {
    const el = mountCellmap();
    const handle = createCellmap(el);
    handle.highlight(["10.20.0.21", "10.20.0.200"]);
    expect(el.hasAttribute("data-highlight")).toBe(true);
    await expect.poll(() => getComputedStyle(cell(el, 12)).opacity).toBe("0.2");
    expect(getComputedStyle(cell(el, 21)).opacity).toBe("1");
    handle.highlight([]);
    expect(el.hasAttribute("data-highlight")).toBe(false);
    expect(el.querySelectorAll("[data-highlighted]")).toHaveLength(0);
  });

  it("shows one shared tooltip on focus with a cyan ring on linked cells", () => {
    const el = mountCellmap();
    const link = cell(el, 21).querySelector<HTMLAnchorElement>("a")!;
    link.focus();
    const tip = el.querySelector<HTMLElement>(".ae-cellmap__tooltip")!;
    expect(tip.hasAttribute("data-open")).toBe(true);
    expect(tip.textContent).toBe("10.20.0.21 · 2");
    expect(tip.getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelectorAll(".ae-tooltip")).toHaveLength(1);
    const style = getComputedStyle(link);
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineColor).toBe("rgb(8, 145, 178)");
    link.blur();
    expect(tip.hasAttribute("data-open")).toBe(false);
  });

  it("passes axe-core in light and dark", async () => {
    const el = mountCellmap();
    await assertAccessible(el);
    document.documentElement.dataset.theme = "dark";
    await assertAccessible(el);
  });
});
