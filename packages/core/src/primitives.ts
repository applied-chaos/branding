export const AE_BUTTON_VARIANTS = [
  "primary",
  "secondary",
  "ghost",
  "quiet",
  "link",
  "danger",
  "danger-ghost",
] as const;
export type AeButtonVariant = (typeof AE_BUTTON_VARIANTS)[number];

export const AE_BADGE_TONES = [
  "neutral",
  "accent",
  "info",
  "success",
  "warning",
  "danger",
] as const;
export type AeBadgeTone = (typeof AE_BADGE_TONES)[number];

export const AE_AVATAR_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
export type AeAvatarSize = (typeof AE_AVATAR_SIZES)[number];

export const AE_AVATAR_STATUSES = ["online", "away", "busy", "offline"] as const;
export type AeAvatarStatus = (typeof AE_AVATAR_STATUSES)[number];

export function formatCount(count: number | string, max = 99): string {
  if (typeof count === "string") {
    return count;
  }
  return count > max ? `${max}+` : String(count);
}

export function getAvatarInitials(name: string, maxLength = 2): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0 || maxLength <= 0) {
    return "";
  }
  if (parts.length === 1 || maxLength === 1) {
    return parts[0]!.slice(0, 1).toUpperCase();
  }
  const first = parts[0]!.slice(0, 1);
  const last = parts[parts.length - 1]!.slice(0, 1);
  return `${first}${last}`.slice(0, maxLength).toUpperCase();
}
