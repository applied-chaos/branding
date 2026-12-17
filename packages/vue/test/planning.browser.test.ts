import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/planning";
import type {
  AeCalendarEvent,
  AeGanttItem,
  AeKanbanColumn,
  AePlanningCategory,
  AeTaskGroup,
} from "@applied-entropy/core/planning";
import { initPlanning } from "@applied-entropy/web/planning";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import { AeCalendar, AeGantt, AeKanban, AeTaskList } from "../src/planning.js";

const cleanups: Array<() => void> = [];

const SAMPLE_CATEGORIES: AePlanningCategory[] = [
  { id: 1, label: "Network" },
  { id: 2, label: "Servers" },
  { id: 3, label: "Logistics" },
  { id: 4, label: "Event" },
];

const SAMPLE_EVENTS: AeCalendarEvent[] = [
  { date: "2026-12-17", title: "Load-in", category: 3, start: "08:00", end: "12:00" },
  { date: "2026-12-17", title: "Network build", category: 1, start: "12:00", end: "20:00" },
  { date: "2026-12-17", title: "Seat numbering", category: 3, start: "15:00", end: "17:00" },
  { date: "2026-12-17", title: "lancache prefill", category: 2, start: "18:00", end: "22:00" },
  { date: "2026-12-18", title: "Doors open", category: 4, start: "16:00", end: "17:00" },
];

function createSampleColumns(): AeKanbanColumn[] {
  return [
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
          title: "Print seat labels",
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
          id: "c3",
          title: "Build core stack",
          category: 1,
          categoryLabel: "Network",
          due: "16 Dec",
          assignees: ["TK"],
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      cards: [],
    },
  ];
}

function createSampleTaskGroups(): AeTaskGroup[] {
  return [
    {
      id: "pre-event",
      title: "Pre-event",
      items: [
        {
          id: "t1",
          title: "Network bench test",
          completed: false,
          priority: "high",
          due: "12 Dec",
          late: true,
          assignee: "TK",
          children: [
            { id: "t1-1", title: "Flash edge switch", completed: true },
            { id: "t1-2", title: "Verify VLAN trunking", completed: false },
          ],
        },
      ],
    },
    {
      id: "venue",
      title: "Venue",
      items: [
        {
          id: "t2",
          title: "Power survey",
          completed: true,
          priority: "low",
          due: "2 Dec",
          assignee: "PN",
        },
      ],
    },
  ];
}

