<script setup lang="ts">
import { computed, useSlots } from "vue";
import AeAvatar from "../AeAvatar.vue";

export interface AeQuoteProps {
  quote?: string;
  author?: string;
  source?: string;
  avatarName?: string;
  avatarInitials?: string;
  avatarSrc?: string;
  badge?: string;
}

const props = withDefaults(defineProps<AeQuoteProps>(), {
  quote: undefined,
  author: undefined,
  source: undefined,
  avatarName: undefined,
  avatarInitials: undefined,
  avatarSrc: undefined,
  badge: undefined,
});

const slots = useSlots();

const showAvatar = computed(() =>
  Boolean(props.avatarSrc || props.avatarInitials || props.avatarName),
);
const showCite = computed(() => Boolean(props.author || props.source || slots.cite));
</script>

<template>
  <figure class="ae-quote">
    <blockquote class="ae-quote__text">
      <slot>
        <p v-if="quote">{{ quote }}</p>
      </slot>
    </blockquote>
    <figcaption v-if="showCite" class="ae-quote__cite">
      <slot name="cite">
        <AeAvatar
          v-if="showAvatar"
          size="sm"
          :name="avatarName ?? author"
          :initials="avatarInitials"
          :src="avatarSrc"
          aria-hidden="true"
        />
        <span>
          <b v-if="author">{{ author }}</b>
          <template v-if="source">{{ source }}</template>
          <span v-if="badge" class="ae-badge" style="margin-inline-start: 6px">{{ badge }}</span>
        </span>
      </slot>
    </figcaption>
  </figure>
</template>
