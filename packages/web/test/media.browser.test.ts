import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/media";
import { afterEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import * as webRoot from "../src/index.js";
import {
  createAudioPlayer,
  createCarousel,
  createLightbox,
  createTrackList,
  initMedia,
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

describe("@applied-entropy/web/media", () => {
  it("stays isolated from Tier 1 root exports", () => {
    expect("initMedia" in webRoot).toBe(false);
    expect("createLightbox" in webRoot).toBe(false);
    expect("createCarousel" in webRoot).toBe(false);
    expect("createAudioPlayer" in webRoot).toBe(false);
  });

  it("styles .ae-attachments/.ae-attachment without colliding with .ae-file-input", () => {
    const fixture = mountFixture(`
      <input class="ae-file-input" type="file" aria-label="Upload file" />
      <ul class="ae-attachments">
        <li class="ae-attachment">
          <span class="ae-attachment__icon"><i class="ae-i ae-i-file-text" aria-hidden="true"></i></span>
          <span class="ae-attachment__text">
            <span class="ae-attachment__name">guide.pdf</span>
            <span class="ae-attachment__size">PDF, 2.4 MB</span>
          </span>
        </li>
      </ul>
    `);
    cleanups.push(fixture.cleanup);

    const attachment = fixture.root.querySelector<HTMLElement>(".ae-attachment")!;
    const fileInput = fixture.root.querySelector<HTMLInputElement>(".ae-file-input")!;

    expect(getComputedStyle(attachment).display).toBe("flex");
    expect(getComputedStyle(attachment).gap).toBe("12px");
    expect(getComputedStyle(fileInput).display).not.toBe("flex");
  });

  describe("Lightbox (native <dialog>)", () => {
    it("opens via declarative [data-ae-lightbox], navigates with keyboard, and restores focus", async () => {
      const fixture = mountFixture(`
        <div class="ae-gallery">
          <figure class="ae-picture">
            <a class="ae-picture__media" href="${SVG_ONE}" data-ae-lightbox="demo" data-caption="First caption">
              <img src="${SVG_ONE}" alt="First image" />
            </a>
          </figure>
          <figure class="ae-picture">
            <a class="ae-picture__media" href="${SVG_TWO}" data-ae-lightbox="demo" data-caption="Second caption">
              <img src="${SVG_TWO}" alt="Second image" />
            </a>
          </figure>
          <figure class="ae-picture">
            <a class="ae-picture__media" href="${SVG_THREE}" data-ae-lightbox="demo" data-caption="Third caption">
              <img src="${SVG_THREE}" alt="Third image" />
            </a>
          </figure>
        </div>
      `);
      cleanups.push(fixture.cleanup);

      const handle = initMedia(fixture.root);
      cleanups.push(() => handle.destroy());

      const links = fixture.root.querySelectorAll<HTMLAnchorElement>("[data-ae-lightbox]");
      links[0]!.focus();
      links[0]!.click();

      const dialog = document.querySelector<HTMLDialogElement>("dialog.ae-lightbox")!;
      expect(dialog).toBeTruthy();
      expect(dialog.open).toBe(true);
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 3");
      expect(dialog.querySelector(".ae-lightbox__caption")?.textContent).toBe("First caption");

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("2 / 3");
      expect(dialog.querySelector(".ae-lightbox__caption")?.textContent).toBe("Second caption");

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("3 / 3");
      expect(dialog.querySelector<HTMLButtonElement>("[data-ae-lightbox-next]")?.disabled).toBe(
        true,
      );

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 3");
      expect(dialog.querySelector<HTMLButtonElement>("[data-ae-lightbox-prev]")?.disabled).toBe(
        true,
      );

      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      expect(dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 3");

      dialog.querySelector<HTMLButtonElement>("[data-ae-lightbox-close]")!.click();
      expect(dialog.open).toBe(false);
      expect(document.activeElement).toBe(links[0]);

      handle.destroy();
      expect(document.querySelector("dialog.ae-lightbox")).toBeNull();
    });

    it("surfaces 'This image could not be loaded.' error state on broken image and supports update/destroy", async () => {
      const fixture = mountFixture(`<div id="lb-host"></div>`);
      cleanups.push(fixture.cleanup);

      const lb = createLightbox({
        container: fixture.root,
        items: [
          { src: "data:image/svg+xml,not-valid-svg-data", alt: "Broken", caption: "Broken frame" },
          { src: SVG_ONE, alt: "Valid", caption: "Valid frame" },
        ],
      });
      cleanups.push(() => lb.destroy());

      lb.open(0);
      expect(lb.isOpen()).toBe(true);
      await vi.waitFor(() => {
        expect(lb.dialog.dataset.state).toBe("error");
      });
      expect(lb.dialog.querySelector(".ae-lightbox__status")?.textContent).toBe(
        "This image could not be loaded.",
      );

      lb.next();
      await vi.waitFor(() => {
        expect(lb.dialog.dataset.state).toBeUndefined();
      });
      expect(lb.dialog.querySelector(".ae-lightbox__status")?.textContent).toBe("");

      lb.update({ items: [{ src: SVG_TWO, alt: "Single", caption: "Only one" }] });
      expect(lb.dialog.hasAttribute("data-single")).toBe(true);
      expect(lb.dialog.querySelector(".ae-lightbox__count")?.textContent).toBe("1 / 1");

      lb.destroy();
      expect(fixture.root.querySelector("dialog.ae-lightbox")).toBeNull();
    });
  });

  describe("Carousel", () => {
    it("wires dots, buttons, keyboard nav, and respects prefers-reduced-motion", () => {
      const fixture = mountFixture(`
        <div class="ae-carousel" style="width: 320px" role="region" aria-roledescription="carousel" aria-label="Demo slides">
          <div class="ae-carousel__track" tabindex="0" aria-label="Slides">
            <figure class="ae-carousel__slide"><img src="${SVG_ONE}" alt="Slide 1" /><figcaption>One</figcaption></figure>
            <figure class="ae-carousel__slide"><img src="${SVG_TWO}" alt="Slide 2" /><figcaption>Two</figcaption></figure>
            <figure class="ae-carousel__slide"><img src="${SVG_THREE}" alt="Slide 3" /><figcaption>Three</figcaption></figure>
          </div>
          <div class="ae-carousel__footer">
            <ul class="ae-carousel__dots" aria-label="Choose slide"></ul>
            <div class="ae-carousel__buttons">
              <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-prev aria-label="Previous slide"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
              <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-next aria-label="Next slide"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
            </div>
          </div>
        </div>
      `);
      cleanups.push(fixture.cleanup);

      const carouselEl = fixture.root.querySelector<HTMLElement>(".ae-carousel")!;
      const track = carouselEl.querySelector<HTMLElement>(".ae-carousel__track")!;
      const scrollToSpy = vi.spyOn(track, "scrollTo");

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

      const handle = createCarousel(carouselEl);
      cleanups.push(() => handle.destroy());

      const dots = carouselEl.querySelectorAll<HTMLButtonElement>(".ae-carousel__dot");
      expect(dots).toHaveLength(3);
      expect(dots[0]?.getAttribute("aria-current")).toBe("true");

      carouselEl.querySelector<HTMLButtonElement>("[data-ae-carousel-next]")!.click();
      expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "instant" }));
      expect(handle.getIndex()).toBe(1);

      track.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
      expect(handle.getIndex()).toBe(2);

      track.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
      expect(handle.getIndex()).toBe(0);

      handle.destroy();
      const callsBefore = scrollToSpy.mock.calls.length;
      carouselEl.querySelector<HTMLButtonElement>("[data-ae-carousel-next]")!.click();
      expect(scrollToSpy.mock.calls.length).toBe(callsBefore);
    });
  });

  describe("AudioPlayer and TrackList", () => {
    it("handles play/pause, seek, mute, time formatting, and queue selection", () => {
      const fixture = mountFixture(`
        <div class="ae-audio" data-ae-audio data-duration="222">
          <div class="ae-audio__header">
            <img class="ae-audio__art" src="${SVG_ONE}" alt="" />
            <div class="ae-audio__meta">
              <p class="ae-audio__title">Static Between Stations</p>
              <p class="ae-audio__artist">Mintopia</p>
            </div>
          </div>
          <div class="ae-audio__controls">
            <button class="ae-btn ae-btn--icon ae-btn--sm" type="button" data-ae-audio-play aria-label="Play" aria-pressed="false">
              <i class="ae-i ae-i-player-play" aria-hidden="true"></i>
            </button>
            <div class="ae-audio__timeline">
              <span class="ae-audio__time" data-ae-audio-current>0:00</span>
              <input class="ae-audio__seek" type="range" min="0" max="100" value="0" aria-label="Seek" data-ae-audio-seek />
              <span class="ae-audio__time ae-audio__time--end" data-ae-audio-duration>3:42</span>
            </div>
            <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-audio-mute aria-label="Mute" aria-pressed="false">
              <i class="ae-i ae-i-volume" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <ol class="ae-tracklist" data-ae-queue>
          <li class="ae-tracklist__item" aria-current="true">
            <button class="ae-tracklist__row" type="button">
              <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
              <img class="ae-tracklist__art" src="${SVG_ONE}" alt="" />
              <span class="ae-tracklist__text"><span class="ae-tracklist__title">Static Between Stations</span><span class="ae-tracklist__artist">Mintopia</span></span>
              <span class="ae-tracklist__time">3:42</span>
            </button>
          </li>
          <li class="ae-tracklist__item">
            <button class="ae-tracklist__row" type="button">
              <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
              <img class="ae-tracklist__art" src="${SVG_TWO}" alt="" />
              <span class="ae-tracklist__text"><span class="ae-tracklist__title">Cache Hit</span><span class="ae-tracklist__artist">The Severn Collective</span></span>
              <span class="ae-tracklist__time">4:08</span>
            </button>
          </li>
        </ol>
      `);
      cleanups.push(fixture.cleanup);

      const playerEl = fixture.root.querySelector<HTMLElement>(".ae-audio")!;
      const tracklistEl = fixture.root.querySelector<HTMLElement>(".ae-tracklist")!;

      const player = createAudioPlayer(playerEl);
      const tracklist = createTrackList(tracklistEl);
      cleanups.push(() => player.destroy());
      cleanups.push(() => tracklist.destroy());

      const playBtn = playerEl.querySelector<HTMLButtonElement>("[data-ae-audio-play]")!;
      const muteBtn = playerEl.querySelector<HTMLButtonElement>("[data-ae-audio-mute]")!;
      const seekInput = playerEl.querySelector<HTMLInputElement>("[data-ae-audio-seek]")!;
      const currentOut = playerEl.querySelector<HTMLElement>("[data-ae-audio-current]")!;

      playBtn.click();
      expect(player.getState().playing).toBe(true);
      expect(playBtn.getAttribute("aria-pressed")).toBe("true");
      expect(playBtn.getAttribute("aria-label")).toBe("Pause");

      seekInput.value = "50";
      seekInput.dispatchEvent(new Event("input", { bubbles: true }));
      expect(currentOut.textContent).toBe("1:51");

      muteBtn.click();
      expect(player.getState().muted).toBe(true);
      expect(muteBtn.getAttribute("aria-pressed")).toBe("true");
      expect(muteBtn.getAttribute("aria-label")).toBe("Unmute");

      const rows = tracklistEl.querySelectorAll<HTMLButtonElement>(".ae-tracklist__row");
      // Clicking the active track pauses it; clicking the second makes it active and playing.
      rows[0]!.click();
      expect(tracklistEl.hasAttribute("data-paused")).toBe(true);
      expect(tracklist.getState()).toEqual({ activeIndex: 0, paused: true });

      rows[1]!.click();
      expect(tracklistEl.hasAttribute("data-paused")).toBe(false);
      expect(tracklist.getState()).toEqual({ activeIndex: 1, paused: false });
      expect(
        tracklistEl.querySelectorAll(".ae-tracklist__item")[1]?.getAttribute("aria-current"),
      ).toBe("true");

      player.destroy();
      tracklist.destroy();
    });
  });

  describe("UploadList actions", () => {
    it("dispatches retry, cancel, and remove events via initMedia", () => {
      const fixture = mountFixture(`
        <ul class="ae-uploads">
          <li class="ae-upload" data-state="uploading" data-upload-id="u1">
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
          <li class="ae-upload" data-state="error" data-upload-id="u2">
            <img class="ae-upload__thumb" src="${SVG_TWO}" alt="" />
            <div class="ae-upload__meta">
              <span class="ae-upload__name">oled.png</span>
              <span class="ae-upload__state">Over the 5 MB limit</span>
              <div class="ae-upload__actions">
                <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-retry>Retry</button>
                <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-remove>Remove</button>
              </div>
            </div>
          </li>
        </ul>
      `);
      cleanups.push(fixture.cleanup);

      const handle = initMedia(fixture.root);
      cleanups.push(() => handle.destroy());

      const events: string[] = [];
      fixture.root.addEventListener("ae-upload:cancel", (e) => {
        events.push(`cancel:${(e as CustomEvent<{ id: string }>).detail.id}`);
      });
      fixture.root.addEventListener("ae-upload:retry", (e) => {
        events.push(`retry:${(e as CustomEvent<{ id: string }>).detail.id}`);
      });
      fixture.root.addEventListener("ae-upload:remove", (e) => {
        events.push(`remove:${(e as CustomEvent<{ id: string }>).detail.id}`);
      });

      fixture.root.querySelector<HTMLButtonElement>("[data-ae-upload-cancel]")!.click();
      fixture.root.querySelector<HTMLButtonElement>("[data-ae-upload-retry]")!.click();
      fixture.root.querySelector<HTMLButtonElement>("[data-ae-upload-remove]")!.click();

      expect(events).toEqual(["cancel:u1", "retry:u2", "remove:u2"]);
      expect(fixture.root.querySelectorAll(".ae-upload")).toHaveLength(1);
    });
  });

  describe("axe-core accessibility in light and dark themes", () => {
    for (const theme of ["light", "dark"] as const) {
      it(`passes axe-core for all Native media components in ${theme} theme`, async () => {
        document.documentElement.dataset.theme = theme;
        const fixture = mountFixture(`
          <div class="ae-stack">
            <div class="ae-gallery">
              <figure class="ae-picture">
                <a class="ae-picture__media" href="${SVG_ONE}" data-ae-lightbox="a11y" data-caption="Frame 1">
                  <img src="${SVG_ONE}" alt="Frame 1" />
                </a>
                <figcaption class="ae-picture__caption"><strong>Frame 1</strong>Caption text</figcaption>
              </figure>
            </div>
            <div class="ae-masonry">
              <figure class="ae-picture">
                <span class="ae-picture__media"><img src="${SVG_TWO}" alt="Masonry frame" /></span>
              </figure>
            </div>
            <div class="ae-carousel" role="region" aria-roledescription="carousel" aria-label="Highlights">
              <div class="ae-carousel__track" tabindex="0" aria-label="Slides">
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
            <article class="ae-card ae-media-card">
              <img class="ae-media-card__media" src="${SVG_THREE}" alt="Severn LAN cover" />
              <div class="ae-media-card__body">
                <h2 class="ae-media-card__title">Severn LAN 2026</h2>
                <p class="ae-media-card__text">Album overview.</p>
              </div>
            </article>
            <div class="ae-audio" data-ae-audio data-duration="222">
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
            <ol class="ae-tracklist" data-ae-queue>
              <li class="ae-tracklist__item" aria-current="true">
                <button class="ae-tracklist__row" type="button">
                  <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
                  <img class="ae-tracklist__art" src="${SVG_ONE}" alt="" />
                  <span class="ae-tracklist__text"><span class="ae-tracklist__title">Static Between Stations</span><span class="ae-tracklist__artist">Mintopia</span></span>
                  <span class="ae-tracklist__time">3:42</span>
                </button>
              </li>
            </ol>
            <ul class="ae-attachments">
              <li class="ae-attachment">
                <span class="ae-attachment__icon"><i class="ae-i ae-i-file-text" aria-hidden="true"></i></span>
                <span class="ae-attachment__text"><span class="ae-attachment__name">guide.pdf</span><span class="ae-attachment__size">PDF, 2.4 MB</span></span>
                <a class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" href="#download" aria-label="Download guide.pdf"><i class="ae-i ae-i-download" aria-hidden="true"></i></a>
              </li>
            </ul>
            <ul class="ae-avatar-wall">
              <li class="ae-avatar-wall__item">
                <span class="ae-avatar ae-avatar--lg ae-avatar--accent" aria-hidden="true">JS</span>
                <span class="ae-avatar-wall__info"><span class="ae-avatar-wall__name">Jessica Smith</span><span class="ae-avatar-wall__role">Platform</span></span>
              </li>
            </ul>
            <ul class="ae-uploads">
              <li class="ae-upload" data-state="uploading" data-upload-id="u1">
                <img class="ae-upload__thumb" src="${SVG_ONE}" alt="" />
                <div class="ae-upload__meta">
                  <span class="ae-upload__name">rack.jpg</span>
                  <span class="ae-upload__state">Uploading 64%</span>
                  <span class="ae-upload__bar" role="progressbar" aria-label="Uploading rack.jpg" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100"><span style="--ae-progress: 64%"></span></span>
                </div>
              </li>
            </ul>
          </div>
        `);
        cleanups.push(fixture.cleanup);

        const handle = initMedia(fixture.root);
        cleanups.push(() => handle.destroy());

        await assertAccessible(fixture.root);
      });
    }
  });
});
