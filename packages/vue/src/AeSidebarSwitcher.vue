<script setup lang="ts">
import AeIcon from "./AeIcon.vue";

export interface AeSidebarSwitcherProps {
  product: string;
  context?: string;
  logo?: string;
  /** Read out after the names, such as "switch account". */
  actionLabel?: string;
}

withDefaults(defineProps<AeSidebarSwitcherProps>(), {
  context: undefined,
  logo: undefined,
  actionLabel: undefined,
});
</script>

<template>
  <button class="ae-sidebar__switcher" type="button">
    <img v-if="logo" :src="logo" alt="" width="32" height="32" />
    <span class="ae-sidebar__product">
      <span class="ae-sidebar__product-name">{{ product }}</span>
      <template v-if="context">
        <span class="ae-visually-hidden">, </span>
        <span class="ae-sidebar__product-context">{{ context }}</span>
      </template>
      <span v-if="actionLabel" class="ae-visually-hidden">, {{ actionLabel }}</span>
    </span>
    <AeIcon name="selector" class="ae-sidebar__chevron" />
  </button>
</template>
