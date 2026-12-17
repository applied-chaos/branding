import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/media";
import { createLightbox, initMedia } from "@applied-entropy/web/media";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import * as vueRoot from "../src/index.js";
import {
  AeAttachmentList,
  AeAudioPlayer,
  AeAvatarWall,
  AeCarousel,
  AeGallery,
  AeLightbox,
  AeMasonry,
  AeMediaCard,
  AePicture,
  AeTrackList,
  AeUploadList,
} from "../src/media.js";

const SVG_ONE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="#06B6D4"/></svg>')}`;
const SVG_TWO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="#8E2DE2"/></svg>')}`;
const SVG_THREE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="#3EE05A"/></svg>')}`;

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
  vi.restoreAllMocks();
});

describe("@applied-entropy/vue/media", () => {
  it("stays isolated from Tier 1 root exports", () => {
    expect("AeGallery" in vueRoot).toBe(false);
    expect("AeLightbox" in vueRoot).toBe(false);
    expect("AeCarousel" in vueRoot).toBe(false);
    expect("AeAudioPlayer" in vueRoot).toBe(false);
    expect("AeAttachmentList" in vueRoot).toBe(false);
  });

  describe("AeLightbox", () => {
    it("opens native <dialog>, navigates via keyboard, surfaces error state, and restores focus", async () => {
      const fixture = mountFixture(`<div id="app"></div>`);
      cleanups.push(fixture.cleanup);

      const Host = defineComponent({
        setup() {
          const open = ref(false);
          const index = ref(0);
          const items = [
            { src: SVG_ONE, alt: "One", caption: "First frame" },
            { src: "data:image/svg+xml,broken-svg", alt: "Broken", caption: "Broken frame" },
            { src: SVG_THREE, alt: "Three", caption: "Third frame" },
          ];
          return () =>
            h("div", [
              h(
                "button",
                {
                  type: "button",
                  "data-opener": "",
                  onClick: () => {
                    open.value = true;
                  },
                },
                "Open viewer",
              ),
              h(AeLightbox, {
                items,
                open: open.value,
                "onUpdate:open": (v: boolean) => {
                  open.value = v;
                },
                index: index.value,
                "onUpdate:index": (v: number) => {
                  index.value = v;
                },
              }),
            ]);
        },
      });

      const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#app")! });
      cleanups.push(() => wrapper.unmount());

      const opener = wrapper.find<HTMLButtonElement>("[data-opener]").element;
      opener.focus();
      await wrapper.find("[data-opener]").trigger("click");
      await nextTick();

      const dialog = wrapper.find("dialog.ae-lightbox").element as HTMLDialogElement;
      expect(dialog.open).toBe(true);
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 3");
      expect(dialog.querySelector(".ae-lightbox__caption")?.textContent).toBe("First frame");

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      await nextTick();
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("2 / 3");
      await vi.waitFor(() => {
        expect(dialog.dataset.state).toBe("error");
      });
      expect(dialog.querySelector(".ae-lightbox__status")?.textContent).toBe(
        "This image could not be loaded.",
      );

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
      await nextTick();
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("3 / 3");

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
      await nextTick();
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 3");

      await wrapper.find('.ae-lightbox__bar button[aria-label="Close"]').trigger("click");
      await nextTick();
      expect(dialog.open).toBe(false);
      expect(document.activeElement).toBe(opener);
    });
  });

  describe("AeCarousel", () => {
    it("supports next/prev/dots, keyboard nav, and respects prefers-reduced-motion", async () => {
      const fixture = mountFixture(`<div id="app" style="width: 320px"></div>`);
      cleanups.push(fixture.cleanup);

      const originalMatchMedia = window.matchMedia.bind(window);
      vi.spyOn(window, "matchMedia").mockImplementation((query: string) => {
        if (query === "(prefers-reduced-motion: reduce)") {
          return {
            matches: true,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          } as MediaQueryList;
        }
        return originalMatchMedia(query);
      });

      const wrapper = mount(AeCarousel, {
        attachTo: fixture.root.querySelector("#app")!,
        props: {
          label: "Slideshow",
          items: [
            { src: SVG_ONE, alt: "Slide 1", caption: "One" },
            { src: SVG_TWO, alt: "Slide 2", caption: "Two" },
            { src: SVG_THREE, alt: "Slide 3", caption: "Three" },
          ],
        },
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const track = wrapper.find<HTMLElement>(".ae-carousel__track").element;
      const scrollToSpy = vi.spyOn(track, "scrollTo");

      expect(wrapper.findAll(".ae-carousel__dot")).toHaveLength(3);
      expect(wrapper.findAll(".ae-carousel__dot")[0]?.attributes("aria-current")).toBe("true");

      await wrapper.find('.ae-carousel__buttons button[aria-label="Next slide"]').trigger("click");
      expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "instant" }));
      expect(wrapper.findAll(".ae-carousel__dot")[1]?.attributes("aria-current")).toBe("true");

      await wrapper.find(".ae-carousel__track").trigger("keydown", { key: "End" });
      expect(wrapper.findAll(".ae-carousel__dot")[2]?.attributes("aria-current")).toBe("true");

      await wrapper.find(".ae-carousel__track").trigger("keydown", { key: "Home" });
      expect(wrapper.findAll(".ae-carousel__dot")[0]?.attributes("aria-current")).toBe("true");
    });
  });

  describe("AeAudioPlayer and AeTrackList", () => {
    it("controls play/pause, seek, mute, and queue track selection", async () => {
      const fixture = mountFixture(`<div id="app" style="width: 480px"></div>`);
      cleanups.push(fixture.cleanup);

      const tracks = [
        {
          id: "t1",
          title: "Static Between Stations",
          artist: "Mintopia",
          duration: 222,
          artwork: SVG_ONE,
        },
        {
          id: "t2",
          title: "Cache Hit",
          artist: "The Severn Collective",
          duration: 248,
          artwork: SVG_TWO,
        },
      ];

      const Host = defineComponent({
        setup() {
          const playing = ref(false);
          const muted = ref(false);
          const currentTime = ref(0);
          const activeIndex = ref(0);
          const paused = ref(false);
          return () =>
            h("div", { class: "ae-stack" }, [
              h(AeAudioPlayer, {
                tracks,
                playing: playing.value,
                "onUpdate:playing": (v: boolean) => {
                  playing.value = v;
                },
                muted: muted.value,
                "onUpdate:muted": (v: boolean) => {
                  muted.value = v;
                },
                currentTime: currentTime.value,
                "onUpdate:currentTime": (v: number) => {
                  currentTime.value = v;
                },
                activeTrackIndex: activeIndex.value,
                "onUpdate:activeTrackIndex": (v: number) => {
                  activeIndex.value = v;
                },
              }),
              h(AeTrackList, {
                tracks,
                activeIndex: activeIndex.value,
                "onUpdate:activeIndex": (v: number) => {
                  activeIndex.value = v;
                },
                paused: paused.value,
                "onUpdate:paused": (v: boolean) => {
                  paused.value = v;
                },
              }),
            ]);
        },
      });

      const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#app")! });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      await wrapper.find('.ae-audio__controls button[aria-label="Play"]').trigger("click");
      const pauseBtn = wrapper.find('.ae-audio__controls button[aria-label="Pause"]');
      expect(pauseBtn.attributes("aria-pressed")).toBe("true");
      expect(pauseBtn.attributes("aria-label")).toBe("Pause");

      const seek = wrapper.find<HTMLInputElement>(".ae-audio__seek");
      seek.element.value = "50";
      await seek.trigger("input");
      expect(wrapper.find(".ae-audio__time").text()).toBe("1:51");

      await wrapper.find('.ae-audio__controls button[aria-label="Mute"]').trigger("click");
      expect(
        wrapper.find('.ae-audio__controls button[aria-label="Unmute"]').attributes("aria-pressed"),
      ).toBe("true");

      await wrapper.findAll(".ae-tracklist__row")[1]!.trigger("click");
      expect(wrapper.find(".ae-audio__title").text()).toBe("Cache Hit");
      expect(wrapper.findAll(".ae-tracklist__item")[1]?.attributes("aria-current")).toBe("true");

      await wrapper.findAll(".ae-tracklist__row")[1]!.trigger("click");
      expect(wrapper.find(".ae-tracklist").attributes("data-paused")).toBeDefined();
    });
  });

  describe("AeUploadList", () => {
    it("emits retry, cancel, remove, and add actions", async () => {
      const fixture = mountFixture(`<div id="app" style="width: 560px"></div>`);
      cleanups.push(fixture.cleanup);

      const items = [
        {
          id: "u1",
          name: "rack.jpg",
          size: 2_306_867,
          state: "uploading" as const,
          progress: 64,
          thumb: SVG_ONE,
        },
        {
          id: "u2",
          name: "oled.png",
          state: "error" as const,
          message: "Over the 5 MB limit",
          thumb: SVG_TWO,
        },
        {
          id: "u3",
          name: "stage.jpg",
          size: 1_887_436,
          state: "done" as const,
          thumb: SVG_THREE,
        },
      ];

      const wrapper = mount(AeUploadList, {
        attachTo: fixture.root.querySelector("#app")!,
        props: { items, showAdd: true, addLabel: "Add images" },
      });
      cleanups.push(() => wrapper.unmount());

      const nativeHandle = initMedia(fixture.root);
      cleanups.push(() => nativeHandle.destroy());

      const nativeEvents: string[] = [];
      for (const evtName of ["ae-upload:cancel", "ae-upload:retry", "ae-upload:remove"]) {
        fixture.root.addEventListener(evtName, () => nativeEvents.push(evtName));
      }

      expect(wrapper.find("[data-ae-upload-cancel]").exists()).toBe(false);
      expect(wrapper.find("[data-ae-upload-retry]").exists()).toBe(false);
      expect(wrapper.find("[data-ae-upload-remove]").exists()).toBe(false);

      const buttons = wrapper.findAll(".ae-upload__actions button");
      await buttons.find((btn) => btn.text() === "Cancel")!.trigger("click");
      await buttons.find((btn) => btn.text() === "Retry")!.trigger("click");
      await buttons.find((btn) => btn.text() === "Remove")!.trigger("click");
      await wrapper.find(".ae-upload--add").trigger("click");

      expect(wrapper.emitted("cancel")?.[0]?.[0]).toMatchObject({ id: "u1" });
      expect(wrapper.emitted("retry")?.[0]?.[0]).toMatchObject({ id: "u2" });
      expect(wrapper.emitted("remove")?.[0]?.[0]).toMatchObject({ id: "u2" });
      expect(wrapper.emitted("add")).toHaveLength(1);
      expect(nativeEvents).toEqual([]);
    });
  });

  describe("Native-vs-Vue visual parity and axe-core compliance in light and dark themes", () => {
    for (const theme of ["light", "dark"] as const) {
      it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
        document.documentElement.dataset.theme = theme;
        const fixture = mountFixture(`
          <div style="display: grid; grid-template-columns: 480px 480px; gap: 24px; align-items: start;">
            <div id="native-col" class="ae-stack">
              <div class="ae-gallery" data-pair="gallery">
                <figure class="ae-picture" data-pair="picture">
                  <span class="ae-picture__media"><img src="${SVG_ONE}" alt="Frame 1" /></span>
                  <figcaption class="ae-picture__caption"><strong>Frame 1</strong>Overview</figcaption>
                </figure>
              </div>
              <div class="ae-masonry" data-pair="masonry">
                <figure class="ae-picture">
                  <span class="ae-picture__media"><img src="${SVG_TWO}" alt="Frame 2" /></span>
                </figure>
              </div>
              <div class="ae-carousel" data-pair="carousel" role="region" aria-roledescription="carousel" aria-label="Highlights (Native)">
                <div class="ae-carousel__track" tabindex="0" aria-label="Slides, use the arrow keys">
                  <figure class="ae-carousel__slide"><img src="${SVG_ONE}" alt="Slide 1" /><figcaption>One</figcaption></figure>
                  <figure class="ae-carousel__slide"><img src="${SVG_TWO}" alt="Slide 2" /><figcaption>Two</figcaption></figure>
                </div>
                <div class="ae-carousel__footer">
                  <ul class="ae-carousel__dots" aria-label="Choose slide"></ul>
                  <div class="ae-carousel__buttons">
                    <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-prev aria-label="Previous slide"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
                    <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-next aria-label="Next slide"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
                  </div>
                </div>
              </div>
              <article class="ae-card ae-media-card" data-pair="media-card">
                <img class="ae-media-card__media" src="${SVG_THREE}" alt="Album cover" />
                <div class="ae-media-card__body">
                  <h3 class="ae-media-card__title">Severn LAN 2026</h3>
                  <p class="ae-media-card__text">Placeholder album for event images.</p>
                </div>
              </article>
              <div class="ae-audio" role="group" aria-label="Audio player" data-pair="audio" data-duration="222">
                <div class="ae-audio__header">
                  <img class="ae-audio__art" src="${SVG_ONE}" alt="" />
                  <div class="ae-audio__meta">
                    <p class="ae-audio__title">Static Between Stations</p>
                    <p class="ae-audio__artist">Mintopia</p>
                  </div>
                </div>
                <div class="ae-audio__controls">
                  <button class="ae-btn ae-btn--icon ae-btn--sm" type="button" data-ae-audio-play aria-label="Play" aria-pressed="false"><i class="ae-i ae-i-player-play" aria-hidden="true"></i></button>
                  <div class="ae-audio__timeline">
                    <span class="ae-audio__time" data-ae-audio-current>0:00</span>
                    <input class="ae-audio__seek" type="range" min="0" max="100" value="0" aria-label="Seek" data-ae-audio-seek />
                    <span class="ae-audio__time ae-audio__time--end" data-ae-audio-duration>3:42</span>
                  </div>
                  <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-audio-mute aria-label="Mute" aria-pressed="false"><i class="ae-i ae-i-volume" aria-hidden="true"></i></button>
                </div>
              </div>
              <ol class="ae-tracklist" data-pair="tracklist" data-ae-queue aria-label="Track list">
                <li class="ae-tracklist__item" aria-current="true">
                  <button class="ae-tracklist__row" type="button">
                    <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
                    <img class="ae-tracklist__art" src="${SVG_ONE}" alt="" />
                    <span class="ae-tracklist__text"><span class="ae-tracklist__title">Static Between Stations</span><span class="ae-tracklist__artist">Mintopia</span></span>
                    <span class="ae-tracklist__time">3:42</span>
                  </button>
                </li>
              </ol>
              <ul class="ae-attachments" data-pair="attachments" aria-label="Attachments">
                <li class="ae-attachment">
                  <span class="ae-attachment__icon"><i class="ae-i ae-i-file-text" aria-hidden="true"></i></span>
                  <span class="ae-attachment__text"><span class="ae-attachment__name">guide.pdf</span><span class="ae-attachment__size">PDF, 2.4 MB</span></span>
                  <span class="ae-attachment__actions"><a class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" href="#guide" aria-label="Download guide.pdf"><i class="ae-i ae-i-download" aria-hidden="true"></i></a></span>
                </li>
              </ul>
              <ul class="ae-avatar-wall" data-pair="avatar-wall" aria-label="People">
                <li class="ae-avatar-wall__item">
                  <span class="ae-avatar ae-avatar--lg ae-avatar--accent" aria-hidden="true">JS</span>
                  <span class="ae-avatar-wall__info"><span class="ae-avatar-wall__name">Jessica Smith</span><span class="ae-avatar-wall__role">Platform</span></span>
                </li>
              </ul>
              <ul class="ae-uploads" data-pair="uploads" aria-label="Uploads">
                <li class="ae-upload" data-state="uploading">
                  <img class="ae-upload__thumb" src="${SVG_ONE}" alt="" />
                  <div class="ae-upload__meta">
                    <span class="ae-upload__name">rack.jpg</span>
                    <span class="ae-upload__state">Uploading 64%</span>
                    <span class="ae-upload__bar" role="progressbar" aria-label="Uploading rack.jpg" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100"><span style="--ae-progress: 64%"></span></span>
                    <div class="ae-upload__actions">
                      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-cancel>Cancel</button>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
            <div id="vue-col"></div>
          </div>
        `);
        cleanups.push(fixture.cleanup);

        const nativeCol = fixture.root.querySelector<HTMLElement>("#native-col")!;
        const nativeHandle = initMedia(nativeCol);
        cleanups.push(() => nativeHandle.destroy());

        const VueHarness = defineComponent({
          setup() {
            const carouselItems = [
              { src: SVG_ONE, alt: "Slide 1", caption: "One" },
              { src: SVG_TWO, alt: "Slide 2", caption: "Two" },
            ];
            const tracks = [
              {
                id: "t1",
                title: "Static Between Stations",
                artist: "Mintopia",
                duration: 222,
                artwork: SVG_ONE,
              },
            ];
            const attachments = [
              { name: "guide.pdf", type: "PDF", size: "2.4 MB", href: "#guide" },
            ];
            const people = [{ name: "Jessica Smith", role: "Platform", accent: true }];
            const uploads = [
              {
                id: "u1",
                name: "rack.jpg",
                state: "uploading" as const,
                progress: 64,
                thumb: SVG_ONE,
              },
            ];

            return () =>
              h("div", { class: "ae-stack" }, [
                h(AeGallery, { "data-pair": "gallery" }, () =>
                  h(AePicture, {
                    "data-pair": "picture",
                    src: SVG_ONE,
                    alt: "Frame 1",
                    title: "Frame 1",
                    caption: "Overview",
                  }),
                ),
                h(AeMasonry, { "data-pair": "masonry" }, () =>
                  h(AePicture, { src: SVG_TWO, alt: "Frame 2" }),
                ),
                h(AeCarousel, {
                  "data-pair": "carousel",
                  label: "Highlights (Vue)",
                  items: carouselItems,
                }),
                h(AeMediaCard, {
                  "data-pair": "media-card",
                  src: SVG_THREE,
                  alt: "Album cover",
                  title: "Severn LAN 2026",
                  text: "Placeholder album for event images.",
                }),
                h(AeAudioPlayer, {
                  "data-pair": "audio",
                  title: "Static Between Stations",
                  artist: "Mintopia",
                  artwork: SVG_ONE,
                  duration: 222,
                }),
                h(AeTrackList, {
                  "data-pair": "tracklist",
                  tracks,
                  activeIndex: 0,
                }),
                h(AeAttachmentList, {
                  "data-pair": "attachments",
                  items: attachments,
                }),
                h(AeAvatarWall, {
                  "data-pair": "avatar-wall",
                  items: people,
                }),
                h(AeUploadList, {
                  "data-pair": "uploads",
                  items: uploads,
                }),
              ]);
          },
        });

        const wrapper = mount(VueHarness, {
          attachTo: fixture.root.querySelector("#vue-col")!,
        });
        cleanups.push(() => wrapper.unmount());
        await nextTick();

        const pairs = [
          "gallery",
          "picture",
          "masonry",
          "carousel",
          "media-card",
          "audio",
          "tracklist",
          "attachments",
          "avatar-wall",
          "uploads",
        ] as const;

        for (const pair of pairs) {
          const nativeEl = nativeCol.querySelector(`[data-pair="${pair}"]`)!;
          const vueEl = (wrapper.element as HTMLElement).querySelector(`[data-pair="${pair}"]`)!;
          expect(nativeEl, `missing native ${pair}`).toBeTruthy();
          expect(vueEl, `missing vue ${pair}`).toBeTruthy();
          assertVisualParity(nativeEl, vueEl);
        }

        await assertAccessible(fixture.root);

        const lbItems = [
          { src: SVG_ONE, alt: "Frame 1", caption: "Caption 1" },
          { src: SVG_TWO, alt: "Frame 2", caption: "Caption 2" },
        ];
        const nativeLb = createLightbox({ container: fixture.root, items: lbItems });
        cleanups.push(() => nativeLb.destroy());
        const vueLbWrapper = mount(AeLightbox, {
          attachTo: fixture.root,
          props: { items: lbItems, open: true, index: 0 },
        });
        cleanups.push(() => vueLbWrapper.unmount());
        nativeLb.open(0);
        await nextTick();

        const vueLbDialog = vueLbWrapper.find("dialog.ae-lightbox").element as HTMLDialogElement;
        assertVisualParity(nativeLb.dialog, vueLbDialog);
        assertVisualParity(
          nativeLb.dialog.querySelector(".ae-lightbox__count")!,
          vueLbDialog.querySelector(".ae-lightbox__count")!,
        );
        assertVisualParity(
          nativeLb.dialog.querySelector(".ae-lightbox__caption")!,
          vueLbDialog.querySelector(".ae-lightbox__caption")!,
        );

        nativeLb.close();
        vueLbDialog.close();
      });
    }
  });
});
