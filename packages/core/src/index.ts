export const AE_LAYERS = ["ae.tokens", "ae.base", "ae.components", "ae.utilities"] as const;

export type AeLayer = (typeof AE_LAYERS)[number];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeLocale(lang?: string | null): string {
  const trimmed = lang?.trim();
  if (!trimmed || trimmed.toLowerCase() === "en") {
    return "en-GB";
  }
  return trimmed;
}
