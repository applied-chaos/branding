<script setup lang="ts">
import { computeAnchorPosition, getDefaultLocale, getNextRovingIndex } from "@applied-entropy/core";
import {
  moveKanbanCard,
  normalizeCategoryIndex,
  resolveKanbanKeyboardMove,
  type AeKanbanCard,
  type AeKanbanColumn,
  type AeKanbanMoveResult,
} from "@applied-entropy/core/planning";
import { computed, nextTick, ref } from "vue";

export interface AeKanbanProps {
  locale?: string;
  headingTag?: "h2" | "h3" | "h4";
  moveLabel?: string;
}

const props = withDefaults(defineProps<AeKanbanProps>(), {
  locale: undefined,
  headingTag: "h3",
  moveLabel: "Move to",
});

const columns = defineModel<AeKanbanColumn[]>("columns", { required: true });

const emit = defineEmits<{
  move: [result: AeKanbanMoveResult];
}>();

const boardRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const announcement = ref("");
const draggingCardId = ref<string | null>(null);
const overColumnId = ref<string | null>(null);
const activeMenuCardId = ref<string | null>(null);
const activeMenuColumnId = ref<string | null>(null);
const activeTriggerEl = ref<HTMLButtonElement | null>(null);

const resolvedLocale = computed(() => props.locale ?? getDefaultLocale());

function formatCount(count: number): string {
  return count.toLocaleString(resolvedLocale.value);
}

function applyMove(cardId: string, targetColumnId: string, targetIndex?: number): boolean {
  const result = moveKanbanCard(columns.value, cardId, targetColumnId, targetIndex);
  if (!result.moved) {
    return false;
  }
  columns.value = result.columns;
  announcement.value = result.announcement;
  emit("move", result);
  return true;
}

function onDragStart(card: AeKanbanCard, event: DragEvent): void {
  draggingCardId.value = card.id;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", card.title);
  }
}

function onDragEnd(): void {
  draggingCardId.value = null;
  overColumnId.value = null;
}

function onDragOver(colId: string, event: DragEvent): void {
  if (!draggingCardId.value) {
    return;
  }
  event.preventDefault();
  overColumnId.value = colId;
}

function onDrop(colId: string, event: DragEvent): void {
  const cardId = draggingCardId.value;
  if (!cardId) {
    return;
  }
  event.preventDefault();
  overColumnId.value = null;

  const colEl = boardRef.value?.querySelector<HTMLElement>(
    `.ae-kanban__col[data-col="${CSS.escape(colId)}"]`,
  );
  const cardsContainer = colEl?.querySelector<HTMLElement>(".ae-kanban__cards");
  let targetIndex: number | undefined;
  if (cardsContainer) {
    const siblings = Array.from(
      cardsContainer.querySelectorAll<HTMLElement>(".ae-kanban__card"),
    ).filter((el) => el.dataset.card !== cardId);
    targetIndex = siblings.length;
    for (let i = 0; i < siblings.length; i += 1) {
      const rect = siblings[i]!.getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) {
        targetIndex = i;
        break;
      }
    }
  }

  applyMove(cardId, colId, targetIndex);
  draggingCardId.value = null;
}

async function onCardKeydown(cardId: string, event: KeyboardEvent): Promise<void> {
  if (event.target !== event.currentTarget) {
    return;
  }
  const resolution = resolveKanbanKeyboardMove(columns.value, cardId, event.key, event.altKey);
  if (!resolution) {
    return;
  }
  event.preventDefault();
  if (applyMove(cardId, resolution.targetColumnId, resolution.targetIndex)) {
    await nextTick();
    boardRef.value
      ?.querySelector<HTMLElement>(`.ae-kanban__card[data-card="${CSS.escape(cardId)}"]`)
      ?.focus();
  }
}

function closeMoveMenu(restoreFocus = false): void {
  const menu = menuRef.value;
  if (menu && menu.matches(":popover-open")) {
    menu.hidePopover();
  }
  if (restoreFocus) {
    activeTriggerEl.value?.focus();
  }
  activeMenuCardId.value = null;
  activeMenuColumnId.value = null;
  activeTriggerEl.value = null;
}

async function openMoveMenu(cardId: string, colId: string, event: MouseEvent): Promise<void> {
  const trigger = event.currentTarget as HTMLButtonElement | null;
  const menu = menuRef.value;
  if (!trigger || !menu) {
    return;
  }

  if (activeMenuCardId.value === cardId && menu.matches(":popover-open")) {
    closeMoveMenu(false);
    return;
  }

  activeMenuCardId.value = cardId;
  activeMenuColumnId.value = colId;
  activeTriggerEl.value = trigger;
  await nextTick();

  if (menu.matches(":popover-open")) {
    menu.hidePopover();
  }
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
}

