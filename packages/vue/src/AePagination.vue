<script setup lang="ts">
import { clamp, computePaginationRange, formatPaginationSummary } from "@applied-entropy/core";
import { computed, inject } from "vue";
import AeIcon from "./AeIcon.vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";
import { AE_OPTIONS_KEY } from "./plugin.js";

export interface AePaginationProps {
  totalPages: number;
  compact?: boolean;
  label?: string;
  siblingCount?: number;
  boundaryCount?: number;
  summary?: string;
  totalItems?: number;
  pageSize?: number;
  itemLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  hrefBuilder?: (page: number) => string;
  toBuilder?: (page: number) => AeLinkLocation;
}

const props = withDefaults(defineProps<AePaginationProps>(), {
  compact: false,
  label: "Pagination",
  siblingCount: 1,
  boundaryCount: 1,
  summary: undefined,
  totalItems: undefined,
  pageSize: undefined,
  itemLabel: "items",
  prevLabel: "Previous",
  nextLabel: "Next",
  hrefBuilder: undefined,
  toBuilder: undefined,
});

const emit = defineEmits<{
  change: [page: number];
}>();

const page = defineModel<number>({ default: 1 });

const aeOptions = inject(AE_OPTIONS_KEY, undefined);
const linkComponent = useLinkComponent();

const safeTotal = computed(() => Math.max(1, Math.floor(props.totalPages)));
const currentPage = computed(() => clamp(Math.floor(page.value), 1, safeTotal.value));
const isFirst = computed(() => currentPage.value <= 1);
const isLast = computed(() => currentPage.value >= safeTotal.value);

const tokens = computed(() =>
  computePaginationRange({
    page: currentPage.value,
    totalPages: safeTotal.value,
    siblingCount: props.siblingCount,
    boundaryCount: props.boundaryCount,
  }),
);

const computedSummary = computed(() => {
  if (props.summary !== undefined) {
    return props.summary;
  }
  if (props.totalItems !== undefined && props.pageSize !== undefined) {
    return formatPaginationSummary({
      page: currentPage.value,
      pageSize: props.pageSize,
      totalItems: props.totalItems,
      itemLabel: props.itemLabel,
      locale: aeOptions?.locale,
    });
  }
  return undefined;
});

function resolvePageControl(targetPage: number, disabled: boolean) {
  if (props.toBuilder) {
    return resolveLinkTarget(
      linkComponent.value,
      { to: props.toBuilder(targetPage), disabled },
      "button",
    );
  }
  if (props.hrefBuilder) {
    return resolveLinkTarget("a", { href: props.hrefBuilder(targetPage), disabled }, "button");
  }
  return {
    component: "button",
    attrs: {
      type: "button",
      "aria-disabled": disabled ? "true" : undefined,
      tabindex: disabled ? -1 : undefined,
    },
  };
}

function goTo(targetPage: number, event: MouseEvent): void {
  const clamped = clamp(targetPage, 1, safeTotal.value);
  if (clamped === currentPage.value) {
    if (!props.hrefBuilder && !props.toBuilder) {
      event.preventDefault();
    }
    return;
  }
  page.value = clamped;
  emit("change", clamped);
}
</script>

<template>
  <nav :class="['ae-pagination', { 'ae-pagination--compact': compact }]" :aria-label="label">
    <p v-if="!compact && computedSummary" class="ae-pagination__summary">
      {{ computedSummary }}
    </p>
    <ul class="ae-pagination__list">
      <li>
        <component
          :is="resolvePageControl(Math.max(1, currentPage - 1), isFirst).component"
          class="ae-pagination__link ae-pagination__link--edge"
          v-bind="resolvePageControl(Math.max(1, currentPage - 1), isFirst).attrs"
          :rel="hrefBuilder || toBuilder ? 'prev' : undefined"
          :tabindex="isFirst ? -1 : undefined"
          aria-label="Previous page"
          @click="!isFirst && goTo(currentPage - 1, $event)"
        >
          <AeIcon name="chevron-left" size="sm" />
          <span class="ae-pagination__label">{{ prevLabel }}</span>
        </component>
      </li>

      <li v-if="compact">
        <p class="ae-pagination__status">
          Page <strong>{{ currentPage }}</strong> of {{ safeTotal }}
        </p>
      </li>

      <template v-else>
        <li v-for="token in tokens" :key="token.type === 'page' ? `p-${token.page}` : token.key">
          <span v-if="token.type === 'gap'" class="ae-pagination__gap">
            <AeIcon name="dots" size="sm" />
            <span class="ae-visually-hidden">More pages</span>
          </span>
          <component
            :is="resolvePageControl(token.page, false).component"
            v-else
            :class="['ae-pagination__link', { 'ae-pagination__link--optional': token.optional }]"
            v-bind="resolvePageControl(token.page, false).attrs"
            :aria-current="token.current ? 'page' : undefined"
            :aria-label="token.current ? `Page ${token.page}, current page` : `Page ${token.page}`"
            @click="goTo(token.page, $event)"
          >
            {{ token.page }}
          </component>
        </li>
      </template>

      <li>
        <component
          :is="resolvePageControl(Math.min(safeTotal, currentPage + 1), isLast).component"
          class="ae-pagination__link ae-pagination__link--edge"
          v-bind="resolvePageControl(Math.min(safeTotal, currentPage + 1), isLast).attrs"
          :rel="hrefBuilder || toBuilder ? 'next' : undefined"
          :tabindex="isLast ? -1 : undefined"
          aria-label="Next page"
          @click="!isLast && goTo(currentPage + 1, $event)"
        >
          <span class="ae-pagination__label">{{ nextLabel }}</span>
          <AeIcon name="chevron-right" size="sm" />
        </component>
      </li>
    </ul>
  </nav>
</template>
