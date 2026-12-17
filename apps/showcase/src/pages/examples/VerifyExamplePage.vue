<script setup lang="ts">
import { AeAlert, AeButton, AeCard, AeField, AeOtpInput } from "@applied-entropy/vue";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const code = ref("");
const showError = ref(false);
const busy = ref(false);
const secondsLeft = ref(30);
let countdownTimer: ReturnType<typeof setInterval> | undefined;
let submitTimer: ReturnType<typeof setTimeout> | undefined;

function startCountdown(): void {
  clearInterval(countdownTimer);
  secondsLeft.value = 30;
  countdownTimer = setInterval(() => {
    if (secondsLeft.value <= 1) {
      secondsLeft.value = 0;
      clearInterval(countdownTimer);
    } else {
      secondsLeft.value -= 1;
    }
  }, 1000);
}

function handleComplete(): void {
  showError.value = false;
}

function handleSubmit(): void {
  if (code.value.length < 6) {
    showError.value = true;
    return;
  }
  showError.value = false;
  if (busy.value) {
    return;
  }
  busy.value = true;
  submitTimer = setTimeout(() => {
    busy.value = false;
  }, 1200);
}

onMounted(() => {
  startCountdown();
});

onBeforeUnmount(() => {
  clearInterval(countdownTimer);
  clearTimeout(submitTimer);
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

      <AeCard as="section" aria-labelledby="verify-title">
        <form id="verify-form" novalidate @submit.prevent="handleSubmit">
          <div>
            <h1 id="verify-title">Check your authenticator</h1>
            <p class="ae-help">Enter the 6 digit code from your authenticator app.</p>
          </div>

          <AeAlert v-if="showError" tone="danger" compact>
            That code has expired or is wrong. Try again, or request a new one.
          </AeAlert>

          <AeField label="Verification code" label-tag="span" wide>
            <AeOtpInput
              v-model="code"
              :length="6"
              label="Verification code"
              @complete="handleComplete"
            />
          </AeField>

          <AeButton variant="primary" size="lg" block type="submit" :busy="busy">
            {{ busy ? "Verifying" : "Verify" }}
          </AeButton>

          <p class="ae-help" style="text-align: center">
            Didn't get it?
            <AeButton
              variant="quiet"
              size="sm"
              type="button"
              :disabled="secondsLeft > 0"
              @click="startCountdown"
            >
              Resend code
            </AeButton>
            <span v-if="secondsLeft > 0">in {{ secondsLeft }}s</span>
          </p>
        </form>
      </AeCard>

      <p class="ae-auth__foot">
        <a href="#/examples/sign-in" @click.prevent="emit('navigate', '/examples/sign-in')">
          Use a recovery code instead
        </a>
      </p>
    </div>
  </StandaloneExampleFrame>
</template>
