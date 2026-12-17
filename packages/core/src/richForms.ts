import type { AeIconName } from "./icons.generated.js";
import { normalizeLocale } from "./locale.js";
import { clamp } from "./math.js";

export interface AeStepperClampOptions {
  min?: number;
  max?: number;
  step?: number;
}

function getDecimalPrecision(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const text = String(value);
  const dot = text.indexOf(".");
  return dot < 0 ? 0 : text.length - dot - 1;
}

function roundToPrecision(value: number, precision: number): number {
  if (precision <= 0) {
    return Math.round(value);
  }
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function clampStepperValue(value: number, options: AeStepperClampOptions = {}): number {
  const min = options.min ?? Number.NEGATIVE_INFINITY;
  const max = options.max ?? Number.POSITIVE_INFINITY;
  const clamped = clamp(value, min, max);
  const precision = Math.max(
    getDecimalPrecision(options.step ?? 1),
    getDecimalPrecision(options.min ?? 0),
    getDecimalPrecision(value),
  );
  return roundToPrecision(clamped, precision);
}

export function stepValue(
  current: number,
  direction: 1 | -1,
  options: AeStepperClampOptions = {},
): number {
  const step = options.step && options.step > 0 ? options.step : 1;
  const base = Number.isFinite(current) ? current : (options.min ?? 0);
  const precision = Math.max(getDecimalPrecision(base), getDecimalPrecision(step));
  const next = roundToPrecision(base + direction * step, precision);
  return clampStepperValue(next, options);
}

export function getStepperKeyValue(
  current: number,
  key: string,
  options: AeStepperClampOptions = {},
): number | null {
  const step = options.step && options.step > 0 ? options.step : 1;
  switch (key) {
    case "ArrowUp":
      return stepValue(current, 1, options);
    case "ArrowDown":
      return stepValue(current, -1, options);
    case "PageUp":
      return clampStepperValue(current + step * 10, options);
    case "PageDown":
      return clampStepperValue(current - step * 10, options);
    case "Home":
      return options.min !== undefined && Number.isFinite(options.min)
        ? clampStepperValue(options.min, options)
        : null;
    case "End":
      return options.max !== undefined && Number.isFinite(options.max)
        ? clampStepperValue(options.max, options)
        : null;
    default:
      return null;
  }
}

export function normalizeHexColor(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const expanded = [...trimmed.slice(1)].map((c) => `${c}${c}`).join("");
    return `#${expanded.toUpperCase()}`;
  }
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return null;
}

export function isValidHexColor(raw: string): boolean {
  return normalizeHexColor(raw) !== null;
}

export interface AeTagsValidationOptions {
  maxTags?: number;
  maxLength?: number;
  allowDuplicates?: boolean;
}

export interface AeTagAddResult {
  added: string[];
  tags: string[];
  error: string | null;
}

export function normalizeTag(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function splitTagPaste(raw: string): string[] {
  return raw
    .split(/[,\r\n]+/)
    .map((part) => normalizeTag(part))
    .filter(Boolean);
}

export function addTagValue(
  existing: readonly string[],
  raw: string,
  options: AeTagsValidationOptions = {},
): AeTagAddResult {
  const value = normalizeTag(raw);
  const current = [...existing];
  if (!value) {
    return { added: [], tags: current, error: null };
  }
  if (
    !options.allowDuplicates &&
    current.some((item) => item.toLowerCase() === value.toLowerCase())
  ) {
    return { added: [], tags: current, error: null };
  }
  if (options.maxTags && options.maxTags > 0 && current.length >= options.maxTags) {
    return {
      added: [],
      tags: current,
      error: `Up to ${options.maxTags} ${options.maxTags === 1 ? "tag" : "tags"}. Remove one to add another.`,
    };
  }
  if (options.maxLength && options.maxLength > 0 && value.length > options.maxLength) {
    return {
      added: [],
      tags: current,
      error: `That tag is ${value.length} characters. The limit is ${options.maxLength}.`,
    };
  }
  return {
    added: [value],
    tags: [...current, value],
    error: null,
  };
}

export function addTagsBatch(
  existing: readonly string[],
  rawItems: readonly string[],
  options: AeTagsValidationOptions = {},
): AeTagAddResult {
  let tags = [...existing];
  const added: string[] = [];
  let error: string | null = null;

  for (const raw of rawItems) {
    const result = addTagValue(tags, raw, options);
    tags = result.tags;
    if (result.added.length > 0) {
      added.push(...result.added);
    }
    if (result.error) {
      error = result.error;
      break;
    }
  }

  return { added, tags, error };
}

export interface AeSelectableOption<T = string> {
  value: T;
  label: string;
  group?: string;
  meta?: string;
  keywords?: string;
  icon?: AeIconName;
  disabled?: boolean;
}

export interface AeHighlightSegment {
  text: string;
  match: boolean;
}

export interface AeOptionGroup<T = string> {
  name: string;
  options: AeSelectableOption<T>[];
}

export interface AeFilterGroupSelectionState {
  checked: boolean;
  indeterminate: boolean;
  selectedCount: number;
  totalCount: number;
}

export interface AeFilterSelectSummary {
  text: string;
  count: number;
  showBadge: boolean;
}

export const DEFAULT_FILTER_SEARCH_THRESHOLD = 8;

export function getHighlightSegments(label: string, query: string): AeHighlightSegment[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [{ text: label, match: false }];
  }
  const index = label.toLowerCase().indexOf(q);
  if (index < 0) {
    return [{ text: label, match: false }];
  }
  const segments: AeHighlightSegment[] = [];
  if (index > 0) {
    segments.push({ text: label.slice(0, index), match: false });
  }
  segments.push({ text: label.slice(index, index + q.length), match: true });
  if (index + q.length < label.length) {
    segments.push({ text: label.slice(index + q.length), match: false });
  }
  return segments;
}

