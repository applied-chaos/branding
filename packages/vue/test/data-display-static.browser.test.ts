import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeDescriptionList,
  AeList,
  AeListItem,
  AeStat,
  AeStats,
  AeTimeline,
  AeTimelineItem,
  createAppliedEntropy,
} from "../src/index.js";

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

describe("Vue Components: List, DescriptionList, Stats, and Timeline", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;

      const fixture = mountFixture(`
        <main class="ae-stack" style="max-width:720px">
          <div id="native-list">
            <ul class="ae-list" aria-label="Projects">
              <li><a class="ae-list__item" href="#lancache" aria-current="true"><span class="ae-list__lead"><i class="ae-i ae-i-server" aria-hidden="true"></i></span><span class="ae-list__body"><span class="ae-list__title">lancache</span><span class="ae-list__meta">LAN cache</span></span><span class="ae-list__trail"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></span></a></li>
              <li><div class="ae-list__item ae-list__item--tall"><span class="ae-list__body"><span class="ae-list__title">Counter-Strike 2</span></span><span class="ae-list__trail">58 GB</span></div></li>
            </ul>
          </div>
          <div id="vue-list"></div>

          <div id="native-dl">
            <dl class="ae-dl ae-dl--cols">
              <div><dt>Hostname</dt><dd>cache-01.severn.lan</dd></div>
              <div><dt>Uptime</dt><dd>41 days</dd></div>
            </dl>
          </div>
          <div id="vue-dl"></div>

          <div id="native-stats">
            <dl class="ae-stats" aria-label="Metrics">
              <div class="ae-stat">
                <dt class="ae-stat__label">Cache hit rate</dt>
                <dd class="ae-stat__value">87<span class="ae-stat__unit">%</span></dd>
                <dd class="ae-stat__trend ae-stat__trend--good"><span class="ae-stat__delta"><i class="ae-i ae-i--sm ae-i-arrow-up" aria-hidden="true"></i><span class="ae-visually-hidden">Up </span>4.2 pts</span> vs Brum Bash 7</dd>
              </div>
              <div class="ae-stat">
                <dt class="ae-stat__label">Failed requests</dt>
                <dd class="ae-stat__value">37</dd>
                <dd class="ae-stat__trend ae-stat__trend--bad"><span class="ae-stat__delta"><i class="ae-i ae-i--sm ae-i-arrow-up" aria-hidden="true"></i><span class="ae-visually-hidden">Up </span>12</span> in the last hour</dd>
              </div>
            </dl>
          </div>
          <div id="vue-stats"></div>

          <div id="native-timeline">
            <ol class="ae-timeline" aria-label="Activity">
              <li>
                <span class="ae-timeline__marker ae-timeline__marker--success"><i class="ae-i ae-i-rocket" aria-hidden="true"></i></span>
                <div class="ae-timeline__body">
                  <div class="ae-timeline__head"><span class="ae-timeline__title">Deployed aperture 2.4.1</span><time class="ae-timeline__time" datetime="2026-12-13T11:05">Today, 11:05</time></div>
                  <p class="ae-timeline__text">Took 48 seconds. No sessions dropped.</p>
                </div>
              </li>
              <li>
                <span class="ae-timeline__marker ae-timeline__marker--danger"><i class="ae-i ae-i-alert-triangle" aria-hidden="true"></i></span>
                <div class="ae-timeline__body">
                  <div class="ae-timeline__head"><span class="ae-timeline__title">Build failed</span><time class="ae-timeline__time" datetime="2026-12-12T03:12">Yesterday, 03:12</time></div>
                  <p class="ae-timeline__text">Pinned to the previous build.</p>
                </div>
              </li>
            </ol>
          </div>
          <div id="vue-timeline"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const listW = mount(
        defineComponent({
          render: () =>
            h(AeList, { label: "Projects" }, () => [
              h(AeListItem, {
                title: "lancache",
                meta: "LAN cache",
                icon: "server",
                href: "#lancache",
                current: true,
                chevron: true,
              }),
              h(AeListItem, { title: "Counter-Strike 2", tall: true }, { trail: () => "58 GB" }),
            ]),
        }),
        { attachTo: fixture.root.querySelector("#vue-list")! },
      );
      cleanups.push(() => listW.unmount());

      const dlW = mount(AeDescriptionList, {
        props: {
          cols: true,
          items: [
            { term: "Hostname", description: "cache-01.severn.lan" },
            { term: "Uptime", description: "41 days" },
          ],
        },
        attachTo: fixture.root.querySelector("#vue-dl")!,
      });
      cleanups.push(() => dlW.unmount());

      const statsW = mount(
        defineComponent({
          render: () =>
            h(AeStats, { label: "Metrics" }, () => [
              h(AeStat, {
                label: "Cache hit rate",
                value: 87,
                unit: "%",
                delta: "4.2 pts",
                trendDirection: "up",
                trendTone: "good",
                trendContext: "vs Brum Bash 7",
              }),
              h(AeStat, {
                label: "Failed requests",
                value: 37,
                delta: "12",
                trendDirection: "up",
                trendTone: "bad",
                trendContext: "in the last hour",
              }),
            ]),
        }),
        { attachTo: fixture.root.querySelector("#vue-stats")! },
      );
      cleanups.push(() => statsW.unmount());

      const timelineW = mount(
        defineComponent({
          render: () =>
            h(AeTimeline, { label: "Activity" }, () => [
              h(AeTimelineItem, {
                title: "Deployed aperture 2.4.1",
                time: "Today, 11:05",
                datetime: "2026-12-13T11:05",
                description: "Took 48 seconds. No sessions dropped.",
                icon: "rocket",
                tone: "success",
              }),
              h(AeTimelineItem, {
                title: "Build failed",
                time: "Yesterday, 03:12",
                datetime: "2026-12-12T03:12",
                description: "Pinned to the previous build.",
                icon: "alert-triangle",
                tone: "danger",
              }),
            ]),
        }),
        { attachTo: fixture.root.querySelector("#vue-timeline")! },
      );
      cleanups.push(() => timelineW.unmount());

      assertVisualParity(
        fixture.root.querySelector("#native-list .ae-list")!,
        fixture.root.querySelector("#vue-list .ae-list")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-list a.ae-list__item")!,
        fixture.root.querySelector("#vue-list a.ae-list__item")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-dl .ae-dl")!,
        fixture.root.querySelector("#vue-dl .ae-dl")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-stats .ae-stats")!,
        fixture.root.querySelector("#vue-stats .ae-stats")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-stats .ae-stat__value")!,
        fixture.root.querySelector("#vue-stats .ae-stat__value")!,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-timeline .ae-timeline")!,
        fixture.root.querySelector("#vue-timeline .ae-timeline")!,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("uses createAppliedEntropy({ linkComponent }) on AeListItem", () => {
    const CustomLink = defineComponent({
      name: "CustomLink",
      props: { to: { type: [String, Object], required: true } },
      render() {
        return h(
          "a",
          { "data-custom-link": "true", href: String(this.to) },
          this.$slots.default?.(),
        );
      },
    });

    const fixture = mountFixture(`<div id="host"></div>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(
      defineComponent({
        render: () =>
          h(AeList, {}, () => [
            h(AeListItem, { title: "lancache", to: "/nodes/cache-01", current: "page" }),
          ]),
      }),
      {
        attachTo: fixture.root.querySelector("#host")!,
        global: { plugins: [createAppliedEntropy({ linkComponent: CustomLink })] },
      },
    );
    cleanups.push(() => wrapper.unmount());

    const link = wrapper.find('a[data-custom-link="true"]');
    expect(link.exists()).toBe(true);
    expect(link.attributes("href")).toBe("/nodes/cache-01");
    expect(link.attributes("aria-current")).toBe("page");
  });
});
