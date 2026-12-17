<script setup lang="ts">
import {
  clampMediaIndex,
  computeSeekProgress,
  computeSeekTime,
  formatMediaTime,
  parseMediaTime,
  stepMediaIndex,
  type AeTrackItem,
} from "@applied-entropy/core/media";
import { computed, ref, useTemplateRef, watch } from "vue";
import AeIcon from "../AeIcon.vue";

export interface AeAudioPlayerProps {
  title?: string;
  artist?: string;
  artwork?: string;
  src?: string;
  duration?: number | string;
  tracks?: readonly AeTrackItem[];
  label?: string;
}

const props = withDefaults(defineProps<AeAudioPlayerProps>(), {
  title: undefined,
  artist: undefined,
  artwork: undefined,
  src: undefined,
  duration: 0,
  tracks: undefined,
  label: "Audio player",
});

const playing = defineModel<boolean>("playing", { default: false });
const muted = defineModel<boolean>("muted", { default: false });
const currentTime = defineModel<number>("currentTime", { default: 0 });
const activeTrackIndex = defineModel<number>("activeTrackIndex", { default: 0 });

const emit = defineEmits<{
  seek: [seconds: number];
  ended: [];
  trackChange: [index: number, track: AeTrackItem];
}>();

const audioRef = useTemplateRef<HTMLAudioElement>("audioEl");
const mediaDuration = ref(0);

const hasTracks = computed(() => Boolean(props.tracks && props.tracks.length > 0));
const clampedTrackIndex = computed(() =>
  props.tracks && props.tracks.length > 0
    ? clampMediaIndex(activeTrackIndex.value, props.tracks.length)
    : -1,
);
const activeTrack = computed(() =>
  clampedTrackIndex.value >= 0 ? props.tracks?.[clampedTrackIndex.value] : undefined,
);

const resolvedTitle = computed(() => activeTrack.value?.title ?? props.title);
const resolvedArtist = computed(() => activeTrack.value?.artist ?? props.artist);
const resolvedArtwork = computed(() => activeTrack.value?.artwork ?? props.artwork);
const resolvedSrc = computed(() => activeTrack.value?.src ?? props.src);

const resolvedDuration = computed(() => {
  if (mediaDuration.value > 0) {
    return mediaDuration.value;
  }
  const fromTrack = parseMediaTime(activeTrack.value?.duration);
  if (fromTrack > 0) {
    return fromTrack;
  }
  return parseMediaTime(props.duration);
});

const seekPercent = computed(() =>
  Math.round(computeSeekProgress(currentTime.value, resolvedDuration.value)),
);
const formattedCurrent = computed(() => formatMediaTime(currentTime.value));
const formattedDuration = computed(() => formatMediaTime(resolvedDuration.value));

const showTrackNav = computed(() => Boolean(props.tracks && props.tracks.length > 1));
const prevDisabled = computed(() => !showTrackNav.value || clampedTrackIndex.value <= 0);
const nextDisabled = computed(
  () => !showTrackNav.value || clampedTrackIndex.value >= (props.tracks?.length ?? 0) - 1,
);

function syncAudioPlayback(nextPlaying: boolean): void {
  const audio = audioRef.value;
  if (!audio) {
    return;
  }
  if (nextPlaying && resolvedSrc.value) {
    void audio.play().catch(() => {
      // Ignore headless/autoplay errors so UI state stays deterministic without audio output.
    });
  } else {
    audio.pause();
  }
}

function play(): void {
  playing.value = true;
}

function pause(): void {
  playing.value = false;
}

function toggle(): void {
  playing.value = !playing.value;
}

function seek(seconds: number): void {
  const max = resolvedDuration.value;
  const clamped = Math.max(0, max > 0 ? Math.min(seconds, max) : seconds);
  currentTime.value = clamped;
  const audio = audioRef.value;
  if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime = clamped;
  }
  emit("seek", clamped);
}

function toggleMute(): void {
  muted.value = !muted.value;
}

