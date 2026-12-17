<script setup lang="ts">
import {
  art,
  focus,
  hints,
  initTv,
  lift,
  toast,
  type TvDirection,
  type TvRuntimeHandle,
} from "@applied-entropy/tv";
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";

interface MenuItem {
  icon: string;
  title: string;
  sub: string;
  meta?: string;
}

interface MenuCategory {
  label: string;
  icon: string;
  art?: boolean;
  items: MenuItem[];
}

const CATS: readonly MenuCategory[] = [
  {
    label: "Profile",
    icon: "user-circle",
    items: [
      { icon: "user", title: "Jess", sub: "Signed in" },
      { icon: "users", title: "Switch user", sub: "3 profiles" },
      { icon: "logout", title: "Sign out", sub: "" },
    ],
  },
  {
    label: "Settings",
    icon: "settings",
    items: [
      { icon: "device-desktop", title: "Display", sub: "4K · HDR10" },
      { icon: "volume", title: "Sound", sub: "Stereo" },
      { icon: "network", title: "Network", sub: "Wi-Fi · strong" },
      { icon: "keyboard", title: "Remote and controllers", sub: "2 paired" },
      {
        icon: "layout-dashboard",
        title: "Single-purpose shell",
        sub: "See the other shell",
        meta: "shell",
      },
      { icon: "info-circle", title: "About", sub: "Version 1.0.0" },
    ],
  },
  {
    label: "Photos",
    icon: "photo",
    art: true,
    items: [
      { icon: "folders", title: "Albums", sub: "18 albums" },
      { icon: "history", title: "Recent", sub: "This week" },
      { icon: "player-play", title: "Slideshow", sub: "All photos" },
    ],
  },
  {
    label: "Music",
    icon: "music",
    art: true,
    items: [
      {
        icon: "player-play",
        title: "Now playing",
        sub: "Shuffle · Friday mix",
        meta: "2:14 of 4:02",
      },
      { icon: "playlist", title: "Playlists", sub: "24 playlists" },
      { icon: "users", title: "Artists", sub: "412 artists" },
      { icon: "disc", title: "Albums", sub: "1,038 albums" },
      { icon: "broadcast", title: "Radio", sub: "6 stations" },
      { icon: "list-check", title: "Party queue", sub: "Room K7Q2", meta: "38 guests" },
    ],
  },
  {
    label: "Video",
    icon: "video",
    art: true,
    items: [
      { icon: "player-play", title: "Continue watching", sub: "3 in progress" },
      { icon: "movie", title: "Films", sub: "286 films" },
      { icon: "device-tv", title: "Series", sub: "41 series" },
      { icon: "clock", title: "Recordings", sub: "12 recordings" },
    ],
  },
  {
    label: "Live",
    icon: "broadcast",
    art: true,
    items: [
      { icon: "video", title: "Main stage", sub: "Live now" },
      { icon: "trophy", title: "Tournament", sub: "Quarter-finals" },
      { icon: "music", title: "Chill room", sub: "Lo-fi" },
    ],
  },
  {
    label: "Events",
    icon: "trophy",
    items: [
      { icon: "calendar", title: "Friday LAN", sub: "Tonight · 18:00" },
      { icon: "chart-bar", title: "Leaderboard", sub: "You're 7th" },
    ],
  },
  {
    label: "Search",
    icon: "search",
    items: [
      { icon: "search", title: "Search everything", sub: "Voice or keyboard" },
      { icon: "history", title: "Recent searches", sub: "5 searches" },
    ],
  },
];

const SHELVES = [
  {
    heading: "Up next",
    cards: [
      ["music", "Midnight City", "M83"],
      ["music", "Digital Love", "Daft Punk"],
      ["music", "Intro", "The xx"],
      ["music", "Teardrop", "Massive Attack"],
      ["music", "Kids", "MGMT"],
      ["music", "Strobe", "deadmau5"],
    ],
  },
  {
    heading: "Playlists",
    cards: [
      ["playlist", "Friday mix", "42 tracks"],
      ["playlist", "Boss fight", "18 tracks"],
      ["playlist", "Chill room", "60 tracks"],
      ["playlist", "Requests", "9 tracks"],
      ["playlist", "Late night", "31 tracks"],
    ],
  },
] as const;

