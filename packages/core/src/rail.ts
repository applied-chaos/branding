export const RAIL_STORAGE_PREFIX = "ae-rail:";
export const RAIL_MOBILE_BREAKPOINT = 860;
export const RAIL_AUTO_MIN_WIDTH = 860;
export const RAIL_AUTO_MAX_WIDTH = 1279;

export type AeRailPreference = "on" | "off";
export type AeRailMode = "toggle" | "always" | "auto";

export interface AeStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

export interface AeRailStateOptions {
  viewportWidth: number;
  mode: AeRailMode;
  preference?: AeRailPreference | null;
}

export interface AeRailState {
  isMobile: boolean;
  isAutoCollapsed: boolean;
  isCollapsed: boolean;
}

export function getRailStorageKey(railKey: string): string {
  return `${RAIL_STORAGE_PREFIX}${railKey}`;
}

export function parseRailPreference(value: string | null | undefined): AeRailPreference | null {
  if (value === "on" || value === "off") {
    return value;
  }
  return null;
}

function resolveStorage(storage?: AeStorageLike | null): AeStorageLike | null {
  if (storage !== undefined) {
    return storage;
  }
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage;
}

export function readRailPreference(
  railKey?: string | null,
  storage?: AeStorageLike | null,
): AeRailPreference | null {
  const trimmed = railKey?.trim();
  if (!trimmed) {
    return null;
  }
  const target = resolveStorage(storage);
  if (!target) {
    return null;
  }
  try {
    return parseRailPreference(target.getItem(getRailStorageKey(trimmed)));
  } catch {
    return null;
  }
}

export function writeRailPreference(
  railKey: string | null | undefined,
  value: AeRailPreference,
  storage?: AeStorageLike | null,
): void {
  const trimmed = railKey?.trim();
  if (!trimmed) {
    return;
  }
  const target = resolveStorage(storage);
  if (!target) {
    return;
  }
  try {
    target.setItem(getRailStorageKey(trimmed), value);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function isRailAutoViewport(viewportWidth: number): boolean {
  return viewportWidth > RAIL_AUTO_MIN_WIDTH && viewportWidth <= RAIL_AUTO_MAX_WIDTH;
}

export function resolveRailState(options: AeRailStateOptions): AeRailState {
  const { viewportWidth, mode, preference = null } = options;
  const isMobile = viewportWidth <= RAIL_MOBILE_BREAKPOINT;
  if (isMobile) {
    return { isMobile: true, isAutoCollapsed: false, isCollapsed: false };
  }
  const isAutoCollapsed =
    mode === "auto" && isRailAutoViewport(viewportWidth) && preference !== "off";
  const isCollapsed = mode === "always" || preference === "on" || isAutoCollapsed;
  return { isMobile: false, isAutoCollapsed, isCollapsed };
}
