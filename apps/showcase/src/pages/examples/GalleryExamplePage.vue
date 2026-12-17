<script setup lang="ts">
import {
  AeButton,
  AeCopyButton,
  AeDropzone,
  AeEmpty,
  AeModal,
  AeTabs,
  useToast,
  type AeSidebarSection,
} from "@applied-entropy/vue";
import {
  AeGallery,
  AeLightbox,
  AePicture,
  AeUploadList,
  type AeLightboxItem,
  type AeUploadItem,
} from "@applied-entropy/vue/media";
import { computed, ref } from "vue";
import { demoMediaAssets } from "../../lib/demoMediaAssets.js";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

interface PhotoItem {
  id: string;
  src: string;
  title: string;
  file: string;
  url: string;
  orientation: "landscape" | "other";
}

const allPhotos: readonly PhotoItem[] = [
  {
    id: "01",
    src: demoMediaAssets.art1,
    title: "Placeholder 01",
    file: "placeholder-01.svg",
    url: "https://photos.example.net/severn-lan-12/01",
    orientation: "landscape",
  },
  {
    id: "02",
    src: demoMediaAssets.art2,
    title: "Placeholder 02",
    file: "placeholder-02.svg",
    url: "https://photos.example.net/severn-lan-12/02",
    orientation: "other",
  },
  {
    id: "03",
    src: demoMediaAssets.art3,
    title: "Placeholder 03",
    file: "placeholder-03.svg",
    url: "https://photos.example.net/severn-lan-12/03",
    orientation: "landscape",
  },
  {
    id: "04",
    src: demoMediaAssets.art4,
    title: "Placeholder 04",
    file: "placeholder-04.svg",
    url: "https://photos.example.net/severn-lan-12/04",
    orientation: "landscape",
  },
  {
    id: "05",
    src: demoMediaAssets.art5,
    title: "Placeholder 05",
    file: "placeholder-05.svg",
    url: "https://photos.example.net/severn-lan-12/05",
    orientation: "other",
  },
  {
    id: "06",
    src: demoMediaAssets.art6,
    title: "Placeholder 06",
    file: "placeholder-06.svg",
    url: "https://photos.example.net/severn-lan-12/06",
    orientation: "landscape",
  },
  {
    id: "07",
    src: demoMediaAssets.art7,
    title: "Placeholder 07",
    file: "placeholder-07.svg",
    url: "https://photos.example.net/severn-lan-12/07",
    orientation: "landscape",
  },
  {
    id: "08",
    src: demoMediaAssets.art8,
    title: "Placeholder 08",
    file: "placeholder-08.svg",
    url: "https://photos.example.net/severn-lan-12/08",
    orientation: "landscape",
  },
  {
    id: "09",
    src: demoMediaAssets.art9,
    title: "Placeholder 09",
    file: "placeholder-09.svg",
    url: "https://photos.example.net/severn-lan-12/09",
    orientation: "landscape",
  },
  {
    id: "10",
    src: demoMediaAssets.art10,
    title: "Placeholder 10",
    file: "placeholder-10.svg",
    url: "https://photos.example.net/severn-lan-12/10",
    orientation: "other",
  },
  {
    id: "11",
    src: demoMediaAssets.art11,
    title: "Placeholder 11",
    file: "placeholder-11.svg",
    url: "https://photos.example.net/severn-lan-12/11",
    orientation: "landscape",
  },
  {
    id: "12",
    src: demoMediaAssets.art12,
    title: "Placeholder 12",
    file: "placeholder-12.svg",
    url: "https://photos.example.net/severn-lan-12/12",
    orientation: "other",
  },
];

const landscapePhotos = computed(() => allPhotos.filter((p) => p.orientation === "landscape"));
const otherPhotos = computed(() => allPhotos.filter((p) => p.orientation === "other"));

const activeTab = ref("all");
const previewEmpty = ref(false);
const uploadOpen = ref(false);
const droppedFiles = ref<File[]>([]);

const lightboxOpen = ref(false);
const lightboxIndex = ref(0);
const lightboxItems = ref<AeLightboxItem[]>([]);

function openLightbox(list: readonly PhotoItem[], idx: number): void {
  lightboxItems.value = list.map((p) => ({ src: p.src, alt: p.title, caption: p.title }));
  lightboxIndex.value = idx;
  lightboxOpen.value = true;
}

const uploads = ref<AeUploadItem[]>([
  { id: "u1", name: "stage-front.jpg", size: "1.8 MB", state: "done", thumb: demoMediaAssets.art1 },
  {
    id: "u2",
    name: "rack-2.jpg",
    size: "2.2 MB",
    state: "uploading",
    progress: 64,
    thumb: demoMediaAssets.art2,
  },
]);

function removeUpload(item: AeUploadItem): void {
  uploads.value = uploads.value.filter((u) => u.id !== item.id);
}

const sidebarSections: AeSidebarSection[] = [
  {
    heading: "Media",
    collapsible: true,
    open: true,
    items: [
      { label: "Photos", icon: "photo", href: "#/examples/gallery", current: true, badge: 12 },
      { label: "Videos", icon: "video", href: "#/examples/gallery", badge: 2 },
      { label: "Audio", icon: "music", href: "#/examples/music" },
      { label: "Documents", icon: "file", href: "#/examples/files" },
    ],
  },
  {
    heading: "Manage",
    collapsible: true,
    open: true,
    items: [
      { label: "Contributors", icon: "users", href: "#/examples/profile" },
      { label: "Settings", icon: "settings", href: "#/examples/settings" },
    ],
  },
];