const OPTIONS = [
  ["settings", "Settings"],
  ["user-circle", "Profile"],
  ["info-circle", "About Music Party"],
  ["layout-dashboard", "Cross bar shell"],
  ["logout", "Exit"],
] as const;

const FOCUS_X = 520;
const GAP = 210;

const stageWrap = ref<HTMLElement | null>(null);
const wavesEl = ref<HTMLElement | null>(null);
const drawerEl = ref<HTMLElement | null>(null);
const previewArtEl = ref<HTMLElement | null>(null);

const shell = ref<"xmb" | "single">("xmb");
const catIndex = ref(3);
const mem = ref<number[]>(CATS.map(() => 0));
const drawerOpen = ref(false);

let tvHandle: TvRuntimeHandle | null = null;
let releaseTrap: (() => void) | null = null;
let exitingAt = 0;

function currentCategory(): MenuCategory {
  return CATS[catIndex.value]!;
}

function currentItem(): MenuItem {
  const cat = currentCategory();
  return cat.items[mem.value[catIndex.value] ?? 0]!;
}

function catLeftPx(index: number): string {
  const off = index - catIndex.value;
  return `${FOCUS_X + off * GAP + (off > 0 ? 40 : off < 0 ? -40 : 0)}px`;
}

function catOpacity(index: number): number {
  const off = index - catIndex.value;
  if (off < -1 || off > 5 || (currentCategory().art && off > 2)) {
    return 0;
  }
  return 1;
}

function itemTopPx(index: number): string {
  const active = mem.value[catIndex.value] ?? 0;
  const top =
    index === active
      ? 420
      : index > active
        ? 420 + 116 + (index - active - 1) * 92
        : 160 - (active - index - 1) * 92;
  return `${top}px`;
}

function updateHints(): void {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  hints(
    shell.value === "xmb"
      ? [
          ["OK", "Open"],
          ["←→", "Category"],
          ["↑↓", "Item"],
        ]
      : drawerOpen.value
        ? [
            ["OK", "Select"],
            ["Back", "Close"],
          ]
        : [
            ["OK", "Play"],
            ["Menu", "Options"],
            ["Back", "Exit"],
          ],
    root,
  );
}

function updatePreviewArt(): void {
  const artHost = previewArtEl.value;
  if (!artHost) {
    return;
  }
  if (currentCategory().art) {
    const active = mem.value[catIndex.value] ?? 0;
    artHost.innerHTML = art(catIndex.value * 7 + active, 624, 351);
  } else {
    artHost.innerHTML = "";
  }
}

async function syncFocus(): Promise<void> {
  await nextTick();
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  if (shell.value === "xmb") {
    const active = mem.value[catIndex.value] ?? 0;
    const target = root.querySelectorAll<HTMLElement>("[data-xmb-item]")[active];
    focus.set(target);
    updatePreviewArt();
  } else {
    const firstCard = root.querySelector<HTMLElement>("[data-single-card]");
    focus.set(firstCard);
  }
  updateHints();
}

function switchShell(next: "xmb" | "single"): void {
  if (drawerOpen.value) {
    closeDrawer();
  }
  shell.value = next;
  if (wavesEl.value) {
    lift(wavesEl.value, next === "single" ? -150 : 0);
  }
  void syncFocus();
}

function openXmbItem(item: MenuItem): void {
  if (item.meta === "shell") {
    switchShell("single");
  } else if (stageWrap.value) {
    toast(`Opens ${currentCategory().label} › ${item.title}`, stageWrap.value);
  }
}

function openSingleCard(title: string): void {
  if (stageWrap.value) {
    toast(`Plays ${title}`, stageWrap.value);
  }
}

function selectOption(label: string): void {
  if (label === "Cross bar shell") {
    switchShell("xmb");
  } else if (stageWrap.value) {
    toast(`Opens ${label}`, stageWrap.value);
  }
}

