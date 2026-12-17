import { normalizeLocale } from "@applied-entropy/core";

export interface AeInitOptions {
  locale?: string;
}

export function init(root: ParentNode = document, options: AeInitOptions = {}): string {
  const elements = root.querySelectorAll<HTMLElement>("[data-ae-tracer]");
  for (const el of elements) {
    if (el.dataset.aeInit === "1") {
      continue;
    }
    el.dataset.aeInit = "1";
  }

  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  return normalizeLocale(options.locale ?? docLang);
}
