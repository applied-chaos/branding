import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

function sizes(attr: string) {
  const fixture = mountFixture(`<div ${attr}>
    <p id="plain">Body</p>
    <div class="ae-prose"><p>Prose</p></div>
    <label class="ae-label">Label</label>
    <input class="ae-input" />
    <table class="ae-table"><tbody><tr><td>Cell</td></tr></tbody></table>
  </div>`);
  cleanups.push(fixture.cleanup);
  const font = (s: string) => parseFloat(getComputedStyle(fixture.root.querySelector(s)!).fontSize);
  return {
    body: font("#plain"),
    prose: font(".ae-prose p"),
    label: font(".ae-label"),
    input: font(".ae-input"),
    cell: font("td"),
  };
}

describe("density", () => {
  it("sets body and prose to the UI size under data-density=compact and leaves UI text alone", () => {
    const standard = sizes("");
    expect(standard.body).toBe(17);
    expect(standard.prose).toBe(17);
    expect(sizes('data-density="compact"')).toEqual({ ...standard, body: 15, prose: 15 });
  });
});
