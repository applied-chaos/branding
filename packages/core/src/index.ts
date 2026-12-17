export {
  DEFAULT_COPY_FEEDBACK_MS,
  copyToClipboard,
  resolveCopySource,
  type AeClipboardLike,
  type AeCopyOptions,
  type AeIdLookup,
} from "./clipboard.js";
export {
  AE_ALERT_TONES,
  AE_BANNER_TONES,
  getAlertDefaultIcon,
  getAlertRole,
  getBannerDefaultIcon,
  getBannerDefaultLabel,
  type AeAlertTone,
  type AeBannerTone,
} from "./feedback.js";
export { AE_ICON_NAMES, isAeIconName, type AeIconName } from "./icons.generated.js";
export {
  AE_SKELETON_VARIANTS,
  AE_STATUS_STATES,
  computeGaugeGeometry,
  computeMeterPercent,
  computeProgressPercent,
  evaluateMeterTone,
  getStatusDefaultLabel,
  type AeGaugeGeometry,
  type AeGaugeGeometryOptions,
  type AeMeterOptions,
  type AeMeterTone,
  type AeSkeletonVariant,
  type AeStatusState,
} from "./indicators.js";
export { clamp } from "./math.js";
export {
  computeContextMenuPosition,
  createCommandStore,
  createTypeAheadMatcher,
  filterCommandGroups,
  findNextEnabledIndex,
  findTypeAheadIndex,
  flattenCommandItems,
  formatNotificationsBellLabel,
  getCommandPaletteNextIndex,
  matchesCommandHotkey,
  matchesCommandQuery,
  resolveContextMenuPoint,
  type AeCommandGroup,
  type AeCommandHotkeyEvent,
  type AeCommandItem,
  type AeCommandStore,
  type AeCommandStoreListener,
  type AeCommandStoreSnapshot,
  type AeContextMenuPoint,
  type AeContextMenuPosition,
  type AeContextMenuPositionOptions,
  type AeNavigableItem,
  type AeNotificationItem,
  type AeTypeAheadItem,
  type AeTypeAheadMatcher,
  type AeTypeAheadMatcherOptions,
} from "./menus.js";
export {
  AE_DRAWER_SIDES,
  AE_DRAWER_SIZES,
  AE_MODAL_SIZES,
  AE_TOAST_ICONS,
  AE_TOAST_TONES,
  DEFAULT_TOAST_TIMEOUT,
  MAX_TOASTS,
  createConfirmQueue,
  createToastQueue,
  normalizeToastTone,
  resolveConfirmOptions,
  type AeConfirmListener,
  type AeConfirmOptions,
  type AeConfirmQueue,
  type AeConfirmRequest,
  type AeDrawerSide,
  type AeDrawerSize,
  type AeModalSize,
  type AeResolvedConfirmOptions,
  type AeToastItem,
  type AeToastListener,
  type AeToastOptions,
  type AeToastPushResult,
  type AeToastQueue,
  type AeToastQueueOptions,
  type AeToastTone,
} from "./overlays.js";
export {
  attachAnchorPositioning,
  attachTooltipPositioning,
  computeAnchorPosition,
  computeTooltipPosition,
  supportsAnchorPositioning,
  type AeAnchorHandle,
  type AeAnchorPositionOptions,
  type AeAnchorPositionResult,
  type AeAnchorRect,
  type AeAttachAnchorOptions,
  type AeAttachTooltipOptions,
  type AeFloatingSize,
  type AePlacement,
  type AeTooltipAnchorHandle,
  type AeTooltipPlacement,
  type AeTooltipPositionOptions,
  type AeTooltipPositionResult,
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

export function normalizeLocale(lang?: string | null): string {
  const trimmed = lang?.trim();
  if (!trimmed || trimmed.toLowerCase() === "en") {
    return "en-GB";
  }
  return trimmed;
}
