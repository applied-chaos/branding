import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

const sample = (attr: string) => `<div ${attr}>
  <label class="ae-label" for="h">Hostname</label>
  <input class="ae-input" id="h" value="pve" />
  <p class="ae-help">Help</p>
  <button class="ae-btn ae-btn--primary" type="button">Save</button>
  <button class="ae-btn ae-btn--sm" type="button">Small</button>
  <span class="ae-badge">3</span>
  <div class="ae-table-wrap"><table class="ae-table">
    <thead><tr><th scope="col">Name</th></tr></thead>
    <tbody><tr><td>pve-builder</td></tr></tbody>
  </table></div>
</div>`;

function measure(attr: string) {
  const fixture = mountFixture(sample(attr));
  cleanups.push(fixture.cleanup);
  const q = (s: string) => fixture.root.querySelector(s)!;
  const font = (s: string) => parseFloat(getComputedStyle(q(s)).fontSize);
  const height = (s: string) => q(s).getBoundingClientRect().height;
  const smallest = Math.min(
    ...[...fixture.root.querySelectorAll("*")].map((el) =>
      parseFloat(getComputedStyle(el).fontSize),
    ),
  );
  return {
    label: font(".ae-label"),
    input: font(".ae-input"),
    button: font(".ae-btn"),
    cell: font("td"),
    inputHeight: height(".ae-input"),
    buttonHeight: height(".ae-btn--primary"),
    smallHeight: height(".ae-btn--sm"),
    rowHeight: height("tbody tr"),
    smallest,
  };
}

describe("density", () => {
  it("keeps the standard app scale without the attribute", () => {
    expect(measure("")).toMatchObject({
      label: 13.5,
      input: 15,
      button: 14.5,
      cell: 14.5,
      inputHeight: 36,
      buttonHeight: 36,
      rowHeight: 44,
    });
  });

  it("tightens type, controls and rows under data-density=compact, never below 12px or 24px", () => {
    const m = measure('data-density="compact"');
    expect(m).toMatchObject({
      label: 12.5,
      input: 14,
      button: 13.5,
      cell: 13.5,
      inputHeight: 30,
      buttonHeight: 30,
      rowHeight: 34,
    });
    expect(m.smallest).toBeGreaterThanOrEqual(12);
    expect(m.smallHeight).toBeGreaterThanOrEqual(24);
  });
});
