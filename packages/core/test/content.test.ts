import { describe, expect, it } from "vitest";
import * as rootCore from "../src/index.js";
import {
  calculateInvoiceTotals,
  encodeQrCode,
  formatChatTimestamp,
  formatCurrency,
  isChatContinuation,
  parseReactionCount,
  qrMatrixToPath,
  renderQrSvg,
  roundCurrency,
  shouldSubmitChatKey,
  toggleReactionById,
  toggleReactionState,
  validateChatMessage,
} from "../src/content.js";

describe("@applied-entropy/core/content isolation", () => {
  it("does not leak Tier 2 content helpers into the Tier 1 root entrypoint", () => {
    const keys = Object.keys(rootCore);
    expect(keys).not.toContain("encodeQrCode");
    expect(keys).not.toContain("renderQrSvg");
    expect(keys).not.toContain("toggleReactionState");
    expect(keys).not.toContain("calculateInvoiceTotals");
    expect(keys).not.toContain("validateChatMessage");
  });
});

describe("reactions reducer", () => {
  it("toggles reaction pressed state and updates count accurately without going negative", () => {
    expect(toggleReactionState({ pressed: false, count: 4 })).toEqual({
      pressed: true,
      count: 5,
    });
    expect(toggleReactionState({ pressed: true, count: 5 })).toEqual({
      pressed: false,
      count: 4,
    });
    expect(toggleReactionState({ pressed: true, count: 0 })).toEqual({
      pressed: false,
      count: 0,
    });
  });

  it("toggles a specific reaction by id immutably", () => {
    const initial = [
      { id: "helpful", label: "Helpful", count: 4, pressed: true },
      { id: "confirmed", label: "Confirmed", count: 2, pressed: false },
    ];
    const next = toggleReactionById(initial, "confirmed");
    expect(next).not.toBe(initial);
    expect(next[0]).toEqual(initial[0]);
    expect(next[1]).toEqual({ id: "confirmed", label: "Confirmed", count: 3, pressed: true });
    expect(initial[1]?.pressed).toBe(false);
  });

  it("parses reaction counts safely", () => {
    expect(parseReactionCount("12")).toBe(12);
    expect(parseReactionCount("  0 ")).toBe(0);
    expect(parseReactionCount("-5")).toBe(0);
    expect(parseReactionCount("abc")).toBe(0);
    expect(parseReactionCount(null)).toBe(0);
  });
});

describe("chat helpers", () => {
  it("validates and trims chat messages with empty and max-length guards", () => {
    expect(validateChatMessage("   ")).toEqual({ valid: false, text: "", reason: "empty" });
    expect(validateChatMessage("\n\t  ")).toEqual({ valid: false, text: "", reason: "empty" });
    expect(validateChatMessage("  Cache hit ratio is 91%  ")).toEqual({
      valid: true,
      text: "Cache hit ratio is 91%",
    });
    expect(validateChatMessage("Too long message", { maxLength: 5 })).toEqual({
      valid: false,
      text: "Too long message",
      reason: "too-long",
    });
  });

  it("distinguishes Enter/Cmd+Enter submit from Shift+Enter newline and IME composition", () => {
    expect(shouldSubmitChatKey({ key: "Enter" })).toBe(true);
    expect(shouldSubmitChatKey({ key: "Enter", metaKey: true })).toBe(true);
    expect(shouldSubmitChatKey({ key: "Enter", ctrlKey: true })).toBe(true);
    expect(shouldSubmitChatKey({ key: "Enter", shiftKey: true })).toBe(false);
    expect(shouldSubmitChatKey({ key: "Enter", altKey: true })).toBe(false);
    expect(shouldSubmitChatKey({ key: "Enter", isComposing: true })).toBe(false);
    expect(shouldSubmitChatKey({ key: "a" })).toBe(false);

    expect(shouldSubmitChatKey({ key: "Enter" }, "mod-enter")).toBe(false);
    expect(shouldSubmitChatKey({ key: "Enter", metaKey: true }, "mod-enter")).toBe(true);
    expect(shouldSubmitChatKey({ key: "Enter", ctrlKey: true }, "mod-enter")).toBe(true);
    expect(
      shouldSubmitChatKey({ key: "Enter", metaKey: true, isComposing: true }, "mod-enter"),
    ).toBe(false);
  });

  it("formats 24-hour timestamps in en-GB locale and detects consecutive messages", () => {
    const sample = new Date(2026, 11, 17, 9, 5);
    expect(formatChatTimestamp(sample, "en-GB")).toBe("09:05");

    const first = { id: "1", author: "Priya", text: "Hello", outgoing: false };
    const second = { id: "2", author: "Priya", text: "Second line", outgoing: false };
    const third = { id: "3", author: "You", text: "Reply", outgoing: true };
    expect(isChatContinuation(undefined, first)).toBe(false);
    expect(isChatContinuation(first, second)).toBe(true);
    expect(isChatContinuation(second, third)).toBe(false);
  });
});

