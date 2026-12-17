import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as coreRoot from "../src/index.js";
import {
  AE_BUILD_STATUS_LABELS,
  AE_BUILD_STATUS_TONES,
  AE_BUILD_STATUSES,
  AE_LOG_LEVEL_LABELS,
  AE_LOG_LEVELS,
  computeBuildTotalDurationMs,
  countLogLevels,
  createDefaultLogLevels,
  filterAuditEntries,
  filterLogEntries,
  formatBuildDuration,
  formatLogTimestamp,
  isAeBuildStatus,
  isAeLogLevel,
  isScrolledNearBottom,
  matchesLogEntry,
  normalizeLogQuery,
  shouldAutoExpandBuildStep,
  splitHighlightSegments,
  toggleLogLevel,
  type AeAuditEntry,
  type AeBuildStep,
  type AeLogEntry,
} from "../src/logs.js";

const SAMPLE_LOGS: AeLogEntry[] = [
  {
    lineNumber: 1,
    timestamp: "14:02:03.118",
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c1a 612 KB 0.8 ms",
  },
  {
    lineNumber: 2,
    timestamp: "14:02:04.077",
    level: "debug",
    source: "aperture",
    message: "scheduler tick: 3 jobs due, 0 running",
  },
  {
    lineNumber: 3,
    timestamp: "14:02:05.214",
    level: "warn",
    source: "lancache",
    message: "cache miss steam/depot/2807960/chunk/0c91de, fetching upstream",
  },
  {
    lineNumber: 4,
    timestamp: "14:02:10.004",
    level: "error",
    source: "harmonic",
    message: "upstream timeout after 10000 ms (attempt 1 of 3)",
  },
];

