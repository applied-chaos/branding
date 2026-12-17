export {
  DEFAULT_COPY_FEEDBACK_MS,
  copyToClipboard,
  resolveCopySource,
  type AeClipboardLike,
  type AeCopyOptions,
  type AeIdLookup,
} from "./clipboard.js";
export {
  computeCheckAllState,
  computeRangePercent,
  createUniqueId,
  diffFormSnapshots,
  formatCharacterCount,
  formatRangeValue,
  formatUnsavedChanges,
  getNextCheckAllValue,
  type AeCharacterCount,
  type AeCheckAllState,
  type AeDirtyDiff,
  type AeFormActionsAlign,
  type AeFormGridColumns,
  type AeFormSnapshot,
  type AeFormSnapshotValue,
} from "./forms.js";
export { AE_ICON_NAMES, isAeIconName, type AeIconName } from "./icons.generated.js";
export { normalizeLocale } from "./locale.js";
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
  AE_AVATAR_SIZES,
  AE_AVATAR_STATUSES,
  AE_BADGE_TONES,
  AE_BUTTON_VARIANTS,
  formatCount,
  getAvatarInitials,
  type AeAvatarSize,
  type AeAvatarStatus,
  type AeBadgeTone,
  type AeButtonVariant,
} from "./primitives.js";
export {
  getNextRovingIndex,
  isRovingKey,
  type AeRovingOptions,
  type AeRovingOrientation,
} from "./rovingFocus.js";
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
