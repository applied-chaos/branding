<script setup lang="ts">
import "@applied-entropy/styles/media";
import type { AeHandle } from "@applied-entropy/core";
import {
  AeAttachmentList,
  AeAudioPlayer,
  AeAvatarWall,
  AeCarousel,
  AeGallery,
  AeLightbox,
  AeMasonry,
  AeMediaCard,
  AePicture,
  AeTrackList,
  AeUploadList,
  type AeAttachmentItem,
  type AeAvatarWallItem,
  type AeLightboxItem,
  type AeTrackItem,
  type AeUploadItem,
} from "@applied-entropy/vue/media";
import { initMedia } from "@applied-entropy/web/media";
import { onBeforeUnmount, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";
import { demoMediaAssets } from "../../lib/demoMediaAssets.js";

const mediaHandles = new Map<HTMLElement, AeHandle>();

function wireNativeMedia(host: HTMLElement): void {
  mediaHandles.get(host)?.destroy();
  mediaHandles.set(host, initMedia(host));
}

onBeforeUnmount(() => {
  for (const handle of mediaHandles.values()) {
    handle.destroy();
  }
  mediaHandles.clear();
});

const lightboxItems: AeLightboxItem[] = [
  { src: demoMediaAssets.art1, alt: "Artwork 01", caption: "Placeholder 01. Studio test frame." },
  {
    src: demoMediaAssets.network,
    alt: "Edge topology",
    caption: "AS204776 edge and core topology.",
  },
  { src: demoMediaAssets.routes, alt: "Route map", caption: "Transit and peering paths." },
];

const vueLightboxOpen = ref(false);
const vueLightboxIndex = ref(0);

function openVueLightbox(index: number): void {
  vueLightboxIndex.value = index;
  vueLightboxOpen.value = true;
}

const carouselSlides: AeLightboxItem[] = [
  { src: demoMediaAssets.art4, alt: "Slide 01", caption: "Placeholder 04. Single-slide frame." },
  { src: demoMediaAssets.art5, alt: "Slide 02", caption: "Placeholder 05. Scroll-snap frame." },
  {
    src: demoMediaAssets.routes,
    alt: "Route map",
    caption: "Route map. Transit and peering paths.",
  },
];

const multiSlides: AeLightboxItem[] = [
  { src: demoMediaAssets.art6, alt: "Studio 01", caption: "Placeholder 06" },
  { src: demoMediaAssets.art7, alt: "Studio 02", caption: "Placeholder 07" },
  { src: demoMediaAssets.art8, alt: "Studio 03", caption: "Placeholder 08" },
  { src: demoMediaAssets.art9, alt: "Studio 04", caption: "Placeholder 09" },
];

const audioTracks: AeTrackItem[] = [
  {
    id: "t1",
    title: "Static Between Stations",
    artist: "Mintopia",
    duration: 222,
    artwork: demoMediaAssets.cover1,
  },
  {
    id: "t2",
    title: "Cache Hit",
    artist: "The Severn Collective",
    duration: 248,
    artwork: demoMediaAssets.cover2,
  },
  {
    id: "t3",
    title: "Longest Prefix Match",
    artist: "Packet Loss Ensemble",
    duration: 176,
    artwork: demoMediaAssets.cover3,
  },
];

const vuePlaying = ref(false);
const vueMuted = ref(false);
const vueCurrentTime = ref(0);
const vueTrackIndex = ref(0);
const vueQueuePaused = ref(false);

const attachments: AeAttachmentItem[] = [
  {
    id: "a1",
    name: "aperture-install-guide.pdf",
    type: "PDF",
    size: 2_516_582,
    href: "#download-guide",
  },
  {
    id: "a2",
    name: "atemlib-1.8.0.zip",
    type: "ZIP",
    size: 626_688,
    href: "#download-atemlib",
  },
  {
    id: "a3",
    name: "lancache-nodes.yaml",
    type: "YAML",
    size: 3_072,
    href: "#download-yaml",
  },
];

const teamMembers: AeAvatarWallItem[] = [
  { name: "Jessica Smith", role: "Platform", accent: true },
  { name: "Amir Khan", role: "Network" },
  { name: "Rhian Owen", role: "Events" },
  { name: "Tom Price", role: "Streaming", accent: true },
];

const vueUploads = ref<AeUploadItem[]>([
  {
    id: "u1",
    name: "stage-front.jpg",
    size: 1_887_436,
    state: "done",
    thumb: demoMediaAssets.art12,
  },
  {
    id: "u2",
    name: "rack-2.jpg",
    size: 2_306_867,
    state: "uploading",
    progress: 64,
    thumb: demoMediaAssets.art1,
  },
  {
    id: "u3",
    name: "oled-closeup.png",
    state: "error",
    message: "Over the 5 MB limit",
    thumb: demoMediaAssets.art2,
  },
]);

function handleUploadRetry(item: AeUploadItem): void {
  vueUploads.value = vueUploads.value.map((entry) =>
    entry.id === item.id
      ? { ...entry, state: "uploading", progress: 25, message: undefined }
      : entry,
  );
}

function handleUploadCancel(item: AeUploadItem): void {
  vueUploads.value = vueUploads.value.map((entry) =>
    entry.id === item.id ? { ...entry, state: "error", message: "Upload cancelled" } : entry,
  );
}

function handleUploadRemove(item: AeUploadItem): void {
  vueUploads.value = vueUploads.value.filter((entry) => entry.id !== item.id);
}

const galleryNativeHtml = `<div class="ae-stack">
  <div class="ae-gallery">
    <figure class="ae-picture">
      <span class="ae-picture__media"><img src="${demoMediaAssets.art1}" alt="Placeholder 01" /></span>
      <figcaption class="ae-picture__caption"><strong>Placeholder 01</strong>Default grid tile</figcaption>
    </figure>
    <figure class="ae-picture">
      <span class="ae-picture__media"><img src="${demoMediaAssets.network}" alt="Edge topology" /></span>
      <figcaption class="ae-picture__caption"><strong>Edge topology</strong>AS204776 edge and core</figcaption>
    </figure>
  </div>
  <div class="ae-gallery ae-gallery--mixed">
    <figure class="ae-picture ae-picture--wide">
      <span class="ae-picture__media"><img src="${demoMediaAssets.art5}" alt="Wide tile" /><span class="ae-picture__label">Wide span</span></span>
    </figure>
    <figure class="ae-picture ae-picture--tall">
      <span class="ae-picture__media"><img src="${demoMediaAssets.art6}" alt="Tall tile" /><span class="ae-picture__label">Tall span</span></span>
    </figure>
    <figure class="ae-picture">
      <span class="ae-picture__media"><img src="${demoMediaAssets.routes}" alt="Route map" /><span class="ae-picture__label">Route map</span></span>
    </figure>
  </div>
  <div class="ae-masonry">
    <figure class="ae-picture">
      <span class="ae-picture__media"><img src="${demoMediaAssets.art9}" alt="Masonry 01" /></span>
    </figure>
    <figure class="ae-picture">
      <span class="ae-picture__media"><img src="${demoMediaAssets.art10}" alt="Masonry 02" /></span>
    </figure>
    <figure class="ae-picture">
      <span class="ae-picture__media"><img src="${demoMediaAssets.art11}" alt="Masonry 03" /></span>
    </figure>
  </div>
</div>`;

const galleryVueCode = `<AeGallery>
  <AePicture :src="art1" alt="Placeholder 01" title="Placeholder 01" caption="Default grid tile" />
  <AePicture :src="network" alt="Edge topology" title="Edge topology" caption="AS204776 edge and core" />
</AeGallery>

<AeGallery variant="mixed">
  <AePicture span="wide" :src="art5" alt="Wide tile" label="Wide span" />
  <AePicture span="tall" :src="art6" alt="Tall tile" label="Tall span" />
  <AePicture :src="routes" alt="Route map" label="Route map" />
</AeGallery>

<AeMasonry>
  <AePicture :src="art9" alt="Masonry 01" />
  <AePicture :src="art10" alt="Masonry 02" />
  <AePicture :src="art11" alt="Masonry 03" />
</AeMasonry>`;

const lightboxNativeHtml = `<div class="ae-gallery">
  <figure class="ae-picture">
    <a class="ae-picture__media" href="${demoMediaAssets.art1}" data-ae-lightbox="showcase-lb" data-caption="Placeholder 01. Studio test frame.">
      <img src="${demoMediaAssets.art1}" alt="Artwork 01" />
    </a>
  </figure>
  <figure class="ae-picture">
    <a class="ae-picture__media" href="${demoMediaAssets.network}" data-ae-lightbox="showcase-lb" data-caption="AS204776 edge and core topology.">
      <img src="${demoMediaAssets.network}" alt="Edge topology" />
    </a>
  </figure>
  <figure class="ae-picture">
    <a class="ae-picture__media" href="${demoMediaAssets.routes}" data-ae-lightbox="showcase-lb" data-caption="Transit and peering paths.">
      <img src="${demoMediaAssets.routes}" alt="Route map" />
    </a>
  </figure>
</div>`;

const lightboxVueCode = `<AeGallery>
  <AePicture
    v-for="(item, idx) in items"
    :key="item.src"
    :src="item.src"
    :alt="item.alt"
    interactive
    @open="openLightbox(idx)"
  />
</AeGallery>
<AeLightbox v-model:open="open" v-model:index="index" :items="items" />`;

const carouselNativeHtml = `<div class="ae-stack">
  <div class="ae-carousel" role="region" aria-roledescription="carousel" aria-label="Single-slide carousel (Native)">
    <div class="ae-carousel__track" tabindex="0" aria-label="Slides, use the arrow keys">
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.art4}" alt="Slide 01" /><figcaption>Placeholder 04. Single-slide frame.</figcaption></figure>
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.art5}" alt="Slide 02" /><figcaption>Placeholder 05. Scroll-snap frame.</figcaption></figure>
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.routes}" alt="Route map" /><figcaption>Route map. Transit and peering paths.</figcaption></figure>
    </div>
    <div class="ae-carousel__footer">
      <ul class="ae-carousel__dots" aria-label="Choose slide"></ul>
      <div class="ae-carousel__buttons">
        <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-prev aria-label="Previous slide"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
        <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-next aria-label="Next slide"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
      </div>
    </div>
  </div>
  <div class="ae-carousel ae-carousel--multi" role="region" aria-roledescription="carousel" aria-label="Multi-slide carousel (Native)">
    <div class="ae-carousel__track" tabindex="0" aria-label="Slides, use the arrow keys">
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.art6}" alt="Studio 01" /><figcaption>Placeholder 06</figcaption></figure>
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.art7}" alt="Studio 02" /><figcaption>Placeholder 07</figcaption></figure>
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.art8}" alt="Studio 03" /><figcaption>Placeholder 08</figcaption></figure>
      <figure class="ae-carousel__slide"><img src="${demoMediaAssets.art9}" alt="Studio 04" /><figcaption>Placeholder 09</figcaption></figure>
    </div>
    <div class="ae-carousel__footer">
      <ul class="ae-carousel__dots" aria-label="Choose slide"></ul>
      <div class="ae-carousel__buttons">
        <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-prev aria-label="Previous slide"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
        <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-carousel-next aria-label="Next slide"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
      </div>
    </div>
  </div>
</div>`;

const carouselVueCode = `<AeCarousel label="Single-slide carousel" :items="slides" />
<AeCarousel label="Multi-slide carousel" :items="multiSlides" multi />`;

const mediaCardNativeHtml = `<article class="ae-card ae-media-card" style="width: min(100%, 340px)">
  <img class="ae-media-card__media" src="${demoMediaAssets.art9}" alt="Severn LAN 2026 album" />
  <div class="ae-media-card__body">
    <h3 class="ae-media-card__title">Severn LAN 2026</h3>
    <p class="ae-media-card__text">Placeholder album for event images.</p>
  </div>
  <div class="ae-card__footer">
    <a class="ae-btn ae-btn--ghost ae-btn--sm" href="#album">Open album</a>
    <span class="ae-badge">24 images</span>
  </div>
</article>`;

const mediaCardVueCode = `<AeMediaCard :src="art9" alt="Severn LAN 2026 album" title="Severn LAN 2026" text="Placeholder album for event images.">
  <template #footer>
    <a class="ae-btn ae-btn--ghost ae-btn--sm" href="#album">Open album</a>
    <span class="ae-badge">24 images</span>
  </template>
</AeMediaCard>`;

const audioNativeHtml = `<div class="ae-stack">
  <div class="ae-audio" role="group" aria-label="Audio player" data-duration="222">
    <div class="ae-audio__header">
      <img class="ae-audio__art" src="${demoMediaAssets.cover1}" alt="" />
      <div class="ae-audio__meta">
        <p class="ae-audio__title">Static Between Stations</p>
        <p class="ae-audio__artist">Mintopia</p>
      </div>
    </div>
    <div class="ae-audio__controls">
      <button class="ae-btn ae-btn--icon ae-btn--sm" type="button" data-ae-audio-play aria-label="Play" aria-pressed="false"><i class="ae-i ae-i-player-play" aria-hidden="true"></i></button>
      <div class="ae-audio__timeline">
        <span class="ae-audio__time" data-ae-audio-current>0:00</span>
        <input class="ae-audio__seek" type="range" min="0" max="100" value="0" aria-label="Seek" data-ae-audio-seek />
        <span class="ae-audio__time ae-audio__time--end" data-ae-audio-duration>3:42</span>
      </div>
      <button class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" type="button" data-ae-audio-mute aria-label="Mute" aria-pressed="false"><i class="ae-i ae-i-volume" aria-hidden="true"></i></button>
    </div>
  </div>
  <ol class="ae-tracklist" data-ae-queue aria-label="Native track list">
    <li class="ae-tracklist__item" aria-current="true">
      <button class="ae-tracklist__row" type="button">
        <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
        <img class="ae-tracklist__art" src="${demoMediaAssets.cover1}" alt="" />
        <span class="ae-tracklist__text"><span class="ae-tracklist__title">Static Between Stations</span><span class="ae-tracklist__artist">Mintopia</span></span>
        <span class="ae-tracklist__time">3:42</span>
      </button>
    </li>
    <li class="ae-tracklist__item">
      <button class="ae-tracklist__row" type="button">
        <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
        <img class="ae-tracklist__art" src="${demoMediaAssets.cover2}" alt="" />
        <span class="ae-tracklist__text"><span class="ae-tracklist__title">Cache Hit</span><span class="ae-tracklist__artist">The Severn Collective</span></span>
        <span class="ae-tracklist__time">4:08</span>
      </button>
    </li>
    <li class="ae-tracklist__item">
      <button class="ae-tracklist__row" type="button">
        <span class="ae-tracklist__index" aria-hidden="true"><span class="ae-tracklist__bars"><i></i><i></i><i></i></span></span>
        <img class="ae-tracklist__art" src="${demoMediaAssets.cover3}" alt="" />
        <span class="ae-tracklist__text"><span class="ae-tracklist__title">Longest Prefix Match</span><span class="ae-tracklist__artist">Packet Loss Ensemble</span></span>
        <span class="ae-tracklist__time">2:56</span>
      </button>
    </li>
  </ol>
</div>`;

const audioVueCode = `<AeAudioPlayer
  v-model:playing="playing"
  v-model:muted="muted"
  v-model:current-time="currentTime"
  v-model:active-track-index="activeIndex"
  :tracks="tracks"
/>
<AeTrackList
  v-model:active-index="activeIndex"
  v-model:paused="paused"
  :tracks="tracks"
/>`;

const attachmentsNativeHtml = `<ul class="ae-attachments" aria-label="Native attachments">
  <li class="ae-attachment">
    <span class="ae-attachment__icon"><i class="ae-i ae-i-file-text" aria-hidden="true"></i></span>
    <span class="ae-attachment__text"><span class="ae-attachment__name">aperture-install-guide.pdf</span><span class="ae-attachment__size">PDF, 2.4 MB</span></span>
    <span class="ae-attachment__actions"><a class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" href="#download-guide" aria-label="Download aperture-install-guide.pdf"><i class="ae-i ae-i-download" aria-hidden="true"></i></a></span>
  </li>
  <li class="ae-attachment">
    <span class="ae-attachment__icon"><i class="ae-i ae-i-package" aria-hidden="true"></i></span>
    <span class="ae-attachment__text"><span class="ae-attachment__name">atemlib-1.8.0.zip</span><span class="ae-attachment__size">ZIP, 612 KB</span></span>
    <span class="ae-attachment__actions"><a class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" href="#download-atemlib" aria-label="Download atemlib-1.8.0.zip"><i class="ae-i ae-i-download" aria-hidden="true"></i></a></span>
  </li>
  <li class="ae-attachment">
    <span class="ae-attachment__icon"><i class="ae-i ae-i-code" aria-hidden="true"></i></span>
    <span class="ae-attachment__text"><span class="ae-attachment__name">lancache-nodes.yaml</span><span class="ae-attachment__size">YAML, 3 KB</span></span>
    <span class="ae-attachment__actions"><a class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm" href="#download-yaml" aria-label="Download lancache-nodes.yaml"><i class="ae-i ae-i-download" aria-hidden="true"></i></a></span>
  </li>
</ul>`;

const attachmentsVueCode = `<AeAttachmentList :items="attachments" />`;

const avatarWallNativeHtml = `<div class="ae-stack">
  <ul class="ae-avatar-wall" aria-label="Team members (Native)">
    <li class="ae-avatar-wall__item"><span class="ae-avatar ae-avatar--lg ae-avatar--accent" aria-hidden="true">JS</span><span class="ae-avatar-wall__info"><span class="ae-avatar-wall__name">Jessica Smith</span><span class="ae-avatar-wall__role">Platform</span></span></li>
    <li class="ae-avatar-wall__item"><span class="ae-avatar ae-avatar--lg" aria-hidden="true">AK</span><span class="ae-avatar-wall__info"><span class="ae-avatar-wall__name">Amir Khan</span><span class="ae-avatar-wall__role">Network</span></span></li>
    <li class="ae-avatar-wall__item"><span class="ae-avatar ae-avatar--lg" aria-hidden="true">RO</span><span class="ae-avatar-wall__info"><span class="ae-avatar-wall__name">Rhian Owen</span><span class="ae-avatar-wall__role">Events</span></span></li>
    <li class="ae-avatar-wall__item"><span class="ae-avatar ae-avatar--lg ae-avatar--accent" aria-hidden="true">TP</span><span class="ae-avatar-wall__info"><span class="ae-avatar-wall__name">Tom Price</span><span class="ae-avatar-wall__role">Streaming</span></span></li>
  </ul>
  <ul class="ae-avatar-wall ae-avatar-wall--dense" aria-label="Attendees (Native)">
    <li><span class="ae-avatar ae-avatar--accent" role="img" aria-label="Jessica Smith">JS</span></li>
    <li><span class="ae-avatar" role="img" aria-label="Amir Khan">AK</span></li>
    <li><span class="ae-avatar" role="img" aria-label="Rhian Owen">RO</span></li>
    <li><span class="ae-avatar ae-avatar--accent" role="img" aria-label="Tom Price">TP</span></li>
    <li><span class="ae-avatar ae-avatar--more" role="img" aria-label="12 more">+12</span></li>
  </ul>
</div>`;

const avatarWallVueCode = `<AeAvatarWall :items="teamMembers" />
<AeAvatarWall :items="teamMembers" dense :overflow="12" />`;

const uploadsNativeHtml = `<ul class="ae-uploads" aria-label="Uploads (Native)">
  <li class="ae-upload" data-state="done" data-upload-id="nu1">
    <img class="ae-upload__thumb" src="${demoMediaAssets.art12}" alt="" />
    <div class="ae-upload__meta">
      <span class="ae-upload__name">stage-front.jpg</span>
      <span class="ae-upload__state">1.8 MB · uploaded</span>
      <div class="ae-upload__actions">
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-remove>Remove</button>
      </div>
    </div>
  </li>
  <li class="ae-upload" data-state="uploading" data-upload-id="nu2">
    <img class="ae-upload__thumb" src="${demoMediaAssets.art1}" alt="" />
    <div class="ae-upload__meta">
      <span class="ae-upload__name">rack-2.jpg</span>
      <span class="ae-upload__state">2.2 MB · uploading 64%</span>
      <span class="ae-upload__bar" role="progressbar" aria-label="Uploading rack-2.jpg" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100"><span style="--ae-progress: 64%"></span></span>
      <div class="ae-upload__actions">
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-cancel>Cancel</button>
      </div>
    </div>
  </li>
  <li class="ae-upload" data-state="error" data-upload-id="nu3">
    <img class="ae-upload__thumb" src="${demoMediaAssets.art2}" alt="" />
    <div class="ae-upload__meta">
      <span class="ae-upload__name">oled-closeup.png</span>
      <span class="ae-upload__state">Over the 5 MB limit</span>
      <div class="ae-upload__actions">
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-retry>Retry</button>
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-upload-remove>Remove</button>
      </div>
    </div>
  </li>
</ul>`;

const uploadsVueCode = `<AeUploadList
  :items="uploads"
  show-add
  add-label="Add images"
  @retry="handleRetry"
  @cancel="handleCancel"
  @remove="handleRemove"
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "variant / minWidth (AeGallery)",
    type: '"default" | "lg" | "mixed" / string',
    default: '"default"',
    description: "Responsive grid density or dense spanning layout.",
  },
  {
    name: "span / ratio / label (AePicture)",
    type: '"default" | "wide" | "tall" / string / string',
    default: '"default"',
    description: "Mixed-gallery span modifier, aspect-ratio token, and hover overlay label.",
  },
  {
    name: "items / open / index (AeLightbox)",
    type: "AeLightboxItem[] / boolean / number",
    default: "[] / false / 0",
    description:
      "Native dialog viewer with ArrowLeft/ArrowRight/Home/End/Escape navigation, delayed loading status, and 'This image could not be loaded.' error fallback.",
  },
  {
    name: "items / multi / wrap (AeCarousel)",
    type: "AeLightboxItem[] / boolean / boolean",
    default: "undefined / false / false",
    description: "Scroll-snap slide carousel respecting prefers-reduced-motion.",
  },
  {
    name: "tracks / playing / muted / currentTime (AeAudioPlayer)",
    type: "AeTrackItem[] / boolean / boolean / number",
    description: "Transport playback, seek, mute, and queue controls with tabular time formatting.",
  },
  {
    name: "tracks / activeIndex / paused (AeTrackList)",
    type: "AeTrackItem[] / number / boolean",
    description: "Numbered audio queue with animated equalizer bars that freeze when paused.",
  },
  {
    name: "items (AeAttachmentList)",
    type: "AeAttachmentItem[]",
    description:
      "Attachment rows using .ae-attachments / .ae-attachment with automatic file-size formatting and icon inference.",
  },
  {
    name: "items / dense / overflow (AeAvatarWall)",
    type: "AeAvatarWallItem[] / boolean / number",
    default: "[] / false / undefined",
    description: "People grid with compact dense variant and optional '+N' overflow tile.",
  },
  {
    name: "items / showAdd (AeUploadList)",
    type: "AeUploadItem[] / boolean",
    default: "[] / false",
    description:
      "Upload preview tiles with progress bar, error state, retry, cancel, and remove actions.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "open (AePicture)",
    payload: "MouseEvent",
    description: "Fired when an interactive tile is clicked.",
  },
  { name: "close (AeLightbox)", payload: "void", description: "Fired when the dialog closes." },
  {
    name: "seek / ended / trackChange (AeAudioPlayer)",
    payload: "number / void / [index, track]",
    description: "Emitted on scrubbing, completion, or track change.",
  },
  {
    name: "select (AeTrackList)",
    payload: "[index, track]",
    description: "Emitted when a track row is selected or toggled.",
  },
  {
    name: "retry / cancel / remove / add (AeUploadList)",
    payload: "AeUploadItem / void",
    description: "Emitted by tile actions or the add button.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "actions / caption (AePicture)",
    description: "Hover toolbar buttons and custom caption content.",
  },
  {
    name: "default / slide (AeCarousel)",
    description: "Custom slide markup or scoped slide renderer.",
  },
  {
    name: "media / default / footer (AeMediaCard)",
    description: "Custom top media, body copy, and card footer.",
  },
  {
    name: "actions (AeAttachmentList)",
    description: "Custom trailing action buttons per attachment row.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: 'data-ae-lightbox="<group>"',
    description: "Groups anchor triggers into one native <dialog> lightbox set via initMedia().",
  },
  {
    attribute: "data-ae-carousel-prev / -next",
    description: "Wires carousel previous and next scroll controls.",
  },
  {
    attribute: "data-ae-audio-play / -mute / -seek",
    description: "Wires AudioPlayer transport, mute, and seek slider controls.",
  },
  {
    attribute: "data-ae-queue",
    description: "Enables interactive track selection and pause toggling on .ae-tracklist.",
  },
  {
    attribute: "data-ae-upload-retry / -cancel / -remove",
    description: "Dispatches ae-upload:retry, ae-upload:cancel, and ae-upload:remove events.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-gallery / .ae-masonry / .ae-picture",
    description:
      "Responsive grids (--lg, --mixed), column masonry, and picture tiles (--wide, --tall).",
  },
  {
    className: ".ae-lightbox",
    description:
      "Native <dialog> lightbox with data-state loading/error handling and .ae-lightbox__status.",
  },
  {
    className: ".ae-carousel",
    description: "Scroll-snap track, dot controls, and --multi three-up layout.",
  },
  {
    className: ".ae-media-card",
    description: "Edge-to-edge 16:9 media header paired with .ae-card body and footer.",
  },
  {
    className: ".ae-audio / .ae-tracklist",
    description: "Audio transport strip and numbered track queue with equalizer bars.",
  },
  {
    className: ".ae-attachments / .ae-attachment",
    description: "Clean-slate 1.0 attachment rows with zero collision with Tier 1 .ae-file-input.",
  },
  { className: ".ae-avatar-wall", description: "People grid with --dense compact layout." },
  {
    className: ".ae-uploads / .ae-upload",
    description: "Upload preview grid with progress bar, error state, actions, and --add tile.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Media and attachments"
    description="Tier 2 media galleries, lightbox, carousels, audio transport, track queues, file attachments, avatar walls, and upload previews shipped exclusively on the /media subpath."
    package-path="@applied-entropy/styles/media · @applied-entropy/web/media · @applied-entropy/vue/media"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Gallery, mixed ratios, and masonry"
      description="Uniform grids, spanning mixed grids (.ae-picture--wide and --tall), and natural-ratio CSS masonry."
      :native-html="galleryNativeHtml"
      :vue-code="galleryVueCode"
      stacked
    >
      <template #vue>
        <div class="ae-stack">
          <AeGallery>
            <AePicture
              :src="demoMediaAssets.art1"
              alt="Placeholder 01"
              title="Placeholder 01"
              caption="Default grid tile"
            />
            <AePicture
              :src="demoMediaAssets.network"
              alt="Edge topology"
              title="Edge topology"
              caption="AS204776 edge and core"
            />
          </AeGallery>
          <AeGallery variant="mixed">
            <AePicture span="wide" :src="demoMediaAssets.art5" alt="Wide tile" label="Wide span" />
            <AePicture span="tall" :src="demoMediaAssets.art6" alt="Tall tile" label="Tall span" />
            <AePicture :src="demoMediaAssets.routes" alt="Route map" label="Route map" />
          </AeGallery>
          <AeMasonry>
            <AePicture :src="demoMediaAssets.art9" alt="Masonry 01" />
            <AePicture :src="demoMediaAssets.art10" alt="Masonry 02" />
            <AePicture :src="demoMediaAssets.art11" alt="Masonry 03" />
          </AeMasonry>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Lightbox"
      description="Native top-layer dialog with ArrowLeft/ArrowRight/Home/End/Escape navigation, counter, delayed loading status, and error fallback."
      :native-html="lightboxNativeHtml"
      :vue-code="lightboxVueCode"
      @native-ready="wireNativeMedia"
    >
      <template #vue>
        <div>
          <AeGallery>
            <AePicture
              v-for="(item, idx) in lightboxItems"
              :key="item.src"
              :src="item.src"
              :alt="item.alt ?? ''"
              interactive
              :data-sc-vue-lb-trigger="idx === 0 ? '' : undefined"
              @open="openVueLightbox(idx)"
            />
          </AeGallery>
          <AeLightbox
            v-model:open="vueLightboxOpen"
            v-model:index="vueLightboxIndex"
            :items="lightboxItems"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Carousel"
      description="Single and multi-item scroll-snap tracks with dot indicators, arrow-key support, and prefers-reduced-motion respect."
      :native-html="carouselNativeHtml"
      :vue-code="carouselVueCode"
      stacked
      @native-ready="wireNativeMedia"
    >
      <template #vue>
        <div class="ae-stack">
          <AeCarousel label="Single-slide carousel (Vue)" :items="carouselSlides" />
          <AeCarousel label="Multi-slide carousel (Vue)" :items="multiSlides" multi />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Media card"
      description="Edge-to-edge 16:9 media above card body text and an optional action footer."
      :native-html="mediaCardNativeHtml"
      :vue-code="mediaCardVueCode"
    >
      <template #vue>
        <AeMediaCard
          style="width: min(100%, 340px)"
          :src="demoMediaAssets.art9"
          alt="Severn LAN 2026 album"
          title="Severn LAN 2026"
          text="Placeholder album for event images."
        >
          <template #footer>
            <a class="ae-btn ae-btn--ghost ae-btn--sm" href="#album">Open album</a>
            <span class="ae-badge">24 images</span>
          </template>
        </AeMediaCard>
      </template>
    </DemoStage>

    <DemoStage
      title="Audio player and track list"
      description="Playback, seek, mute, and queue controls with tabular time formatting from Headless Core."
      :native-html="audioNativeHtml"
      :vue-code="audioVueCode"
      @native-ready="wireNativeMedia"
    >
      <template #vue>
        <div class="ae-stack">
          <AeAudioPlayer
            v-model:playing="vuePlaying"
            v-model:muted="vueMuted"
            v-model:current-time="vueCurrentTime"
            v-model:active-track-index="vueTrackIndex"
            :tracks="audioTracks"
          />
          <AeTrackList
            v-model:active-index="vueTrackIndex"
            v-model:paused="vueQueuePaused"
            label="Vue track list"
            :tracks="audioTracks"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Attachment list"
      description="Clean-slate 1.0 .ae-attachments / .ae-attachment rows with zero collision with Tier 1 .ae-file-input."
      :native-html="attachmentsNativeHtml"
      :vue-code="attachmentsVueCode"
    >
      <template #vue>
        <AeAttachmentList label="Vue attachments" :items="attachments" />
      </template>
    </DemoStage>

    <DemoStage
      title="Avatar wall"
      description="People grid in default labelled layout and compact dense layout."
      :native-html="avatarWallNativeHtml"
      :vue-code="avatarWallVueCode"
    >
      <template #vue>
        <div class="ae-stack">
          <AeAvatarWall label="Team members (Vue)" :items="teamMembers" />
          <AeAvatarWall label="Attendees (Vue)" :items="teamMembers" dense :overflow="12" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Upload list"
      description="Upload preview grid with progress bar, error highlight, retry, cancel, and remove actions."
      :native-html="uploadsNativeHtml"
      :vue-code="uploadsVueCode"
      stacked
      @native-ready="wireNativeMedia"
    >
      <template #vue>
        <AeUploadList
          label="Uploads (Vue)"
          :items="vueUploads"
          show-add
          add-label="Add images"
          @retry="handleUploadRetry"
          @cancel="handleUploadCancel"
          @remove="handleUploadRemove"
        />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
