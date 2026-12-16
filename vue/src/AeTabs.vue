<script setup lang="ts">
import { nextTick, useId } from "vue";

export interface Tab { id: string; label: string; count?: number | string; disabled?: boolean }
const props = defineProps<{ tabs: Tab[]; label: string; vertical?: boolean }>();
const active = defineModel<string>({ required: true });
const uid = useId();
const tabId = (id: string) => `${uid}-t-${id}`;
const panelId = (id: string) => `${uid}-p-${id}`;

async function onKey(e: KeyboardEvent) {
  const enabled = props.tabs.filter(t => !t.disabled);
  const [prev, next] = props.vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  let i = enabled.findIndex(t => t.id === active.value);
  if (e.key === prev) i--;
  else if (e.key === next) i++;
  else if (e.key === "Home") i = 0;
  else if (e.key === "End") i = enabled.length - 1;
  else return;
  e.preventDefault();
  const target = enabled[(i + enabled.length) % enabled.length];
  active.value = target.id;
  await nextTick();
  document.getElementById(tabId(target.id))?.focus();
}
</script>

<template>
  <div :class="['ae-tabs', { 'ae-tabs--vertical': vertical }]">
    <div class="ae-tabs__list" role="tablist" :aria-label="label" :aria-orientation="vertical ? 'vertical' : undefined" @keydown="onKey">
      <button
        v-for="t in tabs" :id="tabId(t.id)" :key="t.id" class="ae-tabs__tab" type="button" role="tab"
        :aria-controls="panelId(t.id)" :aria-selected="active === t.id" :aria-disabled="t.disabled || undefined"
        :tabindex="active === t.id ? 0 : -1" @click="!t.disabled && (active = t.id)"
      >{{ t.label }}<span v-if="t.count !== undefined" class="ae-tabs__count">{{ t.count }}</span></button>
    </div>
    <div
      v-for="t in tabs" :id="panelId(t.id)" :key="t.id" class="ae-tabs__panel" role="tabpanel"
      :aria-labelledby="tabId(t.id)" tabindex="0" :hidden="active !== t.id"
    ><slot :name="t.id" /></div>
  </div>
</template>
