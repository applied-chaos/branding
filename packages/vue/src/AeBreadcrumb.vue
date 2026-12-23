<script setup lang="ts">
import { bindBreadcrumbTitles, collapseBreadcrumbs } from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeBreadcrumbItem {
  label: string;
  href?: string;
  to?: AeLinkLocation;
  current?: boolean;
}

export interface AeBreadcrumbProps {
  items: AeBreadcrumbItem[];
  label?: string;
  maxItems?: number;
  truncate?: boolean;
  expandLabel?: string;
  /** Account or workspace shown first in an app header while the sidebar is hidden. */
  context?: string;
  contextHref?: string;
  contextTo?: AeLinkLocation;
}

const props = withDefaults(defineProps<AeBreadcrumbProps>(), {
  label: "Breadcrumb",
  maxItems: undefined,
  truncate: false,
  expandLabel: undefined,
  context: undefined,
  contextHref: undefined,
  contextTo: undefined,
});

const emit = defineEmits<{
  expand: [];
}>();

const root = ref<HTMLElement | null>(null);
let unbindTitles: (() => void) | undefined;

function bindTitles(): void {
  unbindTitles?.();
  unbindTitles = root.value ? bindBreadcrumbTitles(root.value) : undefined;
}

onMounted(bindTitles);
onUpdated(bindTitles);
onBeforeUnmount(() => unbindTitles?.());

const expanded = ref(false);
const linkComponent = useLinkComponent();

watch(
  () => [props.items.length, props.maxItems],
  () => {
    expanded.value = false;
  },
);

const partition = computed(() =>
  expanded.value
    ? {
        leading: props.items,
        collapsed: [] as AeBreadcrumbItem[],
        trailing: [] as AeBreadcrumbItem[],
      }
    : collapseBreadcrumbs(props.items, props.maxItems),
);

const contextLink = computed(() =>
  resolveItem({ label: props.context ?? "", href: props.contextHref, to: props.contextTo }),
);

const moreAriaLabel = computed(() => {
  if (props.expandLabel) {
    return props.expandLabel;
  }
  const count = partition.value.collapsed.length;
  return `Show ${count} hidden ${count === 1 ? "level" : "levels"}`;
});

function isCurrentItem(item: AeBreadcrumbItem, isLast: boolean): boolean {
  if (item.current !== undefined) {
    return item.current;
  }
  return isLast && item.href === undefined && item.to === undefined;
}

function resolveItem(item: AeBreadcrumbItem) {
  return resolveLinkTarget(linkComponent.value, { to: item.to, href: item.href }, "span");
}

function handleExpand(): void {
  expanded.value = true;
  emit("expand");
}
</script>

<template>
  <nav ref="root" class="ae-breadcrumb" :aria-label="label">
    <ol class="ae-breadcrumb__list">
      <li v-if="context" class="ae-breadcrumb__item ae-breadcrumb__item--context">
        <component :is="contextLink.component" v-bind="contextLink.attrs" :title="context">
          <span class="ae-breadcrumb__text">{{ context }}</span>
        </component>
      </li>
      <li
        v-for="(item, idx) in partition.leading"
        :key="`l-${idx}-${item.label}`"
        class="ae-breadcrumb__item"
      >
        <span
          v-if="
            isCurrentItem(
              item,
              partition.collapsed.length === 0 &&
                partition.trailing.length === 0 &&
                idx === partition.leading.length - 1,
            )
          "
          class="ae-breadcrumb__current"
          aria-current="page"
          :title="truncate ? item.label : undefined"
        >
          <span v-if="truncate" class="ae-breadcrumb__text">{{ item.label }}</span>
          <template v-else>{{ item.label }}</template>
        </span>
        <component
          :is="resolveItem(item).component"
          v-else
          v-bind="resolveItem(item).attrs"
          :title="truncate ? item.label : undefined"
        >
          <span v-if="truncate" class="ae-breadcrumb__text">{{ item.label }}</span>
          <template v-else>{{ item.label }}</template>
        </component>
      </li>

      <li v-if="partition.collapsed.length > 0" class="ae-breadcrumb__item">
        <button
          class="ae-breadcrumb__more"
          type="button"
          :aria-label="moreAriaLabel"
          @click="handleExpand"
        >
          <AeIcon name="dots" />
        </button>
      </li>

      <li
        v-for="(item, idx) in partition.trailing"
        :key="`t-${idx}-${item.label}`"
        class="ae-breadcrumb__item"
      >
        <span
          v-if="isCurrentItem(item, idx === partition.trailing.length - 1)"
          class="ae-breadcrumb__current"
          aria-current="page"
          :title="truncate ? item.label : undefined"
        >
          <span v-if="truncate" class="ae-breadcrumb__text">{{ item.label }}</span>
          <template v-else>{{ item.label }}</template>
        </span>
        <component
          :is="resolveItem(item).component"
          v-else
          v-bind="resolveItem(item).attrs"
          :title="truncate ? item.label : undefined"
        >
          <span v-if="truncate" class="ae-breadcrumb__text">{{ item.label }}</span>
          <template v-else>{{ item.label }}</template>
        </component>
      </li>
    </ol>
  </nav>
</template>
