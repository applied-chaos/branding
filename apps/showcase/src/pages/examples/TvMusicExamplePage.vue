<script setup lang="ts">
import {
  art,
  focus,
  hints,
  idle,
  initTv,
  lift,
  toast,
  type TvDirection,
  type TvIdleController,
  type TvRuntimeHandle,
} from "@applied-entropy/tv";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";

interface Track {
  title: string;
  artist: string;
  album: string;
  seconds: number;
  artSeed: number;
  addedBy: string;
}

const TRACKS: readonly Track[] = [
  {
    title: "Midnight Static",
    artist: "Neon Harbour",
    album: "Low Tide Lights · 2025",
    seconds: 252,
    artSeed: 1,
    addedBy: "Jess",
  },
  {
    title: "Copper Wires",
    artist: "The Packet Loss",
    album: "Ping · 2024",
    seconds: 214,
    artSeed: 2,
    addedBy: "Sam",
  },
  {
    title: "Lantern Hours",
    artist: "Mira Vale",
    album: "Lanterns · 2023",
    seconds: 189,
    artSeed: 3,
    addedBy: "Priya",
  },
  {
    title: "Overclock",
    artist: "Fan Noise",
    album: "Thermal Paste · 2026",
    seconds: 230,
    artSeed: 4,
    addedBy: "Ade",
  },
  {
    title: "Soft Reboot",
    artist: "Kernel Panic Club",
    album: "Uptime · 2022",
    seconds: 201,
    artSeed: 5,
    addedBy: "Jess",
  },
  {
    title: "Night Bus",
    artist: "Orbital Drift",
    album: "Late Lines · 2025",
    seconds: 244,
    artSeed: 6,
    addedBy: "Sam",
  },
];

const stageWrap = ref<HTMLElement | null>(null);
const wavesEl = ref<HTMLElement | null>(null);
const coverEl = ref<HTMLElement | null>(null);
const ambientCoverEl = ref<HTMLElement | null>(null);
const seekEl = ref<HTMLElement | null>(null);
const transportEl = ref<HTMLElement | null>(null);

const currentIdx = ref(0);
const position = ref(74);
const playing = ref(true);
const shuffleOn = ref(true);
const repeatOn = ref(false);
const ambient = ref(false);

let tvHandle: TvRuntimeHandle | null = null;
let idleCtrl: TvIdleController | null = null;
let progressTimer: ReturnType<typeof setInterval> | undefined;

const currentTrack = computed(() => TRACKS[currentIdx.value]!);
const upNextTracks = computed(() =>
  TRACKS.map((track, idx) => ({ track, idx }))
    .filter(({ idx }) => idx !== currentIdx.value)
    .slice(0, 5),
);
const progressPct = computed(() => `${(position.value / currentTrack.value.seconds) * 100}%`);

