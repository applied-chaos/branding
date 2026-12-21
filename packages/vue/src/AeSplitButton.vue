<script setup lang="ts">
import type { AeButtonVariant, AeIconName, AeSize } from "@applied-entropy/core";
import AeButton from "./AeButton.vue";

export interface AeSplitButtonProps {
  label?: string;
  menuLabel: string;
  variant?: AeButtonVariant;
  size?: AeSize;
  icon?: AeIconName;
  triggerIcon?: AeIconName;
  disabled?: boolean;
  busy?: boolean;
  menuOpen?: boolean;
  popoverTarget?: string;
}

withDefaults(defineProps<AeSplitButtonProps>(), {
  label: undefined,
  variant: "primary",
  size: "md",
  icon: undefined,
  triggerIcon: "chevron-down",
  disabled: false,
  busy: false,
  menuOpen: false,
  popoverTarget: undefined,
});

const emit = defineEmits<{
  action: [event: MouseEvent];
  toggle: [event: MouseEvent];
}>();
</script>

<template>
  <div class="ae-split-btn">
    <AeButton
      :variant="variant"
      :size="size"
      :icon="icon"
      :disabled="disabled"
      :busy="busy"
      @click="emit('action', $event)"
    >
      <template v-if="$slots.icon" #icon>
        <slot name="icon" />
      </template>
      <slot>{{ label }}</slot>
    </AeButton>

    <slot
      name="trigger"
      :variant="variant"
      :size="size"
      :disabled="disabled || busy"
      :menu-label="menuLabel"
      :menu-open="menuOpen"
      :popover-target="popoverTarget"
    >
      <AeButton
        :variant="variant"
        :size="size"
        :icon="triggerIcon"
        icon-only
        :disabled="disabled || busy"
        :aria-label="menuLabel"
        aria-haspopup="menu"
        :aria-expanded="String(menuOpen)"
        :popovertarget="popoverTarget"
        data-ae-vue
        @click="emit('toggle', $event)"
      />
    </slot>

    <slot name="menu" />
  </div>
</template>
