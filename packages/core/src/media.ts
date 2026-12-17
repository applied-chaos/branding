import type { AeIconName } from "./icons.generated.js";
import { clamp } from "./math.js";

export type AeLightboxState = "idle" | "loading" | "ready" | "error";

export interface AeLightboxItem {
  src: string;
  alt?: string;
  caption?: string;
}

export type AeGalleryVariant = "default" | "lg" | "mixed";
export type AePictureSpan = "default" | "wide" | "tall";

export interface AeTrackItem {
  id: string;
  title: string;
  artist?: string;
  duration?: number | string;
  artwork?: string;
  src?: string;
}

export interface AeAttachmentItem {
  id?: string;
  name: string;
  size?: number | string;
  type?: string;
  icon?: AeIconName;
  href?: string;
  download?: boolean | string;
}

export interface AeAvatarWallItem {
  name: string;
  role?: string;
  src?: string;
  initials?: string;
  accent?: boolean;
}

export type AeUploadState = "pending" | "uploading" | "done" | "error";

export interface AeUploadItem {
  id: string;
  name: string;
  size?: number | string;
  state: AeUploadState;
  progress?: number;
  thumb?: string;
  message?: string;
}

export interface AeQueueState {
  activeIndex: number;
  paused: boolean;
}

export interface AeMediaStepOptions {
  wrap?: boolean;
}

export const AE_LIGHTBOX_LOADING_MESSAGE = "Loading image";
export const AE_LIGHTBOX_ERROR_MESSAGE = "This image could not be loaded.";

export function clampMediaIndex(index: number, count: number): number {
  if (!Number.isFinite(count) || count <= 0) {
    return -1;
  }
  const max = Math.floor(count) - 1;
  const normalized = Number.isFinite(index) ? Math.trunc(index) : 0;
  return clamp(normalized, 0, max);
}

export function stepMediaIndex(
  current: number,
  delta: number,
  count: number,
  options: AeMediaStepOptions = {},
): number {
  if (!Number.isFinite(count) || count <= 0) {
    return -1;
  }
  const total = Math.floor(count);
  const start = clampMediaIndex(current, total);
  if (options.wrap) {
    return (((start + Math.trunc(delta)) % total) + total) % total;
  }
  return clamp(start + Math.trunc(delta), 0, total - 1);
}

export function resolveMediaNavKey(
  key: string,
  current: number,
  count: number,
  options: AeMediaStepOptions = {},
): number | null {
  if (!Number.isFinite(count) || count <= 0) {
    return null;
  }
  const total = Math.floor(count);
  switch (key) {
    case "ArrowLeft":
      return stepMediaIndex(current, -1, total, options);
    case "ArrowRight":
      return stepMediaIndex(current, 1, total, options);
    case "Home":
      return 0;
    case "End":
      return total - 1;
    default:
      return null;
  }
}

export function formatLightboxCounter(index: number, total: number): string {
  if (!Number.isFinite(total) || total <= 0) {
    return "";
  }
  const count = Math.floor(total);
  const current = clampMediaIndex(index, count);
  return `${current + 1} / ${count}`;
}

