import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

const gauge = (id: string, label: string, value: string): string =>
  `<div class="ae-gauge"><div class="ae-gauge__head"><span class="ae-gauge__label ae-nowrap" id="${id}">${label}</span><span class="ae-gauge__value ae-nowrap">${value}</span></div><progress class="ae-progress ae-progress--sm" aria-labelledby="${id}" max="5" value="4">80%</progress></div>`;

describe("page header gauges at narrow widths", () => {
  it("fit three gauges in a 343px column without clipping", () => {
    if (!window.matchMedia("(width <= 719px)").matches) {
      return;
    }
    const fixture = mountFixture(`
      <main style="width: 343px">
        <header class="ae-page-header"><div class="ae-page-header__main">
          <div class="ae-page-header__aside" role="group" aria-label="Usage">
            ${gauge("g1", "Networks", "2 of 3")}${gauge("g2", "Devices", "9 of 25")}${gauge("g3", "Members", "4 of 5")}
          </div>
        </div></header>
      </main>
    `);
    cleanups.push(fixture.cleanup);
    const aside = fixture.root.querySelector<HTMLElement>(".ae-page-header__aside")!;
    expect(aside.scrollWidth).toBeLessThanOrEqual(aside.clientWidth);
    for (const value of fixture.root.querySelectorAll<HTMLElement>(".ae-gauge__value")) {
      const v = value.getBoundingClientRect();
      const a = aside.getBoundingClientRect();
      expect(v.right).toBeLessThanOrEqual(a.right + 0.5);
      expect(v.height).toBeLessThan(24);
    }
  });
});
