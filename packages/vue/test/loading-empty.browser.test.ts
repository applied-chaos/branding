import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { h } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeButton, AeEmpty, AeSkeleton, AeSpinner, AeWait } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("AeSpinner, AeWait, AeEmpty, and AeSkeleton", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:560px">
          <div id="native-spin-sm"><span class="ae-spinner ae-spinner--sm" role="status"><span class="ae-visually-hidden">Loading</span></span></div>
          <div id="vue-spin-sm"></div>

          <div id="native-spin-lg"><span class="ae-spinner ae-spinner--lg ae-spinner--accent" role="status"><span class="ae-visually-hidden">Syncing</span></span></div>
          <div id="vue-spin-lg"></div>

          <div id="native-wait">
            <div class="ae-wait" role="status">
              <span class="ae-spinner ae-spinner--accent" aria-hidden="true"></span>
              <p><strong>Waiting for lan-cache-04</strong><span class="ae-wait__detail">This page updates when the node checks in.</span></p>
            </div>
          </div>
          <div id="vue-wait"></div>

          <div id="native-wait-inline">
            <span class="ae-wait ae-wait--inline" role="status">
              <span class="ae-spinner ae-spinner--sm" aria-hidden="true"></span>
              <span>Checking cache nodes</span>
            </span>
          </div>
          <div id="vue-wait-inline"></div>

          <div id="native-empty">
            <div class="ae-empty ae-empty--boxed">
              <span class="ae-empty__icon"><i class="ae-i ae-i-server" aria-hidden="true"></i></span>
              <p class="ae-empty__title">No cache nodes yet</p>
              <p class="ae-empty__text">Add a node to start caching game downloads for your LAN.</p>
              <div class="ae-empty__actions">
                <button class="ae-btn ae-btn--primary" type="button">Add a node</button>
              </div>
            </div>
          </div>
          <div id="vue-empty"></div>

          <div id="native-empty-sm">
            <div class="ae-empty ae-empty--sm ae-empty--boxed">
              <span class="ae-empty__icon"><i class="ae-i ae-i-search" aria-hidden="true"></i></span>
              <p class="ae-empty__title">No matches</p>
              <p class="ae-empty__text">Try another search term.</p>
            </div>
          </div>
          <div id="vue-empty-sm"></div>

          <div id="native-empty-card">
            <div class="ae-empty ae-empty--card">
              <span class="ae-empty__icon"><i class="ae-i ae-i-mail" aria-hidden="true"></i></span>
              <p class="ae-empty__title">No emails yet</p>
            </div>
          </div>
          <div id="vue-empty-card"></div>

          <div id="native-skel-text"><span class="ae-skeleton ae-skeleton--text" aria-hidden="true"></span></div>
          <div id="vue-skel-text"></div>

          <div id="native-skel-avatar"><span class="ae-skeleton ae-skeleton--avatar" aria-hidden="true"></span></div>
          <div id="vue-skel-avatar"></div>

          <div id="native-skel-row">
            <div class="ae-skeleton-row" aria-busy="true">
              <span class="ae-skeleton ae-skeleton--avatar" aria-hidden="true"></span>
              <div class="ae-skeleton-row__lines">
                <span class="ae-skeleton ae-skeleton--text" style="width:50%" aria-hidden="true"></span>
                <span class="ae-skeleton ae-skeleton--text" style="width:80%" aria-hidden="true"></span>
              </div>
            </div>
          </div>
          <div id="vue-skel-row"></div>

          <div id="native-skel-card">
            <div class="ae-skeleton-card" aria-busy="true">
              <span class="ae-skeleton ae-skeleton--block" aria-hidden="true"></span>
              <span class="ae-skeleton ae-skeleton--title" aria-hidden="true"></span>
              <span class="ae-skeleton ae-skeleton--text" aria-hidden="true"></span>
              <span class="ae-skeleton ae-skeleton--text" style="width:60%" aria-hidden="true"></span>
              <p class="ae-visually-hidden" role="status">Loading card</p>
            </div>
          </div>
          <div id="vue-skel-card"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const spinSm = mount(AeSpinner, {
        props: { size: "sm" },
        attachTo: fixture.root.querySelector("#vue-spin-sm")!,
      });
      const spinLg = mount(AeSpinner, {
        props: { size: "lg", accent: true, label: "Syncing" },
        attachTo: fixture.root.querySelector("#vue-spin-lg")!,
      });
      const waitBlock = mount(AeWait, {
        props: {
          title: "Waiting for lan-cache-04",
          detail: "This page updates when the node checks in.",
        },
        attachTo: fixture.root.querySelector("#vue-wait")!,
      });
      const waitInline = mount(AeWait, {
        props: { inline: true, accent: false },
        slots: { default: () => "Checking cache nodes" },
        attachTo: fixture.root.querySelector("#vue-wait-inline")!,
      });
      const emptyBoxed = mount(AeEmpty, {
        props: {
          variant: "boxed",
          icon: "server",
          title: "No cache nodes yet",
          description: "Add a node to start caching game downloads for your LAN.",
        },
        slots: {
          actions: () => h(AeButton, { variant: "primary" }, () => "Add a node"),
        },
        attachTo: fixture.root.querySelector("#vue-empty")!,
      });
      const emptySm = mount(AeEmpty, {
        props: {
          variant: "sm",
          boxed: true,
          icon: "search",
          title: "No matches",
          description: "Try another search term.",
        },
        attachTo: fixture.root.querySelector("#vue-empty-sm")!,
      });
      const emptyCard = mount(AeEmpty, {
        props: {
          variant: "card",
          icon: "mail",
          title: "No emails yet",
        },
        attachTo: fixture.root.querySelector("#vue-empty-card")!,
      });
      const skelText = mount(AeSkeleton, {
        props: { variant: "text" },
        attachTo: fixture.root.querySelector("#vue-skel-text")!,
      });
      const skelAvatar = mount(AeSkeleton, {
        props: { variant: "avatar" },
        attachTo: fixture.root.querySelector("#vue-skel-avatar")!,
      });
      const skelRow = mount(AeSkeleton, {
        props: { variant: "row" },
        attachTo: fixture.root.querySelector("#vue-skel-row")!,
      });
      const skelCard = mount(AeSkeleton, {
        props: { variant: "card", label: "Loading card" },
        attachTo: fixture.root.querySelector("#vue-skel-card")!,
      });

      cleanups.push(() => {
        spinSm.unmount();
        spinLg.unmount();
        waitBlock.unmount();
        waitInline.unmount();
        emptyBoxed.unmount();
        emptySm.unmount();
        emptyCard.unmount();
        skelText.unmount();
        skelAvatar.unmount();
        skelRow.unmount();
        skelCard.unmount();
      });

      expect(spinSm.attributes("role")).toBe("status");
      expect(spinLg.text()).toBe("Syncing");
      expect(waitBlock.attributes("role")).toBe("status");

      // Ignore opacity on animating skeletons because keyframes drift slightly between mount times.
      assertVisualParity(
        fixture.root.querySelector("#native-spin-sm .ae-spinner")!,
        spinSm.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-spin-lg .ae-spinner")!,
        spinLg.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-wait .ae-wait")!, waitBlock.element);
      assertVisualParity(
        fixture.root.querySelector("#native-wait-inline .ae-wait")!,
        waitInline.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-empty .ae-empty")!,
        emptyBoxed.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-empty-sm .ae-empty")!,
        emptySm.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-empty-card .ae-empty")!,
        emptyCard.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-skel-text .ae-skeleton")!,
        skelText.element,
        { ignore: ["opacity"] },
      );
      assertVisualParity(
        fixture.root.querySelector("#native-skel-avatar .ae-skeleton")!,
        skelAvatar.element,
        { ignore: ["opacity"] },
      );
      assertVisualParity(
        fixture.root.querySelector("#native-skel-row .ae-skeleton-row")!,
        skelRow.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-skel-card .ae-skeleton-card")!,
        skelCard.element,
      );

      await assertAccessible(fixture.root);
    });
  }
});
