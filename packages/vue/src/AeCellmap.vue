<script setup lang="ts">
import {
  bindCellmapTooltip,
  cellmapLevel,
  countCellmapTones,
  type AeCellmapTone,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeCellmapCell {
  key: string;
  label: string;
  tone?: AeCellmapTone;
  /** 0–1; shown as a level step instead of a tone. */
  fill?: number;
  href?: string;
  to?: AeLinkLocation;
}

export interface AeCellmapLegendItem {
  label: string;
  tone?: AeCellmapTone;
  level?: 0 | 1 | 2 | 3 | 4;
  /** Defaults to the number of cells with this tone. */
  count?: number;
}

export interface AeCellmapProps {
  cells: AeCellmapCell[];
  columns?: number;
  caption?: string;
  legend?: AeCellmapLegendItem[];
  /** Cell keys kept at full strength; the rest dim. */
  highlighted?: string[];
}

const props = withDefaults(defineProps<AeCellmapProps>(), {
  columns: 16,
  caption: undefined,
  legend: () => [],
  highlighted: () => [],
});

const emit = defineEmits<{
  "cell-click": [cell: AeCellmapCell, event: MouseEvent];
  "cell-hover": [cell: AeCellmapCell | null];
}>();

const captionId = useId();
const root = ref<HTMLElement>();
const tooltip = ref<HTMLElement>();
const linkComponent = useLinkComponent();

const toneCounts = computed(() => countCellmapTones(props.cells));
const highlightSet = computed(() => new Set(props.highlighted));

const rendered = computed(() =>
  props.cells.map((cell) => {
    const toned = cell.fill === undefined || cell.tone !== undefined;
    return {
      cell,
      attrs: {
        "data-key": cell.key,
        "data-tone": toned ? (cell.tone ?? "free") : undefined,
        "data-level": toned ? undefined : cellmapLevel(cell.fill ?? 0),
        "data-highlighted": highlightSet.value.has(cell.key) ? "" : undefined,
      },
      link:
        cell.href !== undefined || cell.to !== undefined
          ? resolveLinkTarget(linkComponent.value, { href: cell.href, to: cell.to })
          : null,
    };
  }),
);

const legendItems = computed(() =>
  props.legend.map((item) => ({
    ...item,
    count:
      item.count ?? (item.tone !== undefined ? toneCounts.value.get(item.tone) : undefined) ?? 0,
  })),
);

let unbind: (() => void) | undefined;
onMounted(() => {
  unbind = bindCellmapTooltip(root.value!, tooltip.value!, (el) => {
    emit("cell-hover", props.cells.find((cell) => cell.key === el?.dataset.key) ?? null);
  });
});
onBeforeUnmount(() => unbind?.());
</script>

<template>
  <figure
    ref="root"
    class="ae-cellmap"
    :style="{ '--ae-cellmap-cols': String(columns) }"
    :aria-labelledby="caption ? captionId : undefined"
    :data-highlight="highlighted.length > 0 ? '' : undefined"
  >
    <figcaption v-if="caption" :id="captionId" class="ae-cellmap__caption">
      {{ caption }}
    </figcaption>
    <ul v-if="legendItems.length > 0" class="ae-cellmap__legend" role="list">
      <li
        v-for="item in legendItems"
        :key="`${item.tone ?? ''}:${item.level ?? ''}:${item.label}`"
        class="ae-cellmap__legend-item"
        :data-tone="item.tone"
        :data-level="item.level"
      >
        <span class="ae-cellmap__swatch" aria-hidden="true"></span>{{ item.label }}
        <span class="ae-cellmap__count">{{ item.count }}</span>
      </li>
    </ul>
    <ol class="ae-cellmap__grid" role="list">
      <li
        v-for="{ cell, attrs, link } in rendered"
        :key="cell.key"
        class="ae-cellmap__cell"
        v-bind="attrs"
        @click="emit('cell-click', cell, $event)"
      >
        <component :is="link.component" v-if="link" class="ae-cellmap__link" v-bind="link.attrs">
          <span class="ae-visually-hidden">{{ cell.label }}</span>
        </component>
        <span v-else class="ae-visually-hidden">{{ cell.label }}</span>
      </li>
    </ol>
    <span ref="tooltip" class="ae-tooltip ae-cellmap__tooltip"></span>
  </figure>
</template>