export function findNearestSlideIndex(
  scrollLeft: number,
  slideOffsets: readonly number[],
  maxScroll: number,
  threshold = 2,
): number {
  if (slideOffsets.length === 0) {
    return -1;
  }
  if (maxScroll > 0 && scrollLeft >= maxScroll - threshold) {
    return slideOffsets.length - 1;
  }
  let best = 0;
  let bestDist = Math.abs((slideOffsets[0] ?? 0) - scrollLeft);
  for (let i = 1; i < slideOffsets.length; i += 1) {
    const dist = Math.abs((slideOffsets[i] ?? 0) - scrollLeft);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

export function resolveScrollBehavior(prefersReducedMotion: boolean): ScrollBehavior {
  return prefersReducedMotion ? "instant" : "smooth";
}

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0:00";
  }
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (value: number): string => String(value).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(secs)}`;
  }
  return `${minutes}:${pad(secs)}`;
}

export function parseMediaTime(value: number | string | undefined): number {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : 0;
  }
  if (typeof value !== "string") {
    return 0;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return 0;
  }
  const parts = trimmed.split(":");
  if (parts.length < 2 || parts.length > 3) {
    const numeric = Number(trimmed);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
  }
  const nums = parts.map((part) => Number(part));
  if (nums.some((num) => !Number.isFinite(num) || num < 0)) {
    return 0;
  }
  if (nums.length === 2) {
    return nums[0]! * 60 + nums[1]!;
  }
  return nums[0]! * 3600 + nums[1]! * 60 + nums[2]!;
}

export function computeSeekProgress(currentTime: number, duration: number): number {
  if (!Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  return clamp((currentTime / duration) * 100, 0, 100);
}

export function computeSeekTime(value: number, duration: number, isPercent = true): number {
  if (!Number.isFinite(value) || !Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  const ratio = isPercent ? value / 100 : value;
  return clamp(ratio * duration, 0, duration);
}

export function selectTrackInQueue(
  state: AeQueueState,
  index: number,
  count: number,
): AeQueueState {
  if (!Number.isFinite(count) || count <= 0) {
    return { activeIndex: -1, paused: true };
  }
  const nextIndex = clampMediaIndex(index, count);
  if (nextIndex === state.activeIndex) {
    return { activeIndex: nextIndex, paused: !state.paused };
  }
  return { activeIndex: nextIndex, paused: false };
}

export function stepTrackInQueue(
  state: AeQueueState,
  delta: number,
  count: number,
  options: AeMediaStepOptions = {},
): AeQueueState {
  if (!Number.isFinite(count) || count <= 0) {
    return { activeIndex: -1, paused: true };
  }
  const start = state.activeIndex < 0 ? 0 : state.activeIndex;
  const nextIndex = stepMediaIndex(start, delta, count, options);
  return { activeIndex: nextIndex, paused: false };
}

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < SIZE_UNITS.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const unit = SIZE_UNITS[unitIndex] ?? "B";
  if (unitIndex === 0) {
    return `${Math.round(value)} ${unit}`;
  }
  const formatted =
    value >= 10 || Number.isInteger(value)
      ? Math.round(value).toString()
      : value.toFixed(1).replace(/\.0$/, "");
  return `${formatted} ${unit}`;
}

const EXTENSION_ICONS: Readonly<Record<string, AeIconName>> = {
  pdf: "file-text",
  doc: "file-text",
  docx: "file-text",
  txt: "file-text",
  md: "file-text",
  rtf: "file-text",
  zip: "package",
  tar: "package",
  gz: "package",
  tgz: "package",
  bz2: "package",
  xz: "package",
  "7z": "package",
  rar: "package",
  png: "photo",
  jpg: "photo",
  jpeg: "photo",
  gif: "photo",
  webp: "photo",
  avif: "photo",
  svg: "photo",
  mp4: "video",
  webm: "video",
  mov: "video",
  mkv: "video",
  mp3: "music",
  wav: "music",
  ogg: "music",
  flac: "music",
  m4a: "music",
  aac: "music",
  js: "code",
  mjs: "code",
  cjs: "code",
  ts: "code",
  tsx: "code",
  jsx: "code",
  json: "code",
  yaml: "code",
  yml: "code",
  toml: "code",
  html: "code",
  css: "code",
  sh: "code",
  py: "code",
};

export function getAttachmentIcon(filename: string, mimeType?: string): AeIconName {
  if (mimeType) {
    const normalized = mimeType.toLowerCase();
    if (normalized.startsWith("image/")) {
      return "photo";
    }
    if (normalized.startsWith("video/")) {
      return "video";
    }
    if (normalized.startsWith("audio/")) {
      return "music";
    }
    if (normalized === "application/pdf" || normalized.startsWith("text/plain")) {
      return "file-text";
    }
  }
  const lastDot = filename.lastIndexOf(".");
  if (lastDot > 0 && lastDot < filename.length - 1) {
    const ext = filename.slice(lastDot + 1).toLowerCase();
    const mapped = EXTENSION_ICONS[ext];
    if (mapped) {
      return mapped;
    }
  }
  return "file";
}

export function clampUploadProgress(progress: number | undefined): number {
  if (typeof progress !== "number" || !Number.isFinite(progress)) {
    return 0;
  }
  return Math.round(clamp(progress, 0, 100));
}
