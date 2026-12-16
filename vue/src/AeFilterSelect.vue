<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from "vue";

export interface FilterOption { value: string; label: string; group?: string; meta?: string }
const props = withDefaults(defineProps<{ label: string; options: FilterOption[]; searchable?: boolean; anyLabel?: string }>(), { searchable: undefined });
const model = defineModel<string[]>({ default: () => [] });
const uid = useId();
const pop = useTemplateRef<HTMLElement>("pop");
const query = ref("");

const showSearch = computed(() => props.searchable ?? props.options.length > 8);
const chosen = computed(() => new Set(model.value));
const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.options;
  return props.options.filter(o => `${o.label} ${o.group ?? ""}`.toLowerCase().includes(q));
});
const groups = computed(() => {
  const out = new Map<string, FilterOption[]>();
  for (const o of visible.value) {
    const key = o.group ?? "";
    out.set(key, [...(out.get(key) ?? []), o]);
  }
  return [...out].map(([name, options]) => ({ name, options }));
});
const summary = computed(() => {
  if (model.value.length === 0) return props.anyLabel ?? "Any";
  const first = props.options.find(o => o.value === model.value[0])?.label ?? model.value[0];
  return model.value.length === 1 ? first : "";
});

function commit(next: Set<string>) {
  const known = new Set(props.options.map(o => o.value));
  model.value = [
    ...props.options.filter(o => next.has(o.value)).map(o => o.value),
    ...[...next].filter(v => !known.has(v)),
  ];
}
function toggle(value: string, on: boolean) {
  const next = new Set(chosen.value);
  if (on) next.add(value);
  else next.delete(value);
  commit(next);
}
function toggleGroup(options: FilterOption[], on: boolean) {
  const next = new Set(chosen.value);
  for (const o of options) {
    if (on) next.add(o.value);
    else next.delete(o.value);
  }
  commit(next);
}
const picked = (options: FilterOption[]) => options.filter(o => chosen.value.has(o.value)).length;

function onToggle(e: Event) {
  if ((e as ToggleEvent).newState !== "open") {
    query.value = "";
    return;
  }
  pop.value?.querySelector<HTMLElement>("input")?.focus();
}
</script>

<template>
  <div class="ae-filter-select">
    <button
      class="ae-btn ae-btn--ghost ae-filter-select__trigger" type="button" :popovertarget="uid" aria-haspopup="dialog"
      :aria-label="model.length > 1 ? `${label}, ${model.length} selected` : undefined"
    >
      <span class="ae-filter-select__label">{{ label }}</span>
      <span v-if="summary" class="ae-filter-select__value">{{ summary }}</span>
      <span v-else class="ae-badge ae-badge--count ae-badge--accent">{{ model.length }}</span>
      <i class="ae-i ae-i-chevron-down" aria-hidden="true"></i>
    </button>
    <div :id="uid" ref="pop" class="ae-popover ae-filter-select__popover" popover role="dialog" :aria-label="`Filter by ${label.toLowerCase()}`" @toggle="onToggle">
      <div v-if="showSearch" class="ae-input-group ae-filter-select__search">
        <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
        <input v-model="query" class="ae-input" type="search" :aria-label="`Search ${label.toLowerCase()}`" placeholder="Search" autocomplete="off" />
      </div>
      <div class="ae-filter-select__list">
        <div v-for="g in groups" :key="g.name" class="ae-filter-select__group" role="group" :aria-label="g.name || undefined">
          <label v-if="g.name" class="ae-check ae-filter-select__heading">
            <input
              v-if="g.options.length > 1" class="ae-filter-select__all" type="checkbox" :aria-label="`All ${g.name}`"
              :checked="picked(g.options) === g.options.length" :indeterminate="picked(g.options) > 0 && picked(g.options) < g.options.length"
              @change="toggleGroup(g.options, ($event.target as HTMLInputElement).checked)"
            />
            <span>{{ g.name }}</span>
          </label>
          <label v-for="o in g.options" :key="o.value" :class="['ae-check', 'ae-filter-select__option', { 'ae-filter-select__option--grouped': g.name }]">
            <input type="checkbox" :value="o.value" :checked="chosen.has(o.value)" @change="toggle(o.value, ($event.target as HTMLInputElement).checked)" />
            <span class="ae-truncate" :title="o.label">{{ o.label }}</span>
            <span v-if="o.meta" class="ae-filter-select__meta">{{ o.meta }}</span>
          </label>
        </div>
        <p v-if="!groups.length" class="ae-filter-select__empty">No matches</p>
      </div>
      <div class="ae-filter-select__footer">
        <span class="ae-filter-select__count" aria-live="polite">{{ model.length }} selected</span>
        <button class="ae-btn ae-btn--quiet ae-btn--sm ae-filter-select__clear" type="button" :disabled="!model.length" @click="model = []">Clear</button>
      </div>
    </div>
  </div>
</template>
