import { computed, getCurrentInstance, inject, type Component, type ComputedRef } from "vue";
import { AE_OPTIONS_KEY } from "../plugin.js";

export function useLinkComponent(): ComputedRef<Component | string> {
  const options = inject(AE_OPTIONS_KEY, undefined);
  const instance = getCurrentInstance();

  return computed(() => {
    if (options?.linkComponent) {
      return options.linkComponent;
    }
    const routerLink = instance?.appContext.components?.RouterLink;
    if (routerLink) {
      return routerLink;
    }
    return "a";
  });
}
