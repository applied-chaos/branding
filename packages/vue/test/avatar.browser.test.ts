import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { h, nextTick } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeAvatar, AeAvatarStack } from "../src/index.js";

const INLINE_AVATAR_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%2306b6d4'/%3E%3C/svg%3E";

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

describe("AeAvatar and AeAvatarStack", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-initials"><span class="ae-avatar ae-avatar--lg ae-avatar--accent" role="img" aria-label="Priya Nair">PN</span></div>
          <div id="vue-initials"></div>

          <div id="native-status"><span class="ae-avatar" role="img" aria-label="Sam Okafor, online">SO<span class="ae-avatar__status ae-avatar__status--online"></span></span></div>
          <div id="vue-status"></div>

          <div id="native-img"><span class="ae-avatar ae-avatar--sm" role="img" aria-label="Jess"><img src="${INLINE_AVATAR_SVG}" alt=""></span></div>
          <div id="vue-img"></div>

          <div id="native-more"><span class="ae-avatar ae-avatar--more" role="img" aria-label="and 4 more">+4</span></div>
          <div id="vue-more"></div>

          <div id="native-stack">
            <div class="ae-avatar-stack ae-avatar--sm" role="group" aria-label="Project members">
              <span class="ae-avatar" role="img" aria-label="Priya Nair">PN</span>
              <span class="ae-avatar ae-avatar--accent" role="img" aria-label="Sam Okafor">SO</span>
              <span class="ae-avatar ae-avatar--more" role="img" aria-label="and 3 more">+3</span>
            </div>
          </div>
          <div id="vue-stack"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const initials = mount(AeAvatar, {
        props: { name: "Priya Nair", size: "lg", accent: true },
        attachTo: fixture.root.querySelector("#vue-initials")!,
      });
      const withStatus = mount(AeAvatar, {
        props: { name: "Sam Okafor", status: "online" },
        attachTo: fixture.root.querySelector("#vue-status")!,
      });
      const withImg = mount(AeAvatar, {
        props: { name: "Jess", size: "sm", src: INLINE_AVATAR_SVG },
        attachTo: fixture.root.querySelector("#vue-img")!,
      });
      const more = mount(AeAvatar, {
        props: { more: 4 },
        attachTo: fixture.root.querySelector("#vue-more")!,
      });
      const stack = mount(AeAvatarStack, {
        props: {
          label: "Project members",
          size: "sm",
          max: 2,
          items: [
            { name: "Priya Nair" },
            { name: "Sam Okafor", accent: true },
            { name: "Tomasz Wrona" },
            { name: "Maya Lindqvist" },
            { name: "Ben Hartley" },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-stack")!,
      });

      cleanups.push(() => {
        initials.unmount();
        withStatus.unmount();
        withImg.unmount();
        more.unmount();
        stack.unmount();
      });

      assertVisualParity(
        fixture.root.querySelector("#native-initials .ae-avatar")!,
        initials.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-status .ae-avatar")!,
        withStatus.element,
      );
      assertVisualParity(fixture.root.querySelector("#native-img .ae-avatar")!, withImg.element);
      assertVisualParity(fixture.root.querySelector("#native-more .ae-avatar")!, more.element);
      assertVisualParity(
        fixture.root.querySelector("#native-stack .ae-avatar-stack")!,
        stack.element,
      );

      expect(withStatus.attributes("aria-label")).toBe("Sam Okafor, online");
      expect(stack.findAll(".ae-avatar")).toHaveLength(3);
      expect(stack.find(".ae-avatar--more").text()).toBe("+3");

      await assertAccessible(fixture.root);
    });
  }

  it("falls back to initials on image load error and supports slot mode on AeAvatarStack", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const avatar = mount(AeAvatar, {
      props: { name: "Ana Costa", src: INLINE_AVATAR_SVG },
      attachTo: fixture.root.querySelector("#host")!,
    });
    const slotStack = mount(AeAvatarStack, {
      props: { label: "Reviewers", overflow: 6 },
      slots: {
        default: () => [h(AeAvatar, { name: "Dev Patel" }), h(AeAvatar, { name: "Ben Hartley" })],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => {
      avatar.unmount();
      slotStack.unmount();
    });

    await avatar.find("img").trigger("error");
    await nextTick();
    expect(avatar.find("img").exists()).toBe(false);
    expect(avatar.text()).toBe("AC");

    expect(slotStack.findAll(".ae-avatar")).toHaveLength(3);
    expect(slotStack.find(".ae-avatar--more").text()).toBe("+6");

    await assertAccessible(fixture.root);
  });
});
