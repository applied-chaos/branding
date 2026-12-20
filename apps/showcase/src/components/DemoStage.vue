<script setup lang="ts">
import { init, type AeInitHandle, type AeInitOptions } from "@applied-entropy/web";
import { computed, inject, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { copyText } from "../lib/clipboard.js";
import { DOC_FOCUS_KEY, toAnchor } from "../registry/components.js";

export interface DemoStageProps {
  title: string;
  description?: string;
  nativeHtml: string;
  htmlCode?: string;
  vueCode?: string;
  nativeInitOptions?: AeInitOptions;
  stacked?: boolean;
  surface?: "default" | "sunken" | "ink";
}

const props = withDefaults(defineProps<DemoStageProps>(), {
  description: undefined,
  htmlCode: undefined,
  vueCode: undefined,
  nativeInitOptions: undefined,
  stacked: false,
  surface: "default",
});

const emit = defineEmits<{
  nativeReady: [el: HTMLElement];
}>();

const nativeHost = ref<HTMLElement | null>(null);
const activeCodeTab = ref<"html" | "vue">("html");
const copyState = ref<"idle" | "copied" | "failed">("idle");
const baseId = useId();
const focus = inject(DOC_FOCUS_KEY, undefined);
const visible = computed(
  () => !focus?.value?.anchor || focus.value.anchor === toAnchor(props.title),
);

let nativeHandle: AeInitHandle | null = null;
let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

const resolvedHtmlCode = computed(() => (props.htmlCode ?? props.nativeHtml).trim());
const resolvedVueCode = computed(() => (props.vueCode ?? "").trim());
const hasVueCode = computed(() => resolvedVueCode.value.length > 0);
const activeCode = computed(() =>
  activeCodeTab.value === "vue" && hasVueCode.value
    ? resolvedVueCode.value
    : resolvedHtmlCode.value,
);

function teardownNative(): void {
  nativeHandle?.destroy();
  nativeHandle = null;
}

function mountNative(): void {
  teardownNative();
  const host = nativeHost.value;
  if (!host) {
    return;
  }
  host.innerHTML = props.nativeHtml;
  nativeHandle = init(host, props.nativeInitOptions);
  emit("nativeReady", host);
}

async function handleCopy(): Promise<void> {
  const ok = await copyText(activeCode.value);
  copyState.value = ok ? "copied" : "failed";
  if (copyResetTimer !== null) {
    clearTimeout(copyResetTimer);
  }
  copyResetTimer = setTimeout(() => {
    copyState.value = "idle";
  }, 1800);
}

onMounted(() => {
  mountNative();
});

watch(
  () => [props.nativeHtml, props.nativeInitOptions] as const,
  () => {
    mountNative();
  },
);

onBeforeUnmount(() => {
  teardownNative();
  if (copyResetTimer !== null) {
    clearTimeout(copyResetTimer);
  }
});
</script>

<template>
  <section
    v-if="visible"
    :id="toAnchor(title)"
    class="sc-stage"
    :aria-labelledby="`${baseId}-title`"
  >
    <div class="sc-stage__head">
      <div>
        <h2 :id="`${baseId}-title`" class="sc-stage__title">{{ title }}</h2>
        <p v-if="description" class="sc-stage__desc">{{ description }}</p>
      </div>
    </div>

    <div v-if="$slots.controls" class="sc-stage__controls">
      <slot name="controls" />
    </div>

    <div
      class="sc-stage__grid"
      :class="{
        'sc-stage__grid--stacked': stacked,
        'sc-stage__grid--sunken': surface === 'sunken',
        'sc-stage__grid--ink': surface === 'ink',
      }"
    >
      <div class="sc-stage__pane" data-stage-pane="native">
        <div class="sc-stage__pane-head">
          <span class="sc-stage__pane-label">Native Helpers</span>
          <code class="sc-stage__pane-pkg">@applied-entropy/web</code>
        </div>
        <div ref="nativeHost" class="sc-stage__preview" />
      </div>

      <div class="sc-stage__pane" data-stage-pane="vue">
        <div class="sc-stage__pane-head">
          <span class="sc-stage__pane-label">Vue Components</span>
          <code class="sc-stage__pane-pkg">@applied-entropy/vue</code>
        </div>
        <div class="sc-stage__preview">
          <slot name="vue" />
        </div>
      </div>
    </div>

    <div v-if="resolvedHtmlCode || hasVueCode" class="sc-code">
      <div class="sc-code__bar">
        <div class="sc-code__tabs" role="tablist" aria-label="Code examples">
          <button
            :id="`${baseId}-tab-html`"
            type="button"
            role="tab"
            class="sc-code__tab"
            data-code-tab="html"
            :aria-selected="activeCodeTab === 'html' ? 'true' : 'false'"
            :aria-controls="`${baseId}-panel`"
            @click="activeCodeTab = 'html'"
          >
            HTML
          </button>
          <button
            v-if="hasVueCode"
            :id="`${baseId}-tab-vue`"
            type="button"
            role="tab"
            class="sc-code__tab"
            data-code-tab="vue"
            :aria-selected="activeCodeTab === 'vue' ? 'true' : 'false'"
            :aria-controls="`${baseId}-panel`"
            @click="activeCodeTab = 'vue'"
          >
            Vue
          </button>
        </div>

        <button
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-code-copy
          @click="handleCopy"
        >
          <i
            class="ae-i ae-i--sm"
            :class="copyState === 'copied' ? 'ae-i-check' : 'ae-i-copy'"
            aria-hidden="true"
          />
          <span>{{
            copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy"
          }}</span>
        </button>
      </div>

      <div
        :id="`${baseId}-panel`"
        role="tabpanel"
        class="sc-code__panel"
        :aria-labelledby="`${baseId}-tab-${activeCodeTab}`"
        data-code-panel
      >
        <pre class="sc-code__pre" tabindex="0"><code>{{ activeCode }}</code></pre>
      </div>
      <span class="ae-visually-hidden" role="status" aria-live="polite">
        {{ copyState === "copied" ? "Code snippet copied to clipboard." : "" }}
      </span>
    </div>
  </section>
</template>
