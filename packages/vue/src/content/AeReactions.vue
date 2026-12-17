<script setup lang="ts">
import { toggleReactionById, type AeReactionItem } from "@applied-entropy/core/content";
import { ref, watch } from "vue";
import AeIcon from "../AeIcon.vue";

export interface AeReactionsProps {
  items: readonly AeReactionItem[];
}

const props = defineProps<AeReactionsProps>();

const emit = defineEmits<{
  "update:items": [items: AeReactionItem[]];
  toggle: [detail: { id: string; pressed: boolean; count: number }];
}>();

const localItems = ref<AeReactionItem[]>(props.items.map((item) => ({ ...item })));

watch(
  () => props.items,
  (next) => {
    localItems.value = next.map((item) => ({ ...item }));
  },
  { deep: true },
);

function handleToggle(id: string): void {
  const updated = toggleReactionById(localItems.value, id);
  localItems.value = updated;
  emit("update:items", updated);
  const item = updated.find((entry) => entry.id === id);
  if (item) {
    emit("toggle", { id: item.id, pressed: item.pressed, count: item.count });
  }
}
</script>

<template>
  <div class="ae-reactions">
    <button
      v-for="item in localItems"
      :key="item.id"
      class="ae-reaction"
      type="button"
      :aria-pressed="item.pressed ? 'true' : 'false'"
      @click="handleToggle(item.id)"
    >
      <AeIcon v-if="item.icon" :name="item.icon" />
      <span class="ae-visually-hidden">{{ item.label }}</span>
      <span class="ae-reaction__n">{{ item.count }}</span>
    </button>
  </div>
</template>
