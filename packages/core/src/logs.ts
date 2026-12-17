export const AE_LOG_LEVELS = ["debug", "info", "warn", "error"] as const;
export type AeLogLevel = (typeof AE_LOG_LEVELS)[number];

export const AE_LOG_LEVEL_LABELS: Record<AeLogLevel, string> = {
  debug: "Debug",
  info: "Info",
  warn: "Warn",
  error: "Error",
};

export interface AeLogEntry {
  id?: string | number;
  lineNumber?: number;
  timestamp?: string;
  level: AeLogLevel;
  source?: string;
  message: string;
}

export interface AeLogFilterOptions {
  levels?: ReadonlySet<AeLogLevel> | null;
  query?: string;
}

export interface AeLogMatchSegment {
  text: string;
  match: boolean;
}

export type AeLogLevelCounts = Record<AeLogLevel, number>;

export interface AeLogFilterResult<T extends AeLogEntry = AeLogEntry> {
  entries: T[];
  totalCount: number;
  matchCount: number;
  levelCounts: AeLogLevelCounts;
  query: string;
}

export type AeAuditOutcomeTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface AeAuditEntry {
  id?: string | number;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  ipAddress?: string;
  outcome?: string;
  outcomeTone?: AeAuditOutcomeTone;
  category?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AeAuditFilterOptions {
  category?: string;
  query?: string;
}

export const AE_BUILD_STATUSES = ["pending", "running", "passed", "failed", "skipped"] as const;
export type AeBuildStatus = (typeof AE_BUILD_STATUSES)[number];

export const AE_BUILD_STATUS_LABELS: Record<AeBuildStatus, string> = {
  pending: "Pending",
  running: "Running",
  passed: "Passed",
  failed: "Failed",
  skipped: "Skipped",
};

export const AE_BUILD_STATUS_TONES: Record<AeBuildStatus, AeAuditOutcomeTone> = {
  pending: "neutral",
  running: "info",
  passed: "success",
  failed: "danger",
  skipped: "neutral",
};

export const AE_BUILD_LINE_TYPES = ["default", "cmd", "dim", "warn", "err", "ok"] as const;
export type AeBuildLineType = (typeof AE_BUILD_LINE_TYPES)[number];

export interface AeBuildLine {
  text: string;
  type?: AeBuildLineType;
}

export interface AeBuildStep {
  id: string;
  name: string;
  status: AeBuildStatus;
  durationMs?: number;
  durationLabel?: string;
  open?: boolean;
  lines?: readonly AeBuildLine[];
}

const LOG_LEVEL_SET: ReadonlySet<string> = new Set(AE_LOG_LEVELS);
const BUILD_STATUS_SET: ReadonlySet<string> = new Set(AE_BUILD_STATUSES);

export function isAeLogLevel(value: unknown): value is AeLogLevel {
  return typeof value === "string" && LOG_LEVEL_SET.has(value);
}

export function isAeBuildStatus(value: unknown): value is AeBuildStatus {
  return typeof value === "string" && BUILD_STATUS_SET.has(value);
}

export function normalizeLogQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function createDefaultLogLevels(): Set<AeLogLevel> {
  return new Set(AE_LOG_LEVELS);
}

export function toggleLogLevel(
  levels: ReadonlySet<AeLogLevel>,
  level: AeLogLevel,
): Set<AeLogLevel> {
  const next = new Set(levels);
  if (next.has(level)) {
    next.delete(level);
  } else {
    next.add(level);
  }
  return next;
}

export function countLogLevels(entries: readonly Pick<AeLogEntry, "level">[]): AeLogLevelCounts {
  const counts: AeLogLevelCounts = {
    debug: 0,
    info: 0,
    warn: 0,
    error: 0,
  };
  for (const entry of entries) {
    counts[entry.level] += 1;
  }
  return counts;
}

export function matchesLogEntry(
  entry: Pick<AeLogEntry, "level" | "source" | "message">,
  filter: AeLogFilterOptions = {},
): boolean {
  if (filter.levels !== undefined && filter.levels !== null && !filter.levels.has(entry.level)) {
    return false;
  }
  const normalized = normalizeLogQuery(filter.query ?? "");
  if (!normalized) {
    return true;
  }
  const haystack = entry.source ? `${entry.message} ${entry.source}` : entry.message;
  return haystack.toLowerCase().includes(normalized);
}

export function filterLogEntries<T extends AeLogEntry>(
  entries: readonly T[],
  filter: AeLogFilterOptions = {},
): AeLogFilterResult<T> {
  const query = normalizeLogQuery(filter.query ?? "");
  const levelCounts = countLogLevels(entries);
  const matched: T[] = [];
  for (const entry of entries) {
    if (matchesLogEntry(entry, { levels: filter.levels, query })) {
      matched.push(entry);
    }
  }
  return {
    entries: matched,
    totalCount: entries.length,
    matchCount: matched.length,
    levelCounts,
    query,
  };
}

export function splitHighlightSegments(text: string, query: string): AeLogMatchSegment[] {
  const normalized = normalizeLogQuery(query);
  if (!normalized || text.length === 0) {
    return [{ text, match: false }];
  }

  const lower = text.toLowerCase();
  const segments: AeLogMatchSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const index = lower.indexOf(normalized, cursor);
    if (index === -1) {
      segments.push({ text: text.slice(cursor), match: false });
      break;
    }
    if (index > cursor) {
      segments.push({ text: text.slice(cursor, index), match: false });
    }
    segments.push({ text: text.slice(index, index + normalized.length), match: true });
    cursor = index + normalized.length;
  }

  return segments.length > 0 ? segments : [{ text, match: false }];
}

