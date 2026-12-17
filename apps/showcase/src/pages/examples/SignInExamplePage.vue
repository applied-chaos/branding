<script setup lang="ts">
import {
  AeAlert,
  AeButton,
  AeCard,
  AeCheckbox,
  AeDivider,
  AeField,
  AeInput,
  AePasswordReveal,
} from "@applied-entropy/vue";
import { onBeforeUnmount, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const email = ref("");
const password = ref("");
const remember = ref(true);
const showError = ref(false);
const busy = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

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

      <AeCard as="section" aria-labelledby="signin-title">
        <form id="signin-form" @submit.prevent="handleSubmit">
          <div>
            <h1 id="signin-title">Sign in</h1>
            <p class="ae-help">Admin console for the event captive portal.</p>
          </div>

          <AeAlert v-if="showError" tone="danger" compact>
            That email and password do not match. Three more tries before a 5 minute lockout.
          </AeAlert>

          <AeField label="Email" wide required>
            <AeInput
              v-model="email"
              name="email"
              type="email"
              autocomplete="username"
              placeholder="ops@northwest-lan.example"
              required
            />
          </AeField>

          <AeField label="Password" wide required>
            <template #header-action>
              <a
                href="#/examples/forgot-password"
                @click.prevent="emit('navigate', '/examples/forgot-password')"
              >
                Forgotten password?
              </a>
            </template>
            <AePasswordReveal
              v-model="password"
              name="password"
              autocomplete="current-password"
              required
            />
          </AeField>

          <AeCheckbox v-model="remember" name="remember">
            Keep me signed in on this device
          </AeCheckbox>

          <AeButton variant="primary" size="lg" block type="submit" :busy="busy">
            {{ busy ? "Signing in" : "Sign in" }}
          </AeButton>

          <AeDivider label="or" />

          <AeButton
            variant="ghost"
            size="lg"
            block
            icon="brand-github"
            href="#/examples/dashboard"
            @click.prevent="emit('navigate', '/examples/dashboard')"
          >
            Sign in with GitHub
          </AeButton>
        </form>
      </AeCard>

      <p class="ae-auth__foot">
        <a href="#" data-signin-error-toggle @click.prevent="showError = !showError">
          {{ showError ? "Hide the error state" : "Preview the error state" }}
        </a>
      </p>
      <p class="ae-auth__foot">
        New to aperture?
        <a href="#/examples/sign-up" @click.prevent="emit('navigate', '/examples/sign-up')">
          Create an account
        </a>
      </p>
    </div>
  </StandaloneExampleFrame>
</template>