function formatDuration(secs: number): string {
  return `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;
}

function renderArtwork(): void {
  const seed = currentTrack.value.artSeed;
  if (coverEl.value) {
    coverEl.value.innerHTML = art(seed, 520, 520);
  }
  if (ambientCoverEl.value) {
    ambientCoverEl.value.innerHTML = art(seed, 160, 160);
  }
  stageWrap.value?.querySelectorAll<HTMLElement>("[data-queue-thumb]").forEach((thumb) => {
    const thumbSeed = Number(thumb.dataset.queueThumb) || 1;
    thumb.innerHTML = art(thumbSeed, 64, 64);
  });
}

function playTrack(idx: number): void {
  currentIdx.value = idx;
  position.value = 0;
  renderArtwork();
}

function seekBy(delta: number): void {
  position.value = Math.max(0, Math.min(currentTrack.value.seconds - 1, position.value + delta));
}

function setAmbient(on: boolean): void {
  ambient.value = on;
  if (wavesEl.value) {
    lift(wavesEl.value, on ? 60 : -70);
  }
}

function updateHints(target: HTMLElement | null): void {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  if (target === seekEl.value) {
    hints(
      [
        ["←→", "Seek 10 s"],
        ["Back", "Close"],
      ],
      root,
    );
  } else if (target?.closest("[data-queue-zone]")) {
    hints(
      [
        ["OK", "Play now"],
        ["Back", "Close"],
      ],
      root,
    );
  } else {
    hints(
      [
        ["OK", target?.dataset.k === "play" ? (playing.value ? "Pause" : "Play") : "Select"],
        ["↑", "Seek"],
        ["Back", "Close"],
      ],
      root,
    );
  }
}

function handleTransportClick(action: string): void {
  if (action === "play") {
    playing.value = !playing.value;
  } else if (action === "next") {
    playTrack((currentIdx.value + 1) % TRACKS.length);
  } else if (action === "prev") {
    if (position.value > 3) {
      playTrack(currentIdx.value);
    } else {
      playTrack((currentIdx.value + TRACKS.length - 1) % TRACKS.length);
    }
  } else if (action === "shuffle") {
    shuffleOn.value = !shuffleOn.value;
  } else if (action === "repeat") {
    repeatOn.value = !repeatOn.value;
  }
  updateHints(focus.current);
}

function handleQueueSelect(idx: number): void {
  playTrack(idx);
  const playBtn = stageWrap.value?.querySelector<HTMLElement>('[data-k="play"]');
  focus.set(playBtn);
}

function handleMove(rawEvent: Event): void {
  const e = rawEvent as CustomEvent<{ dir: TvDirection }>;
  if (e.target !== seekEl.value || (e.detail.dir !== "left" && e.detail.dir !== "right")) {
    return;
  }
  e.preventDefault();
  seekBy(e.detail.dir === "left" ? -10 : 10);
}

function handleFocus(e: Event): void {
  updateHints(e.target as HTMLElement | null);
}

function handleBack(): void {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  const playBtn = root.querySelector<HTMLElement>('[data-k="play"]');
  if (transportEl.value && focus.current && !transportEl.value.contains(focus.current)) {
    focus.set(playBtn);
  } else {
    toast("Closes Now playing (demo)", root);
  }
}

onMounted(() => {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  renderArtwork();
  tvHandle = initTv(root);
  root.addEventListener("ae-tv:move", handleMove);
  root.addEventListener("ae-tv:focus", handleFocus);
  root.addEventListener("ae-tv:back", handleBack);

  idleCtrl = idle(10_000, {
    sleep() {
      setAmbient(true);
    },
    wake() {
      setAmbient(false);
    },
  });

  progressTimer = setInterval(() => {
    if (!playing.value) {
      return;
    }
    position.value += 1;
    if (position.value >= currentTrack.value.seconds) {
      playTrack((currentIdx.value + 1) % TRACKS.length);
    }
  }, 1000);

  updateHints(focus.current);
});

onBeforeUnmount(() => {
  clearInterval(progressTimer);
  idleCtrl?.destroy();
  const root = stageWrap.value;
  if (root) {
    root.removeEventListener("ae-tv:move", handleMove);
    root.removeEventListener("ae-tv:focus", handleFocus);
    root.removeEventListener("ae-tv:back", handleBack);
  }
  tvHandle?.destroy();
  tvHandle = null;
});
</script>

<template>
  <section aria-labelledby="ex-tv-music-heading">
    <div class="sc-tv-controls">
      <div>
        <h1 id="ex-tv-music-heading" style="margin-bottom: var(--ae-space-1)">TV music</h1>
        <p class="ae-muted" style="margin: 0">
          Now playing with Up next party queue. Enters ambient mode after 10 s idle.
        </p>
      </div>
      <div class="ae-cluster">
        <button
          type="button"
          class="ae-btn ae-btn--sm"
          :class="ambient ? 'ae-btn--primary' : 'ae-btn--ghost'"
          data-tv-ambient-toggle
          @click="setAmbient(!ambient)"
        >
          {{ ambient ? "Wake controls" : "Preview ambient mode" }}
        </button>
      </div>
    </div>

    <div ref="stageWrap" class="ae-tv-viewport sc-tv-frame">
      <div
        class="ae-tv-stage"
        :class="{ 'is-ambient': ambient }"
        role="region"
        aria-label="TV music player stage"
        data-ae-tv-fit
      >
        <div ref="wavesEl" class="ae-tv-waves" data-ae-tv-waves data-ae-tv-lift="-70" />

        <div class="ae-tv-header ae-tv-fade">
          <img :src="brandAssets.markSmallReversed" alt="" />
          <b>Music Party</b>
        </div>
        <div class="ae-tv-status ae-tv-fade">
          <span class="ae-tv-status__time" data-ae-tv-clock />
          <i class="ae-i ae-i-wifi" aria-hidden="true" />
          <span class="ae-tv-avatar">J</span>
        </div>

        <div
          ref="coverEl"
          class="ae-tv-cover ae-tv-fade"
          style="position: absolute; left: 96px; top: 190px; width: 520px; height: 520px"
        />

        <div class="ae-tv-fade" style="position: absolute; left: 680px; top: 210px; width: 640px">
          <div class="ae-tv-now__title">{{ currentTrack.title }}</div>
          <div class="ae-tv-now__artist">{{ currentTrack.artist }}</div>
          <div class="ae-tv-now__album">{{ currentTrack.album }}</div>

          <div style="margin-top: 56px" data-ae-tv-zone>
            <div ref="seekEl" class="ae-tv-seek" data-ae-tv-focus>
              <div class="ae-tv-seek__track">
                <div class="ae-tv-seek__fill" :style="{ width: progressPct }" />
              </div>
              <div class="ae-tv-seek__times">
                <span>{{ formatDuration(position) }}</span>
                <span>{{ formatDuration(currentTrack.seconds) }}</span>
              </div>
            </div>
          </div>

          <div ref="transportEl" class="ae-tv-transport" style="margin-top: 40px" data-ae-tv-zone>
            <div
              class="ae-tv-ctl"
              :class="{ 'is-active': shuffleOn }"
              data-ae-tv-focus
              data-k="shuffle"
              @click="handleTransportClick('shuffle')"
            >
              <i class="ae-i ae-i-arrows-shuffle" aria-hidden="true" />
            </div>
            <div
              class="ae-tv-ctl"
              data-ae-tv-focus
              data-k="prev"
              @click="handleTransportClick('prev')"
            >
              <i class="ae-i ae-i-player-skip-back" aria-hidden="true" />
            </div>
            <div
              class="ae-tv-ctl ae-tv-ctl--play"
              data-ae-tv-focus
              data-ae-tv-autofocus
              data-k="play"
              @click="handleTransportClick('play')"
            >
              <i
                class="ae-i"
                :class="playing ? 'ae-i-player-pause' : 'ae-i-player-play'"
                aria-hidden="true"
              />
            </div>
            <div
              class="ae-tv-ctl"
              data-ae-tv-focus
              data-k="next"
              @click="handleTransportClick('next')"
            >
              <i class="ae-i ae-i-player-skip-forward" aria-hidden="true" />
            </div>
            <div
              class="ae-tv-ctl"
              :class="{ 'is-active': repeatOn }"
              data-ae-tv-focus
              data-k="repeat"
              @click="handleTransportClick('repeat')"
            >
              <i class="ae-i ae-i-repeat" aria-hidden="true" />
            </div>
          </div>
        </div>

        <aside
          class="ae-tv-fade"
          aria-label="Up next"
          style="position: absolute; left: 1400px; top: 200px; width: 424px"
        >
          <div class="ae-tv-heading">Up next</div>
          <div data-ae-tv-zone data-queue-zone>
            <div
              v-for="entry in upNextTracks"
              :key="entry.idx"
              class="ae-tv-item ae-tv-item--media"
              data-ae-tv-focus
              @click="handleQueueSelect(entry.idx)"
            >
              <div class="ae-tv-item__thumb" :data-queue-thumb="entry.track.artSeed" />
              <div class="ae-tv-item__text">
                <div class="ae-tv-item__title">{{ entry.track.title }}</div>
                <div class="ae-tv-item__sub">
                  {{ entry.track.artist }} · added by {{ entry.track.addedBy }}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div class="ae-tv-ambient">
          <div ref="ambientCoverEl" class="ae-tv-cover ae-tv-ambient__cover" />
          <div>
            <div class="ae-tv-ambient__title">{{ currentTrack.title }}</div>
            <div class="ae-tv-ambient__artist">{{ currentTrack.artist }}</div>
          </div>
        </div>

        <div class="ae-tv-hints ae-tv-fade" />
        <div class="ae-tv-toast" role="status" />
      </div>
    </div>
  </section>
</template>
