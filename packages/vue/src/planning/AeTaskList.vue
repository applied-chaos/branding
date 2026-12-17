<script setup lang="ts">
import {
  computeTaskListSummary,
  computeTaskProgress,
  toggleTaskInGroups,
  toggleTaskItem,
  type AeTaskGroup,
  type AeTaskItem,
} from "@applied-entropy/core/planning";
import { computed } from "vue";
import AeTaskItemNode from "./AeTaskItemNode.vue";

export interface AeTaskListProps {
  title?: string;
  label?: string;
  showProgress?: boolean;
  headingTag?: "h2" | "h3" | "h4";
  groupHeadingTag?: "h3" | "h4" | "h5";
}

withDefaults(defineProps<AeTaskListProps>(), {
  title: undefined,
  label: "Task list",
  showProgress: true,
  headingTag: "h3",
  groupHeadingTag: "h4",
});

const items = defineModel<AeTaskItem[]>("items");
const groups = defineModel<AeTaskGroup[]>("groups");

const emit = defineEmits<{
  toggle: [payload: { id: string; completed: boolean }];
}>();

const isGrouped = computed(() => Array.isArray(groups.value) && groups.value.length > 0);

const summary = computed(() => {
  if (isGrouped.value && groups.value) {
    return computeTaskListSummary(groups.value);
  }
  const progress = computeTaskProgress(items.value ?? []);
  return { overall: progress, byGroup: {} };
});

function handleToggle(payload: { id: string; completed: boolean }): void {
  if (isGrouped.value && groups.value) {
    groups.value = toggleTaskInGroups(groups.value, payload.id, payload.completed);
  } else if (items.value) {
    items.value = toggleTaskItem(items.value, payload.id, payload.completed);
  }
  emit("toggle", payload);
}
</script>

<template>
  <div class="ae-tasks" :aria-label="title ? undefined : label">
    <div v-if="title || showProgress" class="ae-tasks__header">
      <component :is="headingTag" v-if="title" class="ae-tasks__heading">{{ title }}</component>
      <span v-if="showProgress" class="ae-tasks__progress" aria-live="polite">{{
        `${summary.overall.completed} / ${summary.overall.total} done`
      }}</span>
    </div>

    <template v-if="isGrouped && groups">
      <section
        v-for="group in groups"
        :key="group.id"
        class="ae-tasks__group"
        role="group"
        :data-group="group.id"
        :aria-label="group.title"
      >
        <div class="ae-tasks__group-head">
          <component :is="groupHeadingTag" class="ae-tasks__group-title">{{
            group.title
          }}</component>
          <span class="ae-tasks__group-count">{{
            `${summary.byGroup[group.id]?.completed ?? 0} / ${summary.byGroup[group.id]?.total ?? 0}`
          }}</span>
        </div>
        <ul class="ae-tasks__list">
          <AeTaskItemNode
            v-for="item in group.items"
            :key="item.id"
            :item="item"
            @toggle="handleToggle"
          />
        </ul>
      </section>
    </template>

    <ul v-else class="ae-tasks__list">
      <AeTaskItemNode
        v-for="item in items ?? []"
        :key="item.id"
        :item="item"
        @toggle="handleToggle"
      />
    </ul>
  </div>
</template>