export function formatLogTimestamp(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const ms = String(date.getMilliseconds()).padStart(3, "0");
  return `${hours}:${minutes}:${seconds}.${ms}`;
}

export function isScrolledNearBottom(
  scrollHeight: number,
  scrollTop: number,
  clientHeight: number,
  threshold = 8,
): boolean {
  return scrollHeight - scrollTop - clientHeight <= threshold;
}

export function filterAuditEntries<T extends AeAuditEntry>(
  entries: readonly T[],
  filter: AeAuditFilterOptions = {},
): T[] {
  const category = (filter.category ?? "").trim().toLowerCase();
  const useCategory = category.length > 0 && category !== "all";
  const query = normalizeLogQuery(filter.query ?? "");

  return entries.filter((entry) => {
    if (useCategory && (entry.category ?? "").trim().toLowerCase() !== category) {
      return false;
    }
    if (!query) {
      return true;
    }
    const metaValues = entry.metadata
      ? Object.entries(entry.metadata)
          .map(([key, value]) => `${key} ${String(value)}`)
          .join(" ")
      : "";
    const haystack = [
      entry.timestamp,
      entry.actor,
      entry.action,
      entry.target,
      entry.ipAddress ?? "",
      entry.outcome ?? "",
      entry.category ?? "",
      metaValues,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}

export function formatBuildDuration(
  durationMs: number | null | undefined,
  status?: AeBuildStatus,
): string {
  if (durationMs === null || durationMs === undefined) {
    if (status === "skipped") {
      return "skipped";
    }
    if (status === "pending") {
      return "pending";
    }
    return "";
  }
  if (!Number.isFinite(durationMs) || durationMs < 0) {
    return "";
  }
  if (durationMs < 1000) {
    return `${Math.round(durationMs)}ms`;
  }

  const totalSeconds = Math.round(durationMs / 1000);
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    const parts = [`${hours}h`];
    if (minutes > 0) {
      parts.push(`${minutes}m`);
    }
    if (seconds > 0) {
      parts.push(`${seconds}s`);
    }
    return parts.join(" ");
  }

  return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

export function computeBuildTotalDurationMs(
  steps: readonly Pick<AeBuildStep, "durationMs">[],
): number {
  let total = 0;
  for (const step of steps) {
    if (
      typeof step.durationMs === "number" &&
      Number.isFinite(step.durationMs) &&
      step.durationMs > 0
    ) {
      total += step.durationMs;
    }
  }
  return total;
}

export function shouldAutoExpandBuildStep(
  step: Pick<AeBuildStep, "status" | "open">,
  autoExpandFailed = true,
): boolean {
  if (step.open !== undefined) {
    return step.open;
  }
  return autoExpandFailed && step.status === "failed";
}
