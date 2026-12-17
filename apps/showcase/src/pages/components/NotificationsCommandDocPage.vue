<script setup lang="ts">
import type { AeCommandGroup, AeNotificationItem } from "@applied-entropy/core";
import { AeButton, AeCommand, AeKbd, AeNotifications, useCommand } from "@applied-entropy/vue";
import { ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const notifications = ref<AeNotificationItem[]>([
  {
    id: "n1",
    title: "Cache warm finished on lan-cache-02",
    time: "8 min ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Disk at 91% on lan-cache-01",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: "n3",
    title: "Kofi joined your Music Party",
    time: "Yesterday",
    unread: false,
  },
]);

const showEmptyNotifs = ref(false);
const lastCommand = ref("Press Ctrl+K / Cmd+K or click the button");
const command = useCommand();

const commandGroups: AeCommandGroup[] = [
  {
    label: "Jump to",
    items: [
      { id: "nodes", label: "Cache nodes", icon: "server", detail: "lancache", shortcut: "G N" },
      {
        id: "sessions",
        label: "Active sessions",
        icon: "wifi",
        detail: "aperture",
        shortcut: "G S",
      },
      {
        id: "parties",
        label: "Parties",
        icon: "music",
        detail: "musicparty",
        shortcut: "G P",
        keywords: ["jukebox"],
      },
    ],
  },
  {
    label: "Run",
    items: [
      {
        id: "warm",
        label: "Warm the Steam cache",
        icon: "cloud-download",
        detail: "lancache",
      },
      {
        id: "maintenance",
        label: "Drain offline node",
        icon: "lock",
        detail: "disabled",
        disabled: true,
      },
      {
        id: "refresh",
        label: "Refresh departures",
        icon: "refresh",
        detail: "trainboard",
      },
    ],
  },
];

function markItemRead(item: AeNotificationItem): void {
  notifications.value = notifications.value.map((n) =>
    n.id === item.id ? { ...n, unread: false } : n,
  );
}

function markAllRead(): void {
  notifications.value = notifications.value.map((n) => ({ ...n, unread: false }));
}

function resetNotifications(): void {
  notifications.value = [
    {
      id: "n1",
      title: "Cache warm finished on lan-cache-02",
      time: "8 min ago",
      unread: true,
    },
    {
      id: "n2",
      title: "Disk at 91% on lan-cache-01",
      time: "1 hour ago",
      unread: true,
    },
    {
      id: "n3",
      title: "Kofi joined your Music Party",
      time: "Yesterday",
      unread: false,
    },
  ];
}

const notificationsNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost ae-btn--icon ae-notifications__bell" type="button" popovertarget="sc-n-panel" aria-haspopup="dialog" aria-expanded="false" aria-label="Notifications, 2 unread">
    <i class="ae-i ae-i-bell" aria-hidden="true"></i>
    <span class="ae-notifications__count" aria-hidden="true">2</span>
  </button>
  <div class="ae-notifications" id="sc-n-panel" popover role="dialog" aria-label="Notifications">
    <div class="ae-notifications__header">
      <h3 class="ae-notifications__title">Notifications</h3>
      <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button" data-ae-notifications-mark-read autofocus>Mark all as read</button>
    </div>
    <ul class="ae-notifications__list">
      <li><button class="ae-notifications__item" type="button" data-unread>
        <span class="ae-notifications__text"><strong>Cache warm finished on lan-cache-02</strong><span>8 min ago</span></span>
      </button></li>
      <li><button class="ae-notifications__item" type="button" data-unread>
        <span class="ae-notifications__text"><strong>Disk at 91% on lan-cache-01</strong><span>1 hour ago</span></span>
      </button></li>
      <li><button class="ae-notifications__item" type="button">
        <span class="ae-notifications__text"><strong>Kofi joined your Music Party</strong><span>Yesterday</span></span>
      </button></li>
    </ul>
  </div>

  <button class="ae-btn ae-btn--ghost ae-btn--icon ae-notifications__bell" type="button" popovertarget="sc-n-empty" aria-haspopup="dialog" aria-expanded="false" aria-label="Notifications, none unread">
    <i class="ae-i ae-i-bell" aria-hidden="true"></i>
  </button>
  <div class="ae-notifications" id="sc-n-empty" popover role="dialog" aria-label="Notifications">
    <div class="ae-notifications__header">
      <h3 class="ae-notifications__title">Notifications</h3>
      <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button" disabled>Mark all as read</button>
    </div>
    <div class="ae-notifications__empty">
      <i class="ae-i ae-i-bell-off ae-i--lg" aria-hidden="true"></i>
      <strong>You are all caught up</strong>
      <p>Cache alerts, party invites and build results land here.</p>
    </div>
  </div>
</div>`;

const notificationsVueCode = `<AeNotifications
  :items="notifications"
  footer-label="View all activity"
  @select="markItemRead"
  @mark-all-read="markAllRead"
/>`;

// Native demo opts out of global Ctrl+K on this page so the Vue AeCommand owns Ctrl+K cleanly.
const commandNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost" type="button" command="show-modal" commandfor="sc-cmd-native">
    <i class="ae-i ae-i-search" aria-hidden="true"></i>Command palette <kbd>Ctrl K</kbd>
  </button>
  <dialog class="ae-command" id="sc-cmd-native" aria-label="Command palette" data-ae-command data-ae-light-dismiss data-ae-hotkey="false">
    <div class="ae-command__search">
      <i class="ae-i ae-i-search" aria-hidden="true"></i>
      <input class="ae-command__input" type="search" placeholder="Search commands and projects" aria-label="Search commands and projects" autocomplete="off" data-ae-filter="sc-cmd-native-list" autofocus>
      <kbd>Esc</kbd>
    </div>
    <div class="ae-command__list" id="sc-cmd-native-list">
      <div class="ae-command__group" role="group" aria-labelledby="sc-cg-jump">
        <div class="ae-command__heading" id="sc-cg-jump">Jump to</div>
        <button class="ae-command__item" type="button" data-ae-filter-item data-ae-command-id="nodes"><i class="ae-i ae-i-server ae-command__icon" aria-hidden="true"></i>Cache nodes<span class="ae-command__detail">lancache</span><kbd class="ae-menu__shortcut">G N</kbd></button>
        <button class="ae-command__item" type="button" data-ae-filter-item data-ae-command-id="sessions"><i class="ae-i ae-i-wifi ae-command__icon" aria-hidden="true"></i>Active sessions<span class="ae-command__detail">aperture</span><kbd class="ae-menu__shortcut">G S</kbd></button>
        <button class="ae-command__item" type="button" data-ae-filter-item data-ae-command-id="parties"><i class="ae-i ae-i-music ae-command__icon" aria-hidden="true"></i>Parties<span class="ae-command__detail">musicparty</span><kbd class="ae-menu__shortcut">G P</kbd></button>
      </div>
      <div class="ae-command__empty" data-ae-filter-empty hidden role="status">
        <strong>Nothing matches that</strong>
        Try cache, party or portal.
      </div>
    </div>
    <div class="ae-command__footer">
      <span><kbd>Up</kbd> <kbd>Down</kbd> to move</span>
      <span><kbd>Enter</kbd> to run</span>
      <span><kbd>Esc</kbd> to close</span>
    </div>
  </dialog>
</div>`;

const commandVueCode = [
  '<script setup lang="ts">',
  'import { AeButton, AeCommand, AeKbd, useCommand } from "@applied-entropy/vue";',
  "",
  "const command = useCommand();",
  "</" + "script>",
  "",
  "<template>",
  '  <AeButton variant="ghost" icon="search" @click="command.open()">',
  `    Command palette <AeKbd :keys="['Ctrl', 'K']" />`,
  "  </AeButton>",
  "",
  "  <AeCommand",
  '    :groups="commandGroups"',
  '    placeholder="Search commands and projects"',
  '    empty-hint="Try cache, party or portal."',
  '    @select="(id) => onRun(id)"',
  "  />",
  "</template>",
].join("\n");

const propsApi: ApiPropRow[] = [
  {
    name: "items (AeNotifications)",
    type: "readonly AeNotificationItem[]",
    default: "[]",
    description: "Notification rows with id, title, time, optional unread flag, and link href/to.",
  },
  {
    name: "groups (AeCommand)",
    type: "readonly AeCommandGroup[]",
    default: "[]",
    description: "Grouped commands filtered live via Headless Core filterCommandGroups().",
  },
  {
    name: "hotkey (AeCommand)",
    type: "string | false",
    default: "'k'",
    description: "Global Ctrl/Cmd+<key> shortcut. Pass false to disable the document key listener.",
  },
  {
    name: "global (AeCommand)",
    type: "boolean",
    default: "true",
    description:
      "Connects to the useCommand() store for programmatic open/close and dynamic groups.",
  },
  {
    name: "emptyTitle / emptyHint (AeCommand)",
    type: "string",
    default: "'Nothing matches that'",
    description: "Status copy displayed when no commands match the current query.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "select / markAllRead (AeNotifications)",
    payload: "item: AeNotificationItem / void",
    description: "Emitted when an item or the mark-all-read action is clicked.",
  },
  {
    name: "select / close (AeCommand)",
    payload: "(id: string, item: AeCommandItem) / void",
    description: "Emitted when an enabled command is chosen or the dialog closes.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "trigger / empty / footer (AeNotifications)",
    props: "{ id, open, unreadCount, toggle, attrs } / { close }",
    description: "Customise the bell button, empty state, and footer link.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-unread / data-ae-notifications-mark-read",
    description: "Marks unread rows and wires the mark-all-read button in createNotifications().",
  },
  {
    attribute: "data-ae-command / data-ae-hotkey='k'",
    description:
      "Enhances <dialog class='ae-command'> with Ctrl/Cmd+K, live search, and arrow navigation.",
  },
  {
    attribute: "data-ae-filter / data-ae-filter-item / data-ae-filter-empty",
    description: "Declarative search filtering hooks for Native Helpers command palettes.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-notifications / __bell / __count / __item / __empty",
    description:
      "End-aligned notifications popover, unread badge, item rows with dot, and empty state.",
  },
  {
    className: ".ae-command / __search / __input / __list / __group / __item",
    description:
      "Modal command palette dialog, search bar, grouped results, and keyboard hint footer.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Notifications and command palette"
    description="End-aligned notifications popover with unread tracking and empty states, paired with a 100% self-contained command palette."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Notifications"
      description="Shows unread count on the bell, syncs the trigger's accessible label, supports marking items read, and renders a clear empty state."
      :native-html="notificationsNativeHtml"
      :vue-code="notificationsVueCode"
    >
      <template #controls>
        <label class="ae-cluster" style="gap: 6px; font-weight: 600">
          <input v-model="showEmptyNotifs" type="checkbox" />
          Preview empty state
        </label>
        <AeButton variant="quiet" size="sm" @click="resetNotifications">Reset unread</AeButton>
      </template>

      <template #vue>
        <div class="ae-cluster">
          <AeNotifications
            :items="showEmptyNotifs ? [] : notifications"
            footer-label="View all activity"
            @select="markItemRead"
            @mark-all-read="markAllRead"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Command palette"
      description="100% self-contained in Vue with Ctrl/Cmd+K, live multi-token filtering, disabled-item skipping, and useCommand(). Native Helpers provide matching data-ae-command and createCommandPalette()."
      :native-html="commandNativeHtml"
      :vue-code="commandVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeButton variant="ghost" icon="search" data-sc-vue-command-open @click="command.open()">
            Command palette <AeKbd :keys="['Ctrl', 'K']" />
          </AeButton>
        </div>
        <p class="ae-muted" style="margin: 12px 0 0" data-sc-vue-command-out>{{ lastCommand }}</p>

        <AeCommand
          :groups="commandGroups"
          placeholder="Search commands and projects"
          empty-hint="Try cache, party or portal."
          @select="(id) => (lastCommand = `Ran command: ${id}`)"
        />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
