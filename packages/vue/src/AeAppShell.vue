<script setup lang="ts">
import {
  readRailPreference,
  resolveRailState,
  writeRailPreference,
  type AeRailMode,
  type AeRailPreference,
} from "@applied-entropy/core";
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useId, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import { AE_APP_SHELL_KEY } from "./composables/appShellContext.js";

export type AeAppShellVariant = "sidebar" | "navbar" | "frame";
export type AeAppShellDensity = "standard" | "compact";

export interface AeAppShellProps {
  variant?: AeAppShellVariant;
  railMode?: AeRailMode;
  railKey?: string;
  noPeek?: boolean;
  spectrum?: boolean;
  title?: string;
  sidebarLabel?: string;
  mainId?: string;
  mainAs?: "main" | "div";
  headerInk?: boolean;
  density?: AeAppShellDensity;
}

const props = withDefaults(defineProps<AeAppShellProps>(), {
  variant: "sidebar",
  railMode: "toggle",
  railKey: undefined,
  noPeek: false,
  spectrum: true,
  title: undefined,
  sidebarLabel: "Navigation",
  mainId: "main",
  mainAs: "main",
  headerInk: false,
  density: "standard",
});

const railCollapsedModel = defineModel<boolean | undefined>("railCollapsed", {
  default: undefined,
});
const drawerOpen = defineModel<boolean>("drawerOpen", { default: false });

const uid = useId();
const sidebarId = `${uid}-sidebar`;
const appRef = ref<HTMLElement | null>(null);
const sidebarHostRef = ref<HTMLElement | null>(null);
const toggleBtnRef = ref<HTMLButtonElement | null>(null);

const viewportWidth = ref(typeof window !== "undefined" ? window.innerWidth : 1280);
const storedPreference = ref<AeRailPreference | null>(readRailPreference(props.railKey));
const peekBy = ref<"pointer" | "focus" | null>(null);
const railAnimate = ref(false);

let peekTimer: ReturnType<typeof setTimeout> | undefined;
let heldUntilLeave = false;
let raf1 = 0;
let raf2 = 0;

const EDITABLE_SELECTOR =
  "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

const effectivePreference = computed<AeRailPreference | null>(() => {
  if (railCollapsedModel.value !== undefined) {
    return railCollapsedModel.value ? "on" : "off";
  }
  return storedPreference.value;
});

const railState = computed(() =>
  resolveRailState({
    viewportWidth: viewportWidth.value,
    mode: props.railMode,
    preference: effectivePreference.value,
  }),
);

const isRailCollapsed = computed(() => railState.value.isCollapsed);
const dataRailAttr = computed<AeRailPreference | undefined>(() => {
  if (props.railMode === "always") {
    return undefined;
  }
  return effectivePreference.value ?? undefined;
});
const dataRailAutoAttr = computed(() => (railState.value.isAutoCollapsed ? "" : undefined));

watch(isRailCollapsed, (collapsed) => {
  if (!collapsed) {
    peekBy.value = null;
  }
});

watch(
  () => props.railKey,
  (nextKey) => {
    storedPreference.value = readRailPreference(nextKey);
  },
);

function setRailCollapsed(collapsed: boolean): void {
  const pref: AeRailPreference = collapsed ? "on" : "off";
  storedPreference.value = pref;
  railCollapsedModel.value = collapsed;
  peekBy.value = null;
  writeRailPreference(props.railKey, pref);
}

function toggleRail(): void {
  if (props.railMode === "always" || railState.value.isMobile) {
    return;
  }
  setRailCollapsed(!isRailCollapsed.value);
}

function toggleDrawer(): void {
  drawerOpen.value = !drawerOpen.value;
}

const FOCUSABLE_SELECTOR =
  "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex='-1'])";
const drawerCoversPage = ref(false);

function syncDrawer(): void {
  const side = sidebarHostRef.value;
  const covers = drawerOpen.value && !!side && getComputedStyle(side).position === "absolute";
  if (covers === drawerCoversPage.value) {
    return;
  }
  drawerCoversPage.value = covers;
  if (covers) {
    side.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }
}

watch(drawerOpen, () => nextTick(syncDrawer));

function handleShellClick(event: MouseEvent): void {
  if (drawerCoversPage.value && event.target === appRef.value) {
    drawerOpen.value = false;
    toggleBtnRef.value?.focus();
  }
}

function schedulePeek(ms: number, fn: () => void): void {
  clearTimeout(peekTimer);
  peekTimer = setTimeout(fn, ms);
}

function handlePointerOver(event: PointerEvent): void {
  if (props.noPeek || heldUntilLeave || peekBy.value !== null || !isRailCollapsed.value) {
    return;
  }
  if (event.pointerType === "touch") {
    return;
  }
  if (event.relatedTarget instanceof Node && sidebarHostRef.value?.contains(event.relatedTarget)) {
    return;
  }
  schedulePeek(150, () => {
    if (isRailCollapsed.value) {
      peekBy.value = "pointer";
    }
  });
}

function handlePointerOut(event: PointerEvent): void {
  if (event.relatedTarget instanceof Node && sidebarHostRef.value?.contains(event.relatedTarget)) {
    return;
  }
  heldUntilLeave = false;
  schedulePeek(120, () => {
    const side = sidebarHostRef.value;
    if (peekBy.value !== "pointer" || !side) {
      return;
    }
    if (side.querySelector(":popover-open") || side.matches(":hover")) {
      return;
    }
    peekBy.value = null;
  });
}