describe("@applied-entropy/core/logs", () => {
  describe("log levels and filtering", () => {
    it("validates log levels and provides canonical labels", () => {
      expect(AE_LOG_LEVELS).toEqual(["debug", "info", "warn", "error"]);
      expect(AE_LOG_LEVEL_LABELS).toEqual({
        debug: "Debug",
        info: "Info",
        warn: "Warn",
        error: "Error",
      });
      expect(isAeLogLevel("warn")).toBe(true);
      expect(isAeLogLevel("fatal")).toBe(false);
      expect(isAeLogLevel(null)).toBe(false);
    });

    it("toggles active levels without mutating the input set", () => {
      const initial = createDefaultLogLevels();
      const withoutDebug = toggleLogLevel(initial, "debug");

      expect(initial.has("debug")).toBe(true);
      expect(withoutDebug.has("debug")).toBe(false);
      expect(withoutDebug.size).toBe(3);

      const restored = toggleLogLevel(withoutDebug, "debug");
      expect(restored.has("debug")).toBe(true);
      expect(restored.size).toBe(4);
    });

    it("counts entries per severity level across all entries", () => {
      expect(countLogLevels(SAMPLE_LOGS)).toEqual({
        debug: 1,
        info: 1,
        warn: 1,
        error: 1,
      });
      expect(countLogLevels([])).toEqual({
        debug: 0,
        info: 0,
        warn: 0,
        error: 0,
      });
    });

    it("filters by active levels and case-insensitive search across message and source", () => {
      const all = filterLogEntries(SAMPLE_LOGS, {});
      expect(all.totalCount).toBe(4);
      expect(all.matchCount).toBe(4);
      expect(all.query).toBe("");

      const warnAndError = filterLogEntries(SAMPLE_LOGS, {
        levels: new Set(["warn", "error"]),
      });
      expect(warnAndError.matchCount).toBe(2);
      expect(warnAndError.entries.map((entry) => entry.level)).toEqual(["warn", "error"]);
      // Level counts still reflect total stream counts so chip badges stay informative.
      expect(warnAndError.levelCounts).toEqual({ debug: 1, info: 1, warn: 1, error: 1 });

      const bySource = filterLogEntries(SAMPLE_LOGS, {
        levels: createDefaultLogLevels(),
        query: "  LANCACHE  ",
      });
      expect(bySource.query).toBe("lancache");
      expect(bySource.matchCount).toBe(2);
      expect(bySource.entries.map((entry) => entry.lineNumber)).toEqual([1, 3]);

      const combined = filterLogEntries(SAMPLE_LOGS, {
        levels: new Set(["error"]),
        query: "UPSTREAM",
      });
      expect(combined.matchCount).toBe(1);
      expect(combined.entries[0]?.source).toBe("harmonic");

      const none = filterLogEntries(SAMPLE_LOGS, {
        levels: new Set(),
      });
      expect(none.matchCount).toBe(0);
      expect(none.entries).toEqual([]);
    });

    it("matches individual log entries consistently with filterLogEntries", () => {
      expect(matchesLogEntry(SAMPLE_LOGS[0]!, { query: "STEAM" })).toBe(true);
      expect(matchesLogEntry(SAMPLE_LOGS[0]!, { levels: new Set(["error"]), query: "steam" })).toBe(
        false,
      );
      expect(normalizeLogQuery("  Timeout ")).toBe("timeout");
    });

    it("splits text into case-insensitive highlight segments without losing original casing", () => {
      expect(splitHighlightSegments("Cache hit, cache miss", "CACHE")).toEqual([
        { text: "Cache", match: true },
        { text: " hit, ", match: false },
        { text: "cache", match: true },
        { text: " miss", match: false },
      ]);

      expect(splitHighlightSegments("No matches here", "xyz")).toEqual([
        { text: "No matches here", match: false },
      ]);

      expect(splitHighlightSegments("Plain text", "   ")).toEqual([
        { text: "Plain text", match: false },
      ]);
    });

    it("formats timestamps and detects bottom scroll position", () => {
      const date = new Date(2026, 11, 13, 9, 5, 3, 7);
      expect(formatLogTimestamp(date)).toBe("09:05:03.007");

      expect(isScrolledNearBottom(1000, 680, 320)).toBe(true);
      expect(isScrolledNearBottom(1000, 675, 320)).toBe(true);
      expect(isScrolledNearBottom(1000, 600, 320)).toBe(false);
    });
  });

  describe("audit log filtering", () => {
    const entries: AeAuditEntry[] = [
      {
        id: "1",
        timestamp: "13 Dec, 14:02",
        actor: "mintopia",
        action: "Changed role to Admin",
        target: "user harmonic-ci",
        ipAddress: "203.0.113.24",
        outcome: "Succeeded",
        outcomeTone: "success",
        category: "Configuration",
        metadata: { previousRole: "Operator" },
      },
      {
        id: "2",
        timestamp: "13 Dec, 11:09",
        actor: "unknown",
        action: "Failed sign-in",
        target: "aperture-prod",
        ipAddress: "192.0.2.88",
        outcome: "Denied",
        outcomeTone: "danger",
        category: "Sign-ins",
      },
    ];

    it("filters audit entries by category and free-text query including metadata", () => {
      expect(filterAuditEntries(entries, {})).toHaveLength(2);
      expect(filterAuditEntries(entries, { category: "all" })).toHaveLength(2);
      expect(filterAuditEntries(entries, { category: "Sign-ins" }).map((e) => e.id)).toEqual(["2"]);
      expect(filterAuditEntries(entries, { query: "192.0.2.88" }).map((e) => e.id)).toEqual(["2"]);
      expect(filterAuditEntries(entries, { query: "operator" }).map((e) => e.id)).toEqual(["1"]);
      expect(filterAuditEntries(entries, { category: "Sign-ins", query: "mintopia" })).toHaveLength(
        0,
      );
    });
  });

  describe("build log status, duration, and error expansion", () => {
    it("validates build statuses and maps labels and badge tones", () => {
      expect(AE_BUILD_STATUSES).toEqual(["pending", "running", "passed", "failed", "skipped"]);
      expect(AE_BUILD_STATUS_LABELS.failed).toBe("Failed");
      expect(AE_BUILD_STATUS_TONES).toEqual({
        pending: "neutral",
        running: "info",
        passed: "success",
        failed: "danger",
        skipped: "neutral",
      });
      expect(isAeBuildStatus("passed")).toBe(true);
      expect(isAeBuildStatus("ok")).toBe(false);
    });

    it("formats step durations cleanly across milliseconds, seconds, minutes, and hours", () => {
      expect(formatBuildDuration(0)).toBe("0ms");
      expect(formatBuildDuration(420)).toBe("420ms");
      expect(formatBuildDuration(2000)).toBe("2s");
      expect(formatBuildDuration(59_400)).toBe("59s");
      expect(formatBuildDuration(59_600)).toBe("1m");
      expect(formatBuildDuration(108_000)).toBe("1m 48s");
      expect(formatBuildDuration(3_600_000)).toBe("1h");
      expect(formatBuildDuration(3_900_000)).toBe("1h 5m");
      expect(formatBuildDuration(3_912_000)).toBe("1h 5m 12s");
      expect(formatBuildDuration(undefined, "skipped")).toBe("skipped");
      expect(formatBuildDuration(undefined, "pending")).toBe("pending");
      expect(formatBuildDuration(undefined, "passed")).toBe("");
      expect(formatBuildDuration(-10)).toBe("");
    });

    it("computes total build duration and resolves auto-expansion for failed steps", () => {
      const steps: AeBuildStep[] = [
        { id: "checkout", name: "Checkout", status: "passed", durationMs: 2000 },
        { id: "scan", name: "Scan image", status: "failed", durationMs: 31_000 },
        { id: "push", name: "Push", status: "skipped" },
        { id: "manual-closed", name: "Closed error", status: "failed", open: false },
        { id: "manual-open", name: "Opened pass", status: "passed", open: true },
      ];

      expect(computeBuildTotalDurationMs(steps)).toBe(33_000);
      expect(shouldAutoExpandBuildStep(steps[0]!)).toBe(false);
      expect(shouldAutoExpandBuildStep(steps[1]!)).toBe(true);
      expect(shouldAutoExpandBuildStep(steps[1]!, false)).toBe(false);
      expect(shouldAutoExpandBuildStep(steps[3]!)).toBe(false);
      expect(shouldAutoExpandBuildStep(steps[4]!)).toBe(true);
    });
  });

  describe("Tier 2 /logs isolation", () => {
    it("does not leak /logs exports into @applied-entropy/core root entrypoint", () => {
      const rootKeys = Object.keys(coreRoot);
      for (const forbidden of [
        "AE_LOG_LEVELS",
        "filterLogEntries",
        "filterAuditEntries",
        "formatBuildDuration",
        "shouldAutoExpandBuildStep",
      ]) {
        expect(rootKeys).not.toContain(forbidden);
      }
    });

    it("keeps /logs CSS and JS out of Tier 1 root bundles when built", () => {
      const repoRoot = resolve(import.meta.dirname, "../../..");

      const stylesTier1 = resolve(repoRoot, "packages/styles/dist/applied-entropy.css");
      const stylesAll = resolve(repoRoot, "packages/styles/dist/all.css");
      const stylesLogs = resolve(repoRoot, "packages/styles/dist/logs.css");

      if (existsSync(stylesTier1) && existsSync(stylesLogs)) {
        const tier1Css = readFileSync(stylesTier1, "utf8");
        const allCss = readFileSync(stylesAll, "utf8");
        const logsCss = readFileSync(stylesLogs, "utf8");

        for (const selector of [".ae-log-viewer", ".ae-audit-log", ".ae-build-log"]) {
          expect(tier1Css).not.toContain(selector);
          expect(allCss).not.toContain(selector);
          expect(logsCss).toContain(selector);
        }
        expect(logsCss).toContain("@layer ae.components");
      }

      for (const bundlePath of [
        "packages/core/dist/index.js",
        "packages/web/dist/index.js",
        "packages/web/dist/ae.iife.js",
        "packages/vue/dist/index.js",
      ]) {
        const absPath = resolve(repoRoot, bundlePath);
        if (existsSync(absPath)) {
          const code = readFileSync(absPath, "utf8");
          for (const symbol of [
            "filterLogEntries",
            "createLogViewer",
            "createBuildLog",
            "createAuditLog",
            "initLogs",
            "AeLogViewer",
            "AeAuditLog",
            "AeBuildLog",
          ]) {
            expect(code).not.toContain(symbol);
          }
        }
      }
    });
  });
});
