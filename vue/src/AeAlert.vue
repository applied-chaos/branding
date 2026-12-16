<script setup lang="ts">
import { computed, ref } from "vue";

export type Tone = "info" | "success" | "warning" | "danger";
const props = withDefaults(defineProps<{ tone?: Tone; title?: string; dismissible?: boolean; assertive?: boolean;
  /** Icon name replacing the tone default, such as "alert-triangle" */
  icon?: string;
  /** Tighter padding for inline notes above tables */
  compact?: boolean;
}>(), { tone: "info" });
const emit = defineEmits<{ dismiss: [] }>();
const icons: Record<Tone, string> = { info: "info-circle", success: "circle-check", warning: "alert-triangle", danger: "alert-circle" };
const hidden = ref(false);
const glyph = computed(() => props.icon ?? icons[props.tone]);
const role = computed(() => (props.tone === "danger" || props.assertive ? "alert" : "status"));
const dismiss = () => { hidden.value = true; emit("dismiss"); };
</script>

<template>
  <div v-if="!hidden" :class="['ae-alert', `ae-alert--${tone}`, { 'ae-alert--stacked': title && $slots.default, 'ae-alert--compact': compact }]" :role="role">
    <i :class="['ae-i', `ae-i-${glyph}`, 'ae-alert__icon']" aria-hidden="true"></i>
    <div class="ae-alert__body"><strong v-if="title">{{ title }}</strong><p v-if="$slots.default"><slot /></p></div>
    <div v-if="$slots.action" class="ae-alert__actions"><slot name="action" /></div>
    <button v-if="dismissible" class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Dismiss" @click="dismiss">
      <i class="ae-i ae-i-x" aria-hidden="true"></i>
    </button>
  </div>
</template>
