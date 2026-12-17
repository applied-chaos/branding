import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeAlert, AeBanner, AeButton, AeIcon } from "../src/index.js";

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

describe("AeAlert and AeBanner", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:640px">
          <div id="native-alert-info">
            <div class="ae-alert ae-alert--info" role="status">
              <i class="ae-i ae-i-info-circle ae-alert__icon" aria-hidden="true"></i>
              <div class="ae-alert__body"><strong>Cache warming</strong><p>mum-04 is syncing titles.</p></div>
              <a class="ae-alert__link" href="#progress">Watch progress</a>
            </div>
          </div>
          <div id="vue-alert-info"></div>

          <div id="native-alert-danger">
            <div class="ae-alert ae-alert--danger" role="alert">
              <i class="ae-i ae-i-alert-circle ae-alert__icon" aria-hidden="true"></i>
              <div class="ae-alert__body"><strong>Deploy failed</strong><p>Mirror returned 503.</p></div>
              <div class="ae-alert__actions">
                <button class="ae-btn ae-btn--danger ae-btn--sm" type="button">Retry build</button>
              </div>
              <button class="ae-alert__close" type="button" aria-label="Dismiss"><i class="ae-i ae-i-x" aria-hidden="true"></i></button>
            </div>
          </div>
          <div id="vue-alert-danger"></div>

          <div id="native-alert-compact">
            <div class="ae-alert ae-alert--success ae-alert--compact" role="status">
              <i class="ae-i ae-i-circle-check ae-alert__icon" aria-hidden="true"></i>
              <div class="ae-alert__body"><p>Saved.</p></div>
            </div>
          </div>
          <div id="vue-alert-compact"></div>

          <div id="native-banner-warn">
            <div class="ae-banner ae-banner--warning" role="region" aria-label="Native service status">
              <div class="ae-banner__inner">
                <i class="ae-i ae-i-alert-triangle ae-banner__icon" aria-hidden="true"></i>
                <p class="ae-banner__text"><strong>Degraded.</strong> Cache node mum-02 is evicting heavily.</p>
                <a class="ae-banner__link" href="#status">Status page</a>
                <button class="ae-banner__close" type="button" aria-label="Dismiss"><i class="ae-i ae-i-x" aria-hidden="true"></i></button>
              </div>
            </div>
          </div>
          <div id="vue-banner-warn"></div>

          <div id="native-banner-maint">
            <div class="ae-banner ae-banner--maintenance" role="region" aria-label="Native maintenance">
              <div class="ae-banner__inner">
                <i class="ae-i ae-i-clock ae-banner__icon" aria-hidden="true"></i>
                <p class="ae-banner__text"><strong>Planned maintenance</strong> Sunday 02:00 to 04:00 BST.</p>
                <a class="ae-banner__link" href="#maint">What changes</a>
              </div>
            </div>
          </div>
          <div id="vue-banner-maint"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const alertInfo = mount(AeAlert, {
        props: {
          tone: "info",
          title: "Cache warming",
          linkLabel: "Watch progress",
          linkHref: "#progress",
        },
        slots: { default: () => "mum-04 is syncing titles." },
        attachTo: fixture.root.querySelector("#vue-alert-info")!,
      });

      const alertDanger = mount(AeAlert, {
        props: {
          tone: "danger",
          title: "Deploy failed",
          dismissible: true,
        },
        slots: {
          default: () => "Mirror returned 503.",
          actions: () => h(AeButton, { variant: "danger", size: "sm" }, () => "Retry build"),
        },
        attachTo: fixture.root.querySelector("#vue-alert-danger")!,
      });

      const alertCompact = mount(AeAlert, {
        props: { tone: "success", compact: true },
        slots: { default: () => "Saved." },
        attachTo: fixture.root.querySelector("#vue-alert-compact")!,
      });

      const bannerWarn = mount(AeBanner, {
        props: {
          tone: "warning",
          label: "Vue service status",
          title: "Degraded.",
          linkLabel: "Status page",
          linkHref: "#status",
          dismissible: true,
        },
        slots: { default: () => "Cache node mum-02 is evicting heavily." },
        attachTo: fixture.root.querySelector("#vue-banner-warn")!,
      });

      const bannerMaint = mount(AeBanner, {
        props: {
          tone: "maintenance",
          label: "Vue maintenance",
          title: "Planned maintenance",
          linkLabel: "What changes",
          linkHref: "#maint",
        },
        slots: { default: () => "Sunday 02:00 to 04:00 BST." },
        attachTo: fixture.root.querySelector("#vue-banner-maint")!,
      });

      cleanups.push(() => {
        alertInfo.unmount();
        alertDanger.unmount();
        alertCompact.unmount();
        bannerWarn.unmount();
        bannerMaint.unmount();
      });

      expect(alertInfo.attributes("role")).toBe("status");
      expect(alertDanger.attributes("role")).toBe("alert");

      assertVisualParity(
        fixture.root.querySelector("#native-alert-info .ae-alert")!,
        alertInfo.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-alert-danger .ae-alert")!,
        alertDanger.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-alert-compact .ae-alert")!,
        alertCompact.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-banner-warn .ae-banner")!,
        bannerWarn.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-banner-maint .ae-banner")!,
        bannerMaint.element,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("supports icon override, #icon slot, assertive role, and v-model:dismissed on AeAlert and AeBanner", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const alertDismissed = ref(false);
    const bannerDismissed = ref(false);
    let alertEmitted = 0;
    let bannerEmitted = 0;

    const Harness = defineComponent({
      setup() {
        return () =>
          h("div", [
            h(
              AeAlert,
              {
                id: "a1",
                tone: "info",
                assertive: true,
                dismissible: true,
                dismissed: alertDismissed.value,
                "onUpdate:dismissed": (v: boolean) => {
                  alertDismissed.value = v;
                },
                onDismiss: () => {
                  alertEmitted += 1;
                },
              },
              {
                icon: () => h(AeIcon, { name: "rocket", class: "ae-alert__icon" }),
                default: () => "Release promoted.",
              },
            ),
            h(
              AeBanner,
              {
                id: "b1",
                tone: "info",
                icon: "bolt",
                dismissible: true,
                dismissed: bannerDismissed.value,
                "onUpdate:dismissed": (v: boolean) => {
                  bannerDismissed.value = v;
                },
                onDismiss: () => {
                  bannerEmitted += 1;
                },
              },
              { default: () => "Live streaming active." },
            ),
          ]);
      },
    });

    const wrapper = mount(Harness, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    expect(wrapper.find("#a1").attributes("role")).toBe("alert");
    expect(wrapper.find("#a1 .ae-i-rocket").exists()).toBe(true);
    expect(wrapper.find("#b1 .ae-i-bolt").exists()).toBe(true);

    await wrapper.find("#a1 .ae-alert__close").trigger("click");
    expect(alertEmitted).toBe(1);
    expect(alertDismissed.value).toBe(true);
    expect(wrapper.find("#a1").exists()).toBe(false);

    alertDismissed.value = false;
    await nextTick();
    expect(wrapper.find("#a1").exists()).toBe(true);

    await wrapper.find("#b1 .ae-banner__close").trigger("click");
    expect(bannerEmitted).toBe(1);
    expect(bannerDismissed.value).toBe(true);
    expect(wrapper.find("#b1").exists()).toBe(false);

    await assertAccessible(fixture.root);
  });
});
