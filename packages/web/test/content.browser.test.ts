import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/content";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import * as rootWeb from "../src/index.js";
import {
  createChatComposer,
  createInvoicePrint,
  createReactions,
  initContent,
  mountQrCode,
  printInvoice,
} from "../src/content.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/web/content isolation", () => {
  it("keeps Tier 2 content helpers out of the Tier 1 root entrypoint", () => {
    const keys = Object.keys(rootWeb);
    expect(keys).not.toContain("initContent");
    expect(keys).not.toContain("createChatComposer");
    expect(keys).not.toContain("createReactions");
    expect(keys).not.toContain("createInvoicePrint");
    expect(keys).not.toContain("mountQrCode");
    expect(keys).not.toContain("printInvoice");
  });
});

describe("@applied-entropy/styles/content DESIGN.md rules", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`enforces Ink hero, flat surfaces, no spectrum behind text, and dark-on-white QR in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <section class="ae-hero" style="--ae-hero-art: none">
            <div class="ae-container">
              <div class="ae-hero__body">
                <h1>Making something useful out of chaos.</h1>
                <p>Open-source tools for local events and home labs.</p>
                <div class="ae-hero__actions">
                  <a class="ae-btn ae-btn--primary" href="#start">Get started</a>
                  <a class="ae-btn ae-btn--ghost" href="#docs">Read the docs</a>
                </div>
              </div>
            </div>
          </section>

          <section class="ae-section ae-section--sunken">
            <div class="ae-container">
              <div class="ae-pricing">
                <section class="ae-plan ae-plan--featured ae-ribbon-host" aria-labelledby="p1">
                  <span class="ae-ribbon ae-ribbon--accent">Popular</span>
                  <h2 class="ae-plan__name" id="p1">Event</h2>
                  <p class="ae-plan__price">£29 <small>per event</small></p>
                  <p class="ae-plan__desc">For LANs up to 300 players.</p>
                </section>
              </div>
            </div>
          </section>

          <section class="ae-section">
            <div class="ae-container ae-stack">
              <header class="ae-profile">
                <div class="ae-profile__cover" aria-hidden="true"></div>
                <div class="ae-profile__head">
                  <span class="ae-avatar ae-avatar--xl" aria-hidden="true">SO</span>
                  <div class="ae-profile__id">
                    <h2 class="ae-profile__name">Sam Ortega</h2>
                    <p class="ae-profile__handle">@samo</p>
                  </div>
                </div>
              </header>

              <figure class="ae-quote">
                <blockquote class="ae-quote__text"><p>Uplink graph stayed flat all weekend.</p></blockquote>
                <figcaption class="ae-quote__cite"><span><b>Jo Baker</b>Event organiser</span></figcaption>
              </figure>

              <figure class="ae-qr" data-ae-qr="https://appliedentropy.dev" data-ae-qr-label="Studio website"></figure>

              <div class="ae-prose">
                <p id="prose-para">Long-form article copy capped at 70ch.</p>
              </div>
            </div>
          </section>

          <section class="ae-band ae-band--ink ae-section">
            <div class="ae-container">
              <div class="ae-cta">
                <h2>Ready to host a calmer event?</h2>
                <a class="ae-btn ae-btn--primary" href="#cta">Start now</a>
              </div>
            </div>
          </section>

          <footer class="ae-footer ae-footer--ink">
            <div class="ae-container">
              <div class="ae-footer__row">
                <a class="ae-footer__credit" href="https://appliedentropy.dev">An Applied Entropy project</a>
                <span>© 2026 · MIT</span>
              </div>
            </div>
          </footer>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const handle = initContent(fixture.root);
      cleanups.push(() => handle.destroy());

      // Hero, ink band, profile cover, and ink footer are always dark Ink (#0b0d17)
      const hero = fixture.root.querySelector<HTMLElement>(".ae-hero")!;
      const band = fixture.root.querySelector<HTMLElement>(".ae-band--ink")!;
      const cover = fixture.root.querySelector<HTMLElement>(".ae-profile__cover")!;
      const footerInk = fixture.root.querySelector<HTMLElement>(".ae-footer--ink")!;

      expect(getComputedStyle(hero).backgroundColor).toBe("rgb(11, 13, 23)");
      expect(getComputedStyle(band).backgroundColor).toBe("rgb(11, 13, 23)");
      expect(getComputedStyle(cover).backgroundColor).toBe("rgb(11, 13, 23)");
      expect(getComputedStyle(footerInk).backgroundColor).toBe("rgb(11, 13, 23)");

      // Spectrum never behind text
      for (const selector of [
        ".ae-plan",
        ".ae-profile__cover",
        ".ae-ribbon--accent",
        ".ae-quote",
        ".ae-band--ink",
        ".ae-footer--ink",
      ]) {
        const el = fixture.root.querySelector<HTMLElement>(selector)!;
        expect(getComputedStyle(el).backgroundImage).toBe("none");
      }

      // Ink-on-Cyan rule for accent ribbon
      const ribbon = fixture.root.querySelector<HTMLElement>(".ae-ribbon--accent")!;
      expect(getComputedStyle(ribbon).color).toBe("rgb(11, 13, 23)");

      // Flat surfaces (no drop shadow on plan/quote/profile)
      const quote = fixture.root.querySelector<HTMLElement>(".ae-quote")!;
      const profile = fixture.root.querySelector<HTMLElement>(".ae-profile")!;
      expect(getComputedStyle(quote).boxShadow).toBe("none");
      expect(getComputedStyle(profile).boxShadow).toBe("none");

      // Reading measure cap on .ae-prose only, NOT on .ae-quote or .ae-plan__desc
      const prose = fixture.root.querySelector<HTMLElement>(".ae-prose")!;
      const planDesc = fixture.root.querySelector<HTMLElement>(".ae-plan__desc")!;
      expect(getComputedStyle(prose).maxWidth).not.toBe("none");
      expect(getComputedStyle(planDesc).maxWidth).toBe("none");

      // QR code SVG always dark on white in both light and dark themes
      const qrSvg = fixture.root.querySelector<SVGSVGElement>(".ae-qr svg")!;
      expect(qrSvg).toBeTruthy();
      expect(getComputedStyle(qrSvg).backgroundColor).toBe("rgb(255, 255, 255)");

      await assertAccessible(fixture.root);
    });
  }
});

describe("@applied-entropy/web/content interactive Native Helpers", () => {
  it("handles chat composer Enter/Cmd+Enter submit, Shift+Enter newline, and empty trim guard", async () => {
    const fixture = mountFixture(`
      <main>
        <section class="ae-chat" aria-label="Support conversation" style="height:360px">
          <ol class="ae-chat__thread" id="test-chat-thread" aria-live="polite">
            <li><article class="ae-chat__msg"><span class="ae-chat__who">Priya</span><p class="ae-chat__bubble">Ready when you are.</p></article></li>
            <li><div class="ae-chat__typing" role="status" aria-label="Priya is typing"><i></i><i></i><i></i></div></li>
          </ol>
          <form class="ae-chat__composer" data-ae-chat="test-chat-thread">
            <label class="ae-visually-hidden" for="chat-msg">Message</label>
            <textarea id="chat-msg" rows="1" placeholder="Write a message"></textarea>
            <button class="ae-btn ae-btn--primary" type="submit">Send</button>
          </form>
        </section>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    // Calling initContent twice must remain idempotent
    const h1 = initContent(fixture.root);
    const h2 = initContent(fixture.root);
    cleanups.push(() => {
      h1.destroy();
      h2.destroy();
    });

    const thread = fixture.root.querySelector<HTMLOListElement>("#test-chat-thread")!;
    const form = fixture.root.querySelector<HTMLFormElement>("form[data-ae-chat]")!;
    const textarea = form.querySelector<HTMLTextAreaElement>("textarea")!;

    const submitted: string[] = [];
    form.addEventListener("ae:chat-submit", (event) => {
      submitted.push((event as CustomEvent<{ text: string }>).detail.text);
    });

    // Whitespace-only input must not submit
    textarea.value = "   \n  ";
    textarea.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(submitted).toEqual([]);
    expect(thread.querySelectorAll(".ae-chat__msg--out").length).toBe(0);

    // Shift+Enter must NOT submit
    textarea.value = "Line one";
    const shiftEvent = new KeyboardEvent("keydown", {
      key: "Enter",
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    textarea.dispatchEvent(shiftEvent);
    expect(shiftEvent.defaultPrevented).toBe(false);
    expect(submitted).toEqual([]);

    // Plain Enter submits trimmed text and inserts before typing indicator
    textarea.value = "  Hit ratio is 92%  ";
    textarea.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(submitted).toEqual(["Hit ratio is 92%"]);
    expect(textarea.value).toBe("");

    const items = Array.from(thread.children);
    const outgoing = thread.querySelectorAll(".ae-chat__msg--out");
    expect(outgoing.length).toBe(1);
    expect(outgoing[0]?.querySelector(".ae-chat__bubble")?.textContent).toBe("Hit ratio is 92%");
    // Typing indicator remains last item in thread
    expect(items.at(-1)?.querySelector(".ae-chat__typing")).toBeTruthy();

    // Programmatic createChatComposer also works cleanly with update/destroy
    const manualForm = document.createElement("form");
    manualForm.innerHTML = `<textarea aria-label="Reply"></textarea><button type="submit">Send</button>`;
    fixture.root.append(manualForm);
    const manualSubmitted: string[] = [];
    const composer = createChatComposer(manualForm, {
      thread,
      submitMode: "mod-enter",
      onSubmit: ({ text }) => manualSubmitted.push(text),
    });
    const manualInput = manualForm.querySelector("textarea")!;
    manualInput.value = "Mod enter message";
    manualInput.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(manualSubmitted).toEqual([]);
    manualInput.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        metaKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(manualSubmitted).toEqual(["Mod enter message"]);
    composer.destroy();

    await assertAccessible(fixture.root);
  });

  it("toggles comment reactions accurately and supports programmatic createReactions", async () => {
    const fixture = mountFixture(`
      <main>
        <div class="ae-reactions" id="r-group">
          <button class="ae-reaction" type="button" data-ae-reaction="helpful" aria-pressed="true">
            <i class="ae-i ae-i-heart" aria-hidden="true"></i><span class="ae-visually-hidden">Helpful</span><span class="ae-reaction__n">4</span>
          </button>
          <button class="ae-reaction" type="button" data-ae-reaction="confirmed" aria-pressed="false">
            <i class="ae-i ae-i-check" aria-hidden="true"></i><span class="ae-visually-hidden">Confirmed</span><span class="ae-reaction__n">2</span>
          </button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const h1 = initContent(fixture.root);
    const events: Array<{ pressed: boolean; count: number }> = [];
    const group = fixture.root.querySelector<HTMLElement>("#r-group")!;
    const prog = createReactions(group, {
      onToggle: (detail) => events.push({ pressed: detail.pressed, count: detail.count }),
    });
    cleanups.push(() => {
      prog.destroy();
      h1.destroy();
    });

    const [helpful, confirmed] = Array.from(
      group.querySelectorAll<HTMLButtonElement>(".ae-reaction"),
    );
    expect(helpful).toBeTruthy();
    expect(confirmed).toBeTruthy();

    // Toggling off decrements once (no double toggle despite both initContent + createReactions)
    helpful!.click();
    expect(helpful!.getAttribute("aria-pressed")).toBe("false");
    expect(helpful!.querySelector(".ae-reaction__n")?.textContent).toBe("3");
    expect(events).toEqual([{ pressed: false, count: 3 }]);

    // Toggling on increments once
    confirmed!.click();
    expect(confirmed!.getAttribute("aria-pressed")).toBe("true");
    expect(confirmed!.querySelector(".ae-reaction__n")?.textContent).toBe("3");
    expect(events).toEqual([
      { pressed: false, count: 3 },
      { pressed: true, count: 3 },
    ]);

    await assertAccessible(fixture.root);
  });

  it("triggers invoice print declaratively and programmatically via stubbed window.print", () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    const fixture = mountFixture(`
      <article class="ae-invoice">
        <button id="decl-print" class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-print>Print</button>
        <button id="prog-print" class="ae-btn ae-btn--ghost ae-btn--sm" type="button">Custom print</button>
      </article>
    `);
    cleanups.push(fixture.cleanup);

    const handle = initContent(fixture.root);
    cleanups.push(() => handle.destroy());

    const declBtn = fixture.root.querySelector<HTMLButtonElement>("#decl-print")!;
    declBtn.click();
    expect(printSpy).toHaveBeenCalledTimes(1);

    const customPrint = vi.fn();
    const progBtn = fixture.root.querySelector<HTMLButtonElement>("#prog-print")!;
    const printHandle = createInvoicePrint(progBtn, { print: customPrint });
    cleanups.push(() => printHandle.destroy());

    progBtn.click();
    expect(customPrint).toHaveBeenCalledTimes(1);
    expect(printSpy).toHaveBeenCalledTimes(1);

    printInvoice({ print: customPrint });
    expect(customPrint).toHaveBeenCalledTimes(2);
  });

  it("mounts, updates, and destroys SVG QR codes via mountQrCode", async () => {
    const fixture = mountFixture(`<figure class="ae-qr" id="qr-host"></figure>`);
    cleanups.push(fixture.cleanup);

    const host = fixture.root.querySelector<HTMLElement>("#qr-host")!;
    const qr = mountQrCode(host, {
      value: "https://appliedentropy.dev",
      size: 160,
      caption: "Scan to open studio",
      secret: "ABCD-EFGH",
    });

    const firstSvg = host.querySelector("svg")!;
    const firstPath = firstSvg.querySelector("path")?.getAttribute("d");
    expect(firstPath).toBeTruthy();
    expect(host.style.getPropertyValue("--ae-qr-size")).toBe("160px");
    expect(host.querySelector(".ae-qr__caption")?.textContent).toBe("Scan to open studio");
    expect(host.querySelector(".ae-qr__secret")?.textContent).toBe("ABCD-EFGH");

    await assertAccessible(fixture.root);

    qr.update({ value: "https://appliedentropy.dev/docs", caption: "Scan to open docs" });
    const updatedPath = host.querySelector("svg path")?.getAttribute("d");
    expect(updatedPath).not.toBe(firstPath);
    expect(host.querySelector(".ae-qr__caption")?.textContent).toBe("Scan to open docs");

    qr.destroy();
    expect(host.querySelector("svg")).toBeNull();
  });
});
