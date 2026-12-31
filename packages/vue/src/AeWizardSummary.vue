<script lang="ts">
import type { AeDescriptionItem } from "./AeDescriptionList.vue";

export interface AeWizardSummaryGroup {
  id: string;
  title: string;
  items: readonly AeDescriptionItem[];
}

export interface AeWizardSummaryProps<G extends AeWizardSummaryGroup = AeWizardSummaryGroup> {
  groups: readonly G[];
  emptyText?: string;
}
</script>

<script setup lang="ts" generic="G extends AeWizardSummaryGroup">
withDefaults(defineProps<AeWizardSummaryProps<G>>(), {
  emptyText: "Not set",
});
</script>

<template>
  <div class="ae-wizard__summary">
    <section v-for="group in groups" :key="group.id" class="ae-wizard__group">
      <div class="ae-wizard__group-head">
        <h3>{{ group.title }}</h3>
        <slot name="actions" :group="group" />
      </div>
      <dl>
        <div v-for="item in group.items" :key="item.key ?? item.term">
          <dt>{{ item.term }}</dt>
          <dd :data-empty="item.description ? undefined : ''">
            {{ item.description || emptyText }}
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>
