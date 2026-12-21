<script setup lang="ts">
import {
  getNextRovingIndex,
  isRovingKey,
  revealInScroller,
  type AeIconName,
} from "@applied-entropy/core";
import { computed, nextTick, onMounted, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeTabItem {
  id: string;
  label: string;
  count?: number | string;
  icon?: AeIconName;
  disabled?: boolean;
  to?: AeLinkLocation;
  href?: string;
}

export interface AeTabsProps {
  tabs: AeTabItem[];
  label: string;
  vertical?: boolean;
}

const props = withDefaults(defineProps<AeTabsProps>(), {
  vertical: false,
});

const active = defineModel<string>({ required: true });

const uid = useId();
const tabId = (id: string) => `${uid}-t-${id}`;
const panelId = (id: string) => `${uid}-p-${id}`;

const linkComponent = useLinkComponent();
const isLinkMode = computed(() =>
  props.tabs.some((tab) => tab.to !== undefined || tab.href !== undefined),
);

function resolveTabLink(tab: AeTabItem) {
  return resolveLinkTarget(
    linkComponent.value,
    { to: tab.to, href: tab.href, disabled: tab.disabled },
    "a",
  );
}

const listRef = useTemplateRef<HTMLElement>("list");

function revealActive(): void {
  const list = listRef.value;
  const current = list?.querySelector<HTMLElement>('[aria-selected="true"], [aria-current="page"]');
  if (list && current) {
    revealInScroller(list, current);
  }
}

onMounted(revealActive);
watch(active, () => nextTick(revealActive));

async function onKeydown(event: KeyboardEvent): Promise<void> {
  const orientation = props.vertical ? "vertical" : "horizontal";
  if (!isRovingKey(event.key, orientation)) {
    return;
  }
  const enabled = props.tabs.filter((tab) => !tab.disabled);
  if (enabled.length === 0) {
    return;
  }
  const currentIndex = enabled.findIndex((tab) => tab.id === active.value);
  const nextIndex = getNextRovingIndex(
    currentIndex < 0 ? 0 : currentIndex,
    enabled.length,
    event.key,
    { orientation, loop: true },
  );
  if (nextIndex === null) {
    return;
  }
  event.preventDefault();
  const nextTab = enabled[nextIndex]!;
  active.value = nextTab.id;
  await nextTick();
  document.getElementById(tabId(nextTab.id))?.focus();
}
</script>

<template>
  <nav
    v-if="isLinkMode"
    :class="['ae-tabs', { 'ae-tabs--vertical': vertical }]"
    :aria-label="label"
  >
    <div ref="list" class="ae-tabs__list">
      <component
        :is="resolveTabLink(tab).component"
        v-for="tab in tabs"
        :key="tab.id"
        class="ae-tabs__tab"
        v-bind="resolveTabLink(tab).attrs"
        :aria-current="active === tab.id ? 'page' : undefined"
      >
        <AeIcon v-if="tab.icon" :name="tab.icon" />
        {{ tab.label }}
        <span v-if="tab.count !== undefined" class="ae-tabs__count">{{ tab.count }}</span>
      </component>
    </div>
  </nav>
  <div v-else :class="['ae-tabs', { 'ae-tabs--vertical': vertical }]">
    <div
      ref="list"
      class="ae-tabs__list"
      data-ae-vue
      role="tablist"
      :aria-label="label"
      :aria-orientation="vertical ? 'vertical' : undefined"
      @keydown="onKeydown"
    >
      <button
        v-for="tab in tabs"
        :id="tabId(tab.id)"
        :key="tab.id"
        class="ae-tabs__tab"
        type="button"
        role="tab"
        :aria-controls="panelId(tab.id)"
        :aria-selected="active === tab.id"
        :aria-disabled="tab.disabled ? 'true' : undefined"
        :tabindex="active === tab.id ? 0 : -1"
        @click="!tab.disabled && (active = tab.id)"
      >
        <AeIcon v-if="tab.icon" :name="tab.icon" />
        {{ tab.label }}
        <span v-if="tab.count !== undefined" class="ae-tabs__count">{{ tab.count }}</span>
      </button>
    </div>
    <div
      v-for="tab in tabs"
      :id="panelId(tab.id)"
      :key="tab.id"
      class="ae-tabs__panel"
      role="tabpanel"
      :aria-labelledby="tabId(tab.id)"
      tabindex="0"
      :hidden="active !== tab.id"
    >
      <slot :name="tab.id" />
    </div>
  </div>
</template>
