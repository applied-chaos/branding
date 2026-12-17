import {
  computed,
  inject,
  onBeforeUnmount,
  watchEffect,
  type ComputedRef,
  type InjectionKey,
} from "vue";

export interface AeFieldContext {
  /** Resolved control ID that `<label for>` targets. */
  id: ComputedRef<string>;
  /** ID of the rendered label element, for `aria-labelledby` on group/custom controls. */
  labelId: ComputedRef<string>;
  /** Space-separated description IDs (error, valid, hint), or undefined if none are rendered. */
  describedBy: ComputedRef<string | undefined>;
  /** True when the field has an error, explicit `invalid`, or an over-limit character counter. */
  invalid: ComputedRef<boolean>;
  /** True when the field is disabled. */
  disabled: ComputedRef<boolean>;
  /** True when the field is required. */
  required: ComputedRef<boolean>;
  /** Optional registration for a nested control's explicit ID so `<label for>` stays linked. */
  registerControlId: (id: string | undefined) => void;
  /** Optional value reporter so `AeField` can drive its live character counter automatically. */
  reportValue: (value: string | undefined) => void;
}

export const AE_FIELD_KEY: InjectionKey<AeFieldContext> = Symbol("ae-field");

export function useFieldContext(): AeFieldContext | null {
  return inject(AE_FIELD_KEY, null);
}

export interface AeFieldControlOverrides {
  id?: () => string | undefined;
  ariaDescribedby?: () => string | undefined;
  invalid?: () => boolean | undefined;
  disabled?: () => boolean | undefined;
  required?: () => boolean | undefined;
}

export interface AeFieldControlBindings {
  field: AeFieldContext | null;
  id: ComputedRef<string | undefined>;
  labelId: ComputedRef<string | undefined>;
  describedBy: ComputedRef<string | undefined>;
  invalid: ComputedRef<boolean>;
  disabled: ComputedRef<boolean>;
  required: ComputedRef<boolean>;
  ariaInvalid: ComputedRef<"true" | undefined>;
}

/**
 * Resolves accessible field bindings for any form control nested inside `<AeField>`,
 * while allowing explicit props on the control to override inherited field state.
 */
export function useFieldControl(overrides: AeFieldControlOverrides = {}): AeFieldControlBindings {
  const field = useFieldContext();

  if (field && overrides.id) {
    watchEffect(() => {
      field.registerControlId(overrides.id?.());
    });
    onBeforeUnmount(() => {
      field.registerControlId(undefined);
    });
  }

  const id = computed(() => overrides.id?.() ?? field?.id.value);
  const labelId = computed(() => field?.labelId.value);
  const describedBy = computed(() => overrides.ariaDescribedby?.() ?? field?.describedBy.value);
  const invalid = computed(() => overrides.invalid?.() ?? field?.invalid.value ?? false);
  const disabled = computed(() => overrides.disabled?.() ?? field?.disabled.value ?? false);
  const required = computed(() => overrides.required?.() ?? field?.required.value ?? false);
  const ariaInvalid = computed<"true" | undefined>(() => (invalid.value ? "true" : undefined));

  return {
    field,
    id,
    labelId,
    describedBy,
    invalid,
    disabled,
    required,
    ariaInvalid,
  };
}
