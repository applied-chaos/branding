<script setup lang="ts">
import {
  art,
  focus,
  hints,
  initTv,
  toast,
  type TvDirection,
  type TvHintItem,
  type TvRuntimeHandle,
} from "@applied-entropy/tv";
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";

interface BrowseItem {
  title: string;
  lib?: boolean;
  meta?: string;
  year?: number;
  length?: string;
  cert?: string;
  syn: string;
  gen?: string;
  seed: number;
  seen?: boolean;
  part?: number;
}

const NAMES = [
  "After the Outage",
  "Bandwidth",
  "Cold Boot",
  "Dead Reckoning",
  "Echo Chamber",
  "Far Signal",
  "Ghost Frames",
  "Harbour Lights",
  "Iron Lantern",
  "Jitter",
  "Keepalive",
  "Last Packet",
  "Midnight Static",
  "North of Noise",
  "Overclock",
  "Paper Moons",
  "Quiet Hours",
  "Red Shift",
  "Salt Road",
  "The Long Tail",
  "Undertow",
  "Vanishing Point",
  "Wavelength",
  "Year Zero",
] as const;

const SYNOPSES = [
  "A night-shift engineer finds a signal on a dead network and follows it home.",
  "Two rival crews race to wire a town before the storm cuts it off.",
  "A lighthouse keeper's logbook starts writing back.",
  "The last train out of the city carries a stranger nobody remembers boarding.",
] as const;

const CERTS = ["U", "PG", "12", "15"] as const;
const GENRES = ["Drama · Mystery", "Thriller", "Sci-fi · Drama", "Comedy · Drama"] as const;

const ITEMS: readonly BrowseItem[] = NAMES.map((title, idx) => ({
  title,
  year: 2026 - ((idx * 7) % 22),
  length: `${1 + (idx % 2)} h ${10 + ((idx * 13) % 49)} min`,
  cert: CERTS[idx % 4],
  syn: SYNOPSES[idx % 4]!,
  gen: GENRES[idx % 4],
  seed: idx,
  seen: idx % 5 === 1,
  part: idx % 7 === 3 ? 0.4 + (idx % 3) * 0.15 : 0,
}));

const LIBRARIES: readonly BrowseItem[] = [
  {
    title: "Films",
    lib: true,
    meta: "286 films",
    syn: "Browse by title, year or collection.",
    seed: 3,
  },
  {
    title: "Series",
    lib: true,
    meta: "41 series",
    syn: "Next episode first, whatever you were watching.",
    seed: 5,
  },
  {
    title: "Recordings",
    lib: true,
    meta: "12 recordings",
    syn: "Talks and streams recorded at events.",
    seed: 7,
  },
];

const SHELVES = [
  { heading: "Your libraries", items: LIBRARIES },
  { heading: "Continue watching", items: ITEMS.filter((item) => Boolean(item.part)) },
  { heading: "Recently added", items: ITEMS.slice(8, 18) },
] as const;

const CHIPS = ["All", "Recently added", "Unwatched", "In progress", "Genres", "A–Z"] as const;
const LETTERS = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const POSTER_COLUMNS = 8;

const HINT_SETS: Record<string, readonly TvHintItem[]> = {
  landing: [
    ["OK", "Open"],
    ["←→", "Shelf"],
    ["↑↓", "Row"],
    ["Back", "Exit"],
  ],
  poster: [
    ["OK", "Details"],
    ["Back", "Overview"],
  ],
  chip: [
    ["OK", "Filter"],
    ["↓", "Films"],
    ["Back", "Overview"],
  ],
  rail: [
    ["OK", "Jump"],
    ["Back", "Overview"],
  ],
  details: [
    ["OK", "Select"],
    ["Back", "Back"],
  ],
};

const stageWrap = ref<HTMLElement | null>(null);
const heroBackEl = ref<HTMLElement | null>(null);
const detailsBackEl = ref<HTMLElement | null>(null);
const detailsEl = ref<HTMLElement | null>(null);
const gridEl = ref<HTMLElement | null>(null);

const screen = ref<"landing" | "library" | "details">("landing");
const heroItem = ref<BrowseItem>(LIBRARIES[0]!);
const detailItem = ref<BrowseItem | null>(null);
const detailCrumb = ref("Video / Overview");
const selectedChip = ref(0);
const lastPosterIdx = ref(0);

let tvHandle: TvRuntimeHandle | null = null;
let releaseDetails: (() => void) | null = null;
let previousScreen: "landing" | "library" = "landing";

function blurb(item: BrowseItem): string {
  return item.lib ? item.syn : `${item.syn} ${item.syn}`;
}

