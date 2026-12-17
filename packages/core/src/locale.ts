export function normalizeLocale(lang?: string | null): string {
  const trimmed = lang?.trim();
  if (!trimmed || trimmed.toLowerCase() === "en") {
    return "en-GB";
  }
  return trimmed;
}

export function getDefaultLocale(): string {
  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  return normalizeLocale(docLang);
}