function handleFocusIn(event: FocusEvent): void {
  if (props.noPeek || heldUntilLeave || peekBy.value !== null || !isRailCollapsed.value) {
    return;
  }
  if (event.target instanceof Element && event.target.matches(":focus-visible")) {
    schedulePeek(0, () => {
      if (isRailCollapsed.value) {
        peekBy.value = "focus";
      }
    });
  }
}

function handleFocusOut(event: FocusEvent): void {
  if (event.relatedTarget instanceof Node && sidebarHostRef.value?.contains(event.relatedTarget)) {
    return;
  }
  heldUntilLeave = false;
  schedulePeek(120, () => {
    const side = sidebarHostRef.value;
    if (peekBy.value !== "focus" || !side) {
      return;
    }
    if (side.querySelector(":popover-open") || side.querySelector(":focus-visible")) {
      return;
    }
    peekBy.value = null;
  });
}

function handleResize(): void {
  viewportWidth.value = window.innerWidth;
  syncDrawer();
}

function handleDocumentKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    if (drawerOpen.value) {
      drawerOpen.value = false;
      toggleBtnRef.value?.focus();
      return;
    }
    if (peekBy.value !== null) {
      if (sidebarHostRef.value?.querySelector(":popover-open")) {
        return;
      }
      peekBy.value = null;
      heldUntilLeave = true;
    }
    return;
  }

  if (
    event.key === "[" &&
    props.variant !== "navbar" &&
    props.railMode !== "always" &&
    !railState.value.isMobile &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.defaultPrevented
  ) {
    const rawTarget = event.target;
    if (rawTarget instanceof Element && rawTarget.closest(EDITABLE_SELECTOR)) {
      return;
    }
    const focusedApp =
      rawTarget instanceof Element ? rawTarget.closest<HTMLElement>(".ae-app") : null;
    if (focusedApp && focusedApp !== appRef.value) {
      return;
    }
    event.preventDefault();
    toggleRail();
  }
}

onMounted(() => {
  viewportWidth.value = window.innerWidth;
  syncDrawer();
  window.addEventListener("resize", handleResize);
  document.addEventListener("keydown", handleDocumentKeydown);
  raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      railAnimate.value = true;
    });
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  document.removeEventListener("keydown", handleDocumentKeydown);
  clearTimeout(peekTimer);
  cancelAnimationFrame(raf1);
  cancelAnimationFrame(raf2);
});

provide(AE_APP_SHELL_KEY, {
  railCollapsed: isRailCollapsed,
  railMode: computed(() => props.railMode),
  noPeek: computed(() => props.noPeek),
  drawerOpen: computed(() => drawerOpen.value),
  toggleRail,
  toggleDrawer,
});
</script>

<template>
  <div
    ref="appRef"
    data-ae-vue
    :class="[
      'ae-app',
      variant === 'frame' ? 'ae-app--frame' : undefined,
      variant === 'navbar' ? 'ae-app--navbar' : undefined,
      railMode === 'always' ? 'ae-app--rail' : undefined,
      railMode === 'auto' ? 'ae-app--rail-auto' : undefined,
      noPeek ? 'ae-app--rail-nopeek' : undefined,
    ]"
    :data-density="density === 'compact' ? 'compact' : undefined"
    :data-rail="dataRailAttr"
    :data-rail-auto="dataRailAutoAttr"
    :data-peek="peekBy ?? undefined"
    :data-rail-animate="railAnimate ? '' : undefined"
    @click="handleShellClick"
  >
    <hr v-if="spectrum" class="ae-spectrum-rule" />

    <div v-if="$slots.strip" class="ae-app__strip">
      <slot name="strip" />
    </div>

    <aside
      v-if="variant !== 'navbar' && $slots.sidebar"
      :id="sidebarId"
      ref="sidebarHostRef"
      class="ae-app__sidebar"
      :data-open="drawerOpen ? '' : undefined"
      @pointerover="handlePointerOver"
      @pointerout="handlePointerOut"
      @focusin="handleFocusIn"
      @focusout="handleFocusOut"
    >
      <slot name="sidebar" />
    </aside>

    <slot v-if="variant === 'navbar' && $slots.navbar" name="navbar" />
    <header v-else :class="['ae-app__header', { 'ae-navbar--ink': headerInk }]">
      <button
        v-if="variant !== 'navbar' && $slots.sidebar"
        ref="toggleBtnRef"
        class="ae-btn ae-btn--icon ae-btn--quiet ae-app__toggle"
        type="button"
        :aria-controls="sidebarId"
        :aria-expanded="drawerOpen"
        :aria-label="sidebarLabel"
        @click="toggleDrawer"
      >
        <AeIcon name="menu-2" />
      </button>
      <slot name="header">
        <p v-if="title" class="ae-app__title">{{ title }}</p>
      </slot>
    </header>

    <component
      :is="mainAs"
      :id="mainId"
      class="ae-app__main"
      tabindex="-1"
      :inert="drawerCoversPage || undefined"
    >
      <slot />
      <div v-if="$slots.footer" class="ae-app__footer">
        <slot name="footer" />
      </div>
    </component>
  </div>
</template>
