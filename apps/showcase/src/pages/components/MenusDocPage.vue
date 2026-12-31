<script setup lang="ts">
import {
  AeButton,
  AeContextMenu,
  AeMenu,
  AeUserMenu,
  type AeMenuEntry,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const lastAction = ref("None yet");
const showHitRate = ref(true);
const showOffline = ref(false);
const sortBy = ref<"name" | "rate" | "seen">("name");
const compactUser = ref(false);
const lastContextAction = ref("Right-click or press Shift+F10 on the area");

const dropdownItems: AeMenuEntry[] = [
  { type: "header", label: "lan-cache-02" },
  { type: "item", id: "rename", label: "Rename", icon: "edit", shortcut: "Ctrl+R" },
  { type: "item", id: "duplicate", label: "Duplicate config", icon: "copy", shortcut: "Ctrl+D" },
  { type: "item", id: "warm", label: "Warm cache", icon: "cloud-download" },
  {
    type: "item",
    id: "share",
    label: "Share read-only link",
    icon: "share",
    disabled: true,
    tooltip: "Needs the Admin role",
  },
  { type: "divider" },
  { type: "item", id: "remove", label: "Remove node", icon: "trash", danger: true },
];

const checkableItems = computed<AeMenuEntry[]>(() => [
  { type: "header", label: "Show" },
  {
    type: "item",
    id: "col-hit",
    label: "Cache hit rate",
    role: "menuitemcheckbox",
    checked: showHitRate.value,
  },
  {
    type: "item",
    id: "col-offline",
    label: "Offline nodes",
    role: "menuitemcheckbox",
    checked: showOffline.value,
  },
  { type: "divider" },
  { type: "header", label: "Sort by" },
  {
    type: "item",
    id: "sort-name",
    label: "Name",
    role: "menuitemradio",
    group: "sort",
    checked: sortBy.value === "name",
  },
  {
    type: "item",
    id: "sort-rate",
    label: "Hit rate",
    role: "menuitemradio",
    group: "sort",
    checked: sortBy.value === "rate",
  },
  {
    type: "item",
    id: "sort-seen",
    label: "Last seen",
    role: "menuitemradio",
    group: "sort",
    checked: sortBy.value === "seen",
  },
]);

const userMenuItems: AeMenuEntry[] = [
  { type: "item", id: "profile", label: "Profile", icon: "user" },
  { type: "item", id: "settings", label: "Settings", icon: "settings" },
  { type: "divider" },
  { type: "item", id: "signout", label: "Sign out", icon: "logout", danger: true },
];

const contextItems: AeMenuEntry[] = [
  { type: "item", id: "open", label: "Open dashboard", icon: "external-link", shortcut: "Enter" },
  { type: "item", id: "copy", label: "Copy node address", icon: "copy", shortcut: "Ctrl+C" },
  { type: "item", id: "warm", label: "Warm cache", icon: "cloud-download" },
  { type: "divider" },
  { type: "item", id: "purge", label: "Purge cache", icon: "trash", danger: true },
];

function handleCheckableToggle(id: string, checked: boolean): void {
  if (id === "col-hit") {
    showHitRate.value = checked;
  } else if (id === "col-offline") {
    showOffline.value = checked;
  } else if (id === "sort-name") {
    sortBy.value = "name";
  } else if (id === "sort-rate") {
    sortBy.value = "rate";
  } else if (id === "sort-seen") {
    sortBy.value = "seen";
  }
}

const dropdownNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost" type="button" popovertarget="sc-menu-actions" aria-haspopup="menu" aria-expanded="false">
    Node actions <i class="ae-i ae-i-chevron-down" aria-hidden="true"></i>
  </button>
  <div class="ae-menu" id="sc-menu-actions" popover role="menu" aria-label="Node actions">
    <div class="ae-menu__header">lan-cache-02</div>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-edit ae-menu__icon" aria-hidden="true"></i>Rename<kbd class="ae-menu__shortcut">Ctrl+R</kbd></button>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-copy ae-menu__icon" aria-hidden="true"></i>Duplicate config<kbd class="ae-menu__shortcut">Ctrl+D</kbd></button>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-cloud-download ae-menu__icon" aria-hidden="true"></i>Warm cache</button>
    <button class="ae-menu__item" role="menuitem" type="button" aria-disabled="true" data-ae-tooltip="Needs the Admin role" data-ae-tooltip-placement="end"><i class="ae-i ae-i-share ae-menu__icon" aria-hidden="true"></i>Share read-only link</button>
    <div class="ae-menu__divider" role="separator"></div>
    <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button"><i class="ae-i ae-i-trash ae-menu__icon" aria-hidden="true"></i>Remove node</button>
  </div>

  <button class="ae-btn ae-btn--ghost" type="button" popovertarget="sc-menu-view" aria-haspopup="menu" aria-expanded="false">
    <i class="ae-i ae-i-adjustments-horizontal" aria-hidden="true"></i>View options
  </button>
  <div class="ae-menu" id="sc-menu-view" popover role="menu" aria-label="View options">
    <div role="group" aria-labelledby="sc-view-show">
      <div class="ae-menu__header" id="sc-view-show">Show</div>
      <button class="ae-menu__item" role="menuitemcheckbox" aria-checked="true" type="button"><i class="ae-i ae-i-check ae-menu__check" aria-hidden="true"></i>Cache hit rate</button>
      <button class="ae-menu__item" role="menuitemcheckbox" aria-checked="false" type="button"><i class="ae-i ae-i-check ae-menu__check" aria-hidden="true"></i>Offline nodes</button>
    </div>
    <div class="ae-menu__divider" role="separator"></div>
    <div role="group" aria-labelledby="sc-view-sort">
      <div class="ae-menu__header" id="sc-view-sort">Sort by</div>
      <button class="ae-menu__item" role="menuitemradio" aria-checked="true" type="button"><i class="ae-i ae-i-circle-dot ae-menu__check" aria-hidden="true"></i>Name</button>
      <button class="ae-menu__item" role="menuitemradio" aria-checked="false" type="button"><i class="ae-i ae-i-circle-dot ae-menu__check" aria-hidden="true"></i>Hit rate</button>
      <button class="ae-menu__item" role="menuitemradio" aria-checked="false" type="button"><i class="ae-i ae-i-circle-dot ae-menu__check" aria-hidden="true"></i>Last seen</button>
    </div>
  </div>
</div>`;

const dropdownVueCode = `<AeMenu label="Node actions" :items="dropdownItems" @select="onSelect">
  <template #trigger="{ attrs }">
    <AeButton variant="ghost" trailing-icon="chevron-down" v-bind="attrs">
      Node actions
    </AeButton>
  </template>
</AeMenu>

<AeMenu label="View options" :items="checkableItems" @toggle-item="handleCheckableToggle">
  <template #trigger="{ attrs }">
    <AeButton variant="ghost" icon="adjustments-horizontal" v-bind="attrs">
      View options
    </AeButton>
  </template>
</AeMenu>`;

const userMenuNativeHtml = computed(
  () => `<div class="ae-cluster">
  <button class="ae-usermenu${compactUser.value ? " ae-usermenu--compact" : ""}" type="button" popovertarget="sc-usermenu" aria-haspopup="menu" aria-expanded="false">
    <span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span>
    <span class="ae-usermenu__name">Priya Nair</span>
    <i class="ae-i ae-i-chevron-down ae-usermenu__chevron" aria-hidden="true"></i>
  </button>
  <div class="ae-menu ae-menu--end" id="sc-usermenu" popover role="menu" aria-label="Account">
    <div class="ae-usermenu__identity" role="group" aria-label="Signed in as Priya Nair">
      <span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span>
      <div class="ae-usermenu__text">
        <span class="ae-usermenu__identity-name">Priya Nair</span>
        <span class="ae-usermenu__handle">priya@lan-events.example</span>
      </div>
    </div>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-user ae-menu__icon" aria-hidden="true"></i>Profile</button>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-settings ae-menu__icon" aria-hidden="true"></i>Settings</button>
    <div class="ae-menu__divider" role="separator"></div>
    <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button"><i class="ae-i ae-i-logout ae-menu__icon" aria-hidden="true"></i>Sign out</button>
  </div>
</div>`,
);

const userMenuVueCode = computed(
  () => `<AeUserMenu
  name="Priya Nair"
  handle="priya@lan-events.example"${compactUser.value ? "\n  compact" : ""}
  :items="userMenuItems"
  @select="onSelect"
/>`,
);

const contextMenuNativeHtml = `<div>
  <div class="ae-context-area" tabindex="0" data-ae-context-menu="sc-cm-node" aria-label="lan-cache-02, right-click or press Shift+F10 for actions">
    <strong>lan-cache-02</strong>
    <span class="ae-muted">412 clients, 87% cache hit, 1.2 TB served</span>
    <span class="ae-muted">Right-click here, or focus and press Shift+F10.</span>
  </div>
  <div class="ae-menu ae-context-menu" id="sc-cm-node" popover role="menu" aria-label="lan-cache-02 actions">
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-external-link ae-menu__icon" aria-hidden="true"></i>Open dashboard<kbd class="ae-menu__shortcut">Enter</kbd></button>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-copy ae-menu__icon" aria-hidden="true"></i>Copy node address<kbd class="ae-menu__shortcut">Ctrl+C</kbd></button>
    <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-cloud-download ae-menu__icon" aria-hidden="true"></i>Warm cache</button>
    <div class="ae-menu__divider" role="separator"></div>
    <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button"><i class="ae-i ae-i-trash ae-menu__icon" aria-hidden="true"></i>Purge cache</button>
  </div>
</div>`;

const contextMenuVueCode = `<AeContextMenu
  label="lan-cache-02 actions"
  target-label="lan-cache-02, right-click or press Shift+F10 for actions"
  area
  :items="contextItems"
  @select="onContextSelect"
>
  <strong>lan-cache-02</strong>
  <span class="ae-muted">412 clients, 87% cache hit, 1.2 TB served</span>
  <span class="ae-muted">Right-click here, or focus and press Shift+F10.</span>
</AeContextMenu>`;

const propsApi: ApiPropRow[] = [
  {
    name: "items (AeMenu / AeUserMenu / AeContextMenu)",
    type: "readonly AeMenuEntry[]",
    default: "[]",
    description:
      "Declarative entries: headers, dividers, action items, danger items, disabled items, and checkable checkbox/radio items. An item `tooltip` (typically why it is disabled) shows on hover and keyboard focus above the open menu.",
  },
  {
    name: "label",
    type: "string",
    default: "required",
    description: "Accessible name for the role='menu' popover surface.",
  },
  {
    name: "placement / end (AeMenu)",
    type: "AePlacement / boolean",
    default: "'bottom-start'",
    description:
      "Preferred popover alignment; uses CSS Anchor Positioning with Headless Core fallback.",
  },
  {
    name: "name / handle / compact (AeUserMenu)",
    type: "string / string / boolean",
    default: "compact: false",
    description:
      "Account identity displayed in the trigger and menu header. Compact mode visually hides the name while keeping it accessible.",
  },
  {
    name: "area / targetLabel (AeContextMenu)",
    type: "boolean / string",
    default: "false",
    description:
      "Applies dashed .ae-context-area styling and accessible label to the focusable target.",
  },
  {
    name: "items[].checkIcon",
    type: "AeIconName",
    default: "-",
    description: "Replaces the tick of a checkbox or radio item.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "select",
    payload: "id: string",
    description: "Emitted when an enabled menu item is activated.",
  },
  {
    name: "toggleItem",
    payload: "(id: string, checked: boolean)",
    description:
      "Emitted when a menuitemcheckbox or menuitemradio item changes state without closing the menu.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "trigger (AeMenu)",
    props: "{ id, open, toggle, close, attrs }",
    description: "Renders the trigger button with popovertarget, aria-haspopup, and aria-expanded.",
  },
  {
    name: "identity / avatar (AeUserMenu)",
    props: "none",
    description:
      "Overrides the account identity block or avatar inside the trigger and menu header.",
  },
  {
    name: "default / menu (AeContextMenu)",
    props: "{ close }",
    description: "Target area content and optional custom menu item markup.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "popovertarget / role='menu'",
    description: "Declarative popover menu binding enhanced by init(root) and createMenu().",
  },
  {
    attribute: "role='menuitemcheckbox' / role='menuitemradio'",
    description: "Checkable items stay open when activated and toggle aria-checked.",
  },
  {
    attribute: "data-ae-context-menu='menu-id'",
    description: "Opens the target .ae-context-menu at the pointer or target corner on Shift+F10.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-menu / .ae-menu--end",
    description:
      "Floating menu surface with --ae-overlay-hover item highlight and --ae-shadow-overlay.",
  },
  {
    className: ".ae-menu__item / --danger / __check / __shortcut",
    description: "Action rows, destructive tint, check indicator, and monospace keyboard hint.",
  },
  {
    className: ".ae-usermenu / --compact / __identity",
    description:
      "Account menu trigger, avatar-only compact trigger, and menu identity block. The trigger is named by __name, so leave aria-label off.",
  },
  {
    className: ".ae-context-menu / .ae-context-area",
    description: "Pointer-positioned context menu modifier and optional focusable target region.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Menus and context menus"
    description="Action menus, checkable view menus, account menus, and viewport-clamped context menus sharing Headless Core roving focus and type-ahead."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Dropdown and checkable menus"
      description="ArrowUp/ArrowDown/Home/End and type-ahead skip aria-disabled items, except those with a tooltip, which stay focusable so the reason can be read. Checkable menuitemcheckbox and menuitemradio rows stay open on click."
      :native-html="dropdownNativeHtml"
      :vue-code="dropdownVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeMenu
            label="Node actions"
            :items="dropdownItems"
            @select="lastAction = `Selected: ${$event}`"
          >
            <template #trigger="{ attrs }">
              <AeButton variant="ghost" trailing-icon="chevron-down" v-bind="attrs">
                Node actions
              </AeButton>
            </template>
          </AeMenu>

          <AeMenu label="View options" :items="checkableItems" @toggle-item="handleCheckableToggle">
            <template #trigger="{ attrs }">
              <AeButton variant="ghost" icon="adjustments-horizontal" v-bind="attrs">
                View options
              </AeButton>
            </template>
          </AeMenu>
        </div>
        <p class="ae-muted" style="margin: 12px 0 0">{{ lastAction }}</p>
      </template>
    </DemoStage>

    <DemoStage
      title="User menu"
      description="End-aligned account menu with an identity header slot and a compact avatar trigger for narrow toolbars."
      :native-html="userMenuNativeHtml"
      :vue-code="userMenuVueCode"
    >
      <template #controls>
        <label class="ae-cluster" style="gap: 6px; font-weight: 600">
          <input v-model="compactUser" type="checkbox" />
          Compact trigger
        </label>
      </template>

      <template #vue>
        <div class="ae-cluster">
          <AeUserMenu
            name="Priya Nair"
            handle="priya@lan-events.example"
            :compact="compactUser"
            :items="userMenuItems"
            @select="lastAction = `Account: ${$event}`"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Context menu"
      description="Opens at the pointer on right-click or at the area corner on Shift+F10 / ContextMenu key, clamped inside viewport margins."
      :native-html="contextMenuNativeHtml"
      :vue-code="contextMenuVueCode"
    >
      <template #vue>
        <AeContextMenu
          label="lan-cache-02 actions"
          target-label="lan-cache-02, right-click or press Shift+F10 for actions"
          area
          :items="contextItems"
          @select="lastContextAction = `Context action: ${$event}`"
        >
          <strong>lan-cache-02</strong>
          <span class="ae-muted">412 clients, 87% cache hit, 1.2 TB served</span>
          <span class="ae-muted">Right-click here, or focus and press Shift+F10.</span>
        </AeContextMenu>
        <p class="ae-muted" style="margin: 12px 0 0">{{ lastContextAction }}</p>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
