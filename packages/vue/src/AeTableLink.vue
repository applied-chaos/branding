<script setup lang="ts">
import { computed } from "vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeTableLinkProps {
  to?: AeLinkLocation;
  href?: string;
}

const props = withDefaults(defineProps<AeTableLinkProps>(), {
  to: undefined,
  href: undefined,
});

const linkComponent = useLinkComponent();

const resolved = computed(() =>
  props.to === undefined && props.href === undefined
    ? { component: "button", attrs: { type: "button" } }
    : resolveLinkTarget(
        linkComponent.value,
        {
          ...(props.to !== undefined ? { to: props.to } : {}),
          ...(props.href !== undefined ? { href: props.href } : {}),
        },
        "a",
      ),
);
</script>

<template>
  <component :is="resolved.component" class="ae-table__link" v-bind="resolved.attrs">
    <slot />
  </component>
</template>
