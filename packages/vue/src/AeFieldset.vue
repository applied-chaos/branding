<script setup lang="ts">
import { computed, useId, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";

export interface AeFieldsetProps {
  legend?: string;
  hideLegend?: boolean;
  /** No fieldset styling, for a layout such as a wizard's that styles its own. */
  plain?: boolean;
  boxed?: boolean;
  disabled?: boolean;
  help?: string;
  error?: string;
}

const props = withDefaults(defineProps<AeFieldsetProps>(), {
  legend: undefined,
  boxed: false,
  hideLegend: false,
  plain: false,
  disabled: false,
  help: undefined,
  error: undefined,
});

const slots = useSlots();
const uid = useId();
const helpId = computed(() => `ae-fieldset-${uid}-help`);
const errorId = computed(() => `ae-fieldset-${uid}-error`);

const hasLegend = computed(() => Boolean(props.legend) || Boolean(slots.legend));
const hasHelp = computed(() => Boolean(props.help) || Boolean(slots.help));
const hasError = computed(() => Boolean(props.error) || Boolean(slots.error));

const classes = computed(() =>
  props.plain ? undefined : ["ae-fieldset", props.boxed ? "ae-fieldset--boxed" : undefined],
);
</script>

<template>
  <fieldset :class="classes" :disabled="disabled || undefined">
    <legend
      v-if="hasLegend"
      :class="[plain ? undefined : 'ae-legend', { 'ae-visually-hidden': hideLegend }]"
    >
      <slot name="legend">{{ legend }}</slot>
    </legend>
    <p v-if="hasHelp" :id="helpId" class="ae-help">
      <slot name="help">{{ help }}</slot>
    </p>
    <slot />
    <p v-if="hasError" :id="errorId" class="ae-error" role="alert">
      <AeIcon name="alert-circle" />
      <slot name="error">{{ error }}</slot>
    </p>
  </fieldset>
</template>
