import type { AeHandle } from "@applied-entropy/core";
import {
  clampMediaIndex,
  findNearestSlideIndex,
  resolveMediaNavKey,
  resolveScrollBehavior,
  stepMediaIndex,
} from "@applied-entropy/core/media";

export interface AeCarouselOptions {
  wrap?: boolean;
  onIndexChange?: (index: number) => void;
}

export interface AeCarouselHandle extends AeHandle<AeCarouselOptions> {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  getIndex: () => number;
}

const activeCarousels = new WeakMap<HTMLElement, AeCarouselHandle>();

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createCarousel(
  carousel: HTMLElement,
  options: AeCarouselOptions = {},
): AeCarouselHandle {
  const existing = activeCarousels.get(carousel);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let currentOptions: AeCarouselOptions = { ...options };
  let currentIndex = 0;
  let destroyed = false;
  let rafId: number | null = null;

  const controller = new AbortController();
  const { signal } = controller;

  const getTrack = (): HTMLElement | null =>
    carousel.querySelector<HTMLElement>(".ae-carousel__track");

  const getSlides = (): HTMLElement[] => {
    const track = getTrack();
    if (!track) {
      return [];
    }
    return Array.from(track.querySelectorAll<HTMLElement>(".ae-carousel__slide"));
  };

  function buildDots(): void {
    const dotsList = carousel.querySelector<HTMLElement>(".ae-carousel__dots");
    if (!dotsList) {
      return;
    }
    const slides = getSlides();
    dotsList.innerHTML = "";
    slides.forEach((_, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "ae-carousel__dot";
      btn.type = "button";
      btn.dataset.aeCarouselDot = String(idx);
      btn.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      btn.setAttribute("aria-current", String(idx === currentIndex));
      li.append(btn);
      dotsList.append(li);
    });
  }

  function syncControls(): void {
    const slides = getSlides();
    const total = slides.length;
    if (total === 0) {
      currentIndex = -1;
    } else {
      currentIndex = clampMediaIndex(currentIndex, total);
    }

    const dots = carousel.querySelectorAll<HTMLButtonElement>(".ae-carousel__dot");
    dots.forEach((dot, idx) => {
      dot.setAttribute("aria-current", String(idx === currentIndex));
    });

    const wrap = Boolean(currentOptions.wrap);
    const prevBtn = carousel.querySelector<HTMLButtonElement>("[data-ae-carousel-prev]");
    const nextBtn = carousel.querySelector<HTMLButtonElement>("[data-ae-carousel-next]");
    if (prevBtn) {
      prevBtn.disabled = total < 2 || (!wrap && currentIndex <= 0);
    }
    if (nextBtn) {
      nextBtn.disabled = total < 2 || (!wrap && currentIndex >= total - 1);
    }
  }

  function syncFromScroll(): void {
    const track = getTrack();
    const slides = getSlides();
    if (!track || slides.length === 0) {
      syncControls();
      return;
    }
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const offsets = slides.map((slide) => slide.offsetLeft - track.offsetLeft);
    const nearest = findNearestSlideIndex(track.scrollLeft, offsets, maxScroll);
    if (nearest >= 0 && nearest !== currentIndex) {
      currentIndex = nearest;
      currentOptions.onIndexChange?.(currentIndex);
    }
    syncControls();
  }

  function goTo(targetIndex: number): void {
    const track = getTrack();
    const slides = getSlides();
    if (!track || slides.length === 0) {
      return;
    }
    const nextIdx = clampMediaIndex(targetIndex, slides.length);
    const slide = slides[nextIdx];
    if (!slide) {
      return;
    }
    currentIndex = nextIdx;
    const left = Math.max(0, slide.offsetLeft - track.offsetLeft);
    track.scrollTo({
      left,
      behavior: resolveScrollBehavior(prefersReducedMotion()),
    });
    syncControls();
    currentOptions.onIndexChange?.(currentIndex);
  }

  function step(delta: number): void {
    const slides = getSlides();
    if (slides.length === 0) {
      return;
    }
    const nextIdx = stepMediaIndex(currentIndex, delta, slides.length, {
      wrap: currentOptions.wrap,
    });
    if (nextIdx !== currentIndex) {
      goTo(nextIdx);
    }
  }

  carousel.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest("[data-ae-carousel-prev]")) {
        step(-1);
        return;
      }
      if (target.closest("[data-ae-carousel-next]")) {
        step(1);
        return;
      }
      const dot = target.closest<HTMLButtonElement>(".ae-carousel__dot");
      if (dot) {
        const dotIdx = Number(dot.dataset.aeCarouselDot ?? dot.dataset.i);
        if (Number.isFinite(dotIdx)) {
          goTo(dotIdx);
        }
      }
    },
    { signal },
  );

  const track = getTrack();
  let resizeObserver: ResizeObserver | null = null;

  if (track) {
    track.addEventListener(
      "keydown",
      (event) => {
        const slides = getSlides();
        const nextIdx = resolveMediaNavKey(event.key, currentIndex, slides.length, {
          wrap: currentOptions.wrap,
        });
        if (nextIdx !== null) {
          event.preventDefault();
          if (nextIdx !== currentIndex) {
            goTo(nextIdx);
          }
        }
      },
      { signal },
    );

    track.addEventListener(
      "scroll",
      () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (!destroyed) {
            syncFromScroll();
          }
        });
      },
      { passive: true, signal },
    );

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (!destroyed) {
          syncFromScroll();
        }
      });
      resizeObserver.observe(track);
    }
  }

  buildDots();
  syncControls();

  const handle: AeCarouselHandle = {
    next: () => step(1),
    prev: () => step(-1),
    goTo,
    getIndex: () => currentIndex,
    update(nextOptions?: Partial<AeCarouselOptions>) {
      if (destroyed) {
        return;
      }
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
      buildDots();
      syncControls();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      controller.abort();
      resizeObserver?.disconnect();
      resizeObserver = null;
      activeCarousels.delete(carousel);
    },
  };

  activeCarousels.set(carousel, handle);
  return handle;
}