const breadcrumbs = [
  { label: "Events", href: "#/examples/dashboard" },
  { label: "Severn LAN 12", href: "#/examples/dashboard" },
  { label: "Photos", current: true },
];

const photoTabs = [
  { id: "all", label: "All", count: 12 },
  { id: "land", label: "Landscape", count: 8 },
  { id: "other", label: "Square and portrait", count: 4 },
];
</script>

<template>
  <AppExampleShell
    variant="sidebar"
    rail-mode="auto"
    rail-key="lancache"
    sidebar-ink
    brand-name="Severn LAN 12"
    brand-context="Event media"
    :sidebar-sections="sidebarSections"
    sidebar-footer-user
    :breadcrumbs="breadcrumbs"
    show-notifications
    :show-header-user-menu="false"
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page ae-page--full">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Photos</h1>
            <p class="ae-page-header__desc">
              Event photos go here. Placeholder artwork shown; click a tile to view it full size.
            </p>
          </div>
          <div class="ae-page-header__actions">
            <AeButton
              variant="quiet"
              icon="eye"
              :aria-pressed="previewEmpty ? 'true' : 'false'"
              @click="previewEmpty = !previewEmpty"
            >
              {{ previewEmpty ? "Show photos" : "Preview empty state" }}
            </AeButton>
            <AeButton variant="primary" icon="upload" @click="uploadOpen = true">
              Upload photos
            </AeButton>
          </div>
        </div>
      </header>

      <AeTabs v-if="!previewEmpty" v-model="activeTab" :tabs="photoTabs" label="Photo categories">
        <template #all>
          <AeGallery min-width="240px">
            <AePicture
              v-for="(photo, idx) in allPhotos"
              :key="photo.id"
              :src="photo.src"
              :alt="photo.title"
              :title="photo.title"
              ratio="4 / 3"
              loading="eager"
              interactive
              @open="openLightbox(allPhotos, idx)"
            >
              <template #actions>
                <AeButton
                  variant="ghost"
                  size="sm"
                  icon-only
                  icon="download"
                  :aria-label="`Download ${photo.title}`"
                  @click="
                    toast({ title: 'Download started', message: photo.file, tone: 'success' })
                  "
                />
                <AeCopyButton
                  :value="photo.url"
                  size="sm"
                  icon-only
                  :aria-label="`Copy link to ${photo.title}`"
                />
              </template>
            </AePicture>
          </AeGallery>
        </template>

        <template #land>
          <AeGallery min-width="240px">
            <AePicture
              v-for="(photo, idx) in landscapePhotos"
              :key="photo.id"
              :src="photo.src"
              :alt="photo.title"
              :title="photo.title"
              ratio="4 / 3"
              loading="eager"
              interactive
              @open="openLightbox(landscapePhotos, idx)"
            >
              <template #actions>
                <AeButton
                  variant="ghost"
                  size="sm"
                  icon-only
                  icon="download"
                  :aria-label="`Download ${photo.title}`"
                  @click="
                    toast({ title: 'Download started', message: photo.file, tone: 'success' })
                  "
                />
                <AeCopyButton
                  :value="photo.url"
                  size="sm"
                  icon-only
                  :aria-label="`Copy link to ${photo.title}`"
                />
              </template>
            </AePicture>
          </AeGallery>
        </template>

        <template #other>
          <AeGallery min-width="240px">
            <AePicture
              v-for="(photo, idx) in otherPhotos"
              :key="photo.id"
              :src="photo.src"
              :alt="photo.title"
              :title="photo.title"
              ratio="4 / 3"
              loading="eager"
              interactive
              @open="openLightbox(otherPhotos, idx)"
            >
              <template #actions>
                <AeButton
                  variant="ghost"
                  size="sm"
                  icon-only
                  icon="download"
                  :aria-label="`Download ${photo.title}`"
                  @click="
                    toast({ title: 'Download started', message: photo.file, tone: 'success' })
                  "
                />
                <AeCopyButton
                  :value="photo.url"
                  size="sm"
                  icon-only
                  :aria-label="`Copy link to ${photo.title}`"
                />
              </template>
            </AePicture>
          </AeGallery>
        </template>
      </AeTabs>

      <AeEmpty
        v-else
        variant="boxed"
        icon="photo"
        title="No photos yet"
        description="Photos from the event appear here for the whole crew, sorted by category. Upload a few to start the gallery."
      >
        <template #actions>
          <AeButton variant="primary" icon="upload" @click="uploadOpen = true">
            Upload photos
          </AeButton>
        </template>
      </AeEmpty>
    </div>

    <AeLightbox v-model:open="lightboxOpen" v-model:index="lightboxIndex" :items="lightboxItems" />

    <AeModal v-model:open="uploadOpen" title="Upload photos">
      <div class="ae-stack">
        <AeDropzone
          v-model="droppedFiles"
          accept="image/png,image/jpeg,image/svg+xml"
          multiple
          max-size="5 MB"
          title="Drop photos here or"
          action-text="choose files"
          hint="PNG, JPEG or SVG, up to 5 MB each."
        />
        <AeUploadList :items="uploads" @remove="removeUpload" />
      </div>
      <template #footer>
        <AeButton variant="ghost" @click="uploadOpen = false">Cancel</AeButton>
        <AeButton
          variant="primary"
          @click="
            uploadOpen = false;
            toast({
              title: 'Photos added',
              message: '2 photos are now in the gallery.',
              tone: 'success',
            });
          "
        >
          Done
        </AeButton>
      </template>
    </AeModal>
  </AppExampleShell>
</template>
