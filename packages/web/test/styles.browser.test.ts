import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  delete document.documentElement.dataset.theme;
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("@applied-entropy/styles Core Styles", () => {
  it("resolves light and dark semantic tokens and categorical series", () => {
    const fixture = mountFixture(`<div class="ae-surface-probe"></div>`);
    cleanups.push(fixture.cleanup);

    document.documentElement.dataset.theme = "light";
    const light = getComputedStyle(document.documentElement);
    expect(light.getPropertyValue("--ae-ink").trim().toLowerCase()).toBe("#0b0d17");
    expect(light.getPropertyValue("--ae-bg").trim().toLowerCase()).toBe("#f6f7f9");
    expect(light.getPropertyValue("--ae-accent").trim().toLowerCase()).toBe("#06b6d4");
    expect(light.getPropertyValue("--ae-accent-fg").trim().toLowerCase()).toBe("#0b0d17");
    expect(light.getPropertyValue("--ae-cat-1").trim().toLowerCase()).toBe("#00c8ff");
    expect(light.getPropertyValue("--ae-cat-8").trim().toLowerCase()).toBe("#ff5a2d");

    document.documentElement.dataset.theme = "dark";
    const dark = getComputedStyle(document.documentElement);
    expect(dark.getPropertyValue("--ae-bg").trim().toLowerCase()).toBe("#0b0d17");
    expect(dark.getPropertyValue("--ae-fg").trim().toLowerCase()).toBe("#eef1f6");
    expect(dark.getPropertyValue("--ae-accent").trim().toLowerCase()).toBe("#22d3ee");
    expect(dark.getPropertyValue("--ae-weight-display").trim()).toBe("740");
  });

  it("lets unlayered consumer styles override layered component rules without !important", () => {
    const style = document.createElement("style");
    style.textContent = `
      .ae-badge { padding: 20px; background: rgb(10, 20, 30); }
      .ae-i { width: 32px; height: 32px; }
    `;
    document.head.append(style);
    cleanups.push(() => style.remove());

    const fixture = mountFixture(`
      <span class="ae-badge">Override check</span>
      <i class="ae-i ae-i-flask" aria-hidden="true"></i>
    `);
    cleanups.push(fixture.cleanup);

    const badge = fixture.root.querySelector<HTMLElement>(".ae-badge")!;
    const icon = fixture.root.querySelector<HTMLElement>(".ae-i")!;

    expect(getComputedStyle(badge).paddingTop).toBe("20px");
    expect(getComputedStyle(badge).backgroundColor).toBe("rgb(10, 20, 30)");
    expect(getComputedStyle(icon).width).toBe("32px");
    expect(getComputedStyle(icon).maskImage).toContain("data:image/svg+xml");
  });

  it("caps reading measure strictly on .ae-prose and not on global paragraphs", () => {
    const fixture = mountFixture(`
      <div class="ae-prose"><p id="prose-p">Long form prose copy.</p></div>
      <p id="bare-p">Standard UI paragraph outside prose.</p>
      <hr class="ae-spectrum-rule" />
    `);
    cleanups.push(fixture.cleanup);

    const prose = fixture.root.querySelector<HTMLElement>(".ae-prose")!;
    const bareParagraph = fixture.root.querySelector<HTMLElement>("#bare-p")!;
    const rule = fixture.root.querySelector<HTMLElement>(".ae-spectrum-rule")!;

    expect(getComputedStyle(prose).maxWidth).not.toBe("none");
    expect(getComputedStyle(bareParagraph).maxWidth).toBe("none");
    expect(getComputedStyle(rule).backgroundImage).toContain("linear-gradient");
  });

  it("lets .ae-input-group--auto share an ae-cluster row with selects and a button", () => {
    const fixture = mountFixture(`
      <div class="ae-cluster" style="width: 800px">
        <div class="ae-input-group ae-input-group--auto"><input class="ae-input" type="search" /></div>
        <select class="ae-select ae-select--auto"><option>All</option></select>
        <button class="ae-btn" type="button">Go</button>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const group = fixture.root.querySelector<HTMLElement>(".ae-input-group")!;
    const button = fixture.root.querySelector<HTMLElement>(".ae-btn")!;
    expect(
      Math.abs(group.getBoundingClientRect().top - button.getBoundingClientRect().top),
    ).toBeLessThan(group.getBoundingClientRect().height);
    expect(group.getBoundingClientRect().width).toBeGreaterThan(256);
  });

  it("keeps td.ae-truncate a table cell with ellipsis", () => {
    const fixture = mountFixture(`
      <table class="ae-table"><tbody><tr>
        <td class="ae-truncate">A very long value that should be cut off with an ellipsis eventually, well past twenty rem of width</td>
        <td>Other</td>
      </tr></tbody></table>
    `);
    cleanups.push(fixture.cleanup);

    const cell = fixture.root.querySelector<HTMLElement>("td.ae-truncate")!;
    const style = getComputedStyle(cell);
    expect(style.display).toBe("table-cell");
    expect(style.textOverflow).toBe("ellipsis");
    expect(cell.nextElementSibling!.getBoundingClientRect().top).toBe(
      cell.getBoundingClientRect().top,
    );
  });

  it("sizes .ae-input--auto to its value inside a wide field, keeping number spinners whole", () => {
    const fixture = mountFixture(`
      <div style="width: 440px">
        <div class="ae-field">
          <label class="ae-label" for="auto-port">Port</label>
          <input class="ae-input ae-input--auto" id="auto-port" type="number" value="8080" />
        </div>
        <div class="ae-field">
          <label class="ae-label" for="auto-empty">Priority</label>
          <input class="ae-input ae-input--auto" id="auto-empty" />
        </div>
        <div class="ae-field">
          <label class="ae-label" for="auto-long">Hostname</label>
          <input class="ae-input ae-input--auto" id="auto-long" value="${"lancache-".repeat(12)}" />
        </div>
        <div class="ae-field">
          <label class="ae-label" for="auto-size">Code</label>
          <input class="ae-input ae-input--auto" id="auto-size" size="4" value="ABC" />
        </div>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const get = (id: string) => fixture.root.querySelector<HTMLInputElement>(`#${id}`)!;
    const port = get("auto-port");
    const field = port.closest<HTMLElement>(".ae-field")!.getBoundingClientRect().width;
    const ch = parseFloat(getComputedStyle(port).fontSize) * 0.5;

    expect(port.getBoundingClientRect().width).toBeLessThan(160);
    expect(port.scrollWidth).toBeLessThanOrEqual(port.clientWidth);
    expect(get("auto-empty").getBoundingClientRect().width).toBeGreaterThanOrEqual(8 * ch);
    expect(get("auto-empty").getBoundingClientRect().width).toBeLessThan(160);
    expect(get("auto-long").getBoundingClientRect().width).toBeCloseTo(field, 0);
    expect(get("auto-size").getBoundingClientRect().width).toBeLessThan(120);
  });
});
