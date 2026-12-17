<script setup lang="ts">
import { AeAlert, AeButton, AeCard, AeField, AePasswordReveal } from "@applied-entropy/vue";
import { onBeforeUnmount, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const password = ref("");
const confirm = ref("");
const mismatch = ref(false);
const busy = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function handleSubmit(): void {
  mismatch.value = password.value !== confirm.value;
  if (mismatch.value || busy.value) {
    return;
  }
  busy.value = true;
  timer = setTimeout(() => {
    busy.value = false;
    emit("navigate", "/examples/sign-in");
  }, 900);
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

      <AeCard as="section" aria-labelledby="reset-title">
        <form id="reset-form" novalidate @submit.prevent="handleSubmit">
          <div>
            <h1 id="reset-title">Choose a new password</h1>
            <p class="ae-help">You'll be signed out of every other device.</p>
          </div>

          <AeAlert v-if="mismatch" tone="danger" compact> Those passwords don't match. </AeAlert>

          <AeField label="New password" hint="At least 12 characters." wide required>
            <AePasswordReveal
              v-model="password"
              name="password"
              autocomplete="new-password"
              required
            />
          </AeField>

          <AeField label="Confirm new password" wide required>
            <AePasswordReveal
              v-model="confirm"
              name="confirm"
              autocomplete="new-password"
              required
            />
          </AeField>

          <AeButton variant="primary" size="lg" block type="submit" :busy="busy">
            {{ busy ? "Saving" : "Set new password" }}
          </AeButton>
        </form>
      </AeCard>
    </div>
  </StandaloneExampleFrame>
</template>
