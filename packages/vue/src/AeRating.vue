<script setup lang="ts">
import { clampRating, formatRatingLabel, type AeSize } from "@applied-entropy/core";
import { computed, useAttrs, useId, useTemplateRef } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeRatingProps {
  id?: string;
  max?: number;
  size?: AeSize;
  name?: string;
  label?: string;
  singularLabel?: string;
  pluralLabel?: string;
  allowClear?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeRatingProps>(), {
  id: undefined,
  max: 5,
  size: "md",
  name: undefined,
  label: "Rating",
  singularLabel: "star",
  pluralLabel: "stars",
  allowClear: false,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<number>({ default: 0 });
const attrs = useAttrs();
const uid = useId();
const radioRefs = useTemplateRef<HTMLInputElement[]>("radios");

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const groupName = computed(() => props.name ?? `ae-rating-${uid}`);
const stars = computed(() =>
  Array.from({ length: Math.max(1, Math.floor(props.max)) }, (_, i) => i + 1),
);

const rootClasses = computed(() => [
  "ae-rating",
  props.size !== "md" ? `ae-rating--${props.size}` : undefined,
]);

function selectStar(value: number): void {
  if (control.disabled.value) {
    return;
  }
  model.value = clampRating(value, props.max);
}

function onClickStar(value: number): void {
  if (control.disabled.value) {
    return;
  }
  if (props.allowClear && model.value === value) {
    model.value = 0;
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  if (event.key === "Home") {
    event.preventDefault();
    selectStar(1);
    radioRefs.value?.[0]?.focus();
  } else if (event.key === "End") {
    event.preventDefault();
    selectStar(stars.value.length);
    radioRefs.value?.[stars.value.length - 1]?.focus();
  }
}
</script>

<template>
  <div
    data-ae-vue
    :class="rootClasses"
    role="radiogroup"
    :aria-labelledby="control.labelId.value"
    :aria-label="control.labelId.value ? undefined : label"
    :aria-describedby="control.describedBy.value"
    :aria-invalid="control.ariaInvalid.value"
    @keydown="onKeydown"
  >
    <label v-for="star in stars" :key="star">
      <input
        :id="star === 1 ? control.id.value : undefined"
        ref="radios"
        type="radio"
        :name="groupName"
        :value="star"
        :checked="model === star"
        :disabled="control.disabled.value || undefined"
        :required="(control.required.value && star === 1) || undefined"
        :aria-label="formatRatingLabel(star, singularLabel, pluralLabel)"
        @change="selectStar(star)"
        @click="onClickStar(star)"
      />
    </label>
  </div>
</template>
