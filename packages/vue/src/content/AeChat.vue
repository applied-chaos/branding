<script setup lang="ts">
import {
  formatChatTimestamp,
  isChatContinuation,
  shouldSubmitChatKey,
  validateChatMessage,
  type AeChatMessage,
  type AeChatSubmitMode,
} from "@applied-entropy/core/content";
import { nextTick, ref, useId, watch } from "vue";
import AeIcon from "../AeIcon.vue";

export interface AeChatProps {
  messages?: readonly AeChatMessage[];
  dayLabel?: string;
  typing?: boolean;
  typingLabel?: string;
  label?: string;
  inputLabel?: string;
  placeholder?: string;
  sendLabel?: string;
  composer?: boolean;
  autoAppend?: boolean;
  submitMode?: AeChatSubmitMode;
  maxLength?: number;
  locale?: string;
}

const props = withDefaults(defineProps<AeChatProps>(), {
  messages: () => [],
  dayLabel: undefined,
  typing: false,
  typingLabel: "Typing",
  label: "Conversation",
  inputLabel: "Message",
  placeholder: "Write a message",
  sendLabel: "Send",
  composer: true,
  autoAppend: true,
  submitMode: "enter",
  maxLength: undefined,
  locale: undefined,
});

const emit = defineEmits<{
  send: [payload: { text: string; time: string }];
  "update:messages": [messages: AeChatMessage[]];
}>();

const draft = defineModel<string>("draft", { default: "" });
const localMessages = ref<AeChatMessage[]>([...props.messages]);
const threadRef = ref<HTMLOListElement | null>(null);
const inputId = useId();
let generatedId = 0;

watch(
  () => props.messages,
  (next) => {
    localMessages.value = [...next];
  },
  { deep: true },
);

function isCont(index: number): boolean {
  const current = localMessages.value[index];
  if (!current) {
    return false;
  }
  if (current.continuation !== undefined) {
    return current.continuation;
  }
  return isChatContinuation(localMessages.value[index - 1], current);
}

async function handleSubmit(): Promise<void> {
  const check = validateChatMessage(draft.value, { maxLength: props.maxLength });
  if (!check.valid) {
    return;
  }

  const locale =
    props.locale ?? (typeof document !== "undefined" ? document.documentElement.lang : undefined);
  const time = formatChatTimestamp(new Date(), locale);
  const payload = { text: check.text, time };

  if (props.autoAppend) {
    const appended: AeChatMessage = {
      id: `ae-msg-${++generatedId}`,
      text: payload.text,
      time: payload.time,
      outgoing: true,
    };
    const nextList = [...localMessages.value, appended];
    localMessages.value = nextList;
    emit("update:messages", nextList);
  }

  draft.value = "";
  emit("send", payload);

  await nextTick();
  if (threadRef.value) {
    threadRef.value.scrollTop = threadRef.value.scrollHeight;
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (!shouldSubmitChatKey(event, props.submitMode)) {
    return;
  }
  event.preventDefault();
  void handleSubmit();
}
</script>

<template>
  <section class="ae-chat" :aria-label="label">
    <ol ref="threadRef" class="ae-chat__thread" aria-live="polite" tabindex="0">
      <li v-if="dayLabel">
        <span class="ae-chat__day">{{ dayLabel }}</span>
      </li>
      <li v-for="(msg, idx) in localMessages" :key="msg.id">
        <article
          class="ae-chat__msg"
          :class="{
            'ae-chat__msg--out': msg.outgoing,
            'ae-chat__msg--cont': isCont(idx),
          }"
        >
          <span v-if="msg.author && !msg.outgoing && !isCont(idx)" class="ae-chat__who">
            {{ msg.author }}
          </span>
          <p class="ae-chat__bubble">{{ msg.text }}</p>
          <span v-if="msg.time" class="ae-chat__time">{{ msg.time }}</span>
        </article>
      </li>
      <li v-if="typing">
        <div class="ae-chat__typing" role="status" :aria-label="typingLabel">
          <i />
          <i />
          <i />
        </div>
      </li>
    </ol>

    <form v-if="composer" class="ae-chat__composer" @submit.prevent="handleSubmit">
      <label class="ae-visually-hidden" :for="inputId">{{ inputLabel }}</label>
      <textarea
        :id="inputId"
        v-model="draft"
        rows="1"
        :placeholder="placeholder"
        :maxlength="maxLength"
        @keydown="handleKeydown"
      />
      <button class="ae-btn ae-btn--primary" type="submit">
        <AeIcon name="send" />{{ sendLabel }}
      </button>
    </form>
  </section>
</template>
