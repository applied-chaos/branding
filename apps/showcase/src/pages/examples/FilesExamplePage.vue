<script setup lang="ts">
import type { AeIconName, AeTreeNode } from "@applied-entropy/core";
import {
  AeBreadcrumb,
  AeButton,
  AeCard,
  AeCodeBlock,
  AeDescriptionList,
  AeDrawer,
  AeDropzone,
  AeEmpty,
  AeField,
  AeIcon,
  AeMenu,
  AeSearch,
  AeTable,
  AeTree,
  useToast,
  type AeMenuEntry,
  type AeSidebarSection,
  type AeTableColumn,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

const previewEmpty = ref(false);
const filterQuery = ref("");
const previewOpen = ref(false);
const selectedTreeId = ref<string | null>("nginx");
const expandedTreeIds = ref<string[]>(["root", "config"]);
const droppedFiles = ref<File[]>([]);

interface FileRow {
  id: string;
  name: string;
  icon: AeIconName;
  modified: string;
  modifiedRank: number;
  sizeLabel: string;
  sizeBytes: number;
  [key: string]: unknown;
}

const files: readonly FileRow[] = [
  {
    id: "f0",
    name: "nginx.conf",
    icon: "code",
    modified: "Today, 09:14",
    modifiedRank: 9,
    sizeLabel: "4.2 KB",
    sizeBytes: 4300,
  },
  {
    id: "f1",
    name: "lancache.env",
    icon: "file-text",
    modified: "Today, 09:14",
    modifiedRank: 8,
    sizeLabel: "1.1 KB",
    sizeBytes: 1100,
  },
  {
    id: "f2",
    name: "prefill.yml",
    icon: "file-text",
    modified: "Fri, 04:50",
    modifiedRank: 7,
    sizeLabel: "3.6 KB",
    sizeBytes: 3700,
  },
  {
    id: "f3",
    name: "upstream-dns.conf",
    icon: "file-text",
    modified: "Fri, 04:50",
    modifiedRank: 6,
    sizeLabel: "812 B",
    sizeBytes: 812,
  },
  {
    id: "f4",
    name: "steam-apps.db",
    icon: "database",
    modified: "Fri, 04:48",
    modifiedRank: 5,
    sizeLabel: "38.4 MB",
    sizeBytes: 40265318,
  },
  {
    id: "f5",
    name: "certs.zip",
    icon: "package",
    modified: "Thu, 18:02",
    modifiedRank: 4,
    sizeLabel: "212 KB",
    sizeBytes: 217000,
  },
];

const previewFile = ref<FileRow>(files[0]!);

const filteredFiles = computed(() => {
  if (previewEmpty.value) {
    return [];
  }
  const term = filterQuery.value.trim().toLowerCase();
  if (!term) {
    return [...files];
  }
  return files.filter((f) => `${f.name} ${f.modified} ${f.sizeLabel}`.toLowerCase().includes(term));
});

const fileColumns: readonly AeTableColumn<FileRow>[] = [
  { key: "name", label: "Name", sortable: true, rowHeader: true },
  { key: "modified", label: "Modified", sortable: true, sortValue: (r) => r.modifiedRank },
  { key: "sizeLabel", label: "Size", numeric: true, sortable: true, sortValue: (r) => r.sizeBytes },
];

const sortColumn = ref("modified");
const sortDirection = ref<"ascending" | "descending" | "none">("descending");

const treeNodes: readonly AeTreeNode[] = [
  {
    id: "root",
    label: "Severn LAN 12",
    kind: "folder",
    children: [
      {
        id: "config",
        label: "config",
        kind: "folder",
        children: [
          { id: "env", label: "lancache.env", kind: "file", icon: "file-text" },
          { id: "nginx", label: "nginx.conf", kind: "file", icon: "code" },
          { id: "prefill", label: "prefill.yml", kind: "file", icon: "file-text" },
          { id: "dns", label: "upstream-dns.conf", kind: "file", icon: "file-text" },
        ],
      },
      {
        id: "reports",
        label: "reports",
        kind: "folder",
        children: [
          { id: "fri", label: "friday-summary.pdf", kind: "file", icon: "file-text" },
          { id: "sat", label: "saturday-summary.pdf", kind: "file", icon: "file-text" },
        ],
      },
      {
        id: "media",
        label: "media",
        kind: "folder",
        children: [
          { id: "stage", label: "stage-front.jpg", kind: "file", icon: "photo" },
          { id: "rack", label: "rack-2.jpg", kind: "file", icon: "photo" },
        ],
      },
      { id: "readme", label: "README.md", kind: "file", icon: "file-text" },
    ],
  },
];

const nginxSnippet = `proxy_cache_path /data/cache levels=2:2
  keys_zone=generic:500m
  max_size=4000g inactive=3650d;

server {
  listen 80;
  slice 1m;
  proxy_cache generic;
  proxy_cache_valid 200 206 3650d;
}`;

function fileMenuItems(): AeMenuEntry[] {
  return [
    { type: "item", id: "preview", label: "Preview", icon: "eye" },
    { type: "item", id: "download", label: "Download", icon: "download" },
    { type: "item", id: "delete", label: "Delete", icon: "trash", danger: true },
  ];
}

function openPreview(row: FileRow): void {
  previewFile.value = row;
  previewOpen.value = true;
}

function handleFileAction(row: FileRow, actionId: string): void {
  if (actionId === "preview") {
    openPreview(row);
  } else if (actionId === "download") {
    toast({
      title: "Download started",
      message: `${row.name}, ${row.sizeLabel}.`,
      tone: "success",
    });
  } else if (actionId === "delete") {
    toast({
      title: "Moved to bin",
      message: `${row.name} stays recoverable for 30 days.`,
      tone: "info",
    });
  }
}

const sidebarSections: AeSidebarSection[] = [
  {
    heading: "Event",
    items: [
      { label: "Overview", icon: "layout-dashboard", href: "#/examples/dashboard" },
      { label: "Cache nodes", icon: "server", href: "#/examples/dashboard" },
      { label: "Files", icon: "folder", href: "#/examples/files", current: true },
      { label: "Logs", icon: "terminal-2", href: "#/examples/logs" },
    ],
  },
  {
    heading: "System",
    items: [{ label: "Settings", icon: "settings", href: "#/examples/settings" }],
  },
];
</script>

<template>
  <AppExampleShell
    variant="sidebar"
    rail-mode="auto"
    rail-key="lancache"
    brand-name="lancache"
    header-title="Severn LAN 12"
    :sidebar-sections="sidebarSections"
    sidebar-footer-user
    show-header-theme-toggle
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page ae-page--full">
      <header class="ae-page-header">
        <AeBreadcrumb
          :items="[
            { label: 'Files', href: '#/examples/files' },
            { label: 'Severn LAN 12', href: '#/examples/dashboard' },
            { label: 'config', current: true },
          ]"
        />
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Files</h1>
            <p class="ae-page-header__desc">
              Configs, reports and photos for the event. Everything here is stored on lan-cache-01
              and mirrored overnight.
            </p>
          </div>
          <div class="ae-page-header__actions">
            <AeButton
              variant="quiet"
              icon="eye"
              :aria-pressed="previewEmpty ? 'true' : 'false'"
              @click="previewEmpty = !previewEmpty"
            >
              {{ previewEmpty ? "Show files" : "Preview empty state" }}
            </AeButton>
            <AeButton variant="primary" icon="upload" href="#ex-files-upload">Upload</AeButton>
          </div>
        </div>
      </header>

      <div class="sc-ex-files-grid">
        <AeTree
          v-model:selected="selectedTreeId"
          v-model:expanded="expandedTreeIds"
          :nodes="treeNodes"
          label="Event files"
        />

        <div class="ae-stack">
          <AeField label="Upload to config" label-tag="span" wide>
            <AeDropzone
              id="ex-files-upload"
              v-model="droppedFiles"
              multiple
              max-size="200 MB"
              title="Drop files here or"
              action-text="choose files"
              hint="Up to 200 MB each. Existing files with the same name are kept as a previous version."
            />
          </AeField>

          <AeCard title="config" subtitle="6 files, 38.8 MB" heading-tag="h2" flush>
            <template #actions>
              <label class="ae-visually-hidden" for="ex-file-filter">Filter files</label>
              <AeSearch
                id="ex-file-filter"
                v-model="filterQuery"
                size="sm"
                placeholder="Filter files"
                autocomplete="off"
              />
            </template>

            <AeTable
              v-model:sort-column="sortColumn"
              v-model:sort-direction="sortDirection"
              :columns="fileColumns"
              :rows="filteredFiles"
              :row-key="(row) => row.id"
              caption="Files in config, sortable"
              links
              flush
            >
              <template #cell-name="{ row }">
                <button class="ae-table__link" type="button" @click="openPreview(row)">
                  <AeIcon :name="row.icon" />
                  {{ row.name }}
                </button>
              </template>

              <template #actions="{ row }">
                <AeMenu
                  :items="fileMenuItems()"
                  :label="`${row.name} actions`"
                  end
                  @select="(actionId) => handleFileAction(row, actionId)"
                >
                  <template #trigger="{ attrs }">
                    <AeButton
                      variant="quiet"
                      size="sm"
                      icon-only
                      icon="dots"
                      v-bind="attrs"
                      :aria-label="`Actions for ${row.name}`"
                    />
                  </template>
                </AeMenu>
              </template>

              <template #empty>
                <AeEmpty
                  v-if="previewEmpty"
                  variant="sm"
                  icon="folder"
                  title="This folder is empty"
                  description="Drop files onto the upload area above, or choose them from your computer. Anyone with access to this event can see them."
                >
                  <template #actions>
                    <AeButton variant="primary" icon="upload" href="#ex-files-upload">
                      Upload files
                    </AeButton>
                  </template>
                </AeEmpty>
                <AeEmpty
                  v-else
                  variant="sm"
                  icon="search"
                  title="No files match that filter"
                  description="Check the spelling, or clear the filter to see all 6 files."
                >
                  <template #actions>
                    <AeButton variant="ghost" @click="filterQuery = ''">Clear filter</AeButton>
                  </template>
                </AeEmpty>
              </template>
            </AeTable>
          </AeCard>
        </div>
      </div>
    </div>

    <AeDrawer
      v-model:open="previewOpen"
      :title="previewFile.name"
      :description="`config, ${previewFile.sizeLabel}, edited ${previewFile.modified.toLowerCase()}`"
    >
      <div class="ae-stack">
        <AeCodeBlock :code="nginxSnippet" :filename="previewFile.name" icon="code" />
        <AeDescriptionList
          columns
          :items="[
            { term: 'Owner', description: 'Jess Smith' },
            { term: 'Version', description: '4 of 4' },
            { term: 'Checksum', description: '9f2c41ab' },
          ]"
        />
      </div>
      <template #footer>
        <AeButton variant="ghost" @click="previewOpen = false">Close</AeButton>
        <AeButton
          variant="primary"
          icon="download"
          @click="
            toast({
              title: 'Download started',
              message: `${previewFile.name}, ${previewFile.sizeLabel}.`,
              tone: 'success',
            })
          "
        >
          Download
        </AeButton>
      </template>
    </AeDrawer>
  </AppExampleShell>
</template>
