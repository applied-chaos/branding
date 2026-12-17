<script setup lang="ts">
import {
  AeBadge,
  AeButton,
  AeCard,
  AeEmpty,
  AeField,
  AeGauge,
  AeSearch,
  AeTable,
  useToast,
  type AeNavItem,
  type AeTableColumn,
} from "@applied-entropy/vue";
import { AeMediaCard } from "@applied-entropy/vue/media";
import { computed, ref } from "vue";
import { demoMediaAssets } from "../../lib/demoMediaAssets.js";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

interface QueueTrackRow {
  id: string;
  cover: string;
  title: string;
  artist: string;
  requestedBy: string;
  baseVotes: number;
  voted: boolean;
  [key: string]: unknown;
}

const tracks = ref<QueueTrackRow[]>([
  {
    id: "q0",
    cover: demoMediaAssets.cover1,
    title: "Static Between Stations",
    artist: "Mintopia · 3:42",
    requestedBy: "Priya",
    baseVotes: 31,
    voted: false,
  },
  {
    id: "q1",
    cover: demoMediaAssets.cover3,
    title: "Longest Prefix Match",
    artist: "Packet Loss Ensemble · 2:56",
    requestedBy: "Tom",
    baseVotes: 27,
    voted: false,
  },
  {
    id: "q2",
    cover: demoMediaAssets.cover4,
    title: "Departures, Platform 4",
    artist: "Trainboard · 5:21",
    requestedBy: "Aoife",
    baseVotes: 18,
    voted: true,
  },
  {
    id: "q3",
    cover: demoMediaAssets.cover1,
    title: "Eviction Policy",
    artist: "The Severn Collective · 3:15",
    requestedBy: "Sam",
    baseVotes: 11,
    voted: false,
  },
  {
    id: "q4",
    cover: demoMediaAssets.cover3,
    title: "Origin Pull",
    artist: "Packet Loss Ensemble · 4:47",
    requestedBy: "Jess",
    baseVotes: 6,
    voted: false,
  },
]);

const previewEmpty = ref(false);
const muted = ref(false);
const requestQuery = ref("");

const visibleTracks = computed(() => (previewEmpty.value ? [] : tracks.value));

const queueColumns: readonly AeTableColumn<QueueTrackRow>[] = [
  { key: "title", label: "Track", rowHeader: true },
  { key: "requestedBy", label: "Requested by", hideNarrow: true },
  { key: "baseVotes", label: "Votes", numeric: true },
];

function toggleVote(row: QueueTrackRow): void {
  row.voted = !row.voted;
}

const navbarItems: AeNavItem[] = [
  { label: "Queue", icon: "music", href: "#/examples/music", current: true },
  { label: "History", icon: "clock", href: "#/examples/music" },
  { label: "Guests", icon: "users", href: "#/examples/profile" },
];
</script>

<template>
  <AppExampleShell
    variant="navbar"
    header-ink
    brand-name="Music Party"
    brand-href="#/examples/music"
    :navbar-items="navbarItems"
    show-header-theme-toggle
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page ae-page--full">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Saturday night</h1>
            <p class="ae-page-header__desc">
              The top voted track plays next. Request something and the room decides.
            </p>
            <div class="ae-page-header__meta">
              <AeBadge tone="success">Live</AeBadge>
              <span>Main hall</span>
              <span>38 listening</span>
            </div>
          </div>
          <div class="ae-page-header__actions">
            <AeButton
              variant="quiet"
              icon="eye"
              :aria-pressed="previewEmpty ? 'true' : 'false'"
              @click="previewEmpty = !previewEmpty"
            >
              {{ previewEmpty ? "Show queue" : "Preview empty state" }}
            </AeButton>
          </div>
        </div>
      </header>

      <div class="ae-grid--split">
        <AeCard
          title="Up next"
          subtitle="One vote each. Tap again to take it back."
          heading-tag="h2"
          flush
        >
          <AeTable
            :columns="queueColumns"
            :rows="visibleTracks"
            :row-key="(row) => row.id"
            caption="Queue, ordered by votes"
            hover
            flush
          >
            <template #cell-title="{ row }">
              <div class="sc-ex-track-cell">
                <img class="ae-track__art" :src="row.cover" alt="" />
                <span class="ae-track__text">
                  <span class="ae-track__title">{{ row.title }}</span>
                  <span class="ae-track__artist">{{ row.artist }}</span>
                </span>
              </div>
            </template>

            <template #cell-baseVotes="{ row }">
              <AeButton
                variant="ghost"
                size="sm"
                icon="thumb-up"
                :aria-pressed="row.voted ? 'true' : 'false'"
                @click="toggleVote(row)"
              >
                {{ row.baseVotes + (row.voted ? 1 : 0) }}
                <span class="ae-visually-hidden"> votes for {{ row.title }}</span>
              </AeButton>
            </template>

            <template #empty>
              <AeEmpty
                variant="sm"
                icon="playlist"
                title="The queue is empty"
                description="Nothing is lined up, so the room hears the house playlist. Request a track and it plays next."
              >
                <template #actions>
                  <AeButton variant="primary" icon="plus" href="#ex-req">
                    Request a track
                  </AeButton>
                </template>
              </AeEmpty>
            </template>
          </AeTable>
        </AeCard>

        <div class="ae-stack">
          <AeMediaCard
            class="sc-ex-music-card"
            :src="demoMediaAssets.cover2"
            alt="Cover art for Cache Hit"
            title="Cache Hit"
            text="The Severn Collective · requested by Dan"
            heading-tag="h2"
          >
            <AeGauge label="Now playing" value-text="1:52 / 4:08" :value="112" :max="248" />
            <template #footer>
              <AeButton
                variant="ghost"
                size="sm"
                :icon="muted ? 'volume-3' : 'volume'"
                :aria-pressed="muted ? 'true' : 'false'"
                @click="muted = !muted"
              >
                {{ muted ? "Unmute here" : "Mute here" }}
              </AeButton>
              <AeButton
                variant="ghost"
                size="sm"
                icon="player-skip-forward"
                @click="
                  toast({
                    title: 'Skip requested',
                    message: 'It skips once 20 listeners agree. 3 of 20 so far.',
                    tone: 'info',
                  })
                "
              >
                Vote to skip
              </AeButton>
            </template>
          </AeMediaCard>

          <AeCard title="Request a track" heading-tag="h2">
            <div class="ae-stack">
              <AeField label="Song or artist" for="ex-req">
                <AeSearch
                  id="ex-req"
                  v-model="requestQuery"
                  placeholder="Search the library"
                  autocomplete="off"
                />
              </AeField>
              <AeButton
                variant="primary"
                icon="plus"
                @click="
                  toast({
                    title: 'Requested',
                    message: 'It joins the queue with zero votes.',
                    tone: 'success',
                  })
                "
              >
                Request
              </AeButton>
            </div>
          </AeCard>
        </div>
      </div>
    </div>
  </AppExampleShell>
</template>
