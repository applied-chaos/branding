<script setup lang="ts">
import {
  AeButton,
  AeCard,
  AeCopyButton,
  AeField,
  AeFormGrid,
  AeFormSection,
  AeInput,
  AeInputGroup,
  AeList,
  AeListItem,
  AeSaveBar,
  AeSwitch,
  AeTabs,
  AeTag,
  AeTextarea,
  AeTimeline,
  AeTimelineItem,
  useDirtyForm,
  useToast,
} from "@applied-entropy/vue";
import { AeProfileHeader } from "@applied-entropy/vue/content";
import { ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";
import { createLancacheNavbarItems } from "./_shared/demoData.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();
const activeTab = ref("activity");

const form = ref({
  name: "Jess Smith",
  handle: "jess",
  bio: "Runs the lancache and wifi for three regional LANs.",
  email: "jess@example.net",
  digest: true,
  disk: true,
});

const { dirtyCount, dirty: isDirty, discard: resetDirty, commit } = useDirtyForm(form);

function handleSave(): void {
  commit();
  toast({ title: "Profile saved", tone: "success" });
}

const navbarItems = createLancacheNavbarItems("overview").map((item) => ({
  ...item,
  current: false,
}));

const profileTabs = [
  { id: "activity", label: "Activity" },
  { id: "projects", label: "Projects" },
  { id: "settings", label: "Settings" },
];

const projects = [
  {
    icon: "flask" as const,
    name: "lancache",
    desc: "LAN game-download cache and DNS",
    lang: "PHP",
  },
  { icon: "wifi" as const, name: "aperture", desc: "Captive portal for event wifi", lang: "PHP" },
  {
    icon: "music" as const,
    name: "musicparty",
    desc: "Shared listening rooms for events",
    lang: "TypeScript",
  },
  {
    icon: "clock" as const,
    name: "trainboard",
    desc: "Departure board on an OLED",
    lang: "Python",
  },
  {
    icon: "broadcast" as const,
    name: "atemlib",
    desc: "ATEM switcher control library",
    lang: "Python",
  },
  {
    icon: "package" as const,
    name: "php-base-images",
    desc: "Hardened PHP images for every project",
    lang: "Dockerfile",
  },
];
</script>

<template>
  <AppExampleShell
    variant="navbar"
    brand-name="lancache"
    :navbar-items="navbarItems"
    show-search
    show-notifications
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-container" style="padding-inline: 0; max-width: 960px">
      <div style="padding-block: var(--ae-space-5) 0">
        <AeProfileHeader
          name="Jess Smith"
          handle="@jess"
          heading-tag="h1"
          avatar-initials="JS"
          avatar-accent
          :meta="[
            { icon: 'server', label: 'Runs 4 events' },
            { icon: 'world', label: 'Severn, UK' },
            { icon: 'calendar', label: 'Joined March 2024' },
          ]"
        >
          <template #actions>
            <AeCopyButton
              value="https://example.net/@jess"
              label="Copy link"
              copied-label="Copied"
            />
            <AeButton variant="primary" icon="edit" @click="activeTab = 'settings'">
              Edit profile
            </AeButton>
          </template>
        </AeProfileHeader>
      </div>

      <div style="padding-block: var(--ae-space-4) var(--ae-space-5)">
        <AeTabs v-model="activeTab" :tabs="profileTabs" label="Profile">
          <template #activity>
            <AeCard title="Recent activity" heading-tag="h2">
              <AeTimeline label="Recent activity">
                <AeTimelineItem
                  time="Today, 14:32"
                  datetime="2026-12-13T14:32"
                  description="Adds ATEM Mini Extreme ISO macros and fixes a reconnect loop."
                  icon="tag"
                  tone="accent"
                >
                  <template #title>
                    Released <a href="#" @click.prevent>v0.14.0</a> of atemlib
                  </template>
                </AeTimelineItem>
                <AeTimelineItem
                  title="Deployed aperture 2.4.1 to production"
                  time="Today, 11:05"
                  datetime="2026-12-13T11:05"
                  description="Took 48 seconds. No sessions dropped."
                  icon="rocket"
                  tone="success"
                />
                <AeTimelineItem time="Today, 09:48" datetime="2026-12-13T09:48" icon="git-commit">
                  <template #title>Pushed 3 commits to <code>main</code> in trainboard</template>
                  <code>a3f9c21</code> Dim the OLED after 23:00
                </AeTimelineItem>
                <AeTimelineItem
                  title="lan-cache-02 passed 90% disk at Severn LAN 12"
                  time="Yesterday, 22:10"
                  datetime="2026-12-12T22:10"
                  icon="alert-triangle"
                  tone="warning"
                />
                <AeTimelineItem
                  time="Thu 10 Dec"
                  datetime="2026-12-10T16:20"
                  description="Queue votes now survive a host reconnect."
                  icon="git-pull-request"
                >
                  <template #title>
                    Merged <a href="#" @click.prevent>#212</a> in musicparty
                  </template>
                </AeTimelineItem>
              </AeTimeline>
            </AeCard>
          </template>

          <template #projects>
            <AeCard title="Projects" heading-tag="h2" flush>
              <AeList flush>
                <AeListItem
                  v-for="proj in projects"
                  :key="proj.name"
                  :title="proj.name"
                  :meta="proj.desc"
                  :icon="proj.icon"
                  href="#"
                  @click.prevent
                >
                  <template #trail>
                    <AeTag>{{ proj.lang }}</AeTag>
                  </template>
                </AeListItem>
              </AeList>
            </AeCard>
          </template>

          <template #settings>
            <form @submit.prevent="handleSave">
              <AeFormSection
                title="Public profile"
                description="Shown to other organisers on shared events."
                :heading-level="2"
                style="border-top: 0"
              >
                <AeFormGrid :columns="2">
                  <AeField label="Display name">
                    <AeInput v-model="form.name" name="name" autocomplete="name" />
                  </AeField>
                  <AeField label="Handle">
                    <AeInputGroup prefix="@">
                      <AeInput v-model="form.handle" name="handle" autocomplete="off" />
                    </AeInputGroup>
                  </AeField>
                </AeFormGrid>
                <AeField label="Bio" optional :max-count="160">
                  <AeTextarea v-model="form.bio" name="bio" :rows="3" />
                </AeField>
              </AeFormSection>

              <AeFormSection
                title="Email"
                description="Where alerts and invoices go."
                :heading-level="2"
              >
                <AeField label="Email address">
                  <AeInput v-model="form.email" name="email" type="email" autocomplete="email" />
                </AeField>
                <div>
                  <AeSwitch
                    v-model="form.digest"
                    spread
                    label="Weekly report"
                    description="Hit rate and disk use for each event, on Mondays."
                  />
                  <AeSwitch
                    v-model="form.disk"
                    spread
                    label="Low disk alerts"
                    description="Email when a node passes 90%."
                  />
                </div>
              </AeFormSection>

              <AeSaveBar
                :open="isDirty"
                :count="dirtyCount"
                save-type="submit"
                @discard="resetDirty()"
                @save="handleSave"
              />
            </form>
          </template>
        </AeTabs>
      </div>
    </div>
  </AppExampleShell>
</template>
