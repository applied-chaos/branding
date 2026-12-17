<script setup lang="ts">
import {
  focus,
  idle,
  initTv,
  isBack,
  toast,
  type TvDirection,
  type TvIdleController,
  type TvRuntimeHandle,
} from "@applied-entropy/tv";
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { renderTvSceneSvg } from "../../lib/tvArtwork.js";

const DURATION = 44 * 60 + 12;
const CHAPTERS = [0.18, 0.41, 0.66, 0.9] as const;
const CREDITS = 60;
const SUBTITLES = ["Off", "English", "English (SDH)", "Welsh"] as const;
const AUDIO_TRACKS = ["English 5.1", "English stereo", "Audio description"] as const;

const stageWrap = ref<HTMLElement | null>(null);
const pictureEl = ref<HTMLElement | null>(null);
const scrubThumbEl = ref<HTMLElement | null>(null);
const nextImgEl = ref<HTMLElement | null>(null);
const seekBarEl = ref<HTMLElement | null>(null);
const drawerEl = ref<HTMLElement | null>(null);
const upNextEl = ref<HTMLElement | null>(null);

const pos = ref(12 * 60 + 41);
const playing = ref(true);
const osdVisible = ref(true);
const scrubbing = ref(false);
const drawerOpen = ref(false);
const upNextVisible = ref(false);
const dismissedNext = ref(false);
const nextCountdown = ref(10);
const selectedSub = ref(1);
const selectedAudio = ref(0);

let tvHandle: TvRuntimeHandle | null = null;
let idleCtrl: TvIdleController | null = null;
let releaseDrawer: (() => void) | null = null;
let releaseNext: (() => void) | null = null;
let scrubTimer: ReturnType<typeof setTimeout> | undefined;
let playbackTimer: ReturnType<typeof setInterval> | undefined;
let forceSleep = false;

