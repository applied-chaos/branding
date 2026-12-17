import type { AeIconName } from "./icons.generated.js";

export const AE_ALERT_TONES = ["info", "success", "warning", "danger"] as const;
export type AeAlertTone = (typeof AE_ALERT_TONES)[number];

export const AE_BANNER_TONES = ["info", "warning", "maintenance"] as const;
export type AeBannerTone = (typeof AE_BANNER_TONES)[number];

const ALERT_DEFAULT_ICONS: Record<AeAlertTone, AeIconName> = {
  info: "info-circle",
  success: "circle-check",
  warning: "alert-triangle",
  danger: "alert-circle",
};

const BANNER_DEFAULT_ICONS: Record<AeBannerTone, AeIconName> = {
  info: "info-circle",
  warning: "alert-triangle",
  maintenance: "clock",
};

const BANNER_DEFAULT_LABELS: Record<AeBannerTone, string> = {
  info: "Announcement",
  warning: "Service status",
  maintenance: "Maintenance",
};

export function getAlertDefaultIcon(tone: AeAlertTone): AeIconName {
  return ALERT_DEFAULT_ICONS[tone];
}

export function getAlertRole(tone: AeAlertTone, assertive = false): "alert" | "status" {
  return tone === "danger" || assertive ? "alert" : "status";
}

export function getBannerDefaultIcon(tone: AeBannerTone): AeIconName {
  return BANNER_DEFAULT_ICONS[tone];
}

export function getBannerDefaultLabel(tone: AeBannerTone): string {
  return BANNER_DEFAULT_LABELS[tone];
}
