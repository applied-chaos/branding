import {
  computeAnchorPosition,
  getDefaultLocale,
  getNextRovingIndex,
  type AeHandle,
} from "@applied-entropy/core";
import {
  formatKanbanAnnouncement,
  resolveKanbanKeyboardMove,
  type AeKanbanColumn,
} from "@applied-entropy/core/planning";

export interface AeKanbanMoveDetail {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
  announcement: string;
}

export interface AeKanbanOptions {
  locale?: string;
  onMove?: (detail: AeKanbanMoveDetail) => void;
}

export interface AeKanbanHandle extends AeHandle<AeKanbanOptions> {
  moveCard: (cardId: string, targetColumnId: string, targetIndex?: number) => boolean;
  getState: () => AeKanbanColumn[];
}

const activeKanbans = new WeakMap<HTMLElement, AeKanbanHandle>();

export function createKanban(element: HTMLElement, options: AeKanbanOptions = {}): AeKanbanHandle {
  const existing = activeKanbans.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeKanbanOptions = { ...options };
  const controller = new AbortController();
  let destroyed = false;
  let draggedCard: HTMLElement | null = null;
  let activeTrigger: HTMLButtonElement | null = null;
  let moveMenu: HTMLDivElement | null = null;

  const doc = element.ownerDocument;
  let liveRegion = element.querySelector<HTMLElement>(".ae-kanban__live");
  let ownsLiveRegion = false;
  if (!liveRegion) {
    liveRegion = doc.createElement("div");
    liveRegion.className = "ae-kanban__live";
    liveRegion.setAttribute("role", "status");
    liveRegion.setAttribute("aria-live", "polite");
    element.append(liveRegion);
    ownsLiveRegion = true;
  }

  const getLocale = (): string => current.locale ?? element.dataset.locale ?? getDefaultLocale();

  const getColumns = (): HTMLElement[] =>
    Array.from(element.querySelectorAll<HTMLElement>(".ae-kanban__col"));

  const getColId = (col: HTMLElement, idx: number): string => {
    if (!col.dataset.col) {
      col.dataset.col = `col-${idx + 1}`;
    }
    return col.dataset.col;
  };

  const getCardId = (card: HTMLElement, fallbackIdx: number): string => {
    if (!card.dataset.card) {
      card.dataset.card = `card-${fallbackIdx + 1}`;
    }
    return card.dataset.card;
  };

  const getColTitle = (col: HTMLElement): string =>
    col.querySelector<HTMLElement>(".ae-kanban__name")?.textContent?.trim() ??
    col.getAttribute("aria-label") ??
    col.dataset.col ??
    "";

  const getCardTitle = (card: HTMLElement): string =>
    card.querySelector<HTMLElement>(".ae-kanban__title")?.textContent?.trim() ??
    card.dataset.card ??
    "";

  const getCardsInCol = (col: HTMLElement): HTMLElement[] =>
    Array.from(col.querySelectorAll<HTMLElement>(".ae-kanban__card"));

  const snapshotColumns = (): AeKanbanColumn[] => {
    let cardSeq = 0;
    return getColumns().map((col, colIdx) => ({
      id: getColId(col, colIdx),
      title: getColTitle(col),
      cards: getCardsInCol(col).map((card) => ({
        id: getCardId(card, cardSeq++),
        title: getCardTitle(card),
      })),
    }));
  };

  const updateCounts = (): void => {
    const locale = getLocale();
    for (const col of getColumns()) {
      const countEl = col.querySelector<HTMLElement>(".ae-kanban__count");
      if (countEl) {
        countEl.textContent = getCardsInCol(col).length.toLocaleString(locale);
      }
    }
  };

  const announce = (message: string): void => {
    if (liveRegion) {
      liveRegion.textContent = message;
    }
  };

  const performMove = (
    card: HTMLElement,
    targetCol: HTMLElement,
    targetIndex?: number,
  ): boolean => {
    const fromCol = card.closest<HTMLElement>(".ae-kanban__col");
    const targetList = targetCol.querySelector<HTMLElement>(".ae-kanban__cards");
    if (!fromCol || !targetList) {
      return false;
    }

    const columns = getColumns();
    const fromColId = getColId(fromCol, columns.indexOf(fromCol));
    const toColId = getColId(targetCol, columns.indexOf(targetCol));
    const sameColumn = fromCol === targetCol;

    const currentSiblings = getCardsInCol(targetCol).filter((item) => item !== card);
    const boundedIndex =
      targetIndex === undefined
        ? currentSiblings.length
        : Math.max(0, Math.min(targetIndex, currentSiblings.length));

    const previousIndex = sameColumn ? getCardsInCol(fromCol).indexOf(card) : -1;
    if (sameColumn && boundedIndex === previousIndex) {
      return false;
    }

    const beforeNode = currentSiblings[boundedIndex] ?? null;
    targetList.insertBefore(card, beforeNode);
    updateCounts();

    const cardId = getCardId(card, 0);
    const announcement = formatKanbanAnnouncement(
      getCardTitle(card),
      getColTitle(targetCol),
      sameColumn ? boundedIndex : undefined,
    );
    announce(announcement);

    const detail: AeKanbanMoveDetail = {
      cardId,
      fromColumnId: fromColId,
      toColumnId: toColId,
      toIndex: boundedIndex,
      announcement,
    };
    current.onMove?.(detail);
    element.dispatchEvent(new CustomEvent("ae-kanban:move", { bubbles: true, detail }));
    return true;
  };

  const getDropIndex = (
    cardsContainer: HTMLElement,
    clientY: number,
    dragging: HTMLElement,
  ): number => {
    const siblings = Array.from(
      cardsContainer.querySelectorAll<HTMLElement>(".ae-kanban__card"),
    ).filter((c) => c !== dragging);
    for (let i = 0; i < siblings.length; i += 1) {
      const rect = siblings[i]!.getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) {
        return i;
      }
    }
    return siblings.length;
  };

  const closeMoveMenu = (restoreFocus = false): void => {
    if (moveMenu && moveMenu.matches(":popover-open")) {
      moveMenu.hidePopover();
    }
    if (activeTrigger) {
      activeTrigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) {
        activeTrigger.focus();
      }
      activeTrigger = null;
    }
  };

  const ensureMoveMenu = (): HTMLDivElement => {
    if (moveMenu) {
      return moveMenu;
    }
    const menu = doc.createElement("div");
    menu.className = "ae-menu ae-context-menu";
    menu.setAttribute("popover", "");
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Move to");
    doc.body.append(menu);

    menu.addEventListener(
      "toggle",
      (event) => {
        if ("newState" in event && (event as ToggleEvent).newState === "closed" && activeTrigger) {
          activeTrigger.setAttribute("aria-expanded", "false");
          activeTrigger = null;
        }
      },
      { signal: controller.signal },
    );

    menu.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeMoveMenu(true);
          return;
        }
        const enabledItems = Array.from(
          menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([aria-disabled="true"])'),
        );
        if (enabledItems.length === 0) {
          return;
        }
        const activeIndex = enabledItems.indexOf(doc.activeElement as HTMLButtonElement);
        const nextIndex = getNextRovingIndex(
          activeIndex < 0 ? 0 : activeIndex,
          enabledItems.length,
          event.key,
          {
            orientation: "vertical",
            loop: true,
          },
        );
        if (nextIndex !== null) {
          event.preventDefault();
          enabledItems[nextIndex]?.focus();
        }
      },
      { signal: controller.signal },
    );

    moveMenu = menu;
    return menu;
  };

  const openMoveMenu = (card: HTMLElement, trigger: HTMLButtonElement): void => {
    const menu = ensureMoveMenu();
    const currentCol = card.closest<HTMLElement>(".ae-kanban__col");
    const header = doc.createElement("div");
    header.className = "ae-menu__header";
    header.textContent = "Move to";

    const nodes: Node[] = [header];
    for (const col of getColumns()) {
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "ae-menu__item";
      btn.setAttribute("role", "menuitem");
      btn.textContent = getColTitle(col);
      const isCurrent = col === currentCol;
      if (isCurrent) {
        btn.setAttribute("aria-disabled", "true");
        const check = doc.createElement("i");
        check.className = "ae-i ae-i-check ae-menu__check ae-kanban__menu-check";
        check.setAttribute("aria-hidden", "true");
        btn.append(check);
      } else {
        btn.addEventListener("click", () => {
          closeMoveMenu(false);
          performMove(card, col);
          card.querySelector<HTMLButtonElement>(".ae-kanban__move")?.focus();
        });
      }
      nodes.push(btn);
    }

    menu.replaceChildren(...nodes);
    if (menu.matches(":popover-open")) {
      menu.hidePopover();
    }
    activeTrigger = trigger;
    trigger.setAttribute("aria-expanded", "true");
    menu.showPopover();

    const anchorRect = trigger.getBoundingClientRect();
    const width = menu.offsetWidth || menu.getBoundingClientRect().width;
    const height = menu.offsetHeight || menu.getBoundingClientRect().height;
    const pos = computeAnchorPosition(
      anchorRect,
      { width, height },
      { width: window.innerWidth, height: window.innerHeight },
      { placement: "bottom-end", offset: 4, margin: 8 },
    );
    menu.style.left = `${pos.left}px`;
    menu.style.top = `${pos.top}px`;

    menu.querySelector<HTMLButtonElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
  };

  element.addEventListener(
    "dragstart",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const card = target.closest<HTMLElement>(".ae-kanban__card");
      if (!card || !element.contains(card)) {
        return;
      }
      draggedCard = card;
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", getCardTitle(card));
      }
      card.setAttribute("data-dragging", "");
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "dragend",
    () => {
      draggedCard?.removeAttribute("data-dragging");
      draggedCard = null;
      for (const col of getColumns()) {
        col.removeAttribute("data-over");
      }
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "dragover",
    (event) => {
      if (!draggedCard) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const col = target.closest<HTMLElement>(".ae-kanban__col");
      if (!col || !element.contains(col)) {
        return;
      }
      event.preventDefault();
      for (const item of getColumns()) {
        if (item !== col) {
          item.removeAttribute("data-over");
        }
      }
      col.setAttribute("data-over", "");
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "drop",
    (event) => {
      if (!draggedCard) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const col = target.closest<HTMLElement>(".ae-kanban__col");
      if (!col || !element.contains(col)) {
        return;
      }
      event.preventDefault();
      col.removeAttribute("data-over");
      const cardsList = col.querySelector<HTMLElement>(".ae-kanban__cards");
      const targetIndex = cardsList
        ? getDropIndex(cardsList, event.clientY, draggedCard)
        : undefined;
      performMove(draggedCard, col, targetIndex);
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const btn = target.closest<HTMLButtonElement>(".ae-kanban__move");
      if (!btn || !element.contains(btn)) {
        return;
      }
      const card = btn.closest<HTMLElement>(".ae-kanban__card");
      if (!card) {
        return;
      }
      if (activeTrigger === btn && moveMenu?.matches(":popover-open")) {
        closeMoveMenu(false);
        return;
      }
      openMoveMenu(card, btn);
    },
    { signal: controller.signal },
  );

  element.addEventListener(
    "keydown",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.matches(".ae-kanban__card")) {
        return;
      }
      const snapshot = snapshotColumns();
      const cardId = getCardId(target, 0);
      const resolution = resolveKanbanKeyboardMove(snapshot, cardId, event.key, event.altKey);
      if (!resolution) {
        return;
      }
      const targetCol = getColumns().find(
        (col, idx) => getColId(col, idx) === resolution.targetColumnId,
      );
      if (!targetCol) {
        return;
      }
      event.preventDefault();
      performMove(target, targetCol, resolution.targetIndex);
      target.focus();
    },
    { signal: controller.signal },
  );

  snapshotColumns();
  updateCounts();

  const handle: AeKanbanHandle = {
    moveCard(cardId: string, targetColumnId: string, targetIndex?: number): boolean {
      const card = element.querySelector<HTMLElement>(
        `.ae-kanban__card[data-card="${CSS.escape(cardId)}"]`,
      );
      const targetCol = getColumns().find((col, idx) => getColId(col, idx) === targetColumnId);
      if (!card || !targetCol) {
        return false;
      }
      return performMove(card, targetCol, targetIndex);
    },
    getState() {
      return snapshotColumns();
    },
    update(nextOptions?: Partial<AeKanbanOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      updateCounts();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      closeMoveMenu(false);
      moveMenu?.remove();
      moveMenu = null;
      if (ownsLiveRegion) {
        liveRegion?.remove();
      }
      controller.abort();
      activeKanbans.delete(element);
    },
  };

  activeKanbans.set(element, handle);
  return handle;
}
