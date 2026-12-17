<script setup lang="ts">
import { formatMediaTime, selectTrackInQueue, type AeTrackItem } from "@applied-entropy/core/media";

export interface AeTrackListProps {
  tracks: readonly AeTrackItem[];
  label?: string;
}

const props = withDefaults(defineProps<AeTrackListProps>(), {
  label: "Track list",
});

const activeIndex = defineModel<number>("activeIndex", { default: -1 });
const paused = defineModel<boolean>("paused", { default: false });

const emit = defineEmits<{
  select: [index: number, track: AeTrackItem];
}>();

function formatTrackDuration(duration: number | string | undefined): string {
  if (typeof duration === "number") {
    return formatMediaTime(duration);
  }
  return duration ?? "";
}

function handleSelect(index: number): void {
  const next = selectTrackInQueue(
    { activeIndex: activeIndex.value, paused: paused.value },
    index,
    props.tracks.length,
  );
  activeIndex.value = next.activeIndex;
  paused.value = next.paused;
  const track = props.tracks[next.activeIndex];
  if (track) {
    emit("select", next.activeIndex, track);
  }
}
</script>

<template>
  <ol class="ae-tracklist" :data-paused="paused ? '' : undefined" :aria-label="label">
    <li
      v-for="(track, idx) in tracks"
      :key="track.id"
      class="ae-tracklist__item"
      :aria-current="idx === activeIndex ? 'true' : undefined"
    >
      <button
        class="ae-tracklist__row"
        :class="{ 'ae-tracklist__row--no-art': !track.artwork }"
        type="button"
        @click="handleSelect(idx)"
      >
        <span class="ae-tracklist__index" aria-hidden="true">
          <span class="ae-tracklist__bars"><i /><i /><i /></span>
        </span>
        <img v-if="track.artwork" class="ae-tracklist__art" :src="track.artwork" alt="" />
        <span class="ae-tracklist__text">
          <span class="ae-tracklist__title">{{ track.title }}</span>
          <span v-if="track.artist" class="ae-tracklist__artist">{{ track.artist }}</span>
        </span>
        <span v-if="track.duration !== undefined" class="ae-tracklist__time">
          {{ formatTrackDuration(track.duration) }}
        </span>
      </button>
    </li>
  </ol>
</template>
