<script setup lang="ts">
import { computed, useId, useSlots } from "vue";
import AeIcon from "../AeIcon.vue";
import AeRibbon from "./AeRibbon.vue";

export interface AePlanProps {
  name: string;
  price?: string;
  period?: string;
  monthlyPrice?: string;
  monthlyPeriod?: string;
  annualPrice?: string;
  annualPeriod?: string;
  note?: string;
  monthlyNote?: string;
  annualNote?: string;
  description?: string;
  features?: readonly string[];
  featured?: boolean;
  current?: boolean;
  ribbon?: string;
  ribbonAccent?: boolean;
  badge?: string;
  headingTag?: "h2" | "h3" | "h4";
}

const props = withDefaults(defineProps<AePlanProps>(), {
  price: undefined,
  period: undefined,
  monthlyPrice: undefined,
  monthlyPeriod: undefined,
  annualPrice: undefined,
  annualPeriod: undefined,
  note: undefined,
  monthlyNote: undefined,
  annualNote: undefined,
  description: undefined,
  features: () => [],
  featured: false,
  current: false,
  ribbon: undefined,
  ribbonAccent: false,
  badge: undefined,
  headingTag: "h3",
});

const slots = useSlots();
const headingId = useId();

const hasRibbon = computed(() => Boolean(props.ribbon || slots.ribbon));
const hasIntervals = computed(() =>
  Boolean(props.monthlyPrice !== undefined || props.annualPrice !== undefined),
);

const classes = computed(() => [
  "ae-plan",
  props.featured ? "ae-plan--featured" : undefined,
  props.current ? "ae-plan--current" : undefined,
  hasRibbon.value ? "ae-ribbon-host" : undefined,
]);
</script>

<template>
  <article :class="classes" :aria-labelledby="headingId">
    <slot name="ribbon">
      <AeRibbon v-if="ribbon" :accent="ribbonAccent">{{ ribbon }}</AeRibbon>
    </slot>

    <component :is="headingTag" :id="headingId" class="ae-plan__name">
      <slot name="name">{{ name }}</slot>
      <span v-if="badge" class="ae-badge">{{ badge }}</span>
    </component>

    <slot name="price">
      <template v-if="hasIntervals">
        <p v-if="monthlyPrice !== undefined" class="ae-plan__price" data-interval="monthly">
          {{ monthlyPrice }} <small v-if="monthlyPeriod">{{ monthlyPeriod }}</small>
        </p>
        <p v-if="annualPrice !== undefined" class="ae-plan__price" data-interval="annual">
          {{ annualPrice }} <small v-if="annualPeriod">{{ annualPeriod }}</small>
        </p>
      </template>
      <p v-else-if="price !== undefined" class="ae-plan__price">
        {{ price }} <small v-if="period">{{ period }}</small>
      </p>
    </slot>

    <p v-if="monthlyNote" class="ae-plan__note" data-interval="monthly">{{ monthlyNote }}</p>
    <p v-if="annualNote" class="ae-plan__note" data-interval="annual">{{ annualNote }}</p>
    <p v-if="note && !monthlyNote && !annualNote" class="ae-plan__note">{{ note }}</p>

    <p v-if="description" class="ae-plan__desc">{{ description }}</p>

    <slot />

    <ul v-if="slots.features || features.length > 0" class="ae-plan__features">
      <slot name="features">
        <li v-for="(feature, idx) in features" :key="idx">
          <AeIcon name="check" />
          <span>{{ feature }}</span>
        </li>
      </slot>
    </ul>

    <div v-if="slots.action" class="ae-plan__action">
      <slot name="action" />
    </div>
  </article>
</template>
