<script setup lang="ts">
import { bindStackbarGroup, stackbarCapacity, syncStackbarTabStops } from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, watch } from "vue";

export interface AeStackbarSegment {
  /** Shared across bars so highlighting one VM lights it in every bar. */
  key: string;
  /** Tooltip and screen-reader text, e.g. "forgejo · 2 vCPU · 8% of 24". */
  label: string;
  value: number;
  /** 1–8 (--ae-cat-1…8); defaults to the segment's position, repeating after 8. */
  tone?: number;
}

export interface AeStackbarProps {
  segments: AeStackbarSegment[];
  /** Names the bar, e.g. "vCPU 9 of 24". */
  label: string;
  /** Sizes segments against this capacity; the rest shows as track. Omit to fill by weight. */
  total?: number;
  /** Keys at full strength; the rest dim. Bind the same v-model:highlighted on several bars to link them. */
  highlighted?: string[];
}

const props = withDefaults(defineProps<AeStackbarProps>(), {
  total: undefined,
  highlighted: () => [],
});

const emit = defineEmits<{
  "update:highlighted": [keys: string[]];
  "segment-hover": [segment: AeStackbarSegment | null];
  "segment-click": [segment: AeStackbarSegment, event: MouseEvent];
}>();

const root = ref<HTMLElement>();
const tooltip = ref<HTMLElement>();
const active = ref<string[]>(props.highlighted);
watch(
  () => props.highlighted,
  (keys) => (active.value = keys),
);

const capacity = computed(() =>
  props.total === undefined
    ? null
    : stackbarCapacity(
        props.segments.map((s) => s.value),
        props.total,
      ),
);

const barStyle = computed(() => ({
  "--ae-stackbar-total": props.total,
  "--ae-stackbar-cap": capacity.value?.over ? `${capacity.value.cap}%` : undefined,
}));

let unbind: (() => void) | undefined;
onMounted(() => {
  unbind = bindStackbarGroup(root.value!, tooltip.value!, {
    highlight: (keys) => {
      active.value = keys;
      emit("update:highlighted", keys);
    },
    onActive: (el) => {
      emit("segment-hover", props.segments.find((s) => s.key === el?.dataset.key) ?? null);
    },
  });
});
onUpdated(() => syncStackbarTabStops(root.value!));
onBeforeUnmount(() => unbind?.());
</script>

<template>
  <span
    ref="root"
    class="ae-stackbar"
    role="group"
    :aria-label="label"
    :style="barStyle"
    :data-over="capacity?.over ? '' : undefined"
    :data-highlight="active.length > 0 ? '' : undefined"
  >
    <span
      v-for="(segment, index) in segments"
      :key="segment.key"
      role="img"
      :aria-label="segment.label"
      :data-key="segment.key"
      :data-s="segment.tone ?? (index % 8) + 1"
      :data-highlighted="active.includes(segment.key) ? '' : undefined"
      :style="{ '--ae-stackbar-w': segment.value }"
      @click="emit('segment-click', segment, $event)"
    ></span>
    <span ref="tooltip" class="ae-tooltip ae-stackbar__tooltip"></span>
  </span>
</template>
