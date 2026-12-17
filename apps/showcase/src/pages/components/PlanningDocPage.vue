<script setup lang="ts">
import "@applied-entropy/styles/planning";
import type {
  AeCalendarEvent,
  AeCalendarView,
  AeGanttItem,
  AeKanbanColumn,
  AePlanningCategory,
  AeTaskGroup,
} from "@applied-entropy/core/planning";
import { AeCalendar, AeGantt, AeKanban, AeTaskList } from "@applied-entropy/vue/planning";
import { initPlanning, type AePlanningInitHandle } from "@applied-entropy/web/planning";
import { onBeforeUnmount, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const nativeHandles: AePlanningInitHandle[] = [];

function handleNativeReady(host: HTMLElement): void {
  nativeHandles.push(initPlanning(host));
}

onBeforeUnmount(() => {
  while (nativeHandles.length > 0) {
    nativeHandles.pop()?.destroy();
  }
});

const categories: AePlanningCategory[] = [
  { id: 1, label: "Network" },
  { id: 2, label: "Servers" },
  { id: 3, label: "Logistics" },
  { id: 4, label: "Event" },
  { id: 5, label: "Tournament" },
];

const calendarEvents: AeCalendarEvent[] = [
  { date: "2026-12-09", title: "Switch config freeze", category: 1, start: "09:00", end: "10:00" },
  { date: "2026-12-14", title: "Config freeze: edge", category: 1, start: "09:00", end: "10:00" },
  { date: "2026-12-15", title: "Image lancache-01", category: 2, start: "13:00", end: "16:00" },
  { date: "2026-12-16", title: "Stage core stack", category: 1, start: "10:00", end: "17:00" },
  { date: "2026-12-17", title: "Load-in", category: 3, start: "08:00", end: "12:00" },
  { date: "2026-12-17", title: "Network build", category: 1, start: "12:00", end: "20:00" },
  { date: "2026-12-17", title: "Seat numbering", category: 3, start: "15:00", end: "17:00" },
  { date: "2026-12-17", title: "lancache prefill", category: 2, start: "18:00", end: "22:00" },
  { date: "2026-12-18", title: "Prefill checks", category: 2, start: "10:00", end: "12:00" },
  { date: "2026-12-18", title: "Doors open", category: 4, start: "16:00", end: "17:00" },
  { date: "2026-12-18", title: "Rocket League seeding", category: 5, start: "19:00", end: "21:00" },
  { date: "2026-12-19", title: "CS2 finals", category: 5, start: "15:00", end: "18:00" },
  { date: "2026-12-20", title: "Pack down", category: 3, start: "12:00", end: "18:00" },
];

const calendarFocus = ref("2026-12-18");
const calendarView = ref<AeCalendarView>("month");

const kanbanColumns = ref<AeKanbanColumn[]>([
  {
    id: "todo",
    title: "To do",
    cards: [
      {
        id: "k1",
        title: "Confirm catering numbers",
        category: 4,
        categoryLabel: "Event",
        due: "12 Dec",
        late: true,
        assignees: ["AO"],
      },
      {
        id: "k2",
        title: "Print seat and port labels",
        category: 3,
        categoryLabel: "Logistics",
        due: "15 Dec",
        assignees: ["PN"],
      },
    ],
  },
  {
    id: "doing",
    title: "In progress",
    cards: [
      {
        id: "k3",
        title: "Build the core switch stack",
        category: 1,
        categoryLabel: "Network",
        due: "16 Dec",
        assignees: ["TK"],
      },
      {
        id: "k4",
        title: "Prefill lancache-01 with CS2",
        category: 2,
        categoryLabel: "Servers",
        due: "17 Dec",
        assignees: ["PN", "TK"],
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    cards: [
      {
        id: "k5",
        title: "Aperture check-in kiosks",
        category: 2,
        categoryLabel: "Servers",
        due: "16 Dec",
        assignees: ["AO"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      {
        id: "k6",
        title: "Power survey with the venue",
        category: 3,
        categoryLabel: "Logistics",
        assignees: ["PN"],
      },
    ],
  },
]);

const taskGroups = ref<AeTaskGroup[]>([
  {
    id: "pre-event",
    title: "Pre-event build",
    items: [
      {
        id: "t1",
        title: "Test the core stack on the bench",
        completed: false,
        priority: "high",
        due: "16 Dec",
        assignee: "TK",
        children: [
          { id: "t1-1", title: "Flash edge switches to 7.16", completed: true },
          { id: "t1-2", title: "Verify VLAN trunking to tables", completed: false },
        ],
      },
      {
        id: "t2",
        title: "Confirm catering numbers",
        completed: false,
        priority: "high",
        due: "12 Dec",
        late: true,
        assignee: "AO",
      },
    ],
  },
  {
    id: "venue",
    title: "Venue readiness",
    items: [
      {
        id: "t3",
        title: "Power survey with the venue",
        completed: true,
        priority: "low",
        due: "2 Dec",
        assignee: "PN",
      },
      {
        id: "t4",
        title: "Order AS204776 transit",
        completed: true,
        priority: "medium",
        due: "4 Dec",
        assignee: "TK",
      },
    ],
  },
]);

const ganttItems: AeGanttItem[] = [
  { id: "g1", label: "Load-in", start: "2026-12-17T08:00", end: "2026-12-17T12:00", category: 3 },
  {
    id: "g2",
    label: "Network build",
    start: "2026-12-17T12:00",
    end: "2026-12-17T22:00",
    category: 1,
  },
  {
    id: "g3",
    label: "lancache prefill",
    start: "2026-12-17T18:00",
    end: "2026-12-18T10:00",
    category: 2,
  },
  { id: "g4", label: "Doors open", start: "2026-12-18T16:00", category: 4, milestone: true },
  {
    id: "g5",
    label: "Event live",
    start: "2026-12-18T16:00",
    end: "2026-12-20T12:00",
    category: 5,
  },
  { id: "g6", label: "Pack down", start: "2026-12-20T12:00", end: "2026-12-20T18:00", category: 3 },
];

const calendarNative = `<div class="ae-calendar" data-ae-calendar data-today="2026-12-13" data-focus="2026-12-18" data-view="month">
  <div class="ae-calendar__bar">
    <h3 class="ae-calendar__title" aria-live="polite"></h3>
    <div class="ae-calendar__nav">
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-cal-nav="today">Today</button>
      <button class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon" type="button" data-cal-nav="prev" aria-label="Previous"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
      <button class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon" type="button" data-cal-nav="next" aria-label="Next"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
    </div>
    <div class="ae-segmented" role="radiogroup" aria-label="View">
      <label><input type="radio" name="sc-cal-view" value="month" checked> Month</label>
      <label><input type="radio" name="sc-cal-view" value="week"> Week</label>
    </div>
  </div>
  <ul class="ae-cat-legend ae-calendar__legend" aria-label="Categories">
    <li><span class="ae-cat" data-cat="1">Network</span></li>
    <li><span class="ae-cat" data-cat="2">Servers</span></li>
    <li><span class="ae-cat" data-cat="3">Logistics</span></li>
    <li><span class="ae-cat" data-cat="4">Event</span></li>
    <li><span class="ae-cat" data-cat="5">Tournament</span></li>
  </ul>
  <div class="ae-calendar__body"></div>
  <script type="application/json">${JSON.stringify(calendarEvents)}<${"/"}script>
</div>`;

const calendarVue = `<AeCalendar
  v-model:focus="calendarFocus"
  v-model:view="calendarView"
  today="2026-12-13"
  :events="calendarEvents"
  :categories="categories"
/>`;

const kanbanNative = `<div class="ae-kanban" data-ae-kanban>
  <section class="ae-kanban__col" role="group" data-col="todo" aria-label="To do">
    <div class="ae-kanban__head"><h3 class="ae-kanban__name">To do</h3><span class="ae-kanban__count"></span></div>
    <div class="ae-kanban__cards">
      <article class="ae-kanban__card" data-card="nk1" draggable="true" tabindex="0">
        <div class="ae-kanban__head">
          <p class="ae-kanban__title">Confirm catering numbers</p>
          <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Confirm catering numbers"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
        </div>
        <div class="ae-kanban__meta"><span class="ae-cat" data-cat="4">Event</span><time class="ae-kanban__due" data-late>12 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: AO"><span class="ae-avatar">AO</span></span></div>
      </article>
      <article class="ae-kanban__card" data-card="nk2" draggable="true" tabindex="0">
        <div class="ae-kanban__head">
          <p class="ae-kanban__title">Print seat and port labels</p>
          <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Print seat and port labels"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
        </div>
        <div class="ae-kanban__meta"><span class="ae-cat" data-cat="3">Logistics</span><time class="ae-kanban__due">15 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: PN"><span class="ae-avatar">PN</span></span></div>
      </article>
    </div>
  </section>
  <section class="ae-kanban__col" role="group" data-col="doing" aria-label="In progress">
    <div class="ae-kanban__head"><h3 class="ae-kanban__name">In progress</h3><span class="ae-kanban__count"></span></div>
    <div class="ae-kanban__cards">
      <article class="ae-kanban__card" data-card="nk3" draggable="true" tabindex="0">
        <div class="ae-kanban__head">
          <p class="ae-kanban__title">Build the core switch stack</p>
          <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Build the core switch stack"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
        </div>
        <div class="ae-kanban__meta"><span class="ae-cat" data-cat="1">Network</span><time class="ae-kanban__due">16 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: TK"><span class="ae-avatar">TK</span></span></div>
      </article>
      <article class="ae-kanban__card" data-card="nk4" draggable="true" tabindex="0">
        <div class="ae-kanban__head">
          <p class="ae-kanban__title">Prefill lancache-01 with CS2</p>
          <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Prefill lancache-01 with CS2"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
        </div>
        <div class="ae-kanban__meta"><span class="ae-cat" data-cat="2">Servers</span><time class="ae-kanban__due">17 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: PN, TK"><span class="ae-avatar">PN</span><span class="ae-avatar">TK</span></span></div>
      </article>
    </div>
  </section>
  <section class="ae-kanban__col" role="group" data-col="review" aria-label="Review">
    <div class="ae-kanban__head"><h3 class="ae-kanban__name">Review</h3><span class="ae-kanban__count"></span></div>
    <div class="ae-kanban__cards">
      <article class="ae-kanban__card" data-card="nk5" draggable="true" tabindex="0">
        <div class="ae-kanban__head">
          <p class="ae-kanban__title">Aperture check-in kiosks</p>
          <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Aperture check-in kiosks"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
        </div>
        <div class="ae-kanban__meta"><span class="ae-cat" data-cat="2">Servers</span><time class="ae-kanban__due">16 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: AO"><span class="ae-avatar">AO</span></span></div>
      </article>
    </div>
  </section>
  <section class="ae-kanban__col" role="group" data-col="done" aria-label="Done">
    <div class="ae-kanban__head"><h3 class="ae-kanban__name">Done</h3><span class="ae-kanban__count"></span></div>
    <div class="ae-kanban__cards">
      <article class="ae-kanban__card" data-card="nk6" draggable="true" tabindex="0">
        <div class="ae-kanban__head">
          <p class="ae-kanban__title">Power survey with the venue</p>
          <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Power survey with the venue"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
        </div>
        <div class="ae-kanban__meta"><span class="ae-cat" data-cat="3">Logistics</span><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: PN"><span class="ae-avatar">PN</span></span></div>
      </article>
    </div>
  </section>
  <div class="ae-kanban__live" role="status" aria-live="polite"></div>
</div>`;

const kanbanVue = `<AeKanban v-model:columns="kanbanColumns" />`;

const taskListNative = `<div class="ae-tasks" data-ae-tasks>
  <div class="ae-tasks__header">
    <h3 class="ae-tasks__heading">Severn LAN 12 checklist</h3>
    <span class="ae-tasks__progress" data-tasks-progress aria-live="polite"></span>
  </div>
  <section class="ae-tasks__group" role="group" data-group="pre-event" aria-label="Pre-event build">
    <div class="ae-tasks__group-head">
      <h4 class="ae-tasks__group-title">Pre-event build</h4>
      <span class="ae-tasks__group-count" data-tasks-group-count></span>
    </div>
    <ul class="ae-tasks__list">
      <li class="ae-tasks__item" data-task="nt1">
        <div class="ae-tasks__row">
          <label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Test the core stack on the bench</span></label>
          <span class="ae-tasks__meta"><span class="ae-badge ae-badge--dot ae-badge--danger">High</span><time class="ae-tasks__due">16 Dec</time><span class="ae-avatar ae-avatar--xs">TK</span></span>
        </div>
        <ul class="ae-tasks__sublist">
          <li class="ae-tasks__item" data-task="nt1-1"><div class="ae-tasks__row"><label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Flash edge switches to 7.16</span></label></div></li>
          <li class="ae-tasks__item" data-task="nt1-2"><div class="ae-tasks__row"><label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Verify VLAN trunking to tables</span></label></div></li>
        </ul>
      </li>
      <li class="ae-tasks__item" data-task="nt2">
        <div class="ae-tasks__row">
          <label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Confirm catering numbers</span></label>
          <span class="ae-tasks__meta"><span class="ae-badge ae-badge--dot ae-badge--danger">High</span><time class="ae-tasks__due" data-late>12 Dec</time><span class="ae-avatar ae-avatar--xs">AO</span></span>
        </div>
      </li>
    </ul>
  </section>
  <section class="ae-tasks__group" role="group" data-group="venue" aria-label="Venue readiness">
    <div class="ae-tasks__group-head">
      <h4 class="ae-tasks__group-title">Venue readiness</h4>
      <span class="ae-tasks__group-count" data-tasks-group-count></span>
    </div>
    <ul class="ae-tasks__list">
      <li class="ae-tasks__item" data-task="nt3">
        <div class="ae-tasks__row">
          <label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Power survey with the venue</span></label>
          <span class="ae-tasks__meta"><span class="ae-badge ae-badge--dot">Low</span><time class="ae-tasks__due">2 Dec</time><span class="ae-avatar ae-avatar--xs">PN</span></span>
        </div>
      </li>
      <li class="ae-tasks__item" data-task="nt4">
        <div class="ae-tasks__row">
          <label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Order AS204776 transit</span></label>
          <span class="ae-tasks__meta"><span class="ae-badge ae-badge--dot ae-badge--warning">Medium</span><time class="ae-tasks__due">4 Dec</time><span class="ae-avatar ae-avatar--xs">TK</span></span>
        </div>
      </li>
    </ul>
  </section>
</div>`;

const taskListVue = `<AeTaskList
  v-model:groups="taskGroups"
  title="Severn LAN 12 checklist"
/>`;

const ganttNative = `<div class="ae-gantt" data-ae-gantt data-start="2026-12-17" data-end="2026-12-20" data-today="2026-12-18T12:00">
  <ul class="ae-cat-legend ae-gantt__legend" aria-label="Categories">
    <li><span class="ae-cat" data-cat="1">Network</span></li>
    <li><span class="ae-cat" data-cat="2">Servers</span></li>
    <li><span class="ae-cat" data-cat="3">Logistics</span></li>
    <li><span class="ae-cat" data-cat="4">Event</span></li>
    <li><span class="ae-cat" data-cat="5">Tournament</span></li>
  </ul>
  <div class="ae-gantt__scroll" role="region" aria-label="Native setup timeline" tabindex="0">
    <div class="ae-gantt__inner">
      <div class="ae-gantt__row ae-gantt__row--head"><span class="ae-gantt__name">Task</span><div class="ae-gantt__track" data-gantt-head-track></div></div>
      <div class="ae-gantt__row" data-gantt-item data-id="ng1" data-start="2026-12-17T08:00" data-end="2026-12-17T12:00" data-cat="3"><span class="ae-gantt__name">Load-in</span><div class="ae-gantt__track"></div></div>
      <div class="ae-gantt__row" data-gantt-item data-id="ng2" data-start="2026-12-17T12:00" data-end="2026-12-17T22:00" data-cat="1"><span class="ae-gantt__name">Network build</span><div class="ae-gantt__track"></div></div>
      <div class="ae-gantt__row" data-gantt-item data-id="ng3" data-start="2026-12-17T18:00" data-end="2026-12-18T10:00" data-cat="2"><span class="ae-gantt__name">lancache prefill</span><div class="ae-gantt__track"></div></div>
      <div class="ae-gantt__row" data-gantt-item data-id="ng4" data-start="2026-12-18T16:00" data-milestone="true" data-cat="4"><span class="ae-gantt__name">Doors open</span><div class="ae-gantt__track"></div></div>
      <div class="ae-gantt__row" data-gantt-item data-id="ng5" data-start="2026-12-18T16:00" data-end="2026-12-20T12:00" data-cat="5"><span class="ae-gantt__name">Event live</span><div class="ae-gantt__track"></div></div>
      <div class="ae-gantt__row" data-gantt-item data-id="ng6" data-start="2026-12-20T12:00" data-end="2026-12-20T18:00" data-cat="3"><span class="ae-gantt__name">Pack down</span><div class="ae-gantt__track"></div></div>
    </div>
  </div>
</div>`;

const ganttVue = `<AeGantt
  :items="ganttItems"
  :categories="categories"
  range-start="2026-12-17"
  range-end="2026-12-20"
  today="2026-12-18T12:00"
  label="Vue setup timeline"
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "AeCalendar: v-model:focus / v-model:view",
    type: "AeIsoDate / 'month' | 'week'",
    default: "today / 'month'",
    description: "Focused ISO date and active month or week view.",
  },
  {
    name: "AeCalendar: events / categories / today",
    type: "AeCalendarEvent[] / AePlanningCategory[] / AeIsoDate",
    default: "[] / [] / today",
    description: "Calendar events, legend categories (--ae-cat-1..8), and highlighted today date.",
  },
  {
    name: "AeKanban: v-model:columns",
    type: "AeKanbanColumn[]",
    default: "required",
    description: "Columns and cards synced on drag-and-drop, Alt+Arrow, or Move to menu moves.",
  },
  {
    name: "AeTaskList: v-model:groups / v-model:items",
    type: "AeTaskGroup[] / AeTaskItem[]",
    default: "undefined",
    description: "Grouped or flat hierarchical checkable tasks with recursive completion counts.",
  },
  {
    name: "AeGantt: items / rangeStart / rangeEnd / today",
    type: "AeGanttItem[] / string / string / string",
    default: "auto-derived",
    description: "Timeline bars and milestones laid out cleanly across an ISO date/time range.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "AeCalendar: select / event-click",
    payload: "AeIsoDate / AeCalendarEvent",
    description: "Fired when a day cell or event pill/block is activated.",
  },
  {
    name: "AeKanban: move",
    payload: "AeKanbanMoveResult",
    description: "Fired after any drag-and-drop, keyboard Alt+Arrow, or Move to menu move.",
  },
  {
    name: "AeTaskList: toggle",
    payload: "{ id: string; completed: boolean }",
    description: "Fired when any task or subtask checkbox changes state.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-calendar",
    values: "data-today, data-focus, data-view='month|week'",
    description: "Enhances a calendar root via initPlanning(root) or createCalendar(el).",
  },
  {
    attribute: "data-ae-kanban",
    values: ".ae-kanban__col[data-col], .ae-kanban__card[data-card]",
    description: "Enables drag-and-drop, Alt+Arrow moves, Move to popover menu, and live counts.",
  },
  {
    attribute: "data-ae-tasks",
    values: ".ae-tasks__item[data-task], [data-tasks-progress], [data-tasks-group-count]",
    description: "Tracks hierarchical checkbox completion and updates group/overall counts.",
  },
  {
    attribute: "data-ae-gantt",
    values: "data-start, data-end, data-today, [data-gantt-item]",
    description: "Computes percentage bars, milestone diamonds, day ticks, and today rule.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-cat, .ae-cat-legend, [data-cat='1..8']",
    description:
      "Categorical series colour tokens (--ae-cat-1..8) and legend dots per The Series Rule.",
  },
  {
    className: ".ae-calendar, .ae-calendar__month, .ae-calendar__week",
    description: "Month (6x7) and week (08:00-22:00 lane-packed) calendar surfaces.",
  },
  {
    className: ".ae-kanban, .ae-kanban__col, .ae-kanban__card, .ae-kanban__move",
    description:
      "Flat Kanban columns, pressable cards, hover/focus Move to trigger, and live region.",
  },
  {
    className: ".ae-tasks, .ae-tasks__group, .ae-tasks__row, .ae-tasks__sublist",
    description: "Flat or grouped hierarchical checkable task list with strike-through completion.",
  },
  {
    className: ".ae-gantt, .ae-gantt__bar, .ae-gantt__milestone, .ae-gantt__today",
    description:
      "Scrollable Gantt timeline with percentage bars, rotated milestone diamonds, and today line.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Planning"
    description="Tier 2 /planning specialist subpath: month and week calendar, accessible drag-and-drop Kanban board, grouped hierarchical task list, and Gantt timeline powered by shared Headless Core date and layout maths."
    package-path="@applied-entropy/styles/planning · @applied-entropy/core/planning · @applied-entropy/web/planning · @applied-entropy/vue/planning"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Calendar (month and week)"
      description="Month 6x7 grid and 08:00 to 22:00 lane-packed week view. Today carries a cyan ring, arrow keys move across days, PageUp/PageDown step by month, and +N more jumps into the week."
      stacked
      :native-html="calendarNative"
      :vue-code="calendarVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeCalendar
          v-model:focus="calendarFocus"
          v-model:view="calendarView"
          today="2026-12-13"
          :events="calendarEvents"
          :categories="categories"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Kanban board"
      description="Columns with live counts. Drag cards with a pointer, press Alt+ArrowLeft/Right to move across columns or Alt+ArrowUp/Down to reorder, or open each card's accessible Move to popover menu."
      stacked
      :native-html="kanbanNative"
      :vue-code="kanbanVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeKanban v-model:columns="kanbanColumns" />
      </template>
    </DemoStage>

    <DemoStage
      title="Task list"
      description="Checkable grouped and hierarchical tasks with priority badges, due dates, assignees, and live completion progress."
      stacked
      :native-html="taskListNative"
      :vue-code="taskListVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeTaskList v-model:groups="taskGroups" title="Severn LAN 12 checklist" />
      </template>
    </DemoStage>

    <DemoStage
      title="Gantt timeline"
      description="Timeline bars positioned by percentage across a date/time window, milestone diamonds, category legend (--ae-cat-1..8), and cyan today marker."
      stacked
      :native-html="ganttNative"
      :vue-code="ganttVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeGantt
          :items="ganttItems"
          :categories="categories"
          range-start="2026-12-17"
          range-end="2026-12-20"
          today="2026-12-18T12:00"
          label="Vue setup timeline"
        />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
