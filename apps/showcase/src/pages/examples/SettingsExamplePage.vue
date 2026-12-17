<script setup lang="ts">
import {
  AeAlert,
  AeButton,
  AeCard,
  AeCheckbox,
  AeChoiceCard,
  AeChoiceGrid,
  AeCopyButton,
  AeField,
  AeFormGrid,
  AeFormSection,
  AeInput,
  AeInputGroup,
  AeModal,
  AeRange,
  AeSaveBar,
  AeSegmented,
  AeSwitch,
  AeTable,
  AeTabs,
  AeTextarea,
  useDirtyForm,
  useToast,
  type AeTableColumn,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";
import { createLancacheSidebarSections } from "./_shared/demoData.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();
const activeTab = ref("general");

const form = ref({
  name: "Severn LAN 12",
  org: "severn-lan",
  notes: "East hall on the 10G switch, port 14.",
  path: "/srv/lancache/data",
  size: 8,
  slice: "1",
  mode: "mono",
  steam: true,
  epic: true,
  bnet: false,
  riot: true,
  ea: false,
  prefill: true,
  lowdisk: true,
  ipv6: false,
});

const { dirtyCount, dirty: isDirty, discard: resetDirty, commit } = useDirtyForm(form);

const pathError = computed(() =>
  /^\/srv\/lancache\//.test(form.value.path.trim())
    ? undefined
    : "That folder does not exist on lan-cache-02.",
);

function handleSave(): void {
  if (pathError.value) {
    return;
  }
  commit();
  toast({
    title: "Settings saved",
    message: "Every node picks this up within a minute.",
    tone: "success",
  });
}

function handleDiscard(): void {
  resetDirty();
}

interface ApiKeyRow {
  id: string;
  name: string;
  masked: string;
  secret: string;
  created: string;
  lastUsed: string;
  [key: string]: unknown;
}

const apiKeys = ref<ApiKeyRow[]>([
  {
    id: "k1",
    name: "prefill-bot",
    masked: "ae_live_3f9c…4b60",
    secret: "ae_live_3f9c1d27a85e4b60",
    created: "3 Nov 2026",
    lastUsed: "12 minutes ago",
  },
  {
    id: "k2",
    name: "portal-sync",
    masked: "ae_live_b71e…a681",
    secret: "ae_live_b71e90c4d2f3a681",
    created: "19 Oct 2026",
    lastUsed: "Today, 09:14",
  },
  {
    id: "k3",
    name: "grafana",
    masked: "ae_live_0a64…72d3",
    secret: "ae_live_0a64e8f95c1b72d3",
    created: "2 Sep 2026",
    lastUsed: "Yesterday",
  },
]);

const keyColumns: readonly AeTableColumn<ApiKeyRow>[] = [
  { key: "name", label: "Name", rowHeader: true },
  { key: "masked", label: "Key" },
  { key: "created", label: "Created" },
  { key: "lastUsed", label: "Last used" },
];

function createKey(): void {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const secret = `ae_live_${hex}`;
  apiKeys.value = [
    {
      id: `k-${Date.now()}`,
      name: "new-key",
      masked: `${secret.slice(0, 12)}…${secret.slice(-4)}`,
      secret,
      created: "Today",
      lastUsed: "Never",
    },
    ...apiKeys.value,
  ];
  toast({
    title: "Key created",
    message: "Copy it now. It is only shown in full once.",
    tone: "success",
  });
}

function revokeKey(row: ApiKeyRow): void {
  apiKeys.value = apiKeys.value.filter((k) => k.id !== row.id);
  toast({ title: `${row.name} revoked`, tone: "info" });
}

const deleteOpen = ref(false);
const deleteConfirmText = ref("");
const canDelete = computed(() => deleteConfirmText.value.trim() === "severn-lan-12");

function handleDeleteEvent(): void {
  if (!canDelete.value) {
    return;
  }
  deleteOpen.value = false;
  deleteConfirmText.value = "";
  toast({
    title: "Event deleted",
    message: "Severn LAN 12 is gone. This is a demo, so nothing was removed.",
    tone: "info",
  });
}

const sidebarSections = computed(() => createLancacheSidebarSections("settings"));
const breadcrumbs = [
  { label: "Events", href: "#/examples/dashboard" },
  { label: "Severn LAN 12", href: "#/examples/dashboard" },
  { label: "Settings", current: true },
];

const tabs = [
  { id: "general", label: "General" },
  { id: "keys", label: "API keys" },
];
</script>

<template>
  <AppExampleShell
    variant="frame"
    rail-mode="auto"
    rail-key="lancache"
    brand-name="lancache"
    brand-context="Severn LAN 12"
    :sidebar-sections="sidebarSections"
    :breadcrumbs="breadcrumbs"
    show-search
    show-notifications
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-page ae-page--narrow">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Settings</h1>
            <p class="ae-page-header__desc">
              How this event's cache behaves. Changes apply to every node within a minute.
            </p>
          </div>
        </div>
      </header>

      <AeTabs v-model="activeTab" :tabs="tabs" label="Settings sections">
        <template #general>
          <form novalidate @submit.prevent="handleSave">
            <AeFormSection
              title="Event"
              description="Shown on the captive portal and in the weekly report."
              :heading-level="2"
            >
              <AeFormGrid :columns="2">
                <AeField label="Event name">
                  <AeInput v-model="form.name" name="name" autocomplete="off" />
                </AeField>
                <AeField label="Organiser">
                  <AeInputGroup prefix="github.com/">
                    <AeInput v-model="form.org" name="org" autocomplete="off" />
                  </AeInputGroup>
                </AeField>
              </AeFormGrid>
              <AeField label="Notes" optional>
                <AeTextarea v-model="form.notes" name="notes" :rows="3" />
              </AeField>
            </AeFormSection>

            <AeFormSection
              title="Storage"
              description="Where nodes keep cached games and how much of the disk they may use."
              :heading-level="2"
            >
              <AeField label="Cache path" :error="pathError">
                <AeInputGroup leading-icon="folder">
                  <AeInput
                    v-model="form.path"
                    name="path"
                    mono
                    autocomplete="off"
                    :spellcheck="false"
                  />
                </AeInputGroup>
              </AeField>

              <AeField label="Cache size" hint="Eviction starts at 95% of the cache size.">
                <AeRange v-model="form.size" :min="1" :max="16" unit="TB" />
              </AeField>

              <AeField label="Slice size" label-tag="span">
                <AeSegmented
                  v-model="form.slice"
                  :options="[
                    { value: '1', label: '1 MB' },
                    { value: '4', label: '4 MB' },
                    { value: '8', label: '8 MB' },
                  ]"
                />
              </AeField>

              <AeField label="Cache mode" label-tag="span">
                <AeChoiceGrid>
                  <AeChoiceCard v-model="form.mode" name="mode" value="mono" title="Monolithic" />
                  <AeChoiceCard v-model="form.mode" name="mode" value="sni" title="SNI proxy" />
                </AeChoiceGrid>
              </AeField>
            </AeFormSection>

            <AeFormSection
              title="Services"
              description="Which CDNs to cache, and when to warm them."
              :heading-level="2"
            >
              <div class="ae-check-group ae-check-group--inline">
                <AeCheckbox v-model="form.steam">Steam</AeCheckbox>
                <AeCheckbox v-model="form.epic">Epic Games</AeCheckbox>
                <AeCheckbox v-model="form.bnet">Battle.net</AeCheckbox>
                <AeCheckbox v-model="form.riot">Riot</AeCheckbox>
                <AeCheckbox v-model="form.ea">EA app</AeCheckbox>
              </div>
              <div>
                <AeSwitch
                  v-model="form.prefill"
                  spread
                  label="Prefill overnight"
                  description="Queue the top 50 Steam games at 02:00."
                />
                <AeSwitch
                  v-model="form.lowdisk"
                  spread
                  label="Alert on low disk"
                  description="Post to the event channel when a node passes 90%."
                />
                <AeSwitch
                  v-model="form.ipv6"
                  spread
                  label="Serve over IPv6"
                  description="Needs AAAA records on the upstream resolver."
                />
              </div>
            </AeFormSection>

            <AeFormSection
              title="Danger zone"
              description="Hard to undo. Read twice."
              :heading-level="2"
            >
              <AeAlert tone="danger" title="Delete this event" :icon="false">
                Removes 4 nodes' settings and 3 API keys. Clients fall back to the upstream CDN.
                <template #action>
                  <AeButton variant="danger" @click="deleteOpen = true">Delete event</AeButton>
                </template>
              </AeAlert>
            </AeFormSection>

            <AeSaveBar
              :open="isDirty"
              :count="dirtyCount"
              save-type="submit"
              @discard="handleDiscard"
              @save="handleSave"
            />
          </form>
        </template>

        <template #keys>
          <AeFormSection
            title="API keys"
            description="Used by the prefill bot, aperture and Grafana to talk to this event."
            :heading-level="2"
            style="border-top: 0"
          >
            <template #head-action>
              <AeButton
                variant="primary"
                icon="plus"
                style="margin-top: var(--ae-space-3)"
                @click="createKey"
              >
                Create key
              </AeButton>
            </template>

            <AeCard flush>
              <AeTable
                :columns="keyColumns"
                :rows="apiKeys"
                :row-key="(row) => row.id"
                caption="API keys"
                flush
              >
                <template #cell-masked="{ row }">
                  <code>{{ row.masked }}</code>
                </template>
                <template #cell-lastUsed="{ row }">
                  <span class="ae-muted">{{ row.lastUsed }}</span>
                </template>
                <template #actions="{ row }">
                  <div class="ae-cluster" style="justify-content: flex-end; flex-wrap: nowrap">
                    <AeCopyButton
                      :value="row.secret"
                      size="sm"
                      icon-only
                      :aria-label="`Copy key ${row.name}`"
                    />
                    <AeButton variant="danger-ghost" size="sm" @click="revokeKey(row)">
                      Revoke
                    </AeButton>
                  </div>
                </template>
              </AeTable>
            </AeCard>
          </AeFormSection>
        </template>
      </AeTabs>
    </div>

    <AeModal
      v-model:open="deleteOpen"
      title="Delete Severn LAN 12?"
      description="The settings for 4 nodes and 3 API keys go with it. The 412 clients fall back to the upstream CDN."
      size="sm"
      icon="alert-triangle"
      tone="danger"
      alert
    >
      <AeField label="Type severn-lan-12 to confirm">
        <AeInput
          v-model="deleteConfirmText"
          autocomplete="off"
          :spellcheck="false"
          placeholder="severn-lan-12"
        />
      </AeField>
      <template #footer>
        <AeButton variant="ghost" @click="deleteOpen = false">Cancel</AeButton>
        <AeButton variant="danger" :disabled="!canDelete" @click="handleDeleteEvent">
          Delete event
        </AeButton>
      </template>
    </AeModal>
  </AppExampleShell>
</template>
