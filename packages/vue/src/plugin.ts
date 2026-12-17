import { normalizeLocale } from "@applied-entropy/core";
import type { App, Component, InjectionKey, Plugin } from "vue";

export interface AppliedEntropyOptions {
  linkComponent?: Component | string;
  locale?: string;
}

export const AE_OPTIONS_KEY: InjectionKey<AppliedEntropyOptions> = Symbol("ae-options");

export function createAppliedEntropy(options: AppliedEntropyOptions = {}): Plugin {
  const resolved: AppliedEntropyOptions = {
    ...options,
    locale: normalizeLocale(options.locale),
  };

  return {
    install(app: App) {
      app.provide(AE_OPTIONS_KEY, resolved);
    },
  };
}
