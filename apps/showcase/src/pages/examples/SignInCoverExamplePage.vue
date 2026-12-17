<script setup lang="ts">
import {
  AeAlert,
  AeButton,
  AeCheckbox,
  AeDivider,
  AeField,
  AeInput,
  AePasswordReveal,
  useTheme,
} from "@applied-entropy/vue";
import { onBeforeUnmount, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { isDark, toggleTheme } = useTheme();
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
  <div class="sc-ex-cover">
    <aside class="sc-ex-cover__aside" aria-label="Brand showcase">
      <div class="sc-ex-cover__top">
        <img
          :src="brandAssets.lockupHorizontalDark"
          alt="Applied Entropy"
          width="196"
          height="32"
        />
        <div>
          <p class="sc-ex-cover__tag">Making something useful out of chaos.</p>
          <p class="sc-ex-cover__ctx">
            aperture is the admin console for running a LAN event: caches, network and kit in one
            place.
          </p>
        </div>
      </div>
      <img class="sc-ex-cover__art" :src="brandAssets.webHero" alt="" width="1600" height="600" />
    </aside>

    <main id="main" class="sc-ex-cover__main" tabindex="-1">
      <div class="ae-auth">
        <section aria-labelledby="signin-cover-title">
          <form novalidate @submit.prevent="handleSubmit">
            <div>
              <h1 id="signin-cover-title">Welcome back</h1>
              <p class="ae-help">Sign in to the aperture admin console.</p>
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
        </section>

        <p class="sc-ex-cover__foot">
          <a href="#/examples/sign-up" @click.prevent="emit('navigate', '/examples/sign-up')">
            Create an account
          </a>
          <span>
            <a href="#/examples" @click.prevent="emit('navigate', '/examples')">Examples</a>
            ·
            <AeButton
              variant="ghost"
              size="sm"
              icon-only
              :icon="isDark ? 'sun' : 'moon'"
              :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
              :aria-pressed="isDark ? 'true' : 'false'"
              @click="toggleTheme()"
            />
          </span>
        </p>
      </div>
    </main>
  </div>
</template>
