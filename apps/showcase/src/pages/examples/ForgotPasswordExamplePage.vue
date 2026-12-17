<script setup lang="ts">
import { AeAlert, AeButton, AeCard, AeField, AeInput } from "@applied-entropy/vue";
import { onBeforeUnmount, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const email = ref("");
const sent = ref(false);
const busy = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function handleSubmit(): void {
  if (busy.value) {
    return;
  }
  busy.value = true;
  timer = setTimeout(() => {
    busy.value = false;
    sent.value = true;
  }, 1200);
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

      <AeCard as="section" aria-labelledby="forgot-title">
        <form id="forgot-form" novalidate @submit.prevent="handleSubmit">
          <div>
            <h1 id="forgot-title">Forgotten your password?</h1>
            <p class="ae-help">Enter your email and we'll send a link to choose a new one.</p>
          </div>

          <AeAlert v-if="sent" tone="success" compact>
            If that address has an account, a reset link is on its way. It expires in 30 minutes.
          </AeAlert>

          <AeField label="Email" wide required>
            <AeInput
              v-model="email"
              name="email"
              type="email"
              autocomplete="email"
              placeholder="ops@northwest-lan.example"
              required
            />
          </AeField>

          <AeButton variant="primary" size="lg" block type="submit" :busy="busy">
            {{ busy ? "Sending" : "Send reset link" }}
          </AeButton>
        </form>
      </AeCard>

      <p class="ae-auth__foot">
        <a href="#/examples/sign-in" @click.prevent="emit('navigate', '/examples/sign-in')">
          Back to sign in
        </a>
      </p>
    </div>
  </StandaloneExampleFrame>
</template>
