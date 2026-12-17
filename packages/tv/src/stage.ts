export const TV_STAGE_WIDTH = 1920;
export const TV_STAGE_HEIGHT = 1080;

const activeCleanups = new WeakMap<HTMLElement, () => void>();

export function stage(el: HTMLElement): () => void {
  const existing = activeCleanups.get(el);
  if (existing) {
    return existing;
  }

  const parent = el.parentElement;
  if (!parent) {
    return () => {};
  }

  el.dataset.aeInit = "1";

  const fit = (): void => {
    const scale = Math.min(
      parent.clientWidth / TV_STAGE_WIDTH,
      parent.clientHeight / TV_STAGE_HEIGHT,
    );
    el.style.transform = `scale(${scale})`;
    el.style.left = `${(parent.clientWidth - TV_STAGE_WIDTH * scale) / 2}px`;
    el.style.top = `${(parent.clientHeight - TV_STAGE_HEIGHT * scale) / 2}px`;
  };

  fit();

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(fit);
    observer.observe(parent);
  } else {
    window.addEventListener("resize", fit);
  }

  const cleanup = (): void => {
    if (observer) {
      observer.disconnect();
      observer = null;
    } else {
      window.removeEventListener("resize", fit);
    }
    activeCleanups.delete(el);
    delete el.dataset.aeInit;
  };

  activeCleanups.set(el, cleanup);
  return cleanup;
}
