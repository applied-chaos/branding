<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, inject, onMounted, ref, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import { AE_APP_SHELL_KEY } from "./composables/appShellContext.js";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeSidebarItem {
  id?: string;
  label: string;
  icon?: AeIconName;
  href?: string;
  to?: AeLinkLocation;
  current?: boolean;
  disabled?: boolean;
  badge?: string | number;
  badgeAccent?: boolean;
  children?: AeSidebarItem[];
  open?: boolean;
}

export interface AeSidebarSection {
  id?: string;
  heading?: string;
  collapsible?: boolean;
  open?: boolean;
  items: AeSidebarItem[];
}

export interface AeSidebarProps {
  sections?: AeSidebarSection[];
  items?: AeSidebarItem[];
  label?: string;
  ink?: boolean;
  rail?: boolean;
  collapsible?: boolean;
  collapseLabel?: string;
  expandLabel?: string;
}

const props = withDefaults(defineProps<AeSidebarProps>(), {
  sections: () => [],
  items: () => [],
  label: "Main",
  ink: false,
  rail: false,
  collapsible: false,
  collapseLabel: "Collapse sidebar",
  expandLabel: "Expand sidebar",
});

const emit = defineEmits<{
  "toggle-rail": [];
}>();

const shellContext = inject(AE_APP_SHELL_KEY, null);
const linkComponent = useLinkComponent();

const bodyRef = ref<HTMLElement | null>(null);
const currentIndex = computed(() =>
  [...props.sections.flatMap((section) => section.items), ...props.items]
    .flatMap((item) => [item, ...(item.children ?? [])])
    .findIndex((item) => item.current),
);

function revealCurrentLink(): void {
  const body = bodyRef.value;
  const link = body?.querySelector<HTMLElement>("[aria-current]");
  if (!body || !link) {
    return;
  }
  const area = body.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  if (box.height > 0 && (box.top < area.top || box.bottom > area.bottom)) {
    body.scrollTop += box.top - area.top - (area.height - box.height) / 2;
  }
}

onMounted(revealCurrentLink);
watch(currentIndex, revealCurrentLink, { flush: "post" });

const isRailCollapsed = computed(() => props.rail || (shellContext?.railCollapsed.value ?? false));
const needsTooltips = computed(
  () => props.rail || (isRailCollapsed.value && (shellContext?.noPeek.value ?? false)),
);
const showTools = computed(() => props.collapsible && shellContext?.railMode.value !== "always");

const toggleText = computed(() =>
  isRailCollapsed.value ? props.expandLabel : props.collapseLabel,
);

const toggleIcon = computed<AeIconName>(() =>
  isRailCollapsed.value ? "layout-sidebar-left-expand" : "layout-sidebar-left-collapse",
);

function resolveItem(item: AeSidebarItem) {
  return resolveLinkTarget(
    linkComponent.value,
    { to: item.to, href: item.href, disabled: item.disabled },
    "a",
  );
}

function handleToggleRail(): void {
  shellContext?.toggleRail();
  emit("toggle-rail");
}
</script>