function openDrawer(): void {
  if (shell.value !== "single" || drawerOpen.value || !drawerEl.value) {
    return;
  }
  drawerOpen.value = true;
  drawerEl.value.inert = false;
  releaseTrap = focus.trap(drawerEl.value);
  updateHints();
}

function closeDrawer(): void {
  if (!drawerOpen.value || !drawerEl.value) {
    return;
  }
  drawerOpen.value = false;
  drawerEl.value.inert = true;
  releaseTrap?.();
  releaseTrap = null;
  updateHints();
}

function handleMove(rawEvent: Event): void {
  if (shell.value !== "xmb") {
    return;
  }
  const e = rawEvent as CustomEvent<{ dir: TvDirection }>;
  e.preventDefault();
  const dir = e.detail.dir;
  if (dir === "left" || dir === "right") {
    const nextCat = Math.min(
      CATS.length - 1,
      Math.max(0, catIndex.value + (dir === "left" ? -1 : 1)),
    );
    if (nextCat !== catIndex.value) {
      catIndex.value = nextCat;
      void syncFocus();
    }
  } else {
    const count = currentCategory().items.length;
    const active = mem.value[catIndex.value] ?? 0;
    const nextItem = Math.min(count - 1, Math.max(0, active + (dir === "up" ? -1 : 1)));
    if (nextItem !== active) {
      mem.value[catIndex.value] = nextItem;
      void syncFocus();
    }
  }
}

function handleMenu(): void {
  openDrawer();
}

function handleBack(): void {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  if (drawerOpen.value) {
    closeDrawer();
    return;
  }
  const firstCard = root.querySelector<HTMLElement>("[data-single-card]");
  if (shell.value === "single" && firstCard && focus.current !== firstCard) {
    focus.set(firstCard);
    return;
  }
  if (Date.now() - exitingAt < 3000) {
    toast("Left the app (demo)", root);
  } else {
    exitingAt = Date.now();
    toast("Press Back again to exit", root);
  }
}

onMounted(() => {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  tvHandle = initTv(root);
  root.addEventListener("ae-tv:move", handleMove);
  root.addEventListener("ae-tv:menu", handleMenu);
  root.addEventListener("ae-tv:back", handleBack);
  void syncFocus();
});

onBeforeUnmount(() => {
  const root = stageWrap.value;
  if (root) {
    root.removeEventListener("ae-tv:move", handleMove);
    root.removeEventListener("ae-tv:menu", handleMenu);
    root.removeEventListener("ae-tv:back", handleBack);
  }
  releaseTrap?.();
  tvHandle?.destroy();
  tvHandle = null;
});
</script>

