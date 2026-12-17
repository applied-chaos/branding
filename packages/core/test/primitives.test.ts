import { describe, expect, it } from "vitest";
import {
  AE_AVATAR_SIZES,
  AE_AVATAR_STATUSES,
  AE_BADGE_TONES,
  AE_BUTTON_VARIANTS,
  DEFAULT_COPY_FEEDBACK_MS,
  copyToClipboard,
  formatCount,
  getAvatarInitials,
  getNextRovingIndex,
  isRovingKey,
  resolveCopySource,
} from "../src/index.js";

describe("primitives domain constants and formatters", () => {
  it("exposes canonical variant, tone, avatar size, and status lists", () => {
    expect(AE_BUTTON_VARIANTS).toEqual([
      "primary",
      "secondary",
      "ghost",
      "quiet",
      "link",
      "danger",
      "danger-ghost",
    ]);
    expect(AE_BADGE_TONES).toEqual(["neutral", "accent", "info", "success", "warning", "danger"]);
    expect(AE_AVATAR_SIZES).toEqual(["xs", "sm", "md", "lg", "xl"]);
    expect(AE_AVATAR_STATUSES).toEqual(["online", "away", "busy", "offline"]);
    expect(DEFAULT_COPY_FEEDBACK_MS).toBe(1500);
  });

  it("caps numeric counts at max and preserves string counts verbatim", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(12)).toBe("12");
    expect(formatCount(99)).toBe("99");
    expect(formatCount(100)).toBe("99+");
    expect(formatCount(412, 999)).toBe("412");
    expect(formatCount(1200, 999)).toBe("999+");
    expect(formatCount("99+")).toBe("99+");
  });

  it("derives uppercase avatar initials from single and multi-word names", () => {
    expect(getAvatarInitials("Priya Nair")).toBe("PN");
    expect(getAvatarInitials("Mary Jane Watson")).toBe("MW");
    expect(getAvatarInitials("Jess")).toBe("J");
    expect(getAvatarInitials("  sam   okafor  ")).toBe("SO");
    expect(getAvatarInitials("")).toBe("");
    expect(getAvatarInitials("Applied Entropy", 1)).toBe("A");
  });
});

describe("rovingFocus", () => {
  it("computes next index with wrap-around for horizontal navigation", () => {
    expect(getNextRovingIndex(0, 4, "ArrowRight")).toBe(1);
    expect(getNextRovingIndex(3, 4, "ArrowRight")).toBe(0);
    expect(getNextRovingIndex(0, 4, "ArrowLeft")).toBe(3);
    expect(getNextRovingIndex(2, 4, "Home")).toBe(0);
    expect(getNextRovingIndex(1, 4, "End")).toBe(3);
    expect(getNextRovingIndex(1, 4, "ArrowDown")).toBeNull();
  });

  it("supports vertical orientation and non-looping bounds", () => {
    expect(getNextRovingIndex(0, 3, "ArrowDown", { orientation: "vertical" })).toBe(1);
    expect(getNextRovingIndex(0, 3, "ArrowUp", { orientation: "vertical", loop: false })).toBe(0);
    expect(getNextRovingIndex(2, 3, "ArrowDown", { orientation: "vertical", loop: false })).toBe(2);
    expect(getNextRovingIndex(0, 0, "ArrowRight")).toBeNull();
  });

  it("identifies roving navigation keys per orientation", () => {
    expect(isRovingKey("ArrowLeft")).toBe(true);
    expect(isRovingKey("ArrowRight")).toBe(true);
    expect(isRovingKey("Home")).toBe(true);
    expect(isRovingKey("End")).toBe(true);
    expect(isRovingKey("ArrowDown")).toBe(false);
    expect(isRovingKey("ArrowDown", "vertical")).toBe(true);
    expect(isRovingKey("ArrowLeft", "vertical")).toBe(false);
    expect(isRovingKey("Enter")).toBe(false);
  });
});

describe("clipboard helpers", () => {
  it("resolves copy source from an element ID when present, else literal text", () => {
    const lookup = {
      getElementById(id: string) {
        if (id === "cmd-block") {
          return { textContent: "docker pull appliedentropy/base" };
        }
        return null;
      },
    };
    expect(resolveCopySource("cmd-block", lookup)).toBe("docker pull appliedentropy/base");
    expect(resolveCopySource("10.20.0.14", lookup)).toBe("10.20.0.14");
    expect(resolveCopySource("echo hello world", lookup)).toBe("echo hello world");
  });

  it("writes via navigator.clipboard when available", async () => {
    let written = "";
    const ok = await copyToClipboard("hello", {
      clipboard: {
        writeText: async (text: string) => {
          written = text;
        },
      },
    });
    expect(ok).toBe(true);
    expect(written).toBe("hello");
  });

  it("returns false cleanly when clipboard write rejects and no DOM fallback exists", async () => {
    const ok = await copyToClipboard("hello", {
      clipboard: {
        writeText: async () => {
          throw new Error("denied");
        },
      },
      doc: null,
    });
    expect(ok).toBe(false);
  });
});