<template>
  <nav
    :class="['ae-sidebar', { 'ae-sidebar--ink': ink, 'ae-sidebar--rail': rail }]"
    :aria-label="label"
  >
    <div v-if="$slots.top" class="ae-sidebar__top">
      <slot name="top" />
    </div>

    <div ref="bodyRef" class="ae-sidebar__body">
      <slot name="body">
        <template v-for="(section, sIdx) in sections" :key="section.id ?? section.heading ?? sIdx">
          <details
            v-if="section.heading && section.collapsible !== false && !rail"
            class="ae-sidebar__section"
            :open="section.open ?? true"
          >
            <summary class="ae-sidebar__heading">{{ section.heading }}</summary>
            <ul class="ae-sidebar__list">
              <li v-for="(item, iIdx) in section.items" :key="item.id ?? item.label ?? iIdx">
                <details
                  v-if="item.children && item.children.length > 0"
                  class="ae-sidebar__group"
                  :open="item.open ?? true"
                >
                  <summary class="ae-sidebar__link" :title="needsTooltips ? item.label : undefined">
                    <AeIcon v-if="item.icon" :name="item.icon" class="ae-sidebar__icon" />
                    <span class="ae-sidebar__label">{{ item.label }}</span>
                  </summary>
                  <ul class="ae-sidebar__list ae-sidebar__sub">
                    <li v-for="(sub, subIdx) in item.children" :key="sub.id ?? sub.label ?? subIdx">
                      <component
                        :is="resolveItem(sub).component"
                        class="ae-sidebar__link"
                        v-bind="resolveItem(sub).attrs"
                        :aria-current="sub.current ? 'page' : undefined"
                        :title="needsTooltips ? sub.label : undefined"
                      >
                        <span class="ae-sidebar__label">{{ sub.label }}</span>
                      </component>
                    </li>
                  </ul>
                </details>
                <component
                  :is="resolveItem(item).component"
                  v-else
                  class="ae-sidebar__link"
                  v-bind="resolveItem(item).attrs"
                  :aria-current="item.current ? 'page' : undefined"
                  :title="needsTooltips ? item.label : undefined"
                >
                  <AeIcon v-if="item.icon" :name="item.icon" class="ae-sidebar__icon" />
                  <span class="ae-sidebar__label">{{ item.label }}</span>
                  <span
                    v-if="item.badge !== undefined"
                    :class="[
                      'ae-sidebar__badge',
                      { 'ae-sidebar__badge--accent': item.badgeAccent },
                    ]"
                  >
                    {{ item.badge }}
                  </span>
                </component>
              </li>
            </ul>
          </details>

          <div v-else>
            <p v-if="section.heading" class="ae-sidebar__heading">{{ section.heading }}</p>
            <ul class="ae-sidebar__list">
              <li v-for="(item, iIdx) in section.items" :key="item.id ?? item.label ?? iIdx">
                <component
                  :is="resolveItem(item).component"
                  class="ae-sidebar__link"
                  v-bind="resolveItem(item).attrs"
                  :aria-current="item.current ? 'page' : undefined"
                  :title="needsTooltips ? item.label : undefined"
                >
                  <AeIcon v-if="item.icon" :name="item.icon" class="ae-sidebar__icon" />
                  <span class="ae-sidebar__label">{{ item.label }}</span>
                  <span
                    v-if="item.badge !== undefined"
                    :class="[
                      'ae-sidebar__badge',
                      { 'ae-sidebar__badge--accent': item.badgeAccent },
                    ]"
                  >
                    {{ item.badge }}
                  </span>
                </component>
              </li>
            </ul>
          </div>
        </template>

        <ul v-if="items.length > 0" class="ae-sidebar__list">
          <li v-for="(item, index) in items" :key="item.id ?? item.label ?? index">
            <component
              :is="resolveItem(item).component"
              class="ae-sidebar__link"
              v-bind="resolveItem(item).attrs"
              :aria-current="item.current ? 'page' : undefined"
              :title="needsTooltips ? item.label : undefined"
            >
              <AeIcon v-if="item.icon" :name="item.icon" class="ae-sidebar__icon" />
              <span class="ae-sidebar__label">{{ item.label }}</span>
              <span
                v-if="item.badge !== undefined"
                :class="['ae-sidebar__badge', { 'ae-sidebar__badge--accent': item.badgeAccent }]"
              >
                {{ item.badge }}
              </span>
            </component>
          </li>
        </ul>
      </slot>
    </div>

    <div v-if="$slots.tools || showTools" class="ae-sidebar__tools">
      <slot name="tools">
        <button
          class="ae-sidebar__link ae-sidebar__collapse"
          type="button"
          @click="handleToggleRail"
        >
          <AeIcon :name="toggleIcon" class="ae-sidebar__icon" />
          <span class="ae-sidebar__label">{{ toggleText }}</span>
          <kbd class="ae-menu__shortcut" aria-hidden="true">[</kbd>
        </button>
      </slot>
    </div>

    <div v-if="$slots.footer" class="ae-sidebar__footer">
      <slot name="footer" />
    </div>
  </nav>
</template>
