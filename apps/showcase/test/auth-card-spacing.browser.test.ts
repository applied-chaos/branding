import "@applied-entropy/styles/all.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

const px = (el: Element, prop: "marginBottom") => parseFloat(getComputedStyle(el)[prop]);

describe("auth card heading spacing", () => {
  it("separates heading, lead and following block", () => {
    const fixture =
      mountFixture(`<div class="ae-auth"><section class="ae-card"><div class="ae-card__body">
      <h1>Title</h1><p class="ae-help">Lead</p><div class="ae-stack"><button>Go</button></div>
    </div></section></div>`);
    cleanups.push(fixture.cleanup);
    const h1 = fixture.root.querySelector("h1")!;
    const lead = fixture.root.querySelector(".ae-help")!;
    expect(px(h1, "marginBottom")).toBeGreaterThanOrEqual(16);
    expect(px(lead, "marginBottom")).toBeGreaterThanOrEqual(16);
  });

  it("keeps a trailing lead tight to the form wrapper", () => {
    const fixture = mountFixture(
      `<div class="ae-auth"><form><div><h1>Title</h1><p class="ae-help">Lead</p></div></form></div>`,
    );
    cleanups.push(fixture.cleanup);
    expect(px(fixture.root.querySelector(".ae-help")!, "marginBottom")).toBe(0);
  });
});