describe("invoice maths", () => {
  it("rounds currency values cleanly to two decimal places", () => {
    expect(roundCurrency(12.800000000000001)).toBe(12.8);
    expect(roundCurrency(1.005)).toBe(1.01);
    expect(roundCurrency(-1.005)).toBe(-1.01);
  });

  it("calculates line totals, subtotal, discount, VAT, and amount due", () => {
    const totals = calculateInvoiceTotals(
      [
        { description: "Event plan, Northern LAN 12", quantity: 1, unitPrice: 29 },
        { description: "Extra cache node", quantity: 2, unitPrice: 10 },
        { description: "Cache warming, Steam depots", quantity: 1, unitPrice: 15 },
      ],
      { taxRate: 0.2 },
    );

    expect(totals).toEqual({
      lineTotals: [29, 20, 15],
      subtotal: 64,
      discount: 0,
      taxableAmount: 64,
      tax: 12.8,
      total: 76.8,
    });

    const discounted = calculateInvoiceTotals(
      [{ description: "Venue plan", quantity: 1, unitPrice: 149 }],
      { discount: 19, taxRate: 0.2 },
    );
    expect(discounted).toEqual({
      lineTotals: [149],
      subtotal: 149,
      discount: 19,
      taxableAmount: 130,
      tax: 26,
      total: 156,
    });
  });

  it("formats GBP currency in en-GB by default", () => {
    expect(formatCurrency(76.8)).toBe("£76.80");
    expect(formatCurrency(1490, "GBP", "en-GB")).toBe("£1,490.00");
  });
});

describe("QR code generator", () => {
  it("encodes a short URL into a valid Version 2/3 QR matrix with finder, timing, and dark module", () => {
    const matrix = encodeQrCode("https://appliedentropy.dev", { ecLevel: "M" });
    // 26 UTF-8 bytes at EC M fits in Version 2 (28 byte capacity -> 25x25)
    expect(matrix.version).toBe(2);
    expect(matrix.size).toBe(25);
    expect(matrix.modules.length).toBe(25);
    expect(matrix.modules.every((row) => row.length === 25)).toBe(true);

    // Top-left 7x7 finder pattern outer ring is dark, 5x5 ring is light, 3x3 centre is dark
    for (let i = 0; i < 7; i += 1) {
      expect(matrix.modules[0]?.[i]).toBe(true);
      expect(matrix.modules[6]?.[i]).toBe(true);
      expect(matrix.modules[i]?.[0]).toBe(true);
      expect(matrix.modules[i]?.[6]).toBe(true);
    }
    expect(matrix.modules[1]?.[1]).toBe(false);
    expect(matrix.modules[3]?.[3]).toBe(true);

    // Top-right and bottom-left finder centres
    expect(matrix.modules[3]?.[matrix.size - 4]).toBe(true);
    expect(matrix.modules[matrix.size - 4]?.[3]).toBe(true);

    // Separator around top-left finder is light
    for (let i = 0; i < 8; i += 1) {
      expect(matrix.modules[7]?.[i]).toBe(false);
      expect(matrix.modules[i]?.[7]).toBe(false);
    }

    // Timing patterns alternate dark/light starting with dark at (6, 8)
    for (let i = 8; i < matrix.size - 8; i += 1) {
      expect(matrix.modules[6]?.[i]).toBe(i % 2 === 0);
      expect(matrix.modules[i]?.[6]).toBe(i % 2 === 0);
    }

    // Always-dark module at (4*version + 9, 8)
    expect(matrix.modules[4 * matrix.version + 9]?.[8]).toBe(true);
  });

  it("scales versions cleanly for longer payloads and multi-block error correction", () => {
    const shortV1 = encodeQrCode("AE-1234", { ecLevel: "M" });
    expect(shortV1.version).toBe(1);
    expect(shortV1.size).toBe(21);

    // Version 5 M requires 2 blocks; test multi-block interleaving cleanly
    const longUrl =
      "otpauth://totp/AppliedEntropy:sam@appliedentropy.dev?secret=JBSWY3DPEHPK3PXP&issuer=AppliedEntropy";
    const multiBlock = encodeQrCode(longUrl, { ecLevel: "M" });
    expect(multiBlock.version).toBeGreaterThanOrEqual(5);
    expect(multiBlock.size).toBe(multiBlock.version * 4 + 17);

    // Version 7+ includes 18-bit version info blocks
    const veryLong = "https://appliedentropy.dev/device/verify?code=".padEnd(140, "x");
    const v7Plus = encodeQrCode(veryLong, { ecLevel: "M" });
    expect(v7Plus.version).toBeGreaterThanOrEqual(7);
  });

  it("renders crisp accessible SVG markup with dark modules on white background", () => {
    const svg = renderQrSvg("https://appliedentropy.dev", {
      ecLevel: "M",
      quietZone: 4,
      title: "Applied Entropy website",
    });

    expect(svg).toContain("<svg ");
    expect(svg).toContain('role="img"');
    expect(svg).toContain('aria-label="Applied Entropy website"');
    expect(svg).toContain("<title>Applied Entropy website</title>");
    expect(svg).toContain('viewBox="0 0 33 33"');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#0b0d17"');
    expect(svg).toContain('shape-rendering="crispEdges"');

    const matrix = encodeQrCode("https://appliedentropy.dev", { ecLevel: "M" });
    const path = qrMatrixToPath(matrix, 4);
    expect(path.startsWith("M")).toBe(true);
    expect(svg).toContain(path);
  });

  it("throws a clear error when payload exceeds supported capacity", () => {
    expect(() => encodeQrCode("x".repeat(500), { ecLevel: "H" })).toThrow(RangeError);
  });
});
