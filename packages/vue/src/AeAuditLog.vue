<script setup lang="ts">
import {
  filterAuditEntries,
  type AeAuditEntry,
  type AeAuditOutcomeTone,
} from "@applied-entropy/core/logs";
import { computed, useId, useSlots } from "vue";

export interface AeAuditLogProps {
  entries: readonly AeAuditEntry[];
  title?: string;
  subtitle?: string;
  headingTag?: "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";
  label?: string;
  categories?: readonly string[];
  allCategoriesLabel?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  showIp?: boolean;
  showOutcome?: boolean;
  showMetadata?: boolean;
  emptyText?: string;
}

const props = withDefaults(defineProps<AeAuditLogProps>(), {
  title: "Audit log",
  subtitle: undefined,
  headingTag: "h3",
  label: "Audit log",
  categories: undefined,
  allCategoriesLabel: "All actions",
  searchable: false,
  searchPlaceholder: "Filter audit log",
  showIp: true,
  showOutcome: true,
  showMetadata: false,
  emptyText: "No audit entries match the current filters.",
});

const category = defineModel<string>("category", { default: "" });
const query = defineModel<string>("query", { default: "" });

const slots = useSlots();
const filterId = useId();

const filteredEntries = computed(() =>
  filterAuditEntries(props.entries, {
    category: category.value,
    query: query.value,
  }),
);

const hasActions = computed(() =>
  Boolean((props.categories && props.categories.length > 0) || props.searchable || slots.actions),
);

const hasHeader = computed(() => Boolean(props.title || props.subtitle || hasActions.value));

const columnCount = computed(() => {
  let cols = 4;
  if (props.showIp) {
    cols += 1;
  }
  if (props.showOutcome) {
    cols += 1;
  }
  return cols;
});

function outcomeBadgeClass(tone?: AeAuditOutcomeTone): string[] {
  return ["ae-badge", tone && tone !== "neutral" ? `ae-badge--${tone}` : ""].filter(Boolean);
}

function entryKey(entry: AeAuditEntry, index: number): string | number {
  return entry.id ?? `${entry.timestamp}-${entry.actor}-${index}`;
}
</script>

<template>
  <div class="ae-card ae-card--flush ae-audit-log">
    <div v-if="hasHeader" class="ae-card__header">
      <div>
        <component :is="headingTag" v-if="title" class="ae-card__title">{{ title }}</component>
        <p v-if="subtitle" class="ae-card__subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="hasActions" class="ae-card__actions">
        <template v-if="categories && categories.length > 0">
          <label class="ae-visually-hidden" :for="filterId">Category</label>
          <select
            :id="filterId"
            v-model="category"
            class="ae-select ae-input--sm"
            style="width: auto"
          >
            <option value="">{{ allCategoriesLabel }}</option>
            <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
          </select>
        </template>
        <input
          v-if="searchable"
          v-model="query"
          class="ae-input ae-input--sm"
          type="search"
          :placeholder="searchPlaceholder"
          aria-label="Filter audit log"
        />
        <slot name="actions" />
      </div>
    </div>

    <div class="ae-card__body">
      <div class="ae-audit-log__wrap" role="region" :aria-label="label" tabindex="0">
        <table class="ae-audit-log__table">
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col">Who</th>
              <th scope="col">Action</th>
              <th scope="col">Target</th>
              <th v-if="showIp" scope="col">IP address</th>
              <th v-if="showOutcome" scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(entry, index) in filteredEntries"
              :key="entryKey(entry, index)"
              :data-category="entry.category"
            >
              <td class="ae-audit-log__when">{{ entry.timestamp }}</td>
              <td>
                <span class="ae-audit-log__who">{{ entry.actor }}</span>
              </td>
              <td class="ae-audit-log__action">
                {{ entry.action }}
                <dl
                  v-if="showMetadata && entry.metadata && Object.keys(entry.metadata).length > 0"
                  class="ae-audit-log__meta"
                >
                  <div
                    v-for="(value, key) in entry.metadata"
                    :key="key"
                    class="ae-audit-log__meta-item"
                  >
                    <dt class="ae-audit-log__meta-key">{{ key }}:</dt>
                    <dd class="ae-audit-log__meta-val">{{ value }}</dd>
                  </div>
                </dl>
              </td>
              <td class="ae-audit-log__target">{{ entry.target }}</td>
              <td v-if="showIp" class="ae-audit-log__ip">{{ entry.ipAddress ?? "" }}</td>
              <td v-if="showOutcome">
                <span v-if="entry.outcome" :class="outcomeBadgeClass(entry.outcomeTone)">
                  {{ entry.outcome }}
                </span>
              </td>
            </tr>
            <tr v-if="filteredEntries.length === 0" class="ae-audit-log__empty-row">
              <td :colspan="columnCount" class="ae-audit-log__empty">
                <slot name="empty">{{ emptyText }}</slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
