import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/content";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import * as rootVue from "../src/index.js";
import {
  AeBand,
  AeChangelog,
  AeChat,
  AeComments,
  AeFooter,
  AeFootnotes,
  AeHero,
  AeHowTo,
  AeInvoice,
  AePlan,
  AePricing,
  AeProfileHeader,
  AeQrCode,
  AeQuote,
  AeReactions,
  AeRibbon,
  AeSection,
} from "../src/content.js";
import { type AeChatMessage } from "@applied-entropy/core/content";
import { initContent, mountQrCode } from "@applied-entropy/web/content";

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

describe("@applied-entropy/vue/content isolation", () => {
  it("does not leak Tier 2 content components into Tier 1 root entrypoint", () => {
    const keys = Object.keys(rootVue);
    for (const name of [
      "AeHero",
      "AeBand",
      "AeSection",
      "AeFooter",
      "AeRibbon",
      "AePricing",
      "AePlan",
      "AeInvoice",
      "AeChangelog",
      "AeQuote",
      "AeHowTo",
      "AeFootnotes",
      "AeProfileHeader",
      "AeChat",
      "AeComments",
      "AeReactions",
      "AeQrCode",
    ]) {
      expect(keys).not.toContain(name);
    }
  });
});

describe("@applied-entropy/vue/content visual parity and axe-core", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually for sections, editorial, and social components in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:760px">
          <div id="native-hero">
            <section class="ae-hero ae-hero--flat">
              <div class="ae-container">
                <div class="ae-hero__body">
                  <h1>Making something useful out of chaos.</h1>
                  <p>Open-source tools for local events.</p>
                </div>
              </div>
            </section>
          </div>
          <div id="vue-hero"></div>

          <div id="native-band">
            <section class="ae-band ae-band--ink ae-section">
              <div class="ae-container">
                <div class="ae-cta">
                  <h2>Ready to host?</h2>
                </div>
              </div>
            </section>
          </div>
          <div id="vue-band"></div>

          <div id="native-section">
            <section class="ae-section ae-section--sunken"><p>Sunken section copy.</p></section>
          </div>
          <div id="vue-section"></div>

          <div id="native-footer">
            <footer class="ae-footer ae-footer--ink">
              <div class="ae-container">
                <div class="ae-footer__row">
                  <a class="ae-footer__credit" href="https://appliedentropy.dev">An Applied Entropy project</a>
                  <ul class="ae-footer__links"><li><a href="#docs">Docs</a></li></ul>
                  <span>© 2026 · MIT</span>
                </div>
              </div>
            </footer>
          </div>
          <div id="vue-footer"></div>

          <div id="native-ribbon">
            <div class="ae-card ae-ribbon-host">
              <span class="ae-ribbon ae-ribbon--accent">New</span>
              <div class="ae-card__body"><h3 class="ae-card__title">Cache warming</h3></div>
            </div>
          </div>
          <div id="vue-ribbon"></div>

          <div id="native-pricing">
            <div class="ae-pricing">
              <section class="ae-plan ae-plan--featured">
                <h3 class="ae-plan__name">Event</h3>
                <p class="ae-plan__price">£29 <small>per event</small></p>
                <p class="ae-plan__desc">For LANs up to 300 players.</p>
                <ul class="ae-plan__features">
                  <li><i class="ae-i ae-i-check" aria-hidden="true"></i>3 cache nodes</li>
                </ul>
              </section>
            </div>
          </div>
          <div id="vue-pricing"></div>

          <div id="native-quote">
            <figure class="ae-quote">
              <blockquote class="ae-quote__text"><p>Uplink graph stayed flat.</p></blockquote>
              <figcaption class="ae-quote__cite"><span><b>Jo Baker</b>Issue 214</span></figcaption>
            </figure>
          </div>
          <div id="vue-quote"></div>

          <div id="native-howto">
            <ol class="ae-howto">
              <li><h3>Check disk</h3><p>Served at LAN speed on hit.</p></li>
            </ol>
          </div>
          <div id="vue-howto"></div>

          <div id="native-footnotes">
            <aside class="ae-footnotes" aria-label="Native footnotes">
              <ol><li id="n-fn1">Measured at three events.</li></ol>
            </aside>
          </div>
          <div id="vue-footnotes"></div>

          <div id="native-changelog">
            <ol class="ae-changelog">
              <li>
                <article class="ae-changelog__entry">
                  <div class="ae-changelog__meta">
                    <h3 class="ae-changelog__version">v2.4.0</h3>
                    <time class="ae-changelog__date" datetime="2026-11-18">18 Nov 2026</time>
                  </div>
                  <div class="ae-changelog__body">
                    <h4>Added</h4>
                    <ul><li>Cache warming</li></ul>
                  </div>
                </article>
              </li>
            </ol>
          </div>
          <div id="vue-changelog"></div>

          <div id="native-profile">
            <header class="ae-profile">
              <div class="ae-profile__cover" aria-hidden="true"></div>
              <div class="ae-profile__head">
                <span class="ae-avatar ae-avatar--xl" role="img" aria-label="Sam Ortega">SO</span>
                <div class="ae-profile__id">
                  <h3 class="ae-profile__name">Sam Ortega</h3>
                  <p class="ae-profile__handle">@samo</p>
                </div>
              </div>
            </header>
          </div>
          <div id="vue-profile"></div>

          <div id="native-qr"><figure class="ae-qr" id="native-qr-host"></figure></div>
          <div id="vue-qr"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const qrHandle = mountQrCode(fixture.root.querySelector<HTMLElement>("#native-qr-host")!, {
        value: "https://appliedentropy.dev",
        size: 160,
        label: "Studio URL",
      });
      cleanups.push(() => qrHandle.destroy());

      const hero = mount(AeHero, {
        props: {
          variant: "flat",
          title: "Making something useful out of chaos.",
          lead: "Open-source tools for local events.",
        },
        attachTo: fixture.root.querySelector("#vue-hero")!,
      });

      const band = mount(AeBand, {
        props: { tone: "ink", cta: true, title: "Ready to host?" },
        attachTo: fixture.root.querySelector("#vue-band")!,
      });

      const section = mount(AeSection, {
        props: { sunken: true },
        slots: { default: () => h("p", "Sunken section copy.") },
        attachTo: fixture.root.querySelector("#vue-section")!,
      });

      const footer = mount(AeFooter, {
        props: {
          variant: "compact",
          ink: true,
          links: [{ label: "Docs", href: "#docs" }],
          copyright: "© 2026 · MIT",
        },
        attachTo: fixture.root.querySelector("#vue-footer")!,
      });

      const RibbonHost = defineComponent({
        setup() {
          return () =>
            h("div", { class: "ae-card ae-ribbon-host" }, [
              h(AeRibbon, { accent: true }, { default: () => "New" }),
              h("div", { class: "ae-card__body" }, [
                h("h3", { class: "ae-card__title" }, "Cache warming"),
              ]),
            ]);
        },
      });
      const ribbon = mount(RibbonHost, {
        attachTo: fixture.root.querySelector("#vue-ribbon")!,
      });

      const PricingHost = defineComponent({
        setup() {
          return () =>
            h(AePricing, null, {
              default: () =>
                h(AePlan, {
                  name: "Event",
                  price: "£29",
                  period: "per event",
                  description: "For LANs up to 300 players.",
                  features: ["3 cache nodes"],
                  featured: true,
                }),
            });
        },
      });
      const pricing = mount(PricingHost, {
        attachTo: fixture.root.querySelector("#vue-pricing")!,
      });

      const quote = mount(AeQuote, {
        props: {
          quote: "Uplink graph stayed flat.",
          author: "Jo Baker",
          source: "Issue 214",
        },
        attachTo: fixture.root.querySelector("#vue-quote")!,
      });

      const howto = mount(AeHowTo, {
        props: {
          steps: [{ title: "Check disk", description: "Served at LAN speed on hit." }],
        },
        attachTo: fixture.root.querySelector("#vue-howto")!,
      });

      const footnotes = mount(AeFootnotes, {
        props: {
          label: "Vue footnotes",
          items: [{ id: "v-fn1", text: "Measured at three events." }],
        },
        attachTo: fixture.root.querySelector("#vue-footnotes")!,
      });

      const changelog = mount(AeChangelog, {
        props: {
          entries: [
            {
              version: "v2.4.0",
              date: "18 Nov 2026",
              datetime: "2026-11-18",
              sections: [{ title: "Added", items: ["Cache warming"] }],
            },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-changelog")!,
      });

      const profile = mount(AeProfileHeader, {
        props: {
          name: "Sam Ortega",
          handle: "@samo",
          cover: true,
          avatarInitials: "SO",
        },
        attachTo: fixture.root.querySelector("#vue-profile")!,
      });

      const qr = mount(AeQrCode, {
        props: {
          value: "https://appliedentropy.dev",
          size: 160,
          label: "Studio URL",
        },
        attachTo: fixture.root.querySelector("#vue-qr")!,
      });

      cleanups.push(() => {
        hero.unmount();
        band.unmount();
        section.unmount();
        footer.unmount();
        ribbon.unmount();
        pricing.unmount();
        quote.unmount();
        howto.unmount();
        footnotes.unmount();
        changelog.unmount();
        profile.unmount();
        qr.unmount();
      });

      assertVisualParity(fixture.root.querySelector("#native-hero .ae-hero")!, hero.element);
      assertVisualParity(fixture.root.querySelector("#native-band .ae-band")!, band.element);
      assertVisualParity(
        fixture.root.querySelector("#native-section .ae-section")!,
        section.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-footer .ae-footer")!, footer.element);
      assertVisualParity(
        fixture.root.querySelector("#native-ribbon .ae-ribbon")!,
        ribbon.element.querySelector(".ae-ribbon")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-pricing .ae-plan")!,
        pricing.element.querySelector(".ae-plan")!,
      );
      assertVisualParity(fixture.root.querySelector("#native-quote .ae-quote")!, quote.element);
      assertVisualParity(fixture.root.querySelector("#native-howto .ae-howto")!, howto.element);
      assertVisualParity(
        fixture.root.querySelector("#native-footnotes .ae-footnotes")!,
        footnotes.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-changelog .ae-changelog")!,
        changelog.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-profile .ae-profile")!,
        profile.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-qr .ae-qr")!, qr.element);

      await assertAccessible(fixture.root);
    });

    it(`matches Native Helpers visually for AeInvoice, AeChat, and AeComments/AeReactions in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:760px">
          <div id="native-invoice">
            <article class="ae-invoice" aria-labelledby="n-inv-t">
              <header class="ae-invoice__head">
                <div>
                  <h2 class="ae-invoice__title" id="n-inv-t">Invoice</h2>
                  <p class="ae-invoice__ref">INV-2026-0147</p>
                </div>
                <div>
                  <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-print><i class="ae-i ae-i-download" aria-hidden="true"></i>Print or save as PDF</button>
                </div>
              </header>
              <div class="ae-invoice__parties">
                <div><h3>From</h3><p>Applied Entropy<br>billing@example.net</p></div>
              </div>
              <table>
                <thead><tr><th scope="col">Description</th><th scope="col">Qty</th><th scope="col">Unit</th><th scope="col">Amount</th></tr></thead>
                <tbody><tr><td>Event plan</td><td>1</td><td>£29.00</td><td>£29.00</td></tr></tbody>
              </table>
              <dl class="ae-invoice__totals">
                <div><dt>Subtotal</dt><dd>£29.00</dd></div>
                <div class="ae-invoice__due"><dt>Amount due</dt><dd>£29.00</dd></div>
              </dl>
              <p class="ae-invoice__note">Quote the invoice number.</p>
            </article>
          </div>
          <div id="vue-invoice"></div>

          <div id="native-chat">
            <section class="ae-chat" aria-label="Native chat" style="height:260px">
              <ol class="ae-chat__thread" aria-live="polite">
                <li><article class="ae-chat__msg"><span class="ae-chat__who">Priya</span><p class="ae-chat__bubble">Cache hit ratio is 91%.</p><span class="ae-chat__time">14:02</span></article></li>
              </ol>
              <form class="ae-chat__composer">
                <label class="ae-visually-hidden" for="n-chat-in">Message</label>
                <textarea id="n-chat-in" rows="1" placeholder="Write a message"></textarea>
                <button class="ae-btn ae-btn--primary" type="submit"><i class="ae-i ae-i-send" aria-hidden="true"></i>Send</button>
              </form>
            </section>
          </div>
          <div id="vue-chat"></div>

          <div id="native-comments">
            <ul class="ae-comments">
              <li>
                <article class="ae-comment" aria-labelledby="n-c1">
                  <span class="ae-avatar ae-avatar--sm" role="img" aria-label="Sam Ortega" aria-hidden="true">SO</span>
                  <div>
                    <div class="ae-comment__head"><span class="ae-comment__author" id="n-c1">Sam Ortega</span><time>2 days ago</time></div>
                    <p class="ae-comment__body">Reproduced on lancache-02.</p>
                    <div class="ae-comment__actions">
                      <div class="ae-reactions">
                        <button class="ae-reaction" type="button" aria-pressed="true"><i class="ae-i ae-i-heart" aria-hidden="true"></i><span class="ae-visually-hidden">Helpful</span><span class="ae-reaction__n">4</span></button>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            </ul>
          </div>
          <div id="vue-comments"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const invoice = mount(AeInvoice, {
        props: {
          reference: "INV-2026-0147",
          parties: [{ heading: "From", lines: ["Applied Entropy", "billing@example.net"] }],
          items: [{ description: "Event plan", quantity: 1, unitPrice: 29 }],
          note: "Quote the invoice number.",
        },
        attachTo: fixture.root.querySelector("#vue-invoice")!,
      });

      const chat = mount(AeChat, {
        props: {
          label: "Vue chat",
          messages: [{ id: "m1", author: "Priya", text: "Cache hit ratio is 91%.", time: "14:02" }],
        },
        attrs: { style: "height:260px" },
        attachTo: fixture.root.querySelector("#vue-chat")!,
      });

      const comments = mount(AeComments, {
        props: {
          comments: [
            {
              id: "c1",
              author: "Sam Ortega",
              avatarInitials: "SO",
              time: "2 days ago",
              body: "Reproduced on lancache-02.",
              reactions: [
                { id: "helpful", label: "Helpful", icon: "heart", count: 4, pressed: true },
              ],
            },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-comments")!,
      });

      cleanups.push(() => {
        invoice.unmount();
        chat.unmount();
        comments.unmount();
      });

      assertVisualParity(
        fixture.root.querySelector("#native-invoice .ae-invoice")!,
        invoice.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-chat .ae-chat")!, chat.element);
      assertVisualParity(
        fixture.root.querySelector("#native-comments .ae-comments")!,
        comments.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-comments .ae-reaction")!,
        comments.element.querySelector(".ae-reaction")!,
      );

      await assertAccessible(fixture.root);
    });
  }
});

describe("@applied-entropy/vue/content self-contained interactive components", () => {
  it("handles AeChat composer Enter/Shift+Enter/empty guard without @applied-entropy/web", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const messages = ref<AeChatMessage[]>([
      { id: "m1", author: "Priya", text: "Cache is at 94%.", time: "14:02", outgoing: false },
    ]);
    const sent: string[] = [];

    const wrapper = mount(AeChat, {
      props: {
        messages: messages.value,
        "onUpdate:messages": (next) => {
          messages.value = next;
        },
        typing: true,
        typingLabel: "Priya is typing",
        label: "Conversation with Priya",
        onSend: (payload: { text: string }) => sent.push(payload.text),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    const textarea = wrapper.find("textarea");

    await textarea.setValue("   ");
    await textarea.trigger("keydown", { key: "Enter" });
    expect(sent).toEqual([]);

    await textarea.setValue("Line 1");
    await textarea.trigger("keydown", { key: "Enter", shiftKey: true });
    expect(sent).toEqual([]);

    await textarea.setValue("  Looks healthy  ");
    await textarea.trigger("keydown", { key: "Enter" });
    await nextTick();
    expect(sent).toEqual(["Looks healthy"]);
    expect((textarea.element as HTMLTextAreaElement).value).toBe("");
    expect(wrapper.findAll(".ae-chat__msg--out").length).toBe(1);
    expect(wrapper.find(".ae-chat__msg--out .ae-chat__bubble").text()).toBe("Looks healthy");

    await assertAccessible(fixture.root);
  });

  it("toggles AeReactions and AeComments reactions accurately", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const toggled: Array<{ id: string; pressed: boolean; count: number }> = [];
    const wrapper = mount(AeComments, {
      props: {
        comments: [
          {
            id: "c1",
            author: "Sam Ortega",
            avatarInitials: "SO",
            time: "2 days ago",
            body: "Reproduced on lancache-02.",
            reactions: [
              { id: "helpful", label: "Helpful", icon: "heart", count: 4, pressed: true },
              { id: "confirmed", label: "Confirmed", icon: "check", count: 2, pressed: false },
            ],
            replies: [
              {
                id: "c2",
                author: "Priya Kaur",
                avatarInitials: "PK",
                time: "1 day ago",
                body: "Opening a PR.",
              },
            ],
          },
        ],
        onReact: (detail) =>
          toggled.push({ id: detail.id, pressed: detail.pressed, count: detail.count }),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    const buttons = wrapper.findAll(".ae-reaction");
    expect(buttons.length).toBe(2);

    await buttons[0]!.trigger("click");
    expect(buttons[0]!.attributes("aria-pressed")).toBe("false");
    expect(buttons[0]!.find(".ae-reaction__n").text()).toBe("3");

    await buttons[1]!.trigger("click");
    expect(buttons[1]!.attributes("aria-pressed")).toBe("true");
    expect(buttons[1]!.find(".ae-reaction__n").text()).toBe("3");

    expect(toggled).toEqual([
      { id: "helpful", pressed: false, count: 3 },
      { id: "confirmed", pressed: true, count: 3 },
    ]);

    const standalone = mount(AeReactions, {
      props: {
        items: [{ id: "heart", label: "Like", icon: "heart", count: 1, pressed: false }],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => standalone.unmount());
    await standalone.find(".ae-reaction").trigger("click");
    expect(standalone.find(".ae-reaction").attributes("aria-pressed")).toBe("true");
    expect(standalone.find(".ae-reaction__n").text()).toBe("2");

    await assertAccessible(fixture.root);
  });

  it("computes AeInvoice totals and triggers window.print on click", async () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const onPrint = vi.fn();
    const wrapper = mount(AeInvoice, {
      props: {
        reference: "INV-2026-0147",
        parties: [
          { heading: "From", lines: ["Applied Entropy", "billing@example.net"] },
          { heading: "Billed to", lines: ["Northern LAN Collective", "accounts@example.net"] },
        ],
        items: [
          { description: "Event plan", quantity: 1, unitPrice: 29 },
          { description: "Extra cache node", quantity: 2, unitPrice: 10 },
          { description: "Cache warming", quantity: 1, unitPrice: 15 },
        ],
        taxRate: 0.2,
        taxLabel: "VAT (20%)",
        note: "Quote the invoice number.",
        onPrint,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.text()).toContain("£64.00");
    expect(wrapper.text()).toContain("£12.80");
    expect(wrapper.text()).toContain("£76.80");

    const nativeHandle = initContent(fixture.root);
    cleanups.push(() => nativeHandle.destroy());

    expect(wrapper.find("[data-ae-print]").exists()).toBe(false);
    await wrapper.find("button.ae-invoice__print").trigger("click");
    expect(printSpy).toHaveBeenCalledTimes(1);
    expect(onPrint).toHaveBeenCalledTimes(1);

    await assertAccessible(fixture.root);
  });

  it("defaults omitted AeInvoice locale from document.documentElement.lang", () => {
    const previousLang = document.documentElement.lang;
    document.documentElement.lang = "fr-FR";
    cleanups.push(() => {
      document.documentElement.lang = previousLang;
    });

    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeInvoice, {
      props: {
        currency: "EUR",
        items: [{ description: "Plan", quantity: 1, unitPrice: 1234.5 }],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.text()).toContain("1\u202f234,50");
  });

  it("switches AePricing billing interval and updates AeQrCode reactively", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const PricingGroup = defineComponent({
      setup() {
        const interval = ref<"monthly" | "annual">("monthly");
        return () =>
          h(
            AePricing,
            {
              compact: true,
              grouped: true,
              modelValue: interval.value,
              "onUpdate:modelValue": (v: "monthly" | "annual") => {
                interval.value = v;
              },
            },
            {
              default: () => [
                h(AePlan, {
                  name: "Home",
                  current: true,
                  badge: "Current",
                  price: "£0",
                  period: "forever",
                }),
                h(AePlan, {
                  name: "Event",
                  featured: true,
                  ribbon: "Popular",
                  monthlyPrice: "£29",
                  monthlyPeriod: "a month",
                  annualPrice: "£290",
                  annualPeriod: "a year",
                }),
              ],
            },
          );
      },
    });

    const pricing = mount(PricingGroup, {
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => pricing.unmount());

    const annualRadio = pricing.find<HTMLInputElement>('input[value="annual"]');
    await annualRadio.setValue(true);
    await nextTick();
    expect(getComputedStyle(pricing.find('[data-interval="annual"]').element).display).not.toBe(
      "none",
    );
    expect(getComputedStyle(pricing.find('[data-interval="monthly"]').element).display).toBe(
      "none",
    );

    const qr = mount(AeQrCode, {
      props: { value: "https://appliedentropy.dev", caption: "Studio" },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => qr.unmount());

    const pathBefore = qr.find("svg path").attributes("d");
    await qr.setProps({ value: "https://appliedentropy.dev/content" });
    const pathAfter = qr.find("svg path").attributes("d");
    expect(pathAfter).toBeTruthy();
    expect(pathAfter).not.toBe(pathBefore);

    await assertAccessible(fixture.root);
  });
});