function updateHeroBackdrop(): void {
  if (heroBackEl.value) {
    heroBackEl.value.innerHTML = art(heroItem.value.seed, 1240, 700);
  }
}

function updateDetailsBackdrop(): void {
  if (detailsBackEl.value && detailItem.value) {
    detailsBackEl.value.innerHTML = art(detailItem.value.seed, 1100, 1080);
  }
}

function setHintsFor(key: keyof typeof HINT_SETS): void {
  if (stageWrap.value) {
    hints(HINT_SETS[key]!, stageWrap.value);
  }
}

async function showScreen(next: "landing" | "library"): Promise<void> {
  if (releaseDetails) {
    releaseDetails();
    releaseDetails = null;
  }
  screen.value = next;
  await nextTick();
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  if (next === "library") {
    const posters = root.querySelectorAll<HTMLElement>("[data-poster-idx]");
    focus.set(posters[lastPosterIdx.value] ?? posters[0]);
    setHintsFor("poster");
  } else {
    const firstCard = root.querySelector<HTMLElement>("[data-shelf-card]");
    focus.set(firstCard);
    setHintsFor("landing");
  }
}

async function openDetails(item: BrowseItem, crumb: string): Promise<void> {
  previousScreen = screen.value === "library" ? "library" : "landing";
  detailItem.value = item;
  detailCrumb.value = crumb;
  screen.value = "details";
  await nextTick();
  updateDetailsBackdrop();
  if (detailsEl.value) {
    releaseDetails = focus.trap(detailsEl.value);
  }
  setHintsFor("details");
}

function openShelfItem(item: BrowseItem): void {
  if (item.title === "Films") {
    void showScreen("library");
  } else if (item.lib && stageWrap.value) {
    toast(`Opens ${item.title} (demo)`, stageWrap.value);
  } else {
    void openDetails(item, "Video / Overview");
  }
}

function jumpToLetter(letter: string): void {
  const idx = ITEMS.findIndex((item) => item.title.replace(/^The /, "")[0]! >= letter);
  const posters = stageWrap.value?.querySelectorAll<HTMLElement>("[data-poster-idx]");
  if (!posters) {
    return;
  }
  focus.set(posters[idx < 0 ? ITEMS.length - 1 : idx]);
}

function detailActionClick(label: string): void {
  if (!stageWrap.value || !detailItem.value) {
    return;
  }
  if (!label) {
    toast("Added to watchlist", stageWrap.value);
  } else if (/Play|Resume|start/.test(label)) {
    toast(`Plays ${detailItem.value.title}`, stageWrap.value);
  } else {
    toast(label, stageWrap.value);
  }
}

function handleFocus(e: Event): void {
  const target = e.target as HTMLElement | null;
  if (!target) {
    return;
  }
  if (target.matches("[data-shelf-card]")) {
    const sIdx = Number(target.dataset.sIdx);
    const kIdx = Number(target.dataset.kIdx);
    const item = SHELVES[sIdx]?.items[kIdx];
    if (item) {
      heroItem.value = item;
      updateHeroBackdrop();
    }
    setHintsFor("landing");
  } else if (target.matches("[data-poster-idx]")) {
    const idx = Number(target.dataset.posterIdx);
    lastPosterIdx.value = idx;
    const row = Math.floor(idx / POSTER_COLUMNS);
    const posters = stageWrap.value?.querySelectorAll<HTMLElement>("[data-poster-idx]");
    const anchor = posters?.[Math.max(0, row - 1) * POSTER_COLUMNS];
    if (gridEl.value && anchor) {
      gridEl.value.scrollTop = anchor.offsetTop - 10;
    }
    setHintsFor("poster");
  } else if (target.matches(".ae-tv-chip")) {
    setHintsFor("chip");
  } else if (target.matches(".ae-tv-rail span")) {
    setHintsFor("rail");
  }
}

function handleMove(rawEvent: Event): void {
  const e = rawEvent as CustomEvent<{ dir: TvDirection }>;
  const target = e.target as HTMLElement | null;
  if (
    target?.matches("[data-poster-idx]") &&
    e.detail.dir === "down" &&
    Number(target.dataset.posterIdx) + POSTER_COLUMNS >= ITEMS.length
  ) {
    e.preventDefault();
  }
}

function handleBack(): void {
  if (screen.value === "details") {
    void showScreen(previousScreen);
    return;
  }
  if (screen.value === "library") {
    void showScreen("landing");
    return;
  }
  if (stageWrap.value) {
    toast("Back to the cross bar", stageWrap.value);
  }
}

