<script setup lang="ts">
import { onMounted, useId, useTemplateRef, watch } from "vue";

withDefaults(defineProps<{ title: string; description?: string; size?: "sm" | "md" | "lg" | "xl"; lightDismiss?: boolean }>(), { size: "md", lightDismiss: true });
const open = defineModel<boolean>({ default: false });
const dlg = useTemplateRef<HTMLDialogElement>("dlg");
const uid = useId();

const sync = (on: boolean) => {
  const d = dlg.value;
  if (!d || d.open === on) return;
  if (on) d.showModal(); else d.close();
};
watch(open, sync);
onMounted(() => sync(open.value));
// A click on the dialog element itself is a backdrop click.
const backdrop = (e: MouseEvent, light: boolean) => { if (light && e.target === dlg.value) dlg.value?.close(); };
</script>

<template>
  <dialog
    ref="dlg" :class="['ae-modal', size === 'md' ? '' : `ae-modal--${size}`]" :aria-labelledby="`${uid}-t`"
    @close="open = false" @click="backdrop($event, lightDismiss)"
  >
    <div class="ae-modal__header">
      <div class="ae-modal__heading">
        <h2 :id="`${uid}-t`" class="ae-modal__title">{{ title }}</h2>
        <p v-if="description" class="ae-modal__desc">{{ description }}</p>
      </div>
      <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close" @click="open = false">
        <i class="ae-i ae-i-x" aria-hidden="true"></i>
      </button>
    </div>
    <div class="ae-modal__body"><slot /></div>
    <div v-if="$slots.footer" class="ae-modal__footer"><slot name="footer" /></div>
  </dialog>
</template>
