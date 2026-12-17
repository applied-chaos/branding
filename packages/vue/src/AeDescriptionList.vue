<script setup lang="ts">
export interface AeDescriptionItem {
  term: string;
  description?: string;
  key?: string;
}

export interface AeDescriptionListProps {
  items?: readonly AeDescriptionItem[];
  cols?: boolean;
  termWidth?: string;
}

defineProps<AeDescriptionListProps>();
</script>

<template>
  <dl
    class="ae-dl"
    :class="{ 'ae-dl--cols': cols }"
    :style="termWidth ? { '--ae-dl-term': termWidth } : undefined"
  >
    <template v-if="items">
      <div v-for="(item, index) in items" :key="item.key ?? `${item.term}-${index}`">
        <dt>
          <slot name="term" :item="item" :index="index">{{ item.term }}</slot>
        </dt>
        <dd>
          <slot
            v-if="item.key && $slots[`description-${item.key}`]"
            :name="`description-${item.key}`"
            :item="item"
            :index="index"
          />
          <slot v-else name="description" :item="item" :index="index">{{ item.description }}</slot>
        </dd>
      </div>
    </template>
    <slot v-else />
  </dl>
</template>
