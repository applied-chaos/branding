import type { AeHandle } from "@applied-entropy/core";
import { selectTrackInQueue, type AeQueueState } from "@applied-entropy/core/media";

export interface AeTrackListOptions {
  onSelect?: (state: AeQueueState, item: HTMLElement | undefined) => void;
}

export interface AeTrackListHandle extends AeHandle<AeTrackListOptions> {
  select: (index: number) => void;
  togglePause: () => void;
  getState: () => AeQueueState;
}

const activeTrackLists = new WeakMap<HTMLElement, AeTrackListHandle>();

export function createTrackList(
  listEl: HTMLElement,
  options: AeTrackListOptions = {},
): AeTrackListHandle {
  const existing = activeTrackLists.get(listEl);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let currentOptions: AeTrackListOptions = { ...options };
  let destroyed = false;

  const getItems = (): HTMLElement[] =>
    Array.from(listEl.querySelectorAll<HTMLElement>(".ae-tracklist__item"));

  const initialItems = getItems();
  const initialActive = initialItems.findIndex(
    (item) => item.getAttribute("aria-current") === "true",
  );

  let state: AeQueueState = {
    activeIndex: initialActive,
    paused: listEl.hasAttribute("data-paused") || initialActive < 0,
  };

  const controller = new AbortController();
  const { signal } = controller;

  function render(): void {
    const items = getItems();
    items.forEach((item, idx) => {
      if (idx === state.activeIndex) {
        item.setAttribute("aria-current", "true");
      } else {
        item.removeAttribute("aria-current");
      }
    });
    listEl.toggleAttribute("data-paused", state.paused);
  }

  function applyState(next: AeQueueState): void {
    state = next;
    render();
    const item = state.activeIndex >= 0 ? getItems()[state.activeIndex] : undefined;
    currentOptions.onSelect?.({ ...state }, item);
    listEl.dispatchEvent(
      new CustomEvent("ae-tracklist:select", {
        bubbles: true,
        detail: { ...state, item },
      }),
    );
  }

  function select(index: number): void {
    if (destroyed) {
      return;
    }
    const items = getItems();
    const next = selectTrackInQueue(state, index, items.length);
    applyState(next);
  }

  function togglePause(): void {
    if (destroyed || state.activeIndex < 0) {
      return;
    }
    applyState({ activeIndex: state.activeIndex, paused: !state.paused });
  }

  listEl.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const row = target.closest(".ae-tracklist__row");
      if (!row) {
        return;
      }
      const item = row.closest<HTMLElement>(".ae-tracklist__item");
      if (!item) {
        return;
      }
      const idx = getItems().indexOf(item);
      if (idx >= 0) {
        select(idx);
      }
    },
    { signal },
  );

  render();

  const handle: AeTrackListHandle = {
    select,
    togglePause,
    getState: () => ({ ...state }),
    update(nextOptions?: Partial<AeTrackListOptions>) {
      if (destroyed) {
        return;
      }
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
      render();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      controller.abort();
      activeTrackLists.delete(listEl);
    },
  };

  activeTrackLists.set(listEl, handle);
  return handle;
}
