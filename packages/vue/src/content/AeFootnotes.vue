<script setup lang="ts">
export interface AeFootnoteItem {
  id: string;
  text: string;
  backHref?: string;
  backLabel?: string;
}

export interface AeFootnotesProps {
  items?: readonly AeFootnoteItem[];
  label?: string;
}

withDefaults(defineProps<AeFootnotesProps>(), {
  items: () => [],
  label: "Footnotes",
});
</script>

<template>
  <aside class="ae-footnotes" :aria-label="label">
    <slot>
      <ol>
        <li v-for="item in items" :id="item.id" :key="item.id">
          {{ item.text }}
          <template v-if="item.backHref">
            {{ " " }}
            <a :href="item.backHref" :aria-label="item.backLabel ?? 'Back to text'">Back</a>
          </template>
        </li>
      </ol>
    </slot>
  </aside>
</template>
