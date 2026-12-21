/** Scrolls `scroller` horizontally so `target` is fully visible. Never scrolls ancestors or the page. */
export function revealInScroller(scroller: HTMLElement, target: HTMLElement): void {
  const box = scroller.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  if (box.width === 0 || scroller.scrollWidth <= scroller.clientWidth) {
    return;
  }
  const delta = rect.left < box.left ? rect.left - box.left : Math.max(0, rect.right - box.right);
  if (delta !== 0) {
    scroller.scrollBy({ left: delta });
  }
}
