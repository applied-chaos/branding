<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { useSlots } from "vue";
import AeAvatar from "../AeAvatar.vue";
import AeIcon from "../AeIcon.vue";

export interface AeProfileMetaItem {
  label: string;
  icon?: AeIconName;
}

export interface AeProfileHeaderProps {
  name: string;
  handle?: string;
  cover?: boolean;
  avatarName?: string;
  avatarInitials?: string;
  avatarSrc?: string;
  avatarAccent?: boolean;
  meta?: readonly AeProfileMetaItem[];
  headingTag?: "h1" | "h2" | "h3";
}

withDefaults(defineProps<AeProfileHeaderProps>(), {
  handle: undefined,
  cover: false,
  avatarName: undefined,
  avatarInitials: undefined,
  avatarSrc: undefined,
  avatarAccent: false,
  meta: () => [],
  headingTag: "h3",
});

const slots = useSlots();
</script>

<template>
  <header class="ae-profile">
    <div v-if="cover" class="ae-profile__cover" aria-hidden="true" />
    <div class="ae-profile__head">
      <slot name="avatar">
        <AeAvatar
          size="xl"
          :name="avatarName ?? name"
          :initials="avatarInitials"
          :src="avatarSrc"
          :accent="avatarAccent"
        />
      </slot>
      <div class="ae-profile__id">
        <component :is="headingTag" class="ae-profile__name">{{ name }}</component>
        <p v-if="handle" class="ae-profile__handle">{{ handle }}</p>
        <ul v-if="meta.length > 0" class="ae-profile__meta">
          <li v-for="(item, idx) in meta" :key="idx">
            <AeIcon v-if="item.icon" :name="item.icon" size="sm" />
            {{ item.label }}
          </li>
        </ul>
      </div>
      <div v-if="slots.actions" class="ae-profile__actions">
        <slot name="actions" />
      </div>
    </div>
    <slot name="tabs" />
  </header>
</template>