async function selectMenuDestination(targetColId: string): Promise<void> {
  const cardId = activeMenuCardId.value;
  if (!cardId || targetColId === activeMenuColumnId.value) {
    return;
  }
  closeMoveMenu(false);
  applyMove(cardId, targetColId);
  await nextTick();
  boardRef.value
    ?.querySelector<HTMLButtonElement>(
      `.ae-kanban__card[data-card="${CSS.escape(cardId)}"] .ae-kanban__move`,
    )
    ?.focus();
}

function onMenuToggle(event: Event): void {
  if ("newState" in event && (event as ToggleEvent).newState === "closed") {
    activeMenuCardId.value = null;
    activeMenuColumnId.value = null;
    activeTriggerEl.value = null;
  }
}

function onMenuKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
    closeMoveMenu(true);
    return;
  }
  const menu = menuRef.value;
  if (!menu) {
    return;
  }
  const enabledItems = Array.from(
    menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([aria-disabled="true"])'),
  );
  if (enabledItems.length === 0) {
    return;
  }
  const activeIdx = enabledItems.indexOf(document.activeElement as HTMLButtonElement);
  const nextIdx = getNextRovingIndex(
    activeIdx < 0 ? 0 : activeIdx,
    enabledItems.length,
    event.key,
    {
      orientation: "vertical",
      loop: true,
    },
  );
  if (nextIdx !== null) {
    event.preventDefault();
    enabledItems[nextIdx]?.focus();
  }
}
</script>

<template>
  <div ref="boardRef" class="ae-kanban">
    <section
      v-for="col in columns"
      :key="col.id"
      class="ae-kanban__col"
      role="group"
      :data-col="col.id"
      :data-over="overColumnId === col.id ? '' : undefined"
      :aria-label="col.title"
      @dragover="onDragOver(col.id, $event)"
      @drop="onDrop(col.id, $event)"
    >
      <div class="ae-kanban__head">
        <component :is="headingTag" class="ae-kanban__name">{{ col.title }}</component>
        <span class="ae-kanban__count">{{ formatCount(col.cards.length) }}</span>
      </div>
      <div class="ae-kanban__cards">
        <article
          v-for="card in col.cards"
          :key="card.id"
          class="ae-kanban__card"
          :data-card="card.id"
          :data-dragging="draggingCardId === card.id ? '' : undefined"
          draggable="true"
          tabindex="0"
          @dragstart="onDragStart(card, $event)"
          @dragend="onDragEnd"
          @keydown="onCardKeydown(card.id, $event)"
        >
          <div class="ae-kanban__head">
            <p class="ae-kanban__title">{{ card.title }}</p>
            <button
              class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move"
              type="button"
              aria-haspopup="menu"
              :aria-expanded="activeMenuCardId === card.id ? 'true' : 'false'"
              :aria-label="`Move: ${card.title}`"
              @click="openMoveMenu(card.id, col.id, $event)"
            >
              <i class="ae-i ae-i-dots-vertical" aria-hidden="true" />
            </button>
          </div>
          <div
            v-if="card.categoryLabel || card.due || (card.assignees && card.assignees.length > 0)"
            class="ae-kanban__meta"
          >
            <span
              v-if="card.categoryLabel"
              class="ae-cat"
              :data-cat="normalizeCategoryIndex(card.category)"
              >{{ card.categoryLabel }}</span
            >
            <time v-if="card.due" class="ae-kanban__due" :data-late="card.late ? '' : undefined">{{
              card.due
            }}</time>
            <span
              v-if="card.assignees && card.assignees.length > 0"
              class="ae-avatar-stack ae-avatar--xs"
              :aria-label="`Assigned: ${card.assignees.join(', ')}`"
            >
              <span v-for="initials in card.assignees" :key="initials" class="ae-avatar">{{
                initials
              }}</span>
            </span>
          </div>
        </article>
      </div>
    </section>

    <div
      ref="menuRef"
      class="ae-menu ae-context-menu"
      popover=""
      role="menu"
      :aria-label="moveLabel"
      @toggle="onMenuToggle"
      @keydown="onMenuKeydown"
    >
      <div class="ae-menu__header">{{ moveLabel }}</div>
      <button
        v-for="col in columns"
        :key="col.id"
        class="ae-menu__item"
        type="button"
        role="menuitem"
        :aria-disabled="col.id === activeMenuColumnId ? 'true' : undefined"
        @click="selectMenuDestination(col.id)"
      >
        {{ col.title }}
        <i
          v-if="col.id === activeMenuColumnId"
          class="ae-i ae-i-check ae-menu__check ae-kanban__menu-check"
          aria-hidden="true"
        />
      </button>
    </div>

    <div class="ae-kanban__live" role="status" aria-live="polite">{{ announcement }}</div>
  </div>
</template>
