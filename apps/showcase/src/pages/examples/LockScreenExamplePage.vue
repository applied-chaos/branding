<script setup lang="ts">
import {
  AeAlert,
  AeAvatar,
  AeButton,
  AeCard,
  AeField,
  AePasswordReveal,
} from "@applied-entropy/vue";
import { ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const password = ref("");
const showError = ref(false);

function handleSubmit(): void {
  showError.value = password.value.length === 0;
}
</script>

<template>
  <StandaloneExampleFrame footer-theme-toggle @navigate="(path) => emit('navigate', path)">
    <div class="ae-auth">
      <a
        class="ae-auth__brand sc-ex-lock-brand"
        href="#/examples/dashboard"
        aria-label="aperture"
        @click.prevent="emit('navigate', '/examples/dashboard')"
      >
        <img class="ae-logo--light" :src="brandAssets.mark" alt="" width="50" height="60" />
        <img class="ae-logo--dark" :src="brandAssets.markReversed" alt="" width="50" height="60" />
        <span>aperture</span>
      </a>

      <AeCard as="section" aria-labelledby="lock-title">
        <form id="lock-form" class="sc-ex-lock" novalidate @submit.prevent="handleSubmit">
          <AeAvatar name="Sam Okafor" initials="SO" size="xl" />
          <div>
            <h1 id="lock-title">Sam Okafor</h1>
            <p class="ae-help">Locked after 15 minutes idle.</p>
          </div>

          <AeAlert v-if="showError" tone="danger" compact> Wrong password. </AeAlert>

          <AeField label="Password" label-hidden wide required>
            <AePasswordReveal
              v-model="password"
              name="password"
              autocomplete="current-password"
              required
            />
          </AeField>

          <AeButton variant="primary" size="lg" block type="submit"> Unlock </AeButton>
        </form>
      </AeCard>

      <p class="ae-auth__foot">
        Not Sam?
        <a href="#/examples/sign-in" @click.prevent="emit('navigate', '/examples/sign-in')">
          Sign in as someone else
        </a>
      </p>
    </div>
  </StandaloneExampleFrame>
</template>
