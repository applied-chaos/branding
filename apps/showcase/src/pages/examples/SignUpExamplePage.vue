<script setup lang="ts">
import {
  AeButton,
  AeCard,
  AeCheckbox,
  AeField,
  AeInput,
  AePasswordReveal,
  AeProgress,
} from "@applied-entropy/vue";
import { computed, onBeforeUnmount, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const name = ref("");
const email = ref("");
const password = ref("");
const terms = ref(false);
const busy = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const strengthScore = computed(() => {
  const v = password.value;
  if (!v) {
    return 0;
  }
  const raw =
    (v.length >= 8 ? 1 : 0) +
    (v.length >= 12 ? 1 : 0) +
    (/[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v) ? 1 : 0) +
    (v.length >= 16 ? 1 : 0);
  return Math.max(1, raw);
});

const strengthTone = computed<"danger" | "warning" | "success" | undefined>(() => {
  if (strengthScore.value === 0) {
    return undefined;
  }
  if (strengthScore.value <= 2) {
    return "danger";
  }
  if (strengthScore.value === 3) {
    return "warning";
  }
  return "success";
});

const strengthText = computed(() => {
  switch (strengthScore.value) {
    case 0:
      return "Use 12 or more characters. Longer beats clever.";
    case 1:
    case 2:
      return "Weak. Add more words.";
    case 3:
      return "Fair. A longer phrase would help.";
    default:
      return "Strong.";
  }
});

function handleSubmit(): void {
  if (busy.value) {
    return;
  }
  busy.value = true;
  timer = setTimeout(() => {
    busy.value = false;
  }, 1600);
}

onBeforeUnmount(() => {
  clearTimeout(timer);
});
</script>

<template>
  <StandaloneExampleFrame footer-theme-toggle @navigate="(path) => emit('navigate', path)">
    <div class="ae-auth">
      <a
        class="ae-auth__brand"
        href="#/examples/dashboard"
        aria-label="aperture"
        @click.prevent="emit('navigate', '/examples/dashboard')"
      >
        <img class="ae-logo--light" :src="brandAssets.markSmall" alt="" width="34" height="40" />
        <img
          class="ae-logo--dark"
          :src="brandAssets.markSmallReversed"
          alt=""
          width="34"
          height="40"
        />
        <span>aperture</span>
      </a>

      <AeCard as="section" aria-labelledby="signup-title">
        <form id="signup-form" @submit.prevent="handleSubmit">
          <div>
            <h1 id="signup-title">Create your account</h1>
            <p class="ae-help">Run a captive portal for your next LAN in about 10 minutes.</p>
          </div>

          <AeField label="Full name" wide required>
            <AeInput
              v-model="name"
              name="name"
              autocomplete="name"
              placeholder="Sam Okafor"
              required
            />
          </AeField>

          <AeField label="Email" wide required>
            <AeInput
              v-model="email"
              name="email"
              type="email"
              autocomplete="username"
              placeholder="sam@northwest-lan.example"
              required
            />
          </AeField>

          <AeField label="Password" wide required>
            <AePasswordReveal
              v-model="password"
              name="password"
              autocomplete="new-password"
              required
            />
            <AeProgress
              :value="strengthScore"
              :max="4"
              size="sm"
              :tone="strengthTone"
              label="Password strength"
            />
            <p class="ae-help" aria-live="polite">{{ strengthText }}</p>
          </AeField>

          <AeCheckbox v-model="terms" name="terms" required>
            I agree to the <a href="#" @click.prevent>terms of use</a> and
            <a href="#" @click.prevent>privacy notice</a>
          </AeCheckbox>

          <AeButton variant="primary" size="lg" block type="submit" :busy="busy">
            {{ busy ? "Creating account" : "Create account" }}
          </AeButton>
        </form>
      </AeCard>

      <p class="ae-auth__foot">
        Already have an account?
        <a href="#/examples/sign-in" @click.prevent="emit('navigate', '/examples/sign-in')">
          Sign in
        </a>
      </p>
    </div>
  </StandaloneExampleFrame>
</template>
