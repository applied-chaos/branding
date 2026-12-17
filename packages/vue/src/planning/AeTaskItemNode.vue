<script setup lang="ts">
import {
  AE_TASK_PRIORITY_LABELS,
  AE_TASK_PRIORITY_TONES,
  type AeTaskItem,
} from "@applied-entropy/core/planning";

export interface AeTaskItemNodeProps {
  item: AeTaskItem;
}

defineProps<AeTaskItemNodeProps>();

const emit = defineEmits<{
  toggle: [payload: { id: string; completed: boolean }];
}>();

function onCheckboxChange(id: string, event: Event): void {
  const input = event.target as HTMLInputElement;
  emit("toggle", { id, completed: input.checked });
}

function badgeToneClass(priority: NonNullable<AeTaskItem["priority"]>): string {
  const tone = AE_TASK_PRIORITY_TONES[priority];
  return tone === "neutral" ? "ae-badge ae-badge--dot" : `ae-badge ae-badge--dot ae-badge--${tone}`;
}
</script>

<template>
  <li class="ae-tasks__item" :data-task="item.id" :data-completed="String(Boolean(item.completed))">
    <div class="ae-tasks__row">
      <label class="ae-check">
        <input
          type="checkbox"
          :checked="Boolean(item.completed)"
          @change="onCheckboxChange(item.id, $event)"
        />
        <span class="ae-tasks__title">{{ item.title }}</span>
      </label>
      <span v-if="item.priority || item.due || item.assignee" class="ae-tasks__meta">
        <span v-if="item.priority" :class="badgeToneClass(item.priority)">{{
          AE_TASK_PRIORITY_LABELS[item.priority]
        }}</span>
        <time v-if="item.due" class="ae-tasks__due" :data-late="item.late ? '' : undefined">{{
          item.due
        }}</time>
        <span v-if="item.assignee" class="ae-avatar ae-avatar--xs">{{ item.assignee }}</span>
      </span>
    </div>
    <ul v-if="item.children && item.children.length > 0" class="ae-tasks__sublist">
      <AeTaskItemNode
        v-for="child in item.children"
        :key="child.id"
        :item="child"
        @toggle="emit('toggle', $event)"
      />
    </ul>
  </li>
</template>