onMounted(() => {
  const root = stageWrap.value;
  if (!root) {
    return;
  }

  root.querySelectorAll<HTMLElement>("[data-browse-art]").forEach((host) => {
    const parts = (host.dataset.browseArt ?? "").split(",").map(Number);
    host.insertAdjacentHTML("afterbegin", art(parts[0] ?? 0, parts[1] ?? 320, parts[2] ?? 180));
  });

  updateHeroBackdrop();
  tvHandle = initTv(root);
  root.addEventListener("ae-tv:focus", handleFocus);
  root.addEventListener("ae-tv:move", handleMove);
  root.addEventListener("ae-tv:back", handleBack);

  const firstCard = root.querySelector<HTMLElement>("[data-shelf-card]");
  focus.set(firstCard);
  setHintsFor("landing");
});

onBeforeUnmount(() => {
  releaseDetails?.();
  const root = stageWrap.value;
  if (root) {
    root.removeEventListener("ae-tv:focus", handleFocus);
    root.removeEventListener("ae-tv:move", handleMove);
    root.removeEventListener("ae-tv:back", handleBack);
  }
  tvHandle?.destroy();
  tvHandle = null;
});
</script>

<template>
  <section aria-labelledby="ex-tv-browse-heading">
    <div class="sc-tv-controls">
      <div>
        <h1 id="ex-tv-browse-heading" style="margin-bottom: var(--ae-space-1)">TV browse</h1>
        <p class="ae-muted" style="margin: 0">
          Curated hero and shelves; select Films to open the poster grid, or any title for details.
        </p>
      </div>
      <div class="ae-cluster">
        <button
          type="button"
          class="ae-btn ae-btn--sm"
          :class="screen === 'landing' ? 'ae-btn--primary' : 'ae-btn--ghost'"
          data-tv-view="landing"
          @click="showScreen('landing')"
        >
          Overview
        </button>
        <button
          type="button"
          class="ae-btn ae-btn--sm"
          :class="screen === 'library' ? 'ae-btn--primary' : 'ae-btn--ghost'"
          data-tv-view="library"
          @click="showScreen('library')"
        >
          Films library
        </button>
        <button
          type="button"
          class="ae-btn ae-btn--sm"
          :class="screen === 'details' ? 'ae-btn--primary' : 'ae-btn--ghost'"
          data-tv-view="details"
          @click="openDetails(ITEMS[3]!, 'Video / Films')"
        >
          Details view
        </button>
      </div>
    </div>

    <div ref="stageWrap" class="ae-tv-viewport sc-tv-frame">
      <div class="ae-tv-stage" role="region" aria-label="TV browse stage" data-ae-tv-fit>
        <div class="ae-tv-waves" data-ae-tv-waves data-ae-tv-lift="-190" />

        <div v-show="screen === 'landing'">
          <div ref="heroBackEl" class="ae-tv-backdrop" />
          <div class="ae-tv-pagehead">
            <span class="ae-tv-crumb">Video /</span>
            <div class="ae-tv-title ae-tv-title--sm">Overview</div>
          </div>
          <div class="ae-tv-hero__body">
            <div class="ae-tv-hero__title">{{ heroItem.title }}</div>
            <div class="ae-tv-meta">
              <span v-if="heroItem.lib">{{ heroItem.meta }}</span>
              <template v-else>
                <span>{{ heroItem.year }}</span>
                <span>·</span>
                <span>{{ heroItem.length }}</span>
                <span class="ae-tv-badge">{{ heroItem.cert }}</span>
              </template>
            </div>
            <p class="ae-tv-synopsis">{{ blurb(heroItem) }}</p>
          </div>
          <div
            class="ae-tv-shelves"
            data-ae-tv-scroll
            data-ae-tv-snap=".ae-tv-shelf"
            style="top: 526px; height: 440px"
          >
            <div v-for="(shelf, sIdx) in SHELVES" :key="shelf.heading" class="ae-tv-shelf">
              <div class="ae-tv-shelf__title">{{ shelf.heading }}</div>
              <div class="ae-tv-shelf__row" data-ae-tv-scroll data-ae-tv-zone>
                <div
                  v-for="(item, kIdx) in shelf.items"
                  :key="`${sIdx}-${item.title}`"
                  class="ae-tv-card"
                  data-ae-tv-focus
                  data-shelf-card
                  :data-s-idx="sIdx"
                  :data-k-idx="kIdx"
                  @click="openShelfItem(item)"
                >
                  <div class="ae-tv-card__art" :data-browse-art="`${item.seed},320,180`">
                    <div v-if="item.part" class="ae-tv-progress">
                      <div :style="{ width: `${item.part * 100}%` }" />
                    </div>
                  </div>
                  <div class="ae-tv-card__title">{{ item.title }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-show="screen === 'library'">
          <div class="ae-tv-pagehead">
            <span class="ae-tv-crumb">Video /</span>
            <div class="ae-tv-title ae-tv-title--sm">Films</div>
            <span class="ae-tv-count">286 films</span>
          </div>
          <div
            class="ae-tv-chips"
            data-ae-tv-zone
            style="position: absolute; left: 96px; top: 150px"
          >
            <span
              v-for="(chip, idx) in CHIPS"
              :key="chip"
              class="ae-tv-chip"
              :class="{ 'is-selected': selectedChip === idx }"
              data-ae-tv-focus
              @click="selectedChip = idx"
            >
              {{ chip }}
            </span>
          </div>
          <div
            ref="gridEl"
            class="ae-tv-grid"
            data-ae-tv-zone
            style="position: absolute; left: 86px; top: 236px; width: 1660px; height: 760px"
          >
            <div class="ae-tv-grid__inner">
              <div
                v-for="(item, idx) in ITEMS"
                :key="item.title"
                class="ae-tv-poster"
                data-ae-tv-focus
                :data-poster-idx="idx"
                @click="openDetails(item, 'Video / Films')"
              >
                <div class="ae-tv-poster__art" :data-browse-art="`${item.seed},176,264`">
                  <span v-if="item.seen" class="ae-tv-tick">
                    <i class="ae-i ae-i-check" aria-hidden="true" />
                  </span>
                  <div v-if="item.part" class="ae-tv-progress">
                    <div :style="{ width: `${item.part * 100}%` }" />
                  </div>
                </div>
                <div class="ae-tv-poster__title">{{ item.title }}</div>
                <div class="ae-tv-poster__sub">{{ item.year }}</div>
              </div>
            </div>
          </div>
          <div class="ae-tv-rail" data-ae-tv-zone style="top: 250px; right: 96px">
            <span
              v-for="letter in LETTERS"
              :key="letter"
              data-ae-tv-focus
              @click="jumpToLetter(letter)"
            >
              {{ letter }}
            </span>
          </div>
        </div>

        <div ref="detailsEl" class="ae-tv-details" :hidden="screen !== 'details'">
          <template v-if="detailItem">
            <div ref="detailsBackEl" class="ae-tv-backdrop" />
            <div class="ae-tv-details__body">
              <span class="ae-tv-crumb">{{ detailCrumb }}</span>
              <div class="ae-tv-title ae-tv-title--xl">{{ detailItem.title }}</div>
              <div class="ae-tv-meta">
                <span>{{ detailItem.year }}</span>
                <span>·</span>
                <span>{{ detailItem.length }}</span>
                <span class="ae-tv-badge">{{ detailItem.cert }}</span>
              </div>
              <p class="ae-tv-synopsis ae-tv-synopsis--4">{{ blurb(detailItem) }}</p>
              <div class="ae-tv-details__genres">{{ detailItem.gen }}</div>
              <div v-if="detailItem.part" class="ae-tv-resume">
                <div class="ae-tv-bar">
                  <div :style="{ width: `${detailItem.part * 100}%` }" />
                </div>
                {{ Math.round((1 - detailItem.part) * 100) }} min left
              </div>
              <div class="ae-tv-actions">
                <span
                  class="ae-tv-btn ae-tv-btn--primary"
                  data-ae-tv-focus
                  data-ae-tv-autofocus
                  @click="detailActionClick(detailItem.part ? 'Resume' : 'Play')"
                >
                  <i class="ae-i ae-i-player-play" aria-hidden="true" />
                  {{ detailItem.part ? "Resume" : "Play" }}
                </span>
                <span
                  v-if="detailItem.part"
                  class="ae-tv-btn"
                  data-ae-tv-focus
                  @click="detailActionClick('From start')"
                >
                  <i class="ae-i ae-i-refresh" aria-hidden="true" />From start
                </span>
                <span class="ae-tv-btn" data-ae-tv-focus @click="detailActionClick('Trailer')">
                  <i class="ae-i ae-i-video" aria-hidden="true" />Trailer
                </span>
                <span
                  class="ae-tv-btn ae-tv-btn--square"
                  title="Add to watchlist"
                  data-ae-tv-focus
                  @click="detailActionClick('')"
                >
                  <i class="ae-i ae-i-heart" aria-hidden="true" />
                </span>
              </div>
            </div>
          </template>
        </div>

        <div class="ae-tv-status">
          <span class="ae-tv-status__time" data-ae-tv-clock />
          <i class="ae-i ae-i-wifi" aria-hidden="true" />
          <span class="ae-tv-avatar">J</span>
        </div>
        <div class="ae-tv-hints" />
        <div class="ae-tv-toast" role="status" />
      </div>
    </div>
  </section>
</template>
