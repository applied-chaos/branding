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
      .ae-tracer { padding: 20px; background: rgb(10, 20, 30); }
      .ae-i { width: 32px; height: 32px; }
    `;
    document.head.append(style);
    cleanups.push(() => style.remove());

    const fixture = mountFixture(`
      <span class="ae-tracer">Override check</span>
      <i class="ae-i ae-i-flask" aria-hidden="true"></i>
    `);
    cleanups.push(fixture.cleanup);

    const tracer = fixture.root.querySelector<HTMLElement>(".ae-tracer")!;
    const icon = fixture.root.querySelector<HTMLElement>(".ae-i")!;

    expect(getComputedStyle(tracer).paddingTop).toBe("20px");
    expect(getComputedStyle(tracer).backgroundColor).toBe("rgb(10, 20, 30)");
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
});