export function filterSelectableOptions<T>(
  options: readonly AeSelectableOption<T>[],
  query: string,
): AeSelectableOption<T>[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [...options];
  }
  return options.filter((option) => {
    const haystack =
      `${option.label} ${option.group ?? ""} ${option.meta ?? ""} ${option.keywords ?? ""}`.toLowerCase();
    return haystack.includes(q);
  });
}

export function groupSelectableOptions<T>(
  options: readonly AeSelectableOption<T>[],
): AeOptionGroup<T>[] {
  const map = new Map<string, AeSelectableOption<T>[]>();
  for (const option of options) {
    const key = option.group ?? "";
    const list = map.get(key);
    if (list) {
      list.push(option);
    } else {
      map.set(key, [option]);
    }
  }
  return [...map.entries()].map(([name, grouped]) => ({ name, options: grouped }));
}

export function computeGroupSelectionState<T>(
  groupOptions: readonly AeSelectableOption<T>[],
  selected: ReadonlySet<T>,
): AeFilterGroupSelectionState {
  const selectable = groupOptions.filter((option) => !option.disabled);
  const pool = selectable.length > 0 ? selectable : groupOptions;
  const totalCount = pool.length;
  let selectedCount = 0;
  for (const option of pool) {
    if (selected.has(option.value)) {
      selectedCount += 1;
    }
  }
  return {
    checked: totalCount > 0 && selectedCount === totalCount,
    indeterminate: selectedCount > 0 && selectedCount < totalCount,
    selectedCount,
    totalCount,
  };
}

function orderFilterSelection<T>(
  allOptions: readonly AeSelectableOption<T>[],
  next: ReadonlySet<T>,
): T[] {
  const known = new Set<T>(allOptions.map((option) => option.value));
  const ordered = allOptions.filter((option) => next.has(option.value)).map((o) => o.value);
  const unknown = [...next].filter((value) => !known.has(value));
  return [...ordered, ...unknown];
}

export function toggleFilterSelection<T>(
  allOptions: readonly AeSelectableOption<T>[],
  current: readonly T[],
  value: T,
  on?: boolean,
): T[] {
  const next = new Set<T>(current);
  const shouldSelect = on ?? !next.has(value);
  if (shouldSelect) {
    next.add(value);
  } else {
    next.delete(value);
  }
  return orderFilterSelection(allOptions, next);
}

export function toggleFilterGroupSelection<T>(
  allOptions: readonly AeSelectableOption<T>[],
  current: readonly T[],
  groupOptions: readonly AeSelectableOption<T>[],
  on: boolean,
): T[] {
  const next = new Set<T>(current);
  for (const option of groupOptions) {
    if (option.disabled) {
      continue;
    }
    if (on) {
      next.add(option.value);
    } else {
      next.delete(option.value);
    }
  }
  return orderFilterSelection(allOptions, next);
}

export function formatFilterSelectSummary<T>(
  options: readonly AeSelectableOption<T>[],
  selected: readonly T[],
  anyLabel = "Any",
): AeFilterSelectSummary {
  if (selected.length === 0) {
    return { text: anyLabel, count: 0, showBadge: false };
  }
  if (selected.length === 1) {
    const firstValue = selected[0]!;
    const match = options.find((option) => option.value === firstValue);
    return { text: match ? match.label : String(firstValue), count: 1, showBadge: false };
  }
  return { text: "", count: selected.length, showBadge: true };
}

export function shouldShowFilterSearch(
  optionCount: number,
  searchable?: boolean,
  searchThreshold: number = DEFAULT_FILTER_SEARCH_THRESHOLD,
): boolean {
  if (searchable !== undefined) {
    return searchable;
  }
  return optionCount > searchThreshold;
}

export type AeOtpMode = "numeric" | "alphanumeric";

export interface AeOtpUpdateResult {
  slots: string[];
  nextFocusIndex: number;
  code: string;
  complete: boolean;
}

export function sanitizeOtpInput(raw: string, mode: AeOtpMode = "numeric"): string {
  return mode === "alphanumeric" ? raw.replace(/[^a-zA-Z0-9]/g, "") : raw.replace(/\D/g, "");
}

