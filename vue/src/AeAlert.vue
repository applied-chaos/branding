<script setup lang="ts">
import { computed, ref } from "vue";

export type Tone = "info" | "success" | "warning" | "danger";
const props = withDefaults(defineProps<{ tone?: Tone; title?: string; dismissible?: boolean }>(), { tone: "info" });
const emit = defineEmits<{ dismiss: [] }>();
const icons: Record<Tone, string> = { info: "info-circle", success: "circle-check", warning: "alert-triangle", danger: "alert-circle" };
const hidden = ref(false);
const icon = computed(() => icons[props.tone]);
const dismiss = () => { hidden.value = true; emit("dismiss"); };
</script>

<template>
  <div v-if="!hidden" :class="['ae-alert', `ae-alert--${tone}`]" role="status">
    <i :class="['ae-i', `ae-i-${icon}`, 'ae-alert__icon']" aria-hidden="true"></i>
    <div class="ae-alert__body"><strong v-if="title">{{ title }}</strong><p><slot /></p></div>
    <slot name="action" />
    <button v-if="dismissible" class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Dismiss" @click="dismiss">
      <i class="ae-i ae-i-x" aria-hidden="true"></i>
    </button>
  </div>
</template>
