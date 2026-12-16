<script setup lang="ts">
import { computed, useId } from "vue";

const props = withDefaults(defineProps<{ min?: number; max?: number; step?: number; small?: boolean; label: string; disabled?: boolean }>(), { step: 1 });
const value = defineModel<number>({ required: true });
const id = useId();
const clamp = (n: number) => Math.min(props.max ?? Infinity, Math.max(props.min ?? -Infinity, n));
const atMin = computed(() => props.disabled || (props.min !== undefined && value.value <= props.min));
const atMax = computed(() => props.disabled || (props.max !== undefined && value.value >= props.max));
const bump = (dir: 1 | -1) => { value.value = clamp(value.value + dir * props.step); };
const onInput = (e: Event) => {
  const n = (e.target as HTMLInputElement).valueAsNumber;
  if (!Number.isNaN(n)) value.value = n;
};
</script>

<template>
  <div :class="['ae-stepper', { 'ae-stepper--sm': small }]">
    <button type="button" :disabled="atMin" aria-label="Decrease" @click="bump(-1)"><i class="ae-i ae-i-minus" aria-hidden="true"></i></button>
    <input :id="id" type="number" :aria-label="label" :min="min" :max="max" :step="step" :value="value" :disabled="disabled" @input="onInput">
    <button type="button" :disabled="atMax" aria-label="Increase" @click="bump(1)"><i class="ae-i ae-i-plus" aria-hidden="true"></i></button>
  </div>
</template>
