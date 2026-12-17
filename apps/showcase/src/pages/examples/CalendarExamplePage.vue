<script setup lang="ts">
import type { AeIsoDate } from "@applied-entropy/core";
import {
  AeButton,
  AeCheckbox,
  AeDatePicker,
  AeDrawer,
  AeField,
  AeInput,
  AeSelect,
  useToast,
  type AeSidebarSection,
} from "@applied-entropy/vue";
import {
  AeCalendar,
  type AeCalendarEvent,
  type AeCalendarView,
  type AePlanningCategory,
  type AePlanningCategoryIndex,
} from "@applied-entropy/vue/planning";
import { ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

const focusDate = ref<AeIsoDate>("2026-12-18");
const calendarView = ref<AeCalendarView>("month");
const drawerOpen = ref(false);

const newTitle = ref("");
const newCategory = ref("1");
const newDate = ref<AeIsoDate | null>("2026-12-18");
const newStart = ref("10:00");
const newEnd = ref("12:00");
const notifyCrew = ref(true);
const titleError = ref<string | undefined>(undefined);

const categories: readonly AePlanningCategory[] = [
  { id: 1, label: "Network" },
  { id: 2, label: "Servers" },
  { id: 3, label: "Logistics" },
  { id: 4, label: "Event" },
  { id: 5, label: "Tournament" },
];

const events = ref<AeCalendarEvent[]>([
  { date: "2026-12-02", title: "Venue walkthrough", category: 3, start: "11:00", end: "12:30" },
  { date: "2026-12-09", title: "Switch config freeze", category: 1, start: "09:00", end: "10:00" },
  { date: "2026-12-14", title: "Config freeze: edge", category: 1, start: "09:00", end: "10:00" },
  { date: "2026-12-14", title: "Order spare PSUs", category: 3, start: "14:00", end: "14:30" },
  { date: "2026-12-15", title: "Image lancache-01", category: 2, start: "13:00", end: "16:00" },
  { date: "2026-12-16", title: "Stage core stack", category: 1, start: "10:00", end: "17:00" },
  { date: "2026-12-16", title: "Test power runs", category: 3, start: "14:00", end: "16:00" },
  { date: "2026-12-17", title: "Load-in", category: 3, start: "08:00", end: "12:00" },
  { date: "2026-12-17", title: "Network build", category: 1, start: "12:00", end: "20:00" },
  { date: "2026-12-17", title: "Seat numbering", category: 3, start: "15:00", end: "17:00" },
  { date: "2026-12-17", title: "lancache prefill", category: 2, start: "18:00", end: "22:00" },
  { date: "2026-12-18", title: "Prefill checks", category: 2, start: "10:00", end: "12:00" },
  { date: "2026-12-18", title: "Doors open", category: 4, start: "16:00", end: "17:00" },
  { date: "2026-12-18", title: "Rocket League seeding", category: 5, start: "19:00", end: "21:00" },
  { date: "2026-12-19", title: "Stream check", category: 2, start: "09:00", end: "10:00" },
  { date: "2026-12-19", title: "Doors open", category: 4, start: "10:00", end: "11:00" },
  { date: "2026-12-19", title: "CS2 finals", category: 5, start: "15:00", end: "18:00" },
  { date: "2026-12-19", title: "Pizza order", category: 4, start: "18:30", end: "19:30" },
  { date: "2026-12-20", title: "Pack down", category: 3, start: "12:00", end: "18:00" },
  { date: "2026-12-20", title: "Return switches", category: 1, start: "18:00", end: "19:00" },
]);

function handleAddEvent(): void {
  const title = newTitle.value.trim();
  if (!title) {
    titleError.value = "Enter an event title.";
    return;
  }
  titleError.value = undefined;
  const date = newDate.value ?? "2026-12-18";
  const category = Number(newCategory.value) as AePlanningCategoryIndex;
  events.value = [
    ...events.value,
    { id: `ev-${Date.now()}`, date, title, category, start: newStart.value, end: newEnd.value },
  ];
  newTitle.value = "";
  drawerOpen.value = false;
  toast({
    title: "Event added",
    message: "It shows on the calendar for everyone on the crew.",
    tone: "success",
  });
}

const sidebarSections: AeSidebarSection[] = [
  {
    heading: "Planning",
    items: [
      { label: "Overview", icon: "layout-dashboard", href: "#/examples/dashboard" },
      { label: "Calendar", icon: "calendar", href: "#/examples/calendar", current: true },
      { label: "Setup board", icon: "checklist", href: "#/examples/tasks" },
      { label: "Files", icon: "folder", href: "#/examples/files" },
    ],
  },
  {
    heading: "Event",
    items: [
      { label: "Attendees", icon: "users", href: "#/examples/profile" },
      { label: "Tournaments", icon: "trophy", href: "#/examples/tasks" },
      { label: "Queue", icon: "music", href: "#/examples/music" },
    ],
  },
];
</script>

<template>
  <AppExampleShell
    variant="sidebar"
    rail-mode="auto"
    rail-key="lancache"
    brand-name="Event desk"
    header-title="Severn LAN 12"
    :sidebar-sections="sidebarSections"
    sidebar-footer-user
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page ae-page--full">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Calendar</h1>
            <p class="ae-page-header__desc">
              Everything between the venue walkthrough and pack down, 2 to 20 December.
            </p>
          </div>
          <div class="ae-page-header__actions">
            <AeButton variant="primary" icon="plus" @click="drawerOpen = true">New event</AeButton>
          </div>
        </div>
      </header>

      <AeCalendar
        v-model:focus="focusDate"
        v-model:view="calendarView"
        today="2026-12-13"
        :events="events"
        :categories="categories"
        heading-tag="h2"
      />
    </div>

    <AeDrawer
      v-model:open="drawerOpen"
      title="New event"
      description="Added to the shared calendar for everyone on the crew."
    >
      <form id="new-event-form" class="ae-stack" @submit.prevent="handleAddEvent">
        <AeField label="Title" :error="titleError" required>
          <AeInput
            v-model="newTitle"
            placeholder="Rack and stack"
            autocomplete="off"
            @input="titleError = undefined"
          />
        </AeField>
        <AeField label="Category">
          <AeSelect
            v-model="newCategory"
            :options="categories.map((c) => ({ value: String(c.id), label: c.label }))"
          />
        </AeField>
        <AeField label="Date" hint="Type 2026-12-18 or 18 Dec 2026, or pick from the calendar.">
          <AeDatePicker v-model="newDate" today="2026-12-13" />
        </AeField>
        <AeField label="Starts">
          <AeInput v-model="newStart" type="time" />
        </AeField>
        <AeField label="Ends">
          <AeInput v-model="newEnd" type="time" />
        </AeField>
        <AeCheckbox v-model="notifyCrew">Notify the crew channel</AeCheckbox>
      </form>
      <template #footer>
        <AeButton variant="ghost" @click="drawerOpen = false">Cancel</AeButton>
        <AeButton variant="primary" type="submit" form="new-event-form">Add event</AeButton>
      </template>
    </AeDrawer>
  </AppExampleShell>
</template>
