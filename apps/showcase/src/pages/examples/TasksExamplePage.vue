<script setup lang="ts">
import {
  AeButton,
  AeEmpty,
  AeField,
  AeInput,
  AeModal,
  AeSelect,
  AeTabs,
  type AeSidebarSection,
} from "@applied-entropy/vue";
import {
  AeKanban,
  AeTaskList,
  type AeKanbanColumn,
  type AeTaskItem,
} from "@applied-entropy/vue/planning";
import { ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const viewTab = ref("board");
const previewEmpty = ref(false);
const modalOpen = ref(false);
const newTaskTitle = ref("");
const newTaskAssignee = ref("AO");

const columns = ref<AeKanbanColumn[]>([
  {
    id: "todo",
    title: "To do",
    cards: [
      {
        id: "c1",
        title: "Confirm catering numbers",
        category: 4,
        categoryLabel: "Event",
        due: "12 Dec",
        late: true,
        assignees: ["AO"],
      },
      {
        id: "c2",
        title: "Print seat and port labels",
        category: 3,
        categoryLabel: "Logistics",
        due: "15 Dec",
        assignees: ["PN"],
      },
      {
        id: "c3",
        title: "Plan the Rocket League bracket",
        category: 5,
        categoryLabel: "Tournament",
        due: "16 Dec",
        assignees: ["AO", "TK"],
      },
      {
        id: "c4",
        title: "Book the Sunday tear-down crew",
        category: 3,
        categoryLabel: "Logistics",
        due: "17 Dec",
        assignees: ["PN"],
      },
    ],
  },
  {
    id: "doing",
    title: "In progress",
    cards: [
      {
        id: "c5",
        title: "Build the core switch stack",
        category: 1,
        categoryLabel: "Network",
        due: "16 Dec",
        assignees: ["TK"],
      },
      {
        id: "c6",
        title: "Prefill lan-cache-01 with CS2",
        category: 2,
        categoryLabel: "Servers",
        due: "17 Dec",
        assignees: ["PN", "TK"],
      },
      {
        id: "c7",
        title: "Lay cable runs for hall B",
        category: 1,
        categoryLabel: "Network",
        due: "16 Dec",
        assignees: ["TK"],
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    cards: [
      {
        id: "c8",
        title: "Aperture check-in kiosks",
        category: 2,
        categoryLabel: "Servers",
        due: "16 Dec",
        assignees: ["AO"],
      },
      {
        id: "c9",
        title: "Music Party queue on the big screen",
        category: 2,
        categoryLabel: "Servers",
        due: "17 Dec",
        assignees: ["AO"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      {
        id: "c10",
        title: "Power survey with the venue",
        category: 3,
        categoryLabel: "Logistics",
        assignees: ["PN"],
      },
      {
        id: "c11",
        title: "Order AS204776 transit for the weekend",
        category: 1,
        categoryLabel: "Network",
        assignees: ["TK"],
      },
      {
        id: "c12",
        title: "Reserve the hall",
        category: 4,
        categoryLabel: "Event",
        assignees: ["AO"],
      },
    ],
  },
]);

const taskItems = ref<AeTaskItem[]>([
  {
    id: "t0",
    title: "Confirm catering numbers",
    priority: "high",
    due: "12 Dec",
    late: true,
    assignee: "AO",
  },
  {
    id: "t1",
    title: "Print seat and port labels",
    priority: "medium",
    due: "15 Dec",
    assignee: "PN",
  },
  {
    id: "t2",
    title: "Test the core stack on the bench",
    priority: "high",
    due: "16 Dec",
    assignee: "TK",
  },
  {
    id: "t3",
    title: "Check Aperture kiosk sign-in",
    priority: "medium",
    due: "16 Dec",
    assignee: "AO",
  },
  { id: "t4", title: "Prefill lan-cache-01", priority: "low", due: "17 Dec", assignee: "PN" },
  {
    id: "t5",
    title: "Book the Sunday tear-down crew",
    priority: "low",
    due: "17 Dec",
    assignee: "PN",
  },
  {
    id: "t6",
    title: "Power survey with the venue",
    priority: "low",
    due: "2 Dec",
    assignee: "PN",
    completed: true,
  },
  {
    id: "t7",
    title: "Order AS204776 transit",
    priority: "medium",
    due: "4 Dec",
    assignee: "TK",
    completed: true,
  },
  {
    id: "t8",
    title: "Reserve the hall",
    priority: "medium",
    due: "20 Nov",
    assignee: "AO",
    completed: true,
  },
]);

function handleAddTask(): void {
  const title = newTaskTitle.value.trim();
  if (!title) {
    return;
  }
  const id = `task-${Date.now()}`;
  const todoCol = columns.value[0];
  if (todoCol) {
    columns.value = [
      { ...todoCol, cards: [{ id, title, assignees: [newTaskAssignee.value] }, ...todoCol.cards] },
      ...columns.value.slice(1),
    ];
  }
  taskItems.value = [
    { id, title, priority: "medium", assignee: newTaskAssignee.value },
    ...taskItems.value,
  ];
  newTaskTitle.value = "";
  modalOpen.value = false;
  previewEmpty.value = false;
}

const sidebarSections: AeSidebarSection[] = [
  {
    heading: "Event",
    collapsible: true,
    open: true,
    items: [
      { label: "Overview", icon: "layout-dashboard", href: "#/examples/dashboard" },
      {
        label: "Setup board",
        icon: "checklist",
        href: "#/examples/tasks",
        current: true,
        badge: 12,
      },
      { label: "Schedule", icon: "calendar", href: "#/examples/calendar" },
      { label: "Crew", icon: "users", href: "#/examples/profile" },
    ],
  },
  {
    heading: "System",
    collapsible: true,
    open: true,
    items: [{ label: "Settings", icon: "settings", href: "#/examples/settings" }],
  },
];

const breadcrumbs = [
  { label: "Events", href: "#/examples/dashboard" },
  { label: "Severn LAN 12", href: "#/examples/dashboard" },
  { label: "Setup board", current: true },
];

const viewTabs = [
  { id: "board", label: "Board" },
  { id: "list", label: "List" },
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
    search-placeholder="Search tasks"
    show-notifications
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page ae-page--full">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Setup board</h1>
            <p class="ae-page-header__desc">
              Everything to finish before doors open on Friday 11 December.
            </p>
          </div>
          <div class="ae-page-header__actions">
            <AeButton
              variant="quiet"
              icon="eye"
              :aria-pressed="previewEmpty ? 'true' : 'false'"
              @click="previewEmpty = !previewEmpty"
            >
              {{ previewEmpty ? "Show tasks" : "Preview empty state" }}
            </AeButton>
            <AeButton variant="primary" icon="plus" @click="modalOpen = true"> New task </AeButton>
          </div>
        </div>
      </header>

      <AeTabs v-if="!previewEmpty" v-model="viewTab" :tabs="viewTabs" label="View">
        <template #board>
          <AeKanban v-model:columns="columns" heading-tag="h2" />
        </template>
        <template #list>
          <AeTaskList v-model:items="taskItems" label="Severn LAN 12 tasks" />
        </template>
      </AeTabs>

      <AeEmpty
        v-else
        variant="boxed"
        icon="checklist"
        title="No tasks yet"
        description="Break the event into tasks and give each one an owner. Drag cards across the board as the work moves."
      >
        <template #actions>
          <AeButton variant="primary" icon="plus" @click="modalOpen = true">
            Add the first task
          </AeButton>
        </template>
      </AeEmpty>
    </div>

    <AeModal v-model:open="modalOpen" title="New task">
      <form id="new-task-form" class="ae-stack" @submit.prevent="handleAddTask">
        <AeField label="Task" required>
          <AeInput
            v-model="newTaskTitle"
            placeholder="Label the patch panels"
            autocomplete="off"
            required
          />
        </AeField>
        <AeField label="Assignee">
          <AeSelect
            v-model="newTaskAssignee"
            :options="[
              { value: 'AO', label: 'AO' },
              { value: 'PN', label: 'PN' },
              { value: 'TK', label: 'TK' },
            ]"
          />
        </AeField>
      </form>
      <template #footer>
        <AeButton variant="ghost" @click="modalOpen = false">Cancel</AeButton>
        <AeButton variant="primary" type="submit" form="new-task-form">Add task</AeButton>
      </template>
    </AeModal>
  </AppExampleShell>
</template>
