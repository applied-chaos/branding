export { AE_ICON_NAMES, isAeIconName, type AeIconName } from "./icons.generated.js";
export { clamp } from "./math.js";
export {
  attachAnchorPositioning,
  computeAnchorPosition,
  supportsAnchorPositioning,
  type AeAnchorHandle,
  type AeAnchorPositionOptions,
  type AeAnchorPositionResult,
  type AeAnchorRect,
  type AeAttachAnchorOptions,
  type AeFloatingSize,
  type AePlacement,
  type AeViewportSize,
} from "./positioning.js";
export {
  DEFAULT_THEME_STORAGE_KEY,
  parseStoredTheme,
  prefersDarkColorScheme,
  readStoredTheme,
  removeStoredTheme,
  resolveTheme,
  writeStoredTheme,
} from "./theme.js";
export {
  AE_SIZES,
  AE_THEMES,
  AE_TONES,
  type AeHandle,
  type AeSize,
  type AeTheme,
  type AeTone,
} from "./types.js";

export const AE_LAYERS = ["ae.tokens", "ae.base", "ae.components", "ae.utilities"] as const;

export type AeLayer = (typeof AE_LAYERS)[number];

export function normalizeLocale(lang?: string | null): string {
  const trimmed = lang?.trim();
  if (!trimmed || trimmed.toLowerCase() === "en") {
    return "en-GB";
  }
  return trimmed;
}
