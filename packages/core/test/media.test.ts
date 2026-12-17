import { describe, expect, it } from "vitest";
import * as coreRoot from "../src/index.js";
import {
  AE_LIGHTBOX_ERROR_MESSAGE,
  AE_LIGHTBOX_LOADING_MESSAGE,
  clampMediaIndex,
  clampUploadProgress,
  computeSeekProgress,
  computeSeekTime,
  findNearestSlideIndex,
  formatFileSize,
  formatLightboxCounter,
  formatMediaTime,
  getAttachmentIcon,
  parseMediaTime,
  resolveMediaNavKey,
  resolveScrollBehavior,
  selectTrackInQueue,
  stepMediaIndex,
  stepTrackInQueue,
} from "../src/media.js";

describe("@applied-entropy/core/media", () => {
  it("stays isolated from Tier 1 root exports", () => {
    expect("formatMediaTime" in coreRoot).toBe(false);
    expect("formatLightboxCounter" in coreRoot).toBe(false);
    expect("formatFileSize" in coreRoot).toBe(false);
    expect("selectTrackInQueue" in coreRoot).toBe(false);
  });

  it("exposes canonical lightbox status messages matching DESIGN.md", () => {
    expect(AE_LIGHTBOX_LOADING_MESSAGE).toBe("Loading image");
    expect(AE_LIGHTBOX_ERROR_MESSAGE).toBe("This image could not be loaded.");
  });

  describe("index clamping, stepping, and keyboard navigation", () => {
    it("clamps indices safely across empty and populated lists", () => {
      expect(clampMediaIndex(0, 0)).toBe(-1);
      expect(clampMediaIndex(-2, 4)).toBe(0);
      expect(clampMediaIndex(2, 4)).toBe(2);
      expect(clampMediaIndex(9, 4)).toBe(3);
    });

    it("steps indices with clamping by default and optional wrapping", () => {
      expect(stepMediaIndex(0, -1, 4)).toBe(0);
      expect(stepMediaIndex(3, 1, 4)).toBe(3);
      expect(stepMediaIndex(1, 1, 4)).toBe(2);

      expect(stepMediaIndex(0, -1, 4, { wrap: true })).toBe(3);
      expect(stepMediaIndex(3, 1, 4, { wrap: true })).toBe(0);
      expect(stepMediaIndex(1, -5, 4, { wrap: true })).toBe(0);
      expect(stepMediaIndex(0, 1, 0, { wrap: true })).toBe(-1);
    });

    it("resolves ArrowLeft, ArrowRight, Home, and End navigation keys", () => {
      expect(resolveMediaNavKey("ArrowRight", 0, 5)).toBe(1);
      expect(resolveMediaNavKey("ArrowLeft", 2, 5)).toBe(1);
      expect(resolveMediaNavKey("ArrowLeft", 0, 5)).toBe(0);
      expect(resolveMediaNavKey("ArrowLeft", 0, 5, { wrap: true })).toBe(4);
      expect(resolveMediaNavKey("Home", 3, 5)).toBe(0);
      expect(resolveMediaNavKey("End", 1, 5)).toBe(4);
      expect(resolveMediaNavKey("Enter", 1, 5)).toBeNull();
      expect(resolveMediaNavKey("ArrowRight", 0, 0)).toBeNull();
    });

    it("formats lightbox counters as '1 / N'", () => {
      expect(formatLightboxCounter(0, 5)).toBe("1 / 5");
      expect(formatLightboxCounter(4, 5)).toBe("5 / 5");
      expect(formatLightboxCounter(9, 5)).toBe("5 / 5");
      expect(formatLightboxCounter(0, 0)).toBe("");
    });
  });

  describe("carousel scroll helpers", () => {
    it("finds the nearest slide index and snaps to the final slide at max scroll", () => {
      const offsets = [0, 320, 640, 960];
      expect(findNearestSlideIndex(0, offsets, 960)).toBe(0);
      expect(findNearestSlideIndex(310, offsets, 960)).toBe(1);
      expect(findNearestSlideIndex(650, offsets, 960)).toBe(2);
      expect(findNearestSlideIndex(959, offsets, 960)).toBe(3);
      expect(findNearestSlideIndex(0, [], 0)).toBe(-1);
    });

    it("returns instant scroll when reduced motion is preferred", () => {
      expect(resolveScrollBehavior(true)).toBe("instant");
      expect(resolveScrollBehavior(false)).toBe("smooth");
    });
  });

  describe("audio time formatting and seek helpers", () => {
    it("formats durations cleanly with tabular minute/hour layouts", () => {
      expect(formatMediaTime(0)).toBe("0:00");
      expect(formatMediaTime(9)).toBe("0:09");
      expect(formatMediaTime(65)).toBe("1:05");
      expect(formatMediaTime(222)).toBe("3:42");
      expect(formatMediaTime(3661)).toBe("1:01:01");
      expect(formatMediaTime(-5)).toBe("0:00");
      expect(formatMediaTime(Number.NaN)).toBe("0:00");
      expect(formatMediaTime(Number.POSITIVE_INFINITY)).toBe("0:00");
    });

    it("parses numeric and colon-formatted durations into seconds", () => {
      expect(parseMediaTime(125)).toBe(125);
      expect(parseMediaTime("3:42")).toBe(222);
      expect(parseMediaTime("1:02:03")).toBe(3723);
      expect(parseMediaTime("bad")).toBe(0);
      expect(parseMediaTime(undefined)).toBe(0);
    });

    it("computes seek progress percentage and seek timestamp safely", () => {
      expect(computeSeekProgress(50, 200)).toBe(25);
      expect(computeSeekProgress(250, 200)).toBe(100);
      expect(computeSeekProgress(10, 0)).toBe(0);

      expect(computeSeekTime(50, 200, true)).toBe(100);
      expect(computeSeekTime(0.25, 200, false)).toBe(50);
      expect(computeSeekTime(150, 200, true)).toBe(200);
      expect(computeSeekTime(-10, 200, true)).toBe(0);
    });
  });

  describe("queue and track state helpers", () => {
    it("selects a new track playing and toggles pause when re-selecting the active track", () => {
      const initial = { activeIndex: 1, paused: false };
      expect(selectTrackInQueue(initial, 1, 4)).toEqual({ activeIndex: 1, paused: true });
      expect(selectTrackInQueue({ activeIndex: 1, paused: true }, 1, 4)).toEqual({
        activeIndex: 1,
        paused: false,
      });
      expect(selectTrackInQueue({ activeIndex: 1, paused: true }, 2, 4)).toEqual({
        activeIndex: 2,
        paused: false,
      });
      expect(selectTrackInQueue(initial, 0, 0)).toEqual({ activeIndex: -1, paused: true });
    });

    it("steps tracks forward and backward in queue", () => {
      expect(stepTrackInQueue({ activeIndex: 1, paused: true }, 1, 3)).toEqual({
        activeIndex: 2,
        paused: false,
      });
      expect(stepTrackInQueue({ activeIndex: 2, paused: false }, 1, 3, { wrap: true })).toEqual({
        activeIndex: 0,
        paused: false,
      });
      expect(stepTrackInQueue({ activeIndex: 0, paused: false }, -1, 3)).toEqual({
        activeIndex: 0,
        paused: false,
      });
    });
  });

  describe("file size, attachment icon, and upload progress helpers", () => {
    it("formats byte sizes into human-readable units", () => {
      expect(formatFileSize(0)).toBe("0 B");
      expect(formatFileSize(512)).toBe("512 B");
      expect(formatFileSize(1024)).toBe("1 KB");
      expect(formatFileSize(14_336)).toBe("14 KB");
      expect(formatFileSize(2_516_582)).toBe("2.4 MB");
      expect(formatFileSize(1_610_612_736)).toBe("1.5 GB");
      expect(formatFileSize(-10)).toBe("0 B");
    });

    it("infers Tabler icon names from file extensions and MIME types", () => {
      expect(getAttachmentIcon("aperture-install-guide.pdf")).toBe("file-text");
      expect(getAttachmentIcon("atemlib-1.8.0.zip")).toBe("package");
      expect(getAttachmentIcon("stage-plan.svg")).toBe("photo");
      expect(getAttachmentIcon("walkthrough.mp4")).toBe("video");
      expect(getAttachmentIcon("mixdown.flac")).toBe("music");
      expect(getAttachmentIcon("lancache-nodes.yaml")).toBe("code");
      expect(getAttachmentIcon("unknown.bin", "image/webp")).toBe("photo");
      expect(getAttachmentIcon("data.csv")).toBe("file");
    });

    it("clamps upload progress to 0..100", () => {
      expect(clampUploadProgress(undefined)).toBe(0);
      expect(clampUploadProgress(-15)).toBe(0);
      expect(clampUploadProgress(64.4)).toBe(64);
      expect(clampUploadProgress(140)).toBe(100);
    });
  });
});
