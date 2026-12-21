import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import { init } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

function tabsHtml(selected: number): string {
  const tabs = Array.from({ length: 12 }, (_, i) => {
    const on = i === selected;
    return `<button class="ae-tabs__tab" type="button" role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${on}" ${on ? "" : 'tabindex="-1"'}>Section number ${i}</button>`;
  }).join("");
  const panels = Array.from(
    { length: 12 },
    (_, i) =>
      `<div class="ae-tabs__panel" role="tabpanel" id="p${i}" ${i === selected ? "" : "hidden"}>Body ${i}</div>`,
  ).join("");
  return `<main style="width: 375px; height: 2000px"><div class="ae-tabs"><div class="ae-tabs__list" role="tablist" aria-label="Sections">${tabs}</div>${panels}</div></main>`;
}

function fullyVisible(list: HTMLElement, tab: HTMLElement): boolean {
  const l = list.getBoundingClientRect();
  const t = tab.getBoundingClientRect();
  return t.left >= l.left - 0.5 && t.right <= l.right + 0.5;
}

describe("tabs reveal the selected tab inside the list", () => {
  it("scrolls the list on init for a preselected last tab, without moving the page", () => {
    const fixture = mountFixture(tabsHtml(11));
    cleanups.push(fixture.cleanup);
    window.scrollTo(0, 0);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const list = fixture.root.querySelector<HTMLElement>(".ae-tabs__list")!;
    expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    expect(list.scrollLeft).toBeGreaterThan(0);
    expect(fullyVisible(list, fixture.root.querySelector<HTMLElement>("#t11")!)).toBe(true);
    expect(window.scrollY).toBe(0);
  });

  it("scrolls the list when the selection changes", () => {
    const fixture = mountFixture(tabsHtml(0));
    cleanups.push(fixture.cleanup);
    const handle = init(fixture.root);
    cleanups.push(() => handle.destroy());

    const list = fixture.root.querySelector<HTMLElement>(".ae-tabs__list")!;
    expect(list.scrollLeft).toBe(0);
    fixture.root.querySelector<HTMLElement>("#t9")!.click();
    expect(fullyVisible(list, fixture.root.querySelector<HTMLElement>("#t9")!)).toBe(true);
    fixture.root.querySelector<HTMLElement>("#t0")!.click();
    expect(fullyVisible(list, fixture.root.querySelector<HTMLElement>("#t0")!)).toBe(true);
    expect(window.scrollY).toBe(0);
  });
});
