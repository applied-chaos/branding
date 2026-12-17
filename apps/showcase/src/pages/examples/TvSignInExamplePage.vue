<script setup lang="ts">
import { focus, hints, initTv, toast, type TvRuntimeHandle } from "@applied-entropy/tv";
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import { renderPlaceholderQrContent } from "../../lib/tvArtwork.js";

type SignInState = "waiting" | "approved" | "expired" | "denied" | "offline";

const CHARS = "BCDFGHJKLMNPQRSTVWXZ";
const LIFETIME_MS = 15 * 60_000;

const OUTCOMES: Record<
  Exclude<SignInState, "waiting">,
  { icon: string; tone: string; title: string; line: string; btn?: string }
> = {
  approved: {
    icon: "circle-check",
    tone: "success",
    title: "Welcome, Jess",
    line: "Signed in. Opening your home…",
  },
  expired: {
    icon: "clock",
    tone: "warning",
    title: "That code ran out",
    line: "Codes last 15 minutes. Get a new one and try again.",
    btn: "Get a new code",
  },
  denied: {
    icon: "circle-x",
    tone: "warning",
    title: "Sign-in was cancelled",
    line: "Someone pressed Deny on the other device.",
    btn: "Try again",
  },
  offline: {
    icon: "wifi",
    tone: "danger",
    title: "Can't reach the sign-in server",
    line: "Check the TV's network. We'll keep trying every 10 seconds.",
    btn: "Try now",
  },
};

const STATE_OPTIONS: readonly { value: SignInState; label: string }[] = [
  { value: "waiting", label: "Waiting" },
  { value: "approved", label: "Approved" },
  { value: "expired", label: "Expired" },
  { value: "denied", label: "Denied" },
  { value: "offline", label: "Offline" },
];

const stageWrap = ref<HTMLElement | null>(null);
const qrSvgEl = ref<SVGSVGElement | null>(null);
const state = ref<SignInState>("waiting");
const code = ref("CMDDBWVK");
const endsAt = ref(Date.now() + LIFETIME_MS);
const ttlDisplay = ref("15:00");

let tvHandle: TvRuntimeHandle | null = null;
let timerId: ReturnType<typeof setInterval> | undefined;

const leftChars = computed(() => code.value.slice(0, 4).split(""));
const rightChars = computed(() => code.value.slice(4, 8).split(""));
const activeOutcome = computed(() => (state.value === "waiting" ? null : OUTCOMES[state.value]));

function updateQr(): void {
  if (qrSvgEl.value) {
    qrSvgEl.value.innerHTML = renderPlaceholderQrContent(code.value);
  }
}

function generateCode(): void {
  code.value = Array.from(
    { length: 8 },
    () => CHARS[Math.floor(Math.random() * CHARS.length)]!,
  ).join("");
  endsAt.value = Date.now() + LIFETIME_MS;
  ttlDisplay.value = "15:00";
  updateQr();
}

function updateHints(): void {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  if (state.value === "waiting") {
    hints(
      [
        ["OK", "New code"],
        ["Back", "Exit"],
      ],
      root,
    );
  } else if (state.value === "approved") {
    hints([], root);
  } else {
    hints(
      [
        ["OK", OUTCOMES[state.value].btn ?? "Try again"],
        ["Back", "Exit"],
      ],
      root,
    );
  }
}

async function setState(next: SignInState): Promise<void> {
  state.value = next;
  if (next === "waiting") {
    generateCode();
  }
  await nextTick();
  updateQr();
  updateHints();
  focus.refresh();
}

function handleCodeClick(): void {
  generateCode();
  if (stageWrap.value) {
    toast("New code shown", stageWrap.value);
  }
}

function handleBack(): void {
  if (stageWrap.value) {
    toast("Left the app (demo)", stageWrap.value);
  }
}

onMounted(() => {
  const root = stageWrap.value;
  if (!root) {
    return;
  }
  updateQr();
  tvHandle = initTv(root);
  root.addEventListener("ae-tv:back", handleBack);
  updateHints();

  timerId = setInterval(() => {
    if (state.value !== "waiting") {
      return;
    }
    const secs = Math.max(0, Math.round((endsAt.value - Date.now()) / 1000));
    ttlDisplay.value = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
    if (secs === 0) {
      generateCode();
    }
  }, 500);
});