const SAMPLE_GANTT_ITEMS: AeGanttItem[] = [
  { id: "g1", label: "Load-in", start: "2026-12-17T08:00", end: "2026-12-17T12:00", category: 3 },
  {
    id: "g2",
    label: "Network build",
    start: "2026-12-17T12:00",
    end: "2026-12-17T22:00",
    category: 1,
  },
  { id: "g3", label: "Doors open", start: "2026-12-18T16:00", category: 4, milestone: true },
];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/vue/planning", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;

      const fixture = mountFixture(`
        <main class="ae-stack" style="width:920px">
          <div id="native-cal">
            <div class="ae-calendar" data-ae-calendar data-today="2026-12-13" data-focus="2026-12-18" data-view="month">
              <div class="ae-calendar__bar">
                <h2 class="ae-calendar__title" aria-live="polite"></h2>
                <div class="ae-calendar__nav">
                  <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-cal-nav="today">Today</button>
                  <button class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon" type="button" data-cal-nav="prev" aria-label="Previous"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
                  <button class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon" type="button" data-cal-nav="next" aria-label="Next"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
                </div>
                <div class="ae-segmented" role="radiogroup" aria-label="View">
                  <label><input type="radio" name="parity-cal-view" value="month" checked> Month</label>
                  <label><input type="radio" name="parity-cal-view" value="week"> Week</label>
                </div>
              </div>
              <ul class="ae-cat-legend ae-calendar__legend" aria-label="Categories">
                <li><span class="ae-cat" data-cat="1">Network</span></li>
                <li><span class="ae-cat" data-cat="2">Servers</span></li>
                <li><span class="ae-cat" data-cat="3">Logistics</span></li>
                <li><span class="ae-cat" data-cat="4">Event</span></li>
              </ul>
              <div class="ae-calendar__body"></div>
              <script type="application/json">${JSON.stringify(SAMPLE_EVENTS)}</script>
            </div>
          </div>
          <div id="vue-cal"></div>

          <div id="native-kanban">
            <div class="ae-kanban" data-ae-kanban>
              <section class="ae-kanban__col" role="group" data-col="todo" aria-label="To do">
                <div class="ae-kanban__head"><h2 class="ae-kanban__name">To do</h2><span class="ae-kanban__count"></span></div>
                <div class="ae-kanban__cards">
                  <article class="ae-kanban__card" data-card="c1" draggable="true" tabindex="0">
                    <div class="ae-kanban__head"><p class="ae-kanban__title">Confirm catering numbers</p><button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Confirm catering numbers"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button></div>
                    <div class="ae-kanban__meta"><span class="ae-cat" data-cat="4">Event</span><time class="ae-kanban__due" data-late>12 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: AO"><span class="ae-avatar">AO</span></span></div>
                  </article>
                  <article class="ae-kanban__card" data-card="c2" draggable="true" tabindex="0">
                    <div class="ae-kanban__head"><p class="ae-kanban__title">Print seat labels</p><button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Print seat labels"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button></div>
                    <div class="ae-kanban__meta"><span class="ae-cat" data-cat="3">Logistics</span><time class="ae-kanban__due">15 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: PN"><span class="ae-avatar">PN</span></span></div>
                  </article>
                </div>
              </section>
              <section class="ae-kanban__col" role="group" data-col="doing" aria-label="In progress">
                <div class="ae-kanban__head"><h2 class="ae-kanban__name">In progress</h2><span class="ae-kanban__count"></span></div>
                <div class="ae-kanban__cards">
                  <article class="ae-kanban__card" data-card="c3" draggable="true" tabindex="0">
                    <div class="ae-kanban__head"><p class="ae-kanban__title">Build core stack</p><button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Build core stack"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button></div>
                    <div class="ae-kanban__meta"><span class="ae-cat" data-cat="1">Network</span><time class="ae-kanban__due">16 Dec</time><span class="ae-avatar-stack ae-avatar--xs" aria-label="Assigned: TK"><span class="ae-avatar">TK</span></span></div>
                  </article>
                </div>
              </section>
              <section class="ae-kanban__col" role="group" data-col="done" aria-label="Done">
                <div class="ae-kanban__head"><h2 class="ae-kanban__name">Done</h2><span class="ae-kanban__count"></span></div>
                <div class="ae-kanban__cards"></div>
              </section>
              <div class="ae-kanban__live" role="status" aria-live="polite"></div>
            </div>
          </div>
          <div id="vue-kanban"></div>

          <div id="native-tasks">
            <div class="ae-tasks" data-ae-tasks>
              <div class="ae-tasks__header">
                <h2 class="ae-tasks__heading">Severn LAN 12 tasks</h2>
                <span class="ae-tasks__progress" data-tasks-progress aria-live="polite"></span>
              </div>
              <section class="ae-tasks__group" role="group" data-group="pre-event" aria-label="Pre-event">
                <div class="ae-tasks__group-head"><h3 class="ae-tasks__group-title">Pre-event</h3><span class="ae-tasks__group-count" data-tasks-group-count></span></div>
                <ul class="ae-tasks__list">
                  <li class="ae-tasks__item" data-task="t1">
                    <div class="ae-tasks__row">
                      <label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Network bench test</span></label>
                      <span class="ae-tasks__meta"><span class="ae-badge ae-badge--dot ae-badge--danger">High</span><time class="ae-tasks__due" data-late>12 Dec</time><span class="ae-avatar ae-avatar--xs">TK</span></span>
                    </div>
                    <ul class="ae-tasks__sublist">
                      <li class="ae-tasks__item" data-task="t1-1"><div class="ae-tasks__row"><label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Flash edge switch</span></label></div></li>
                      <li class="ae-tasks__item" data-task="t1-2"><div class="ae-tasks__row"><label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Verify VLAN trunking</span></label></div></li>
                    </ul>
                  </li>
                </ul>
              </section>
              <section class="ae-tasks__group" role="group" data-group="venue" aria-label="Venue">
                <div class="ae-tasks__group-head"><h3 class="ae-tasks__group-title">Venue</h3><span class="ae-tasks__group-count" data-tasks-group-count></span></div>
                <ul class="ae-tasks__list">
                  <li class="ae-tasks__item" data-task="t2">
                    <div class="ae-tasks__row">
                      <label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Power survey</span></label>
                      <span class="ae-tasks__meta"><span class="ae-badge ae-badge--dot">Low</span><time class="ae-tasks__due">2 Dec</time><span class="ae-avatar ae-avatar--xs">PN</span></span>
                    </div>
                  </li>
                </ul>
              </section>
            </div>
          </div>
          <div id="vue-tasks"></div>

          <div id="native-gantt">
            <div class="ae-gantt" data-ae-gantt data-start="2026-12-17" data-end="2026-12-20" data-today="2026-12-18T12:00">
              <ul class="ae-cat-legend ae-gantt__legend" aria-label="Categories">
                <li><span class="ae-cat" data-cat="1">Network</span></li>
                <li><span class="ae-cat" data-cat="2">Servers</span></li>
                <li><span class="ae-cat" data-cat="3">Logistics</span></li>
                <li><span class="ae-cat" data-cat="4">Event</span></li>
              </ul>
              <div class="ae-gantt__scroll" role="region" aria-label="Native setup timeline" tabindex="0">
                <div class="ae-gantt__inner">
                  <div class="ae-gantt__row ae-gantt__row--head"><span class="ae-gantt__name">Task</span><div class="ae-gantt__track" data-gantt-head-track></div></div>
                  <div class="ae-gantt__row" data-gantt-item data-id="g1" data-start="2026-12-17T08:00" data-end="2026-12-17T12:00" data-cat="3"><span class="ae-gantt__name">Load-in</span><div class="ae-gantt__track"></div></div>
                  <div class="ae-gantt__row" data-gantt-item data-id="g2" data-start="2026-12-17T12:00" data-end="2026-12-17T22:00" data-cat="1"><span class="ae-gantt__name">Network build</span><div class="ae-gantt__track"></div></div>
                  <div class="ae-gantt__row" data-gantt-item data-id="g3" data-start="2026-12-18T16:00" data-milestone="true" data-cat="4"><span class="ae-gantt__name">Doors open</span><div class="ae-gantt__track"></div></div>
                </div>
              </div>
            </div>
          </div>
          <div id="vue-gantt"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const planningHandle = initPlanning(fixture.root);
      cleanups.push(() => planningHandle.destroy());

      const calWrapper = mount(AeCalendar, {
        attachTo: fixture.root.querySelector("#vue-cal")!,
        props: {
          focus: "2026-12-18",
          today: "2026-12-13",
          view: "month",
          events: SAMPLE_EVENTS,
          categories: SAMPLE_CATEGORIES,
          headingTag: "h2",
        },
      });
      const kanbanWrapper = mount(AeKanban, {
        attachTo: fixture.root.querySelector("#vue-kanban")!,
        props: {
          columns: createSampleColumns(),
          headingTag: "h2",
        },
      });
      const tasksWrapper = mount(AeTaskList, {
        attachTo: fixture.root.querySelector("#vue-tasks")!,
        props: {
          title: "Severn LAN 12 tasks",
          groups: createSampleTaskGroups(),
          headingTag: "h2",
          groupHeadingTag: "h3",
        },
      });
      const ganttWrapper = mount(AeGantt, {
        attachTo: fixture.root.querySelector("#vue-gantt")!,
        props: {
          items: SAMPLE_GANTT_ITEMS,
          categories: SAMPLE_CATEGORIES,
          rangeStart: "2026-12-17",
          rangeEnd: "2026-12-20",
          today: "2026-12-18T12:00",
          label: "Vue setup timeline",
        },
      });
      cleanups.push(() => {
        calWrapper.unmount();
        kanbanWrapper.unmount();
        tasksWrapper.unmount();
        ganttWrapper.unmount();
      });
      await nextTick();

      assertVisualParity(
        fixture.root.querySelector("#native-cal .ae-calendar")!,
        calWrapper.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-cal .ae-calendar__chip")!,
        calWrapper.find(".ae-calendar__chip").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-kanban .ae-kanban")!,
        kanbanWrapper.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-kanban .ae-kanban__card")!,
        kanbanWrapper.find(".ae-kanban__card").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-tasks .ae-tasks")!,
        tasksWrapper.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-gantt .ae-gantt")!,
        ganttWrapper.element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-gantt .ae-gantt__bar")!,
        ganttWrapper.find(".ae-gantt__bar").element,
      );
      assertVisualParity(
        fixture.root.querySelector("#native-gantt .ae-gantt__milestone")!,
        ganttWrapper.find(".ae-gantt__milestone").element,
      );

      await assertAccessible(fixture.root);
    });
  }

  it("navigates AeCalendar month/week views, keyboard arrows, and +N more", async () => {
    const fixture = mountFixture(`<main id="host" style="width:920px"></main>`);
    cleanups.push(fixture.cleanup);

    const focus = ref("2026-12-18");
    const view = ref<"month" | "week">("month");

    const wrapper = mount(AeCalendar, {
      attachTo: fixture.root.querySelector("#host")!,
      props: {
        focus: focus.value,
        view: view.value,
        today: "2026-12-13",
        events: SAMPLE_EVENTS,
        categories: SAMPLE_CATEGORIES,
        headingTag: "h2",
        "onUpdate:focus": (val: string | undefined) => {
          if (val) {
            focus.value = val;
            void wrapper.setProps({ focus: val });
          }
        },
        "onUpdate:view": (val: "month" | "week") => {
          view.value = val;
          void wrapper.setProps({ view: val });
        },
      },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.find(".ae-calendar__title").text()).toBe("December 2026");

    // Keyboard ArrowRight moves focus to 19 Dec.
    const day18 = wrapper.find<HTMLButtonElement>('.ae-calendar__num[data-date="2026-12-18"]');
    day18.element.focus();
    await day18.trigger("keydown", { key: "ArrowRight" });
    await nextTick();
    expect(focus.value).toBe("2026-12-19");
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-12-19");

    // Next month & Today.
    await wrapper.find('[data-cal-nav="next"]').trigger("click");
    await nextTick();
    expect(wrapper.find(".ae-calendar__title").text()).toBe("January 2027");
    await wrapper.find('[data-cal-nav="today"]').trigger("click");
    await nextTick();
    expect(focus.value).toBe("2026-12-13");

    // Clicking "+1 more" switches to week view on 17 Dec.
    await wrapper.find('[data-more="2026-12-17"]').trigger("click");
    await nextTick();
    expect(view.value).toBe("week");
    expect(focus.value).toBe("2026-12-17");
    expect(wrapper.findAll(".ae-calendar__block")).toHaveLength(5);

    await assertAccessible(fixture.root);
  });

  it("moves AeKanban cards via drag-and-drop, keyboard Alt+Arrow, and accessible Move to popover menu", async () => {
    const fixture = mountFixture(`<main id="host" style="width:920px"></main>`);
    cleanups.push(fixture.cleanup);

    const columns = ref(createSampleColumns());
    const wrapper = mount(AeKanban, {
      attachTo: fixture.root.querySelector("#host")!,
      props: {
        columns: columns.value,
        headingTag: "h2",
        "onUpdate:columns": (next: AeKanbanColumn[]) => {
          columns.value = next;
          void wrapper.setProps({ columns: next });
        },
      },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const colCounts = () => wrapper.findAll(".ae-kanban__count").map((el) => el.text());
    expect(colCounts()).toEqual(["2", "1", "0"]);

    // 1. Keyboard Alt+ArrowRight moves c1 to doing and retains focus.
    const card1 = wrapper.find<HTMLElement>('[data-card="c1"]');
    card1.element.focus();
    await card1.trigger("keydown", { key: "ArrowRight", altKey: true });
    await nextTick();
    expect(colCounts()).toEqual(["1", "2", "0"]);
    expect(wrapper.find(".ae-kanban__live").text()).toBe(
      "Moved Confirm catering numbers to In progress",
    );
    expect(document.activeElement?.getAttribute("data-card")).toBe("c1");

    // 2. Keyboard Alt+ArrowUp reorders c1 to position 1 within doing.
    await wrapper
      .find<HTMLElement>('[data-card="c1"]')
      .trigger("keydown", { key: "ArrowUp", altKey: true });
    await nextTick();
    expect(columns.value[1]?.cards.map((c) => c.id)).toEqual(["c1", "c3"]);

    // 3. Accessible popover "Move to" menu moves c1 to Done.
    const moveBtn = wrapper.find<HTMLButtonElement>('[data-card="c1"] .ae-kanban__move');
    await moveBtn.trigger("click");
    await nextTick();
    const menu = wrapper.find<HTMLElement>('.ae-menu[role="menu"]');
    expect(menu.element.matches(":popover-open")).toBe(true);
    const menuItems = menu.findAll('[role="menuitem"]');
    expect(menuItems).toHaveLength(3);
    expect(menuItems[1]?.attributes("aria-disabled")).toBe("true");

    await menuItems[2]!.trigger("click");
    await nextTick();
    expect(colCounts()).toEqual(["1", "1", "1"]);
    expect(columns.value[2]?.cards.map((c) => c.id)).toEqual(["c1"]);
    expect(wrapper.find(".ae-kanban__live").text()).toBe("Moved Confirm catering numbers to Done");

    // 4. HTML5 drag-and-drop moves c2 to Done.
    const card2 = wrapper.find<HTMLElement>('[data-card="c2"]');
    const doneCol = wrapper.find<HTMLElement>('[data-col="done"]');
    const dt = new DataTransfer();
    card2.element.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
    doneCol.element.dispatchEvent(
      new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }),
    );
    await nextTick();
    expect(doneCol.attributes("data-over")).toBe("");
    doneCol.element.dispatchEvent(
      new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt, clientY: 9999 }),
    );
    card2.element.dispatchEvent(new DragEvent("dragend", { bubbles: true, dataTransfer: dt }));
    await nextTick();

    expect(colCounts()).toEqual(["0", "1", "2"]);
    expect(columns.value[2]?.cards.map((c) => c.id)).toEqual(["c1", "c2"]);

    await assertAccessible(fixture.root);
  });

  it("toggles AeTaskList hierarchical tasks and updates group counts and progress", async () => {
    const fixture = mountFixture(`<main id="host" style="width:760px"></main>`);
    cleanups.push(fixture.cleanup);

    const groups = ref(createSampleTaskGroups());
    const wrapper = mount(AeTaskList, {
      attachTo: fixture.root.querySelector("#host")!,
      props: {
        groups: groups.value,
        title: "Severn LAN 12 tasks",
        headingTag: "h2",
        groupHeadingTag: "h3",
        "onUpdate:groups": (next: AeTaskGroup[] | undefined) => {
          if (next) {
            groups.value = next;
            void wrapper.setProps({ groups: next });
          }
        },
      },
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.find(".ae-tasks__progress").text()).toBe("2 / 4 done");
    expect(wrapper.findAll(".ae-tasks__group-count").map((el) => el.text())).toEqual([
      "1 / 3",
      "1 / 1",
    ]);

    const checkbox = wrapper.find<HTMLInputElement>('[data-task="t1-2"] input[type="checkbox"]');
    await checkbox.setValue(true);
    await nextTick();

    expect(wrapper.find(".ae-tasks__progress").text()).toBe("3 / 4 done");
    expect(wrapper.findAll(".ae-tasks__group-count").map((el) => el.text())).toEqual([
      "2 / 3",
      "1 / 1",
    ]);
    expect(groups.value[0]?.items[0]?.children?.[1]?.completed).toBe(true);

    await assertAccessible(fixture.root);
  });
});
