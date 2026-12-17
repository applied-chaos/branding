import "@applied-entropy/styles";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { init } from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("@applied-entropy/web browser harness", () => {
  it("initialises a root idempotently without double-binding listeners", () => {
    const fixture = mountFixture(
      `<button type="button" class="ae-btn" data-ae-press aria-pressed="false">Click me</button>`,
    );
    cleanups.push(fixture.cleanup);

    init(fixture.root);
    init(fixture.root);

    const button = fixture.root.querySelector<HTMLButtonElement>("[data-ae-press]");
    expect(button).not.toBeNull();
    expect(button?.dataset.aeInit).toBe("1");
    button?.click();
    expect(button?.getAttribute("aria-pressed")).toBe("true");
  });

  it("verifies accessibility with axe-core and rejects violations", async () => {
    const valid = mountFixture(
      `<main><button type="button" class="ae-btn">Accessible action</button></main>`,
    );
    cleanups.push(valid.cleanup);

    await assertAccessible(valid.root);

    const invalid = mountFixture(`<main><button type="button"></button></main>`);
    cleanups.push(invalid.cleanup);

    await expect(assertAccessible(invalid.root)).rejects.toThrow(/button-name/i);
  });

  it("verifies visual parity and rejects computed-style divergence", () => {
    const fixture = mountFixture(`
      <div>
        <span id="native" class="ae-badge">Parity check</span>
        <span id="matching" class="ae-badge">Parity check</span>
        <span id="divergent" class="ae-badge" style="padding: 24px">Parity check</span>
      </div>
    `);
    cleanups.push(fixture.cleanup);

    const nativeEl = fixture.root.querySelector("#native")!;
    const matchingEl = fixture.root.querySelector("#matching")!;
    const divergentEl = fixture.root.querySelector("#divergent")!;

    assertVisualParity(nativeEl, matchingEl);
    expect(() => assertVisualParity(nativeEl, divergentEl)).toThrow(/paddingTop|width|height/i);
  });
});
