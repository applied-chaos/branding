export { collapseBreadcrumbs, type AeCollapsedBreadcrumbs } from "./breadcrumb.js";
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
export { normalizeLocale } from "./locale.js";
export { clamp } from "./math.js";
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
  computePaginationRange,
  formatPaginationSummary,
  type AePaginationRangeOptions,
  type AePaginationSummaryOptions,
  type AePaginationToken,
} from "./pagination.js";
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
  RAIL_AUTO_MAX_WIDTH,
  RAIL_AUTO_MIN_WIDTH,
  RAIL_MOBILE_BREAKPOINT,
  RAIL_STORAGE_PREFIX,
  getRailStorageKey,
  isRailAutoViewport,
  parseRailPreference,
  readRailPreference,
  resolveRailState,
  writeRailPreference,
  type AeRailMode,
  type AeRailPreference,
  type AeRailState,
  type AeRailStateOptions,
  type AeStorageLike,
} from "./rail.js";
export {
  getNextRovingIndex,
  isRovingKey,
  type AeRovingOptions,
  type AeRovingOrientation,
} from "./rovingFocus.js";
export {
  computeActiveSectionId,
  type AeScrollSpyOptions,
  type AeScrollSpySection,
} from "./scrollSpy.js";
export {
  AE_STEP_STATES,
  canJumpToWizardStep,
  computeWizardStepNumbers,
  getStepStatusPrefix,
  getWizardStepStatusPrefix,
  resolveWizardStepState,
  type AeStepState,
  type AeWizardGroupDescriptor,
  type AeWizardJumpProgress,
  type AeWizardStepDescriptor,
  type AeWizardStepProgress,
} from "./steps.js";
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
