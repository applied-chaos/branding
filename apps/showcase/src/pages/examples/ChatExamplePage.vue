<script setup lang="ts">
import type { AeChatMessage } from "@applied-entropy/core/content";
import {
  AeAvatar,
  AeBadge,
  AeButton,
  AeDescriptionList,
  AeList,
  useToast,
  type AeNavItem,
} from "@applied-entropy/vue";
import { AeChat } from "@applied-entropy/vue/content";
import { computed, ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

interface Conversation {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  org: string;
  subject: string;
  time: string;
  isNew?: boolean;
  typing?: boolean;
  status: string;
  email: string;
  services: string;
  deployment: string;
  cacheNode: string;
  lastActivity: string;
  messages: AeChatMessage[];
}

const conversations = ref<Conversation[]>([
  {
    id: "c0",
    name: "Marcus Webb",
    firstName: "Marcus",
    initials: "MW",
    org: "Severn LAN",
    subject: "Cache stuck at 0% hit rate after DNS change",
    time: "14:08",
    isNew: true,
    typing: true,
    status: "Open",
    email: "marcus@example.net",
    services: "Steam, Epic",
    deployment: "4 nodes",
    cacheNode: "10.20.0.14",
    lastActivity: "14 minutes ago",
    messages: [
      {
        id: "m0",
        author: "Marcus",
        text: "Hi, we switched the lancache DNS over this morning but every download still goes to the internet. Hit rate is 0%.",
        time: "13:52",
      },
      {
        id: "m1",
        author: "Marcus",
        continuation: true,
        text: "Clients are on 10.20.4.0/24 and the cache node is 10.20.0.14.",
        time: "13:52",
      },
      {
        id: "m2",
        outgoing: true,
        text: "Thanks Marcus. Can you run nslookup lancache.steamcontent.com from a client and send me the answer?",
        time: "13:58",
      },
      {
        id: "m3",
        author: "Marcus",
        text: "It returns 1.1.1.1's answer, not 10.20.0.14. So the clients are not using our DNS?",
        time: "14:08",
      },
    ],
  },
  {
    id: "c1",
    name: "Priya Kaur",
    firstName: "Priya",
    initials: "PK",
    org: "Northern LAN Collective",
    subject: "Prefill window moved to 18:00",
    time: "12:41",
    status: "Waiting on customer",
    email: "priya@example.net",
    services: "Steam",
    deployment: "2 nodes",
    cacheNode: "10.30.1.8",
    lastActivity: "2 hours ago",
    messages: [
      {
        id: "p0",
        author: "Priya",
        text: "Could we get the Friday prefill window moved to 18:00? Doors open at 16:00 now.",
        time: "12:30",
      },
      {
        id: "p1",
        outgoing: true,
        text: "Done. Prefill now runs 18:00 to 22:00 and I have updated the event calendar.",
        time: "12:41",
      },
    ],
  },
  {
    id: "c2",
    name: "Sam Ortega",
    firstName: "Sam",
    initials: "SO",
    org: "Harbour Gaming Weekender",
    subject: "Captive portal shows the wrong logo",
    time: "Yesterday",
    status: "Resolved",
    email: "sam@example.net",
    services: "aperture",
    deployment: "1 portal",
    cacheNode: "10.40.0.2",
    lastActivity: "Yesterday",
    messages: [
      {
        id: "s0",
        author: "Sam",
        text: "The aperture splash page still has last year's logo.",
        time: "Yesterday",
      },
      {
        id: "s1",
        outgoing: true,
        text: "Replaced the asset and cleared the portal cache. Please refresh a client and check.",
        time: "Yesterday",
      },
      {
        id: "s2",
        author: "Sam",
        text: "Looks right now, thank you.",
        time: "Yesterday",
      },
    ],
  },
]);

const activeId = ref("c0");
const mobilePane = ref<"list" | "thread">("list");

const activeConversation = computed(
  () => conversations.value.find((c) => c.id === activeId.value) ?? conversations.value[0]!,
);

function selectConversation(id: string): void {
  activeId.value = id;
  mobilePane.value = "thread";
}

function handleUpdateMessages(nextMessages: AeChatMessage[]): void {
  const current = activeConversation.value;
  current.messages = nextMessages;
}

const navbarItems: AeNavItem[] = [
  { label: "Inbox", icon: "inbox", href: "#/examples/chat", current: true },
  { label: "Customers", icon: "users", href: "#/examples/profile" },
  { label: "Settings", icon: "settings", href: "#/examples/settings" },
];
</script>

<template>
  <AppExampleShell
    variant="navbar"
    brand-name="Support"
    :navbar-items="navbarItems"
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <h1 class="ae-visually-hidden">Inbox</h1>
    <div class="ae-split ae-split--aside sc-ex-inbox">
      <aside
        class="ae-split__pane ae-split__pane--list"
        :data-active="mobilePane === 'list' ? '' : undefined"
        aria-label="Conversations"
      >
        <AeList>
          <li v-for="conv in conversations" :key="conv.id">
            <button
              class="ae-list__item ae-list__item--tall"
              type="button"
              :aria-current="conv.id === activeId ? 'true' : undefined"
              @click="selectConversation(conv.id)"
            >
              <span class="ae-list__lead">
                <AeAvatar :name="conv.name" :initials="conv.initials" size="sm" />
              </span>
              <span class="ae-list__body">
                <span class="ae-list__title">{{ conv.name }}</span>
                <span class="ae-list__meta">{{ conv.subject }}</span>
              </span>
              <span class="ae-list__trail">
                <AeBadge v-if="conv.isNew" tone="accent">New</AeBadge>
                {{ conv.time }}
              </span>
            </button>
          </li>
        </AeList>
      </aside>

      <div class="ae-split__pane" :data-active="mobilePane === 'thread' ? '' : undefined">
        <AeChat
          :key="activeConversation.id"
          :messages="activeConversation.messages"
          day-label="Today"
          :typing="activeConversation.typing"
          :typing-label="`${activeConversation.firstName} is typing`"
          :label="`Conversation with ${activeConversation.name}`"
          :input-label="`Reply to ${activeConversation.name}`"
          :placeholder="`Reply to ${activeConversation.firstName}`"
          @update:messages="handleUpdateMessages"
        >
          <template #header>
            <div class="sc-ex-chat-head">
              <AeButton
                variant="quiet"
                size="sm"
                icon-only
                icon="arrow-left"
                class="sc-ex-chat-back"
                aria-label="Back to inbox"
                @click="mobilePane = 'list'"
              />
              <div>
                <h2 class="sc-ex-thread-title">{{ activeConversation.subject }}</h2>
                <p class="ae-muted">{{ activeConversation.name }}, {{ activeConversation.org }}</p>
              </div>
            </div>
          </template>
        </AeChat>
      </div>

      <aside class="ae-split__pane" aria-label="Customer details">
        <div class="sc-ex-chat-details">
          <div class="ae-cluster">
            <AeAvatar
              :name="activeConversation.name"
              :initials="activeConversation.initials"
              size="lg"
            />
            <div>
              <h2 class="sc-ex-thread-title">{{ activeConversation.name }}</h2>
              <p class="ae-muted">{{ activeConversation.org }}</p>
            </div>
          </div>

          <AeDescriptionList
            :items="[
              { term: 'Status', description: activeConversation.status },
              { term: 'Email', description: activeConversation.email },
              { term: 'Services', description: activeConversation.services },
              { term: 'Deployment', description: activeConversation.deployment },
              { term: 'Cache node', description: activeConversation.cacheNode },
              { term: 'Last activity', description: activeConversation.lastActivity },
            ]"
          />

          <AeButton
            variant="ghost"
            icon="circle-check"
            @click="
              toast({
                title: 'Marked as resolved',
                message: `${activeConversation.name} is told the conversation is closed.`,
                tone: 'success',
              })
            "
          >
            Mark resolved
          </AeButton>
        </div>
      </aside>
    </div>
  </AppExampleShell>
</template>