const progressFraction = computed(() => pos.value / DURATION);
const fillPct = computed(() => `${progressFraction.value * 100}%`);
const bufferPct = computed(() => `${Math.min(100, progressFraction.value * 100 + 9)}%`);
const scrubLeft = computed(
  () => `${Math.min(Math.max(progressFraction.value * 1728, 160), 1568)}px`,
);
const endsAtText = computed(() => {
  const endDate = new Date(Date.now() + (DURATION - pos.value) * 1000);
  return `Ends at ${endDate.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
});

function formatTime(secs: number): string {
  const whole = Math.max(0, Math.floor(secs));
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = String(whole % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function clampPos(value: number): number {
  return Math.min(DURATION, Math.max(0, value));
}

function openDrawer(section: "subs" | "audio"): void {
  if (!drawerEl.value || drawerOpen.value) {
    return;
  }
  drawerOpen.value = true;
  drawerEl.value.inert = false;
  releaseDrawer = focus.trap(drawerEl.value);
  const index = section === "subs" ? selectedSub.value : selectedAudio.value;
  const items = drawerEl.value.querySelectorAll<HTMLElement>(`[data-drawer-group="${section}"]`);
  focus.set(items[index] ?? items[0]);
}

function closeDrawer(): void {
  if (!drawerEl.value || !drawerOpen.value) {
    return;
  }
  drawerOpen.value = false;
  drawerEl.value.inert = true;
  releaseDrawer?.();
  releaseDrawer = null;
}

async function showUpNext(): Promise<void> {
  if (upNextVisible.value || !upNextEl.value) {
    return;
  }
  nextCountdown.value = 10;
  upNextVisible.value = true;
  osdVisible.value = false;
  await nextTick();
  releaseNext = focus.trap(upNextEl.value);
}

function hideUpNext(): void {
  if (!upNextVisible.value) {
    return;
  }
  upNextVisible.value = false;
  releaseNext?.();
  releaseNext = null;
}

function playNextEpisode(): void {
  hideUpNext();
  pos.value = 0;
  dismissedNext.value = false;
  osdVisible.value = true;
  if (stageWrap.value) {
    toast("Playing Episode 5 · Dead Air", stageWrap.value);
  }
}

function jumpToCredits(): void {
  dismissedNext.value = false;
  pos.value = DURATION - CREDITS;
  void showUpNext();
}

function selectSubtitle(idx: number): void {
  selectedSub.value = idx;
  closeDrawer();
}

function selectAudio(idx: number): void {
  selectedAudio.value = idx;
  closeDrawer();
}

function skipBy(delta: number): void {
  pos.value = clampPos(pos.value + delta);
}

function showInfo(): void {
  if (stageWrap.value) {
    toast("Opens info (demo)", stageWrap.value);
  }
}

function handleMove(rawEvent: Event): void {
  const e = rawEvent as CustomEvent<{ dir: TvDirection }>;
  const target = e.target as HTMLElement | null;
  if (e.detail.dir === "down" && target?.closest(".ae-tv-trackbtns")) {
    e.preventDefault();
    const playBtn = stageWrap.value?.querySelector<HTMLElement>("[data-video-play]");
    focus.set(playBtn);
    return;
  }
  if (target !== seekBarEl.value || (e.detail.dir !== "left" && e.detail.dir !== "right")) {
    return;
  }
  e.preventDefault();
  pos.value = clampPos(pos.value + (e.detail.dir === "left" ? -10 : 10));
  scrubbing.value = true;
  clearTimeout(scrubTimer);
  scrubTimer = setTimeout(() => {
    scrubbing.value = false;
  }, 1200);
}

function handleBack(): void {
  if (drawerOpen.value) {
    closeDrawer();
  } else if (upNextVisible.value) {
    hideUpNext();
    dismissedNext.value = true;
  } else if (osdVisible.value) {
    forceSleep = true;
    idleCtrl?.sleep();
    forceSleep = false;
  } else if (stageWrap.value) {
    toast("Leaves the player (demo)", stageWrap.value);
  }
}

onMounted(() => {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  if (pictureEl.value) {
    pictureEl.value.innerHTML = renderTvSceneSvg("vid-p", 0);
  }
  if (scrubThumbEl.value) {
    scrubThumbEl.value.innerHTML = renderTvSceneSvg("vid-t", 120);
  }
  if (nextImgEl.value) {
    nextImgEl.value.innerHTML = renderTvSceneSvg("vid-n", 300);
  }

  tvHandle = initTv(root);
  root.addEventListener("ae-tv:move", handleMove);
  root.addEventListener("ae-tv:back", handleBack);

  idleCtrl = idle(5000, {
    sleep() {
      if ((!playing.value && !forceSleep) || drawerOpen.value || upNextVisible.value) {
        return false;
      }
      osdVisible.value = false;
    },
    wake(e) {
      if (isBack(e)) {
        return false;
      }
      osdVisible.value = true;
    },
  });

  playbackTimer = setInterval(() => {
    if (playing.value && !scrubbing.value) {
      pos.value = clampPos(pos.value + 0.25);
    }
    if (!upNextVisible.value && !dismissedNext.value && pos.value >= DURATION - CREDITS) {
      void showUpNext();
    }
    if (upNextVisible.value) {
      nextCountdown.value = Math.max(0, nextCountdown.value - 0.25);
      if (nextCountdown.value === 0) {
        playNextEpisode();
      }
    }
  }, 250);
});

onBeforeUnmount(() => {
  clearTimeout(scrubTimer);
  clearInterval(playbackTimer);
  idleCtrl?.destroy();
  releaseDrawer?.();
  releaseNext?.();
  const root = stageWrap.value;
  if (root) {
    root.removeEventListener("ae-tv:move", handleMove);
    root.removeEventListener("ae-tv:back", handleBack);
  }
  tvHandle?.destroy();
  tvHandle = null;
});
</script>

<template>
  <section aria-labelledby="ex-tv-video-heading">
    <div class="sc-tv-controls">
      <div>
        <h1 id="ex-tv-video-heading" style="margin-bottom: var(--ae-space-1)">TV video</h1>
        <p class="ae-muted" style="margin: 0">
          Full-bleed player OSD with seek scrubbing, subtitles &amp; audio drawer, and up-next card.
        </p>
      </div>
      <div class="ae-cluster">
        <button
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-tv-drawer-btn
          @click="drawerOpen ? closeDrawer() : openDrawer('subs')"
        >
          {{ drawerOpen ? "Close audio/subs" : "Subtitles & audio" }}
        </button>
        <button
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-tv-credits-btn
          @click="jumpToCredits()"
        >
          Jump to credits
        </button>
      </div>
    </div>

    <div ref="stageWrap" class="ae-tv-viewport sc-tv-frame">
      <div
        class="ae-tv-stage"
        :class="{ 'is-paused': !playing, 'is-scrubbing': scrubbing }"
        role="region"
        aria-label="TV video player stage"
        data-ae-tv-fit
      >
        <div ref="pictureEl" class="ae-tv-picture" />
        <div class="ae-tv-bigicon" aria-hidden="true">
          <i class="ae-i ae-i-player-pause" />
        </div>

        <div class="ae-tv-osd ae-tv-osd--transport" :class="{ 'is-visible': osdVisible }">
          <div class="ae-tv-scrim ae-tv-scrim--top" />
          <div class="ae-tv-scrim ae-tv-scrim--bottom" />
          <div class="ae-tv-status">
            <span class="ae-tv-status__note">{{ endsAtText }}</span>
            <span class="ae-tv-status__time" data-ae-tv-clock />
          </div>

          <div class="ae-tv-titleblock">
            <div class="ae-tv-titleblock__series">Signal Path · Series 2, episode 4</div>
            <div class="ae-tv-titleblock__title">The Long Tail</div>
            <div class="ae-tv-titleblock__sub">
              <span class="ae-tv-badge">4K</span>
              <span class="ae-tv-badge">HDR</span>
              <span class="ae-tv-badge">5.1</span>
              Subtitles: {{ SUBTITLES[selectedSub] }}
            </div>
          </div>

          <div class="ae-tv-trackbtns" data-ae-tv-zone>
            <div class="ae-tv-ctl ae-tv-ctl--glass" data-ae-tv-focus @click="openDrawer('subs')">
              <i class="ae-i ae-i-badge-cc" aria-hidden="true" />
            </div>
            <div class="ae-tv-ctl ae-tv-ctl--glass" data-ae-tv-focus @click="openDrawer('audio')">
              <i class="ae-i ae-i-volume" aria-hidden="true" />
            </div>
            <div class="ae-tv-ctl ae-tv-ctl--glass" data-ae-tv-focus @click="showInfo()">
              <i class="ae-i ae-i-info-circle" aria-hidden="true" />
            </div>
          </div>

          <div class="ae-tv-transport" data-ae-tv-zone>
            <div
              class="ae-tv-ctl ae-tv-ctl--lg ae-tv-ctl--glass"
              data-ae-tv-focus
              @click="skipBy(-10)"
            >
              <i class="ae-i ae-i-rewind-backward-10" aria-hidden="true" />
            </div>
            <div
              class="ae-tv-ctl ae-tv-ctl--lg ae-tv-ctl--play"
              data-ae-tv-focus
              data-video-play
              @click="playing = !playing"
            >
              <i
                class="ae-i"
                :class="playing ? 'ae-i-player-pause' : 'ae-i-player-play'"
                aria-hidden="true"
              />
            </div>
            <div
              class="ae-tv-ctl ae-tv-ctl--lg ae-tv-ctl--glass"
              data-ae-tv-focus
              @click="skipBy(10)"
            >
              <i class="ae-i ae-i-rewind-forward-10" aria-hidden="true" />
            </div>
          </div>

          <div class="ae-tv-osd__bar" data-ae-tv-zone>
            <div
              ref="seekBarEl"
              class="ae-tv-seek ae-tv-seek--video"
              data-ae-tv-focus
              data-ae-tv-autofocus
              @click="playing = !playing"
            >
              <div class="ae-tv-seek__track">
                <div class="ae-tv-seek__buffer" :style="{ width: bufferPct }" />
                <div class="ae-tv-seek__fill" :style="{ width: fillPct }" />
                <div
                  v-for="chapter in CHAPTERS"
                  :key="chapter"
                  class="ae-tv-seek__chapter"
                  :style="{ left: `${chapter * 100}%` }"
                />
              </div>
              <div class="ae-tv-seek__times">
                <span>{{ formatTime(pos) }}</span>
                <span>-{{ formatTime(DURATION - pos) }}</span>
              </div>
            </div>
            <div class="ae-tv-scrub" :style="{ left: scrubLeft }">
              <div ref="scrubThumbEl" class="ae-tv-scrub__img" />
              <div class="ae-tv-scrub__time">{{ formatTime(pos) }}</div>
            </div>
          </div>
        </div>

        <aside
          ref="drawerEl"
          class="ae-tv-drawer"
          :class="{ 'is-open': drawerOpen }"
          aria-label="Subtitles and audio"
          inert
        >
          <div class="ae-tv-drawer__title">Subtitles and audio</div>
          <div class="ae-tv-drawer__heading" style="margin-top: 0">Subtitles</div>
          <div data-ae-tv-zone>
            <div
              v-for="(label, idx) in SUBTITLES"
              :key="label"
              class="ae-tv-item ae-tv-item--option"
              data-ae-tv-focus
              data-drawer-group="subs"
              @click="selectSubtitle(idx)"
            >
              <div class="ae-tv-item__title">{{ label }}</div>
              <i
                v-show="selectedSub === idx"
                class="ae-i ae-i-check ae-tv-item__check"
                aria-hidden="true"
              />
            </div>
          </div>
          <div class="ae-tv-drawer__heading">Audio</div>
          <div data-ae-tv-zone>
            <div
              v-for="(label, idx) in AUDIO_TRACKS"
              :key="label"
              class="ae-tv-item ae-tv-item--option"
              data-ae-tv-focus
              data-drawer-group="audio"
              @click="selectAudio(idx)"
            >
              <div class="ae-tv-item__title">{{ label }}</div>
              <i
                v-show="selectedAudio === idx"
                class="ae-i ae-i-check ae-tv-item__check"
                aria-hidden="true"
              />
            </div>
          </div>
        </aside>

        <div ref="upNextEl" class="ae-tv-upnext" :hidden="!upNextVisible">
          <div class="ae-tv-upnext__img">
            <div ref="nextImgEl" style="height: 100%" />
            <div class="ae-tv-upnext__count" :style="{ width: `${(10 - nextCountdown) * 10}%` }" />
          </div>
          <div class="ae-tv-upnext__body">
            <div class="ae-tv-upnext__label">
              Next episode in <b>{{ Math.ceil(nextCountdown) }}</b>
            </div>
            <div class="ae-tv-upnext__title">Episode 5 · Dead Air</div>
            <div
              class="ae-tv-btn ae-tv-btn--primary ae-tv-btn--sm"
              data-ae-tv-focus
              data-ae-tv-autofocus
              @click="playNextEpisode()"
            >
              <i class="ae-i ae-i-player-play" aria-hidden="true" />Play now
            </div>
          </div>
        </div>

        <div class="ae-tv-toast" role="status" />
      </div>
    </div>
  </section>
</template>
