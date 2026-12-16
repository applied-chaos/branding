<script setup lang="ts">
import { onMounted, useId, useTemplateRef, watch } from "vue";

withDefaults(defineProps<{
  title: string; description?: string; size?: "sm" | "md" | "lg" | "xl"; lightDismiss?: boolean;
  /** Icon name for the tile before the heading, such as "trash" */
  icon?: string; tone?: "info" | "warning" | "danger"; alert?: boolean;
  /** Show the close button; off for confirms that must be answered with their buttons */
  closable?: boolean;
}>(), { size: "md", lightDismiss: true, tone: "info", closable: true });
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
    :aria-describedby="description ? `${uid}-d` : undefined" :role="alert ? 'alertdialog' : undefined"
    @close="open = false" @click="backdrop($event, lightDismiss)"
  >
    <div class="ae-modal__header">
      <span v-if="icon" :class="['ae-modal__icon', tone !== 'info' && `ae-modal__icon--${tone}`]">
        <i :class="['ae-i', `ae-i-${icon}`]" aria-hidden="true"></i>
      </span>
      <div class="ae-modal__heading">
        <h2 :id="`${uid}-t`" class="ae-modal__title">{{ title }}</h2>
        <p v-if="description" :id="`${uid}-d`" class="ae-modal__desc">{{ description }}</p>
      </div>
      <button v-if="closable" class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close" @click="open = false">
        <i class="ae-i ae-i-x" aria-hidden="true"></i>
      </button>
    </div>
    <div class="ae-modal__body ae-stack"><slot /></div>
    <div v-if="$slots.footer" class="ae-modal__footer"><slot name="footer" /></div>
  </dialog>
</template>
