<script setup lang="ts">
import { getAvatarInitials } from "@applied-entropy/core";
import type { AeAvatarWallItem } from "@applied-entropy/core/media";

export interface AeAvatarWallProps {
  items: readonly AeAvatarWallItem[];
  dense?: boolean;
  overflow?: number;
  label?: string;
}

withDefaults(defineProps<AeAvatarWallProps>(), {
  dense: false,
  overflow: undefined,
  label: "People",
});

function resolveInitials(item: AeAvatarWallItem): string {
  return item.initials ?? getAvatarInitials(item.name);
}
</script>

<template>
  <ul class="ae-avatar-wall" :class="{ 'ae-avatar-wall--dense': dense }" :aria-label="label">
    <template v-if="dense">
      <li v-for="(item, idx) in items" :key="`${item.name}-${idx}`">
        <span
          class="ae-avatar"
          :class="{ 'ae-avatar--accent': item.accent }"
          role="img"
          :aria-label="item.name"
        >
          <img v-if="item.src" :src="item.src" alt="" />
          <template v-else>{{ resolveInitials(item) }}</template>
        </span>
      </li>
      <li v-if="overflow && overflow > 0">
        <span class="ae-avatar ae-avatar--more" role="img" :aria-label="`${overflow} more`">
          +{{ overflow }}
        </span>
      </li>
    </template>

    <template v-else>
      <li v-for="(item, idx) in items" :key="`${item.name}-${idx}`" class="ae-avatar-wall__item">
        <span
          class="ae-avatar ae-avatar--lg"
          :class="{ 'ae-avatar--accent': item.accent }"
          aria-hidden="true"
        >
          <img v-if="item.src" :src="item.src" alt="" />
          <template v-else>{{ resolveInitials(item) }}</template>
        </span>
        <span class="ae-avatar-wall__info">
          <span class="ae-avatar-wall__name">{{ item.name }}</span>
          <span v-if="item.role" class="ae-avatar-wall__role">{{ item.role }}</span>
        </span>
      </li>
    </template>
  </ul>
</template>
