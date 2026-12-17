<script setup lang="ts">
import {
  clampMediaIndex,
  findNearestSlideIndex,
  resolveMediaNavKey,
  resolveScrollBehavior,
  stepMediaIndex,
  type AeLightboxItem,
} from "@applied-entropy/core/media";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import AeIcon from "../AeIcon.vue";

export interface AeCarouselProps {
  items?: readonly AeLightboxItem[];
  multi?: boolean;
  wrap?: boolean;
  label?: string;
  trackLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  dotsLabel?: string;
  hideDots?: boolean;
}

const props = withDefaults(defineProps<AeCarouselProps>(), {
  items: undefined,
  multi: false,
  wrap: false,
  label: "Carousel",
  trackLabel: "Slides, use the arrow keys",
  prevLabel: "Previous slide",
  nextLabel: "Next slide",
  dotsLabel: "Choose slide",
  hideDots: false,
});

const index = defineModel<number>("index", { default: 0 });
const trackRef = useTemplateRef<HTMLElement>("trackEl");
const domSlideCount = ref(0);

let rafId: number | null = null;
let resizeObserver: ResizeObserver | null = null;

const slideCount = computed(() => (props.items ? props.items.length : domSlideCount.value));
const activeIndex = computed(() =>
  slideCount.value > 0 ? clampMediaIndex(index.value, slideCount.value) : -1,
);
const prevDisabled = computed(
  () => slideCount.value < 2 || (!props.wrap && activeIndex.value <= 0),
);
const nextDisabled = computed(
  () => slideCount.value < 2 || (!props.wrap && activeIndex.value >= slideCount.value - 1),
);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getSlideElements(): HTMLElement[] {
  const track = trackRef.value;
  if (!track) {
    return [];
  }
  return Array.from(track.querySelectorAll<HTMLElement>(".ae-carousel__slide"));
}

function refreshSlideCount(): void {
  if (!props.items) {
    domSlideCount.value = getSlideElements().length;
  }
}

function scrollToIndex(targetIndex: number): void {
  const track = trackRef.value;
  const slides = getSlideElements();
  if (!track || slides.length === 0) {
    return;
  }
  const clamped = clampMediaIndex(targetIndex, slides.length);
  const slide = slides[clamped];
  if (!slide) {
    return;
  }
  index.value = clamped;
  const left = Math.max(0, slide.offsetLeft - track.offsetLeft);
  track.scrollTo({
    left,
    behavior: resolveScrollBehavior(prefersReducedMotion()),
  });
}

function step(delta: number): void {
  const total = slideCount.value;
  if (total === 0) {
    return;
  }
  const nextIndex = stepMediaIndex(activeIndex.value, delta, total, {
    wrap: props.wrap,
  });
  if (nextIndex !== activeIndex.value) {
    scrollToIndex(nextIndex);
  }
}

function syncFromScroll(): void {
  const track = trackRef.value;
  const slides = getSlideElements();
  if (!track || slides.length === 0) {
    return;
  }
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
  const offsets = slides.map((slide) => slide.offsetLeft - track.offsetLeft);
  const nearest = findNearestSlideIndex(track.scrollLeft, offsets, maxScroll);
  if (nearest >= 0 && nearest !== index.value) {
    index.value = nearest;
  }
}

function handleScroll(): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
  }
  rafId = requestAnimationFrame(() => {
    rafId = null;
    syncFromScroll();
  });
}

function handleTrackKeydown(event: KeyboardEvent): void {
  const nextIndex = resolveMediaNavKey(event.key, activeIndex.value, slideCount.value, {
    wrap: props.wrap,
  });
  if (nextIndex !== null) {
    event.preventDefault();
    if (nextIndex !== activeIndex.value) {
      scrollToIndex(nextIndex);
    }
  }
}

watch(
  () => props.items?.length,
  () => {
    void nextTick(() => {
      refreshSlideCount();
    });
  },
);

onMounted(() => {
  refreshSlideCount();
  const track = trackRef.value;
  if (track && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      refreshSlideCount();
      syncFromScroll();
    });
    resizeObserver.observe(track);
  }
});

onBeforeUnmount(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  resizeObserver?.disconnect();
  resizeObserver = null;
});

defineExpose({
  next: () => step(1),
  prev: () => step(-1),
  goTo: scrollToIndex,
});
</script>

<template>
  <div
    class="ae-carousel"
    :class="{ 'ae-carousel--multi': multi }"
    role="region"
    aria-roledescription="carousel"
    :aria-label="label"
  >
    <div
      ref="trackEl"
      class="ae-carousel__track"
      tabindex="0"
      :aria-label="trackLabel"
      @scroll.passive="handleScroll"
      @keydown="handleTrackKeydown"
    >
      <template v-if="items">
        <figure v-for="(item, idx) in items" :key="`${item.src}-${idx}`" class="ae-carousel__slide">
          <slot name="slide" :item="item" :index="idx">
            <img :src="item.src" :alt="item.alt ?? ''" />
            <figcaption v-if="item.caption">{{ item.caption }}</figcaption>
          </slot>
        </figure>
      </template>
      <slot v-else />
    </div>

    <div class="ae-carousel__footer">
      <ul v-if="!hideDots" class="ae-carousel__dots" :aria-label="dotsLabel">
        <li v-for="n in slideCount" :key="n">
          <button
            class="ae-carousel__dot"
            type="button"
            :aria-label="`Go to slide ${n}`"
            :aria-current="n - 1 === activeIndex ? 'true' : 'false'"
            @click="scrollToIndex(n - 1)"
          />
        </li>
      </ul>
      <div class="ae-carousel__buttons">
        <button
          class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm"
          type="button"
          data-ae-carousel-prev
          :aria-label="prevLabel"
          :disabled="prevDisabled"
          @click="step(-1)"
        >
          <AeIcon name="chevron-left" />
        </button>
        <button
          class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm"
          type="button"
          data-ae-carousel-next
          :aria-label="nextLabel"
          :disabled="nextDisabled"
          @click="step(1)"
        >
          <AeIcon name="chevron-right" />
        </button>
      </div>
    </div>
  </div>
</template>
