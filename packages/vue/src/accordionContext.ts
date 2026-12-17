import type { InjectionKey, Ref } from "vue";

export interface AeAccordionContext {
  groupName: Ref<string | undefined>;
}

export const AE_ACCORDION_KEY: InjectionKey<AeAccordionContext> = Symbol("ae-accordion");
