<script setup lang="ts">
import AeIcon from "./AeIcon.vue";
import type { AeNavItem } from "./AeNavbar.vue";
import { resolveLinkTarget, useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeSubnavProps {
  items?: AeNavItem[];
  label?: string;
}

withDefaults(defineProps<AeSubnavProps>(), {
  items: () => [],
  label: "Section",
});

const linkComponent = useLinkComponent();

function resolveItem(item: AeNavItem) {
  return resolveLinkTarget(
    linkComponent.value,
    { to: item.to, href: item.href, disabled: item.disabled },
    "a",
  );
}
</script>

<template>
  <nav class="ae-subnav" :aria-label="label">
    <div class="ae-subnav__inner">
      <slot>
        <ul class="ae-subnav__list">
          <li v-for="(item, index) in items" :key="item.id ?? item.label ?? index">
            <component
              :is="resolveItem(item).component"
              v-bind="resolveItem(item).attrs"
              :aria-current="item.current ? 'page' : undefined"
            >
              <AeIcon v-if="item.icon" :name="item.icon" />
              {{ item.label }}
            </component>
          </li>
        </ul>
      </slot>
      <div v-if="$slots.end" class="ae-subnav__end">
        <slot name="end" />
      </div>
    </div>
  </nav>
</template>
