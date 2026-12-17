<script setup lang="ts">
import "@applied-entropy/styles/content";
import type { AeChatMessage } from "@applied-entropy/core/content";
import { AeButton } from "@applied-entropy/vue";
import {
  AeChat,
  AeComments,
  AeProfileHeader,
  AeQrCode,
  type AeCommentItem,
} from "@applied-entropy/vue/content";
import type { AeInitHandle } from "@applied-entropy/web";
import { initContent } from "@applied-entropy/web/content";
import { onBeforeUnmount, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const contentHandles: AeInitHandle[] = [];

function onNativeReady(host: HTMLElement): void {
  contentHandles.push(initContent(host));
}

onBeforeUnmount(() => {
  while (contentHandles.length > 0) {
    contentHandles.pop()?.destroy();
  }
});

const chatMessages = ref<AeChatMessage[]>([
  {
    id: "m1",
    author: "Priya",
    text: "The cache is at 94% on disk1. Should I add another drive?",
    time: "14:02",
  },
  {
    id: "m2",
    text: "Not yet. Nginx evicts old slices, so 94% is normal.",
    time: "14:05",
    outgoing: true,
  },
  { id: "m3", author: "Priya", text: "Hit ratio is 91% over the last hour.", time: "14:06" },
]);

const commentsData = ref<AeCommentItem[]>([
  {
    id: "c1",
    author: "Sam Ortega",
    avatarInitials: "SO",
    avatarAccent: true,
    time: "2 days ago",
    datetime: "2026-12-10T09:14",
    body: "Reproduced on lancache-02. Adding the AAAA override to DNS fixes the bypass.",
    reactions: [
      { id: "helpful", label: "Helpful", icon: "heart", count: 4, pressed: true },
      { id: "confirmed", label: "Confirmed", icon: "check", count: 2, pressed: false },
    ],
    showReply: true,
    replies: [
      {
        id: "c2",
        author: "Priya Kaur",
        avatarInitials: "PK",
        time: "2 days ago",
        body: "Opening a pull request with the resolver defaults now.",
        reactions: [{ id: "helpful-2", label: "Helpful", icon: "heart", count: 1, pressed: false }],
      },
    ],
  },
]);

const qrValue = ref("https://appliedentropy.dev");

const profileNative = `<div class="ae-stack">
  <header class="ae-profile">
    <div class="ae-profile__cover" aria-hidden="true"></div>
    <div class="ae-profile__head">
      <span class="ae-avatar ae-avatar--xl ae-avatar--accent" role="img" aria-label="Sam Ortega">SO</span>
      <div class="ae-profile__id">
        <h3 class="ae-profile__name">Sam Ortega</h3>
        <p class="ae-profile__handle">@samo</p>
        <ul class="ae-profile__meta">
          <li><i class="ae-i ae-i-server ae-i--sm" aria-hidden="true"></i>Maintains 3 nodes</li>
          <li><i class="ae-i ae-i-world ae-i--sm" aria-hidden="true"></i>Manchester</li>
        </ul>
      </div>
      <div class="ae-profile__actions">
        <button class="ae-btn ae-btn--ghost" type="button">Message</button>
        <button class="ae-btn ae-btn--primary" type="button">Follow</button>
      </div>
    </div>
  </header>

  <header class="ae-profile">
    <div class="ae-profile__head">
      <span class="ae-avatar ae-avatar--xl" role="img" aria-label="Priya Kaur">PK</span>
      <div class="ae-profile__id">
        <h3 class="ae-profile__name">Priya Kaur</h3>
        <p class="ae-profile__handle">@priya</p>
      </div>
      <div class="ae-profile__actions">
        <button class="ae-btn ae-btn--ghost" type="button">Edit profile</button>
      </div>
    </div>
  </header>
</div>`;

const profileVue = `<AeProfileHeader
  name="Sam Ortega"
  handle="@samo"
  cover
  avatar-initials="SO"
  avatar-accent
  :meta="[{ label: 'Maintains 3 nodes', icon: 'server' }, { label: 'Manchester', icon: 'world' }]"
>
  <template #actions>
    <AeButton variant="ghost">Message</AeButton>
    <AeButton variant="primary">Follow</AeButton>
  </template>
</AeProfileHeader>

<AeProfileHeader name="Priya Kaur" handle="@priya" avatar-initials="PK">
  <template #actions>
    <AeButton variant="ghost">Edit profile</AeButton>
  </template>
</AeProfileHeader>`;

const chatNative = `<section class="ae-chat" aria-label="Native conversation with Priya" style="height:360px">
  <ol class="ae-chat__thread" id="sc-native-chat" aria-live="polite" tabindex="0">
    <li><span class="ae-chat__day">Today</span></li>
    <li><article class="ae-chat__msg"><span class="ae-chat__who">Priya</span><p class="ae-chat__bubble">The cache is at 94% on disk1. Should I add another drive?</p><span class="ae-chat__time">14:02</span></article></li>
    <li><article class="ae-chat__msg ae-chat__msg--out"><p class="ae-chat__bubble">Not yet. Nginx evicts old slices, so 94% is normal.</p><span class="ae-chat__time">14:05</span></article></li>
    <li><article class="ae-chat__msg"><span class="ae-chat__who">Priya</span><p class="ae-chat__bubble">Hit ratio is 91% over the last hour.</p><span class="ae-chat__time">14:06</span></article></li>
    <li><div class="ae-chat__typing" role="status" aria-label="Priya is typing"><i></i><i></i><i></i></div></li>
  </ol>
  <form class="ae-chat__composer" data-ae-chat="sc-native-chat">
    <label class="ae-visually-hidden" for="sc-native-chat-in">Message</label>
    <textarea id="sc-native-chat-in" rows="1" placeholder="Write a message"></textarea>
    <button class="ae-btn ae-btn--primary" type="submit"><i class="ae-i ae-i-send" aria-hidden="true"></i>Send</button>
  </form>
</section>`;

const chatVue = `<AeChat
  v-model:messages="chatMessages"
  day-label="Today"
  typing
  typing-label="Priya is typing"
  label="Vue conversation with Priya"
  style="height: 360px"
/>`;

const commentsNative = `<ul class="ae-comments">
  <li>
    <article class="ae-comment" aria-labelledby="sc-nc1">
      <span class="ae-avatar ae-avatar--sm ae-avatar--accent" aria-hidden="true">SO</span>
      <div>
        <div class="ae-comment__head"><span class="ae-comment__author" id="sc-nc1">Sam Ortega</span><time datetime="2026-12-10T09:14">2 days ago</time></div>
        <p class="ae-comment__body">Reproduced on lancache-02. Adding the AAAA override to DNS fixes the bypass.</p>
        <div class="ae-comment__actions">
          <div class="ae-reactions">
            <button class="ae-reaction" type="button" data-ae-reaction="helpful" aria-pressed="true">
              <i class="ae-i ae-i-heart" aria-hidden="true"></i><span class="ae-visually-hidden">Helpful</span><span class="ae-reaction__n">4</span>
            </button>
            <button class="ae-reaction" type="button" data-ae-reaction="confirmed" aria-pressed="false">
              <i class="ae-i ae-i-check" aria-hidden="true"></i><span class="ae-visually-hidden">Confirmed</span><span class="ae-reaction__n">2</span>
            </button>
          </div>
          <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button">Reply</button>
        </div>
      </div>
      <ul class="ae-comment__replies">
        <li>
          <article class="ae-comment" aria-labelledby="sc-nc2">
            <span class="ae-avatar ae-avatar--xs" aria-hidden="true">PK</span>
            <div>
              <div class="ae-comment__head"><span class="ae-comment__author" id="sc-nc2">Priya Kaur</span><time>2 days ago</time></div>
              <p class="ae-comment__body">Opening a pull request with the resolver defaults now.</p>
              <div class="ae-comment__actions">
                <div class="ae-reactions">
                  <button class="ae-reaction" type="button" data-ae-reaction="helpful-2" aria-pressed="false">
                    <i class="ae-i ae-i-heart" aria-hidden="true"></i><span class="ae-visually-hidden">Helpful</span><span class="ae-reaction__n">1</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </li>
      </ul>
    </article>
  </li>
</ul>`;

const commentsVue = `<AeComments :comments="commentsData" />`;

const qrNative = `<figure
  class="ae-qr"
  data-ae-qr="https://appliedentropy.dev"
  data-ae-qr-size="168"
  data-ae-qr-label="QR code for appliedentropy.dev"
  data-ae-qr-caption="Scan with any camera app"
  data-ae-qr-secret="AE-4829-9104"
></figure>`;

const qrVue = `<AeQrCode
  :value="qrValue"
  :size="168"
  label="QR code for appliedentropy.dev"
  caption="Scan with any camera app"
  secret="AE-4829-9104"
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "name / handle / cover / meta (AeProfileHeader)",
    type: "string | boolean | AeProfileMetaItem[]",
    description: "Profile block with optional flat Ink cover band and overlapping xl avatar.",
  },
  {
    name: "messages / typing / submitMode / composer (AeChat)",
    type: 'AeChatMessage[] | boolean | "enter" | "mod-enter"',
    description:
      "Scrollable message thread with Enter/Cmd+Enter submit, Shift+Enter newline, and trim guard.",
  },
  {
    name: "comments (AeComments) · items (AeReactions)",
    type: "AeCommentItem[] | AeReactionItem[]",
    description:
      "Open-on-page threaded comments with one-level replies and interactive toggle counts.",
  },
  {
    name: "value / size / ecLevel / caption / secret (AeQrCode)",
    type: 'string | number | "L" | "M" | "Q" | "H"',
    description: "Zero-dependency ISO/IEC 18004 SVG QR code rendered dark-on-white in both themes.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "send (AeChat) / ae:chat-submit (Native)",
    payload: "{ text: string; time: string }",
    description: "Emitted when a non-empty message is submitted from the chat composer.",
  },
  {
    name: "toggle (AeReactions) / react (AeComments) / ae:reaction (Native)",
    payload: "{ id: string; pressed: boolean; count: number }",
    description: "Emitted when a reaction pill updates aria-pressed and its count.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: 'data-ae-chat="<thread-id>"',
    description:
      "Connects a composer form to its message thread when initialised with initContent(root).",
  },
  {
    attribute: "data-ae-reaction",
    description:
      "Turns a .ae-reaction button into an interactive toggle updating aria-pressed and .ae-reaction__n.",
  },
  {
    attribute: "data-ae-qr / data-ae-qr-size / data-ae-qr-ec",
    description:
      "Declaratively mounts a crisp SVG QR code via mountQrCode inside initContent(root).",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-profile / __cover / __head / __name / __handle / __meta / __actions",
    description: "Profile header with optional flat Ink cover band (never spectrum).",
  },
  {
    className: ".ae-chat / __thread / __msg / --out / --cont / __bubble / __typing / __composer",
    description: "Message thread, aligned bubbles, reduced-motion typing indicator, and composer.",
  },
  {
    className: ".ae-comments / .ae-comment / __replies / .ae-reactions / .ae-reaction / __n",
    description: "Threaded comments and pill reaction toggles.",
  },
  {
    className: ".ae-qr / __caption / __secret",
    description: "Always dark-on-white scannable QR frame with monospace recovery/setup code.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Profiles, chat, comments, reactions, and QR codes"
    description="Social and utility components powered by shared Headless Core logic on /content, with zero external runtime dependencies."
    package-path="@applied-entropy/vue/content · @applied-entropy/web/content · @applied-entropy/core/content"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Profile header (with cover and plain)"
      description="Cover bands are strictly flat Ink, never a gradient or spectrum. Without a cover the avatar aligns level with the name."
      stacked
      :native-html="profileNative"
      :vue-code="profileVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeProfileHeader
            name="Sam Ortega"
            handle="@samo"
            cover
            avatar-initials="SO"
            avatar-accent
            :meta="[
              { label: 'Maintains 3 nodes', icon: 'server' },
              { label: 'Manchester', icon: 'world' },
            ]"
          >
            <template #actions>
              <AeButton variant="ghost">Message</AeButton>
              <AeButton variant="primary">Follow</AeButton>
            </template>
          </AeProfileHeader>

          <AeProfileHeader name="Priya Kaur" handle="@priya" avatar-initials="PK">
            <template #actions>
              <AeButton variant="ghost">Edit profile</AeButton>
            </template>
          </AeProfileHeader>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Chat (thread and interactive composer)"
      description="Press Enter or Cmd+Enter to send; Shift+Enter inserts a newline. Blank messages are ignored."
      :native-html="chatNative"
      :vue-code="chatVue"
      @native-ready="onNativeReady"
    >
      <template #vue>
        <AeChat
          v-model:messages="chatMessages"
          day-label="Today"
          typing
          typing-label="Priya is typing"
          label="Vue conversation with Priya"
          style="height: 360px"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Comments and interactive reactions"
      description="Open on the page with one-level nested replies. Clicking any reaction pill toggles aria-pressed and updates its count."
      :native-html="commentsNative"
      :vue-code="commentsVue"
      @native-ready="onNativeReady"
    >
      <template #vue>
        <AeComments :comments="commentsData" />
      </template>
    </DemoStage>

    <DemoStage
      title="QR code (pure TypeScript SVG generator)"
      description="Always renders dark Ink modules on a white background in both light and dark themes so optical scanners remain reliable."
      :native-html="qrNative"
      :vue-code="qrVue"
      @native-ready="onNativeReady"
    >
      <template #vue>
        <AeQrCode
          :value="qrValue"
          :size="168"
          label="QR code for appliedentropy.dev"
          caption="Scan with any camera app"
          secret="AE-4829-9104"
        />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