export function distributeOtpValue(
  current: readonly string[],
  length: number,
  startIndex: number,
  raw: string,
  mode: AeOtpMode = "numeric",
): AeOtpUpdateResult {
  const size = Math.max(1, Math.floor(length));
  const slots = Array.from({ length: size }, (_, i) => current[i] ?? "");
  const chars = [...sanitizeOtpInput(raw, mode)];
  const safeStart = clamp(startIndex, 0, size - 1);

  if (chars.length === 0) {
    const code = slots.join("");
    return { slots, nextFocusIndex: safeStart, code, complete: code.length === size };
  }

  const limit = Math.min(chars.length, size - safeStart);
  for (let i = 0; i < limit; i += 1) {
    slots[safeStart + i] = chars[i]!;
  }
  const nextFocusIndex = Math.min(safeStart + limit, size - 1);
  const code = slots.join("");
  return { slots, nextFocusIndex, code, complete: slots.every((s) => s.length === 1) };
}

export function handleOtpBackspace(current: readonly string[], index: number): AeOtpUpdateResult {
  const slots = [...current];
  const size = slots.length;
  if (size === 0) {
    return { slots: [], nextFocusIndex: 0, code: "", complete: false };
  }
  const safeIndex = clamp(index, 0, size - 1);
  let nextFocusIndex = safeIndex;
  if (slots[safeIndex]) {
    slots[safeIndex] = "";
  } else if (safeIndex > 0) {
    nextFocusIndex = safeIndex - 1;
    slots[nextFocusIndex] = "";
  }
  const code = slots.join("");
  return { slots, nextFocusIndex, code, complete: slots.every((s) => s.length === 1) };
}

export function clampRating(value: number, max = 5): number {
  const safeMax = Math.max(1, Math.floor(max));
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.round(clamp(value, 0, safeMax));
}

export function formatRatingLabel(value: number, singular = "star", plural = "stars"): string {
  return `${value} ${value === 1 ? singular : plural}`;
}

export interface AeFileLike {
  name: string;
  size: number;
  type: string;
}

export interface AeFileValidationOptions {
  accept?: string | null;
  maxSize?: number | string | null;
  maxFiles?: number | null;
}

export interface AeFileValidationResult {
  valid: boolean;
  error: string | null;
}

const SIZE_UNITS = ["b", "kb", "mb", "gb"] as const;

export function parseByteSize(input: number | string | null | undefined): number {
  if (typeof input === "number") {
    return Number.isFinite(input) && input >= 0 ? input : Number.POSITIVE_INFINITY;
  }
  if (!input) {
    return Number.POSITIVE_INFINITY;
  }
  const match = /^([\d.]+)\s*(b|kb|mb|gb)?$/i.exec(input.trim());
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }
  const value = Number(match[1]);
  const unit = (match[2] ?? "b").toLowerCase() as (typeof SIZE_UNITS)[number];
  const power = SIZE_UNITS.indexOf(unit);
  return power < 0 || !Number.isFinite(value) ? Number.POSITIVE_INFINITY : value * 1024 ** power;
}

export function formatDropzoneFileSize(bytes: number, locale?: string | null): string {
  const resolvedLocale = normalizeLocale(locale);
  const kb = Math.max(1, Math.ceil(bytes / 1024));
  return `${kb.toLocaleString(resolvedLocale)} KB`;
}

export function isFileAccepted(file: AeFileLike, accept?: string | null): boolean {
  if (!accept || !accept.trim()) {
    return true;
  }
  const tokens = accept
    .toLowerCase()
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    return true;
  }
  const lowerName = file.name.toLowerCase();
  const lowerType = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) {
      return lowerName.endsWith(token);
    }
    if (token.endsWith("/*")) {
      return lowerType.startsWith(token.slice(0, -1));
    }
    return lowerType === token;
  });
}

export function validateFiles(
  files: readonly AeFileLike[],
  options: AeFileValidationOptions = {},
): AeFileValidationResult {
  if (options.maxFiles && options.maxFiles > 0 && files.length > options.maxFiles) {
    return {
      valid: false,
      error: `Choose up to ${options.maxFiles} ${options.maxFiles === 1 ? "file" : "files"}. You chose ${files.length}.`,
    };
  }
  if (options.accept && options.accept.trim()) {
    const rejected = files.find((file) => !isFileAccepted(file, options.accept));
    if (rejected) {
      const allowed = options.accept
        .split(",")
        .map((token) => token.trim())
        .filter(Boolean)
        .join(", ");
      return {
        valid: false,
        error: `${rejected.name} is not an accepted file type. Use ${allowed}.`,
      };
    }
  }
  const maxBytes = parseByteSize(options.maxSize);
  if (Number.isFinite(maxBytes)) {
    const oversized = files.find((file) => file.size > maxBytes);
    if (oversized) {
      const limitLabel =
        typeof options.maxSize === "string"
          ? options.maxSize.trim()
          : formatDropzoneFileSize(maxBytes);
      return {
        valid: false,
        error: `${oversized.name} is over the ${limitLabel} limit. Choose a smaller file.`,
      };
    }
  }
  return { valid: true, error: null };
}