function stepTrack(delta: number): void {
  if (!props.tracks || props.tracks.length === 0) {
    return;
  }
  const nextIndex = stepMediaIndex(clampedTrackIndex.value, delta, props.tracks.length);
  if (nextIndex !== clampedTrackIndex.value) {
    activeTrackIndex.value = nextIndex;
    currentTime.value = 0;
    const track = props.tracks[nextIndex];
    if (track) {
      emit("trackChange", nextIndex, track);
    }
  }
}

function handleSeekInput(event: Event): void {
  const input = event.target as HTMLInputElement;
  const seconds = computeSeekTime(Number(input.value), resolvedDuration.value, true);
  seek(seconds);
}

function handleLoadedMetadata(): void {
  const audio = audioRef.value;
  if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
    mediaDuration.value = audio.duration;
  }
}

function handleTimeUpdate(): void {
  const audio = audioRef.value;
  if (audio) {
    currentTime.value = audio.currentTime;
  }
}

function handleEnded(): void {
  playing.value = false;
  emit("ended");
}

watch(playing, (nextPlaying) => {
  syncAudioPlayback(nextPlaying);
});

watch(muted, (nextMuted) => {
  const audio = audioRef.value;
  if (audio) {
    audio.muted = nextMuted;
  }
});

watch(resolvedSrc, () => {
  mediaDuration.value = 0;
  currentTime.value = 0;
});

defineExpose({
  play,
  pause,
  toggle,
  seek,
  toggleMute,
  nextTrack: () => stepTrack(1),
  prevTrack: () => stepTrack(-1),
});
</script>

<template>
  <div
    class="ae-audio"
    role="group"
    :aria-label="label"
    :data-playing="playing ? '' : undefined"
    :data-muted="muted ? '' : undefined"
  >
    <audio
      v-if="resolvedSrc"
      ref="audioEl"
      :src="resolvedSrc"
      :muted="muted"
      preload="metadata"
      @loadedmetadata="handleLoadedMetadata"
      @timeupdate="handleTimeUpdate"
      @ended="handleEnded"
    />

    <div v-if="resolvedArtwork || resolvedTitle || resolvedArtist" class="ae-audio__header">
      <img v-if="resolvedArtwork" class="ae-audio__art" :src="resolvedArtwork" alt="" />
      <div class="ae-audio__meta">
        <p v-if="resolvedTitle" class="ae-audio__title">{{ resolvedTitle }}</p>
        <p v-if="resolvedArtist" class="ae-audio__artist">{{ resolvedArtist }}</p>
      </div>
    </div>

    <div class="ae-audio__controls">
      <button
        v-if="showTrackNav && hasTracks"
        class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm"
        type="button"
        data-ae-audio-prev
        aria-label="Previous track"
        :disabled="prevDisabled"
        @click="stepTrack(-1)"
      >
        <AeIcon name="player-track-prev" />
      </button>

      <button
        class="ae-btn ae-btn--icon ae-btn--sm"
        type="button"
        data-ae-audio-play
        :aria-label="playing ? 'Pause' : 'Play'"
        :aria-pressed="playing ? 'true' : 'false'"
        @click="toggle"
      >
        <AeIcon :name="playing ? 'player-pause' : 'player-play'" />
      </button>

      <button
        v-if="showTrackNav && hasTracks"
        class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm"
        type="button"
        data-ae-audio-next
        aria-label="Next track"
        :disabled="nextDisabled"
        @click="stepTrack(1)"
      >
        <AeIcon name="player-track-next" />
      </button>

      <div class="ae-audio__timeline">
        <span class="ae-audio__time" data-ae-audio-current>{{ formattedCurrent }}</span>
        <input
          class="ae-audio__seek"
          type="range"
          min="0"
          max="100"
          step="1"
          :value="seekPercent"
          aria-label="Seek"
          :aria-valuetext="formattedCurrent"
          data-ae-audio-seek
          @input="handleSeekInput"
        />
        <span class="ae-audio__time ae-audio__time--end" data-ae-audio-duration>{{
          formattedDuration
        }}</span>
      </div>

      <button
        class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm"
        type="button"
        data-ae-audio-mute
        :aria-label="muted ? 'Unmute' : 'Mute'"
        :aria-pressed="muted ? 'true' : 'false'"
        @click="toggleMute"
      >
        <AeIcon :name="muted ? 'volume-3' : 'volume'" />
      </button>
    </div>
  </div>
</template>
