<script setup lang="ts">
import { getAvatarInitials, type AePlacement } from "@applied-entropy/core";
import { computed, useTemplateRef } from "vue";
import AeIcon from "./AeIcon.vue";
import AeMenu, { type AeMenuEntry } from "./AeMenu.vue";

export interface AeUserMenuProps {
  name: string;
  handle?: string;
  avatarSrc?: string;
  initials?: string;
  compact?: boolean;
  items?: readonly AeMenuEntry[];
  label?: string;
  placement?: AePlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  popover?: "auto" | "manual";
}

const props = withDefaults(defineProps<AeUserMenuProps>(), {
  handle: undefined,
  avatarSrc: undefined,
  initials: undefined,
  compact: false,
  items: () => [],
  label: "Account",
  placement: "bottom-end",
  offset: 6,
  margin: 8,
  forceFallback: false,
  popover: "auto",
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  select: [id: string];
  toggleItem: [id: string, checked: boolean];
}>();

const menuRef = useTemplateRef<InstanceType<typeof AeMenu>>("menu");

const resolvedInitials = computed(() => props.initials ?? getAvatarInitials(props.name));

defineExpose({
  open: () => menuRef.value?.open(),
  close: () => menuRef.value?.close(),
  toggle: () => menuRef.value?.toggle(),
});
</script>

<template>
  <AeMenu
    ref="menu"
    v-model:open="open"
    :items="items"
    :label="label"
    :placement="placement"
    :offset="offset"
    :margin="margin"
    :force-fallback="forceFallback"
    :popover="popover"
    @select="emit('select', $event)"
    @toggle-item="(id, checked) => emit('toggleItem', id, checked)"
  >
    <template #trigger="{ attrs }">
      <button
        :class="['ae-usermenu', { 'ae-usermenu--compact': compact }]"
        type="button"
        v-bind="attrs"
      >
        <slot name="avatar">
          <span class="ae-avatar ae-avatar--sm" aria-hidden="true">
            <img v-if="avatarSrc" :src="avatarSrc" alt="" />
            <template v-else>{{ resolvedInitials }}</template>
          </span>
        </slot>
        <span class="ae-usermenu__name">{{ name }}</span>
        <AeIcon name="chevron-down" class="ae-usermenu__chevron" />
      </button>
    </template>

    <template #identity>
      <slot name="identity">
        <div class="ae-usermenu__identity" role="group" :aria-label="`Signed in as ${name}`">
          <slot name="avatar">
            <span class="ae-avatar ae-avatar--sm" aria-hidden="true">
              <img v-if="avatarSrc" :src="avatarSrc" alt="" />
              <template v-else>{{ resolvedInitials }}</template>
            </span>
          </slot>
          <div class="ae-usermenu__text">
            <span class="ae-usermenu__identity-name">{{ name }}</span>
            <span v-if="handle" class="ae-usermenu__handle">{{ handle }}</span>
          </div>
        </div>
      </slot>
    </template>

    <template v-if="$slots.default" #default="{ close }">
      <slot :close="close" />
    </template>
  </AeMenu>
</template>
