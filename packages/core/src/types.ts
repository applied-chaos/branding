export const AE_SIZES = ["sm", "md", "lg"] as const;
export type AeSize = (typeof AE_SIZES)[number];

export const AE_TONES = ["neutral", "info", "success", "warning", "danger"] as const;
export type AeTone = (typeof AE_TONES)[number];

export const AE_THEMES = ["light", "dark"] as const;
export type AeTheme = (typeof AE_THEMES)[number];

export interface AeHandle<TOptions = void> {
  update: [TOptions] extends [void] ? () => void : (options?: Partial<TOptions>) => void;
  destroy: () => void;
}
