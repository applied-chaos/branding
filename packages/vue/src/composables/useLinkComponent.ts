import { computed, getCurrentInstance, inject, type Component, type ComputedRef } from "vue";
import { AE_OPTIONS_KEY } from "../plugin.js";

export type AeLinkLocation = string | Record<string, unknown>;

export interface AeResolvedLink {
  component: Component | string;
  attrs: Record<string, unknown>;
}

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

export function resolveLinkTarget(
  linkComponent: Component | string,
  target: { to?: AeLinkLocation; href?: string; disabled?: boolean },
  fallbackTag = "span",
): AeResolvedLink {
  if (target.to !== undefined) {
    if (target.disabled) {
      return { component: "a", attrs: { role: "link", "aria-disabled": "true" } };
    }
    if (linkComponent === "a") {
      return {
        component: "a",
        attrs: { href: typeof target.to === "string" ? target.to : target.href },
      };
    }
    return {
      component: linkComponent,
      attrs: { to: target.to },
    };
  }

  if (target.href !== undefined) {
    if (target.disabled) {
      return { component: "a", attrs: { role: "link", "aria-disabled": "true" } };
    }
    return {
      component: "a",
      attrs: { href: target.href },
    };
  }

  return {
    component: fallbackTag,
    attrs: target.disabled ? { "aria-disabled": "true" } : {},
  };
}
