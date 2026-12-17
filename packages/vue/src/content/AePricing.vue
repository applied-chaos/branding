<script setup lang="ts">
import { computed, useId } from "vue";

export type AeBillingInterval = "monthly" | "annual";

export interface AePricingProps {
  compact?: boolean;
  grouped?: boolean;
  monthlyLabel?: string;
  annualLabel?: string;
  intervalLabel?: string;
}

const props = withDefaults(defineProps<AePricingProps>(), {
  compact: false,
  grouped: false,
  monthlyLabel: "Monthly",
  annualLabel: "Annual",
  intervalLabel: "Billing interval",
});

const interval = defineModel<AeBillingInterval>({ default: "monthly" });
const radioGroupName = useId();

const gridClasses = computed(() => [
  "ae-pricing",
  props.compact ? "ae-pricing--compact" : undefined,
]);
</script>

<template>
  <div v-if="grouped" class="ae-pricing-group">
    <div class="ae-pricing__interval">
      <div class="ae-segmented" role="radiogroup" :aria-label="intervalLabel">
        <label>
          <input
            type="radio"
            :name="radioGroupName"
            value="monthly"
            :checked="interval === 'monthly'"
            @change="interval = 'monthly'"
          />
          {{ monthlyLabel }}
        </label>
        <label>
          <input
            type="radio"
            :name="radioGroupName"
            value="annual"
            :checked="interval === 'annual'"
            @change="interval = 'annual'"
          />
          {{ annualLabel }}
        </label>
      </div>
    </div>
    <div :class="gridClasses">
      <slot :interval="interval" />
    </div>
  </div>
  <div v-else :class="gridClasses">
    <slot :interval="interval" />
  </div>
</template>