<template>
  <section aria-labelledby="ex-tv-menu-heading">
    <div class="sc-tv-controls">
      <div>
        <h1 id="ex-tv-menu-heading" style="margin-bottom: var(--ae-space-1)">TV menu</h1>
        <p class="ae-muted" style="margin: 0">
          Use arrow keys, Enter (OK), Escape (Back) and M (Menu) to navigate the 10-foot stage.
        </p>
      </div>
      <div class="ae-cluster">
        <button
          type="button"
          class="ae-btn ae-btn--sm"
          :class="shell === 'xmb' ? 'ae-btn--primary' : 'ae-btn--ghost'"
          data-tv-shell="xmb"
          @click="switchShell('xmb')"
        >
          Cross bar shell
        </button>
        <button
          type="button"
          class="ae-btn ae-btn--sm"
          :class="shell === 'single' ? 'ae-btn--primary' : 'ae-btn--ghost'"
          data-tv-shell="single"
          @click="switchShell('single')"
        >
          Single-purpose shell
        </button>
        <button
          v-if="shell === 'single'"
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-tv-drawer-toggle
          @click="drawerOpen ? closeDrawer() : openDrawer()"
        >
          {{ drawerOpen ? "Close drawer" : "Open options drawer" }}
        </button>
      </div>
    </div>

    <div ref="stageWrap" class="ae-tv-viewport sc-tv-frame">
      <div class="ae-tv-stage" role="region" aria-label="TV menu stage" data-ae-tv-fit>
        <div ref="wavesEl" class="ae-tv-waves" data-ae-tv-waves />

        <div v-show="shell === 'xmb'" class="ae-tv-xmb">
          <div>
            <div
              v-for="(cat, idx) in CATS"
              :key="cat.label"
              class="ae-tv-cat"
              :class="{ 'is-current': idx === catIndex }"
              :style="{ left: catLeftPx(idx), opacity: catOpacity(idx) }"
            >
              <i class="ae-i" :class="`ae-i-${cat.icon}`" aria-hidden="true" />
              <div class="ae-tv-cat__label">{{ cat.label }}</div>
            </div>
          </div>

          <div class="ae-tv-xmb__items">
            <div
              v-for="(item, idx) in currentCategory().items"
              :key="`${catIndex}-${item.title}`"
              class="ae-tv-item"
              :class="{ 'is-above': idx < (mem[catIndex] ?? 0) }"
              :style="{ left: `${FOCUS_X - 46}px`, top: itemTopPx(idx) }"
              data-ae-tv-focus
              data-xmb-item
              @click="openXmbItem(item)"
            >
              <i class="ae-i" :class="`ae-i-${item.icon}`" aria-hidden="true" />
              <div>
                <div class="ae-tv-item__title">{{ item.title }}</div>
                <div v-if="item.sub" class="ae-tv-item__sub">{{ item.sub }}</div>
              </div>
            </div>
          </div>

          <div v-show="currentCategory().art" class="ae-tv-preview">
            <div ref="previewArtEl" class="ae-tv-preview__art" />
            <div class="ae-tv-preview__title">{{ currentItem().title }}</div>
            <div class="ae-tv-preview__meta">{{ currentItem().meta || currentItem().sub }}</div>
          </div>
        </div>

        <div v-show="shell === 'single'">
          <div class="ae-tv-header">
            <img :src="brandAssets.markSmallReversed" alt="" />
            <b>Music Party</b>
          </div>
          <div class="ae-tv-region" style="top: 160px">
            <div class="ae-tv-title ae-tv-title--md">Friday LAN party</div>
            <div class="ae-tv-muted" style="font-size: 26px; margin-top: 14px">
              Room K7Q2 · 38 guests · join at the bar QR code
            </div>
          </div>
          <div class="ae-tv-region" style="top: 290px">
            <div v-for="shelf in SHELVES" :key="shelf.heading" class="ae-tv-shelf">
              <div class="ae-tv-shelf__title">{{ shelf.heading }}</div>
              <div class="ae-tv-shelf__row" data-ae-tv-scroll data-ae-tv-zone>
                <div
                  v-for="[iconName, cardTitle, cardSub] in shelf.cards"
                  :key="cardTitle"
                  class="ae-tv-card"
                  data-ae-tv-focus
                  data-single-card
                  @click="openSingleCard(cardTitle)"
                >
                  <div class="ae-tv-card__art">
                    <i class="ae-i" :class="`ae-i-${iconName}`" aria-hidden="true" />
                  </div>
                  <div class="ae-tv-card__title">{{ cardTitle }}</div>
                  <div class="ae-tv-card__sub">{{ cardSub }}</div>
                </div>
              </div>
            </div>
          </div>

          <aside
            ref="drawerEl"
            class="ae-tv-drawer"
            :class="{ 'is-open': drawerOpen }"
            aria-label="Options"
            inert
          >
            <div class="ae-tv-drawer__title">Options</div>
            <div>
              <div
                v-for="[iconName, optLabel] in OPTIONS"
                :key="optLabel"
                class="ae-tv-item ae-tv-item--option"
                data-ae-tv-focus
                @click="selectOption(optLabel)"
              >
                <i class="ae-i" :class="`ae-i-${iconName}`" aria-hidden="true" />
                <div class="ae-tv-item__title">{{ optLabel }}</div>
              </div>
            </div>
          </aside>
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