onBeforeUnmount(() => {
  clearInterval(timerId);
  stageWrap.value?.removeEventListener("ae-tv:back", handleBack);
  tvHandle?.destroy();
  tvHandle = null;
});
</script>

<template>
  <section aria-labelledby="ex-tv-signin-heading">
    <div class="sc-tv-controls">
      <div>
        <h1 id="ex-tv-signin-heading" style="margin-bottom: var(--ae-space-1)">TV sign in</h1>
        <p class="ae-muted" style="margin: 0">
          OAuth 2.0 device authorisation (RFC 8628). Press Enter (OK) on the code to regenerate.
        </p>
      </div>
      <div class="ae-cluster">
        <button
          v-for="opt in STATE_OPTIONS"
          :key="opt.value"
          type="button"
          class="ae-btn ae-btn--sm"
          :class="state === opt.value ? 'ae-btn--primary' : 'ae-btn--ghost'"
          :data-tv-state="opt.value"
          @click="setState(opt.value)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div ref="stageWrap" class="ae-tv-viewport sc-tv-frame">
      <div class="ae-tv-stage" role="region" aria-label="TV sign-in stage" data-ae-tv-fit>
        <div class="ae-tv-waves" data-ae-tv-waves />
        <div class="ae-tv-header">
          <img :src="brandAssets.markSmallReversed" alt="" />
          <b>Music Party</b>
        </div>

        <div v-show="state === 'waiting'">
          <div class="ae-tv-signin">
            <div class="ae-tv-title">Sign in</div>
            <p class="ae-tv-lead">Use your phone or computer. No typing on the TV.</p>
            <div class="ae-tv-step">
              <div class="ae-tv-step__num">1</div>
              <div class="ae-tv-step__what">
                Go to<span class="ae-tv-url">appliedentropy.dev/tv</span>
              </div>
            </div>
            <div class="ae-tv-step">
              <div class="ae-tv-step__num">2</div>
              <div class="ae-tv-step__what">
                Enter this code<br />
                <span
                  class="ae-tv-code"
                  data-ae-tv-focus
                  data-ae-tv-autofocus
                  @click="handleCodeClick"
                >
                  <span v-for="(ch, idx) in leftChars" :key="`l-${idx}`">{{ ch }}</span>
                  <i />
                  <span v-for="(ch, idx) in rightChars" :key="`r-${idx}`">{{ ch }}</span>
                </span>
              </div>
            </div>
            <div class="ae-tv-wait">
              <span class="ae-tv-dot" />
              <span
                >Waiting for you to approve · code changes in <b>{{ ttlDisplay }}</b></span
              >
            </div>
          </div>
          <div class="ae-tv-signin__aside">
            <div class="ae-tv-qr">
              <svg
                ref="qrSvgEl"
                viewBox="0 0 29 29"
                shape-rendering="crispEdges"
                aria-label="QR code"
              />
            </div>
            <div class="ae-tv-qr__caption">Or scan to open it with the code filled in</div>
          </div>
        </div>

        <div v-if="activeOutcome" class="ae-tv-outcome">
          <i
            class="ae-i"
            :class="`ae-i-${activeOutcome.icon}`"
            :style="{ color: `var(--ae-${activeOutcome.tone})` }"
            aria-hidden="true"
          />
          <div class="ae-tv-title">{{ activeOutcome.title }}</div>
          <p class="ae-tv-lead">{{ activeOutcome.line }}</p>
          <span
            v-if="activeOutcome.btn"
            class="ae-tv-btn ae-tv-btn--primary ae-tv-btn--lg"
            data-ae-tv-focus
            data-ae-tv-autofocus
            @click="setState('waiting')"
          >
            <i class="ae-i ae-i-refresh" aria-hidden="true" />
            {{ activeOutcome.btn }}
          </span>
          <div v-else class="ae-tv-bar ae-tv-bar--thick ae-tv-bar--run"><div /></div>
        </div>

        <div class="ae-tv-hints" />
        <div class="ae-tv-toast" role="status" />
      </div>
    </div>
  </section>
</template>
