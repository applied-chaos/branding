import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/planning";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createCalendar,
  createGantt,
  createKanban,
  createTaskList,
  initPlanning,
} from "../src/planning.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

function buildCalendarMarkup(view: "month" | "week" = "month"): string {
  return `
    <main class="ae-stack" style="max-width:960px">
      <div class="ae-calendar" data-ae-calendar data-today="2026-12-13" data-focus="2026-12-18" data-view="${view}">
        <div class="ae-calendar__bar">
          <h2 class="ae-calendar__title" aria-live="polite"></h2>
          <div class="ae-calendar__nav">
            <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-cal-nav="today">Today</button>
            <button class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon" type="button" data-cal-nav="prev" aria-label="Previous"><i class="ae-i ae-i-chevron-left" aria-hidden="true"></i></button>
            <button class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon" type="button" data-cal-nav="next" aria-label="Next"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></button>
          </div>
          <div class="ae-segmented" role="radiogroup" aria-label="View">
            <label><input type="radio" name="test-cal-view" value="month" ${view === "month" ? "checked" : ""}> Month</label>
            <label><input type="radio" name="test-cal-view" value="week" ${view === "week" ? "checked" : ""}> Week</label>
          </div>
        </div>
        <ul class="ae-cat-legend ae-calendar__legend" aria-label="Categories">
          <li><span class="ae-cat" data-cat="1">Network</span></li>
          <li><span class="ae-cat" data-cat="2">Servers</span></li>
          <li><span class="ae-cat" data-cat="3">Logistics</span></li>
          <li><span class="ae-cat" data-cat="4">Event</span></li>
        </ul>
        <div class="ae-calendar__body"></div>
        <script type="application/json">[
          {"date":"2026-12-17","title":"Load-in","category":3,"start":"08:00","end":"12:00"},
          {"date":"2026-12-17","title":"Network build","category":1,"start":"12:00","end":"20:00"},
          {"date":"2026-12-17","title":"Seat numbering","category":3,"start":"15:00","end":"17:00"},
          {"date":"2026-12-17","title":"lancache prefill","category":2,"start":"18:00","end":"22:00"},
          {"date":"2026-12-18","title":"Doors open","category":4,"start":"16:00","end":"17:00"}
        ]</script>
      </div>
    </main>
  `;
}

function buildKanbanMarkup(): string {
  return `
    <main class="ae-stack" style="max-width:960px">
      <div class="ae-kanban" data-ae-kanban>
        <section class="ae-kanban__col" role="group" data-col="todo" aria-label="To do">
          <div class="ae-kanban__head"><h2 class="ae-kanban__name">To do</h2><span class="ae-kanban__count"></span></div>
          <div class="ae-kanban__cards">
            <article class="ae-kanban__card" data-card="c1" draggable="true" tabindex="0">
              <div class="ae-kanban__head">
                <p class="ae-kanban__title">Confirm catering numbers</p>
                <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Confirm catering numbers"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
              </div>
              <div class="ae-kanban__meta">
                <span class="ae-cat" data-cat="4">Event</span>
                <time class="ae-kanban__due" data-late>12 Dec</time>
              </div>
            </article>
            <article class="ae-kanban__card" data-card="c2" draggable="true" tabindex="0">
              <div class="ae-kanban__head">
                <p class="ae-kanban__title">Print seat labels</p>
                <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Print seat labels"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
              </div>
              <div class="ae-kanban__meta">
                <span class="ae-cat" data-cat="3">Logistics</span>
                <time class="ae-kanban__due">15 Dec</time>
              </div>
            </article>
          </div>
        </section>
        <section class="ae-kanban__col" role="group" data-col="doing" aria-label="In progress">
          <div class="ae-kanban__head"><h2 class="ae-kanban__name">In progress</h2><span class="ae-kanban__count"></span></div>
          <div class="ae-kanban__cards">
            <article class="ae-kanban__card" data-card="c3" draggable="true" tabindex="0">
              <div class="ae-kanban__head">
                <p class="ae-kanban__title">Build core stack</p>
                <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm ae-kanban__move" type="button" aria-haspopup="menu" aria-label="Move: Build core stack"><i class="ae-i ae-i-dots-vertical" aria-hidden="true"></i></button>
              </div>
              <div class="ae-kanban__meta">
                <span class="ae-cat" data-cat="1">Network</span>
              </div>
            </article>
          </div>
        </section>
        <section class="ae-kanban__col" role="group" data-col="done" aria-label="Done">
          <div class="ae-kanban__head"><h2 class="ae-kanban__name">Done</h2><span class="ae-kanban__count"></span></div>
          <div class="ae-kanban__cards"></div>
        </section>
        <div class="ae-kanban__live" role="status" aria-live="polite"></div>
      </div>
    </main>
  `;
}

function buildTaskListMarkup(): string {
  return `
    <main class="ae-stack" style="max-width:760px">
      <div class="ae-tasks" data-ae-tasks>
        <div class="ae-tasks__header">
          <h2 class="ae-tasks__heading">Severn LAN 12 tasks</h2>
          <span class="ae-tasks__progress" data-tasks-progress aria-live="polite"></span>
        </div>
        <section class="ae-tasks__group" role="group" data-group="pre-event" aria-label="Pre-event">
          <div class="ae-tasks__group-head">
            <h3 class="ae-tasks__group-title">Pre-event</h3>
            <span class="ae-tasks__group-count" data-tasks-group-count></span>
          </div>
          <ul class="ae-tasks__list">
            <li class="ae-tasks__item" data-task="t1">
              <div class="ae-tasks__row">
                <label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Network bench test</span></label>
                <span class="ae-tasks__meta">
                  <span class="ae-badge ae-badge--dot ae-badge--danger">High</span>
                  <time class="ae-tasks__due" data-late>12 Dec</time>
                  <span class="ae-avatar ae-avatar--xs">TK</span>
                </span>
              </div>
              <ul class="ae-tasks__sublist">
                <li class="ae-tasks__item" data-task="t1-1">
                  <div class="ae-tasks__row">
                    <label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Flash edge switch</span></label>
                  </div>
                </li>
                <li class="ae-tasks__item" data-task="t1-2">
                  <div class="ae-tasks__row">
                    <label class="ae-check"><input type="checkbox"><span class="ae-tasks__title">Verify VLAN trunking</span></label>
                  </div>
                </li>
              </ul>
            </li>
          </ul>
        </section>
        <section class="ae-tasks__group" role="group" data-group="venue" aria-label="Venue">
          <div class="ae-tasks__group-head">
            <h3 class="ae-tasks__group-title">Venue</h3>
            <span class="ae-tasks__group-count" data-tasks-group-count></span>
          </div>
          <ul class="ae-tasks__list">
            <li class="ae-tasks__item" data-task="t2">
              <div class="ae-tasks__row">
                <label class="ae-check"><input type="checkbox" checked><span class="ae-tasks__title">Power survey</span></label>
                <span class="ae-tasks__meta">
                  <span class="ae-badge ae-badge--dot">Low</span>
                  <time class="ae-tasks__due">2 Dec</time>
                </span>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </main>
  `;
}

function buildGanttMarkup(): string {
  return `
    <main class="ae-stack" style="max-width:960px">
      <div class="ae-gantt" data-ae-gantt data-start="2026-12-17" data-end="2026-12-20" data-today="2026-12-18T12:00">
        <ul class="ae-cat-legend ae-gantt__legend" aria-label="Categories">
          <li><span class="ae-cat" data-cat="1">Network</span></li>
          <li><span class="ae-cat" data-cat="3">Logistics</span></li>
          <li><span class="ae-cat" data-cat="4">Event</span></li>
        </ul>
        <div class="ae-gantt__scroll" role="region" aria-label="Setup timeline" tabindex="0">
          <div class="ae-gantt__inner">
            <div class="ae-gantt__row ae-gantt__row--head">
              <span class="ae-gantt__name">Task</span>
              <div class="ae-gantt__track" data-gantt-head-track></div>
            </div>
            <div class="ae-gantt__row" data-gantt-item data-id="g1" data-start="2026-12-17T08:00" data-end="2026-12-17T12:00" data-cat="3">
              <span class="ae-gantt__name">Load-in</span>
              <div class="ae-gantt__track"></div>
            </div>
            <div class="ae-gantt__row" data-gantt-item data-id="g2" data-start="2026-12-17T12:00" data-end="2026-12-17T22:00" data-cat="1">
              <span class="ae-gantt__name">Network build</span>
              <div class="ae-gantt__track"></div>
            </div>
            <div class="ae-gantt__row" data-gantt-item data-id="g3" data-start="2026-12-18T16:00" data-milestone="true" data-cat="4">
              <span class="ae-gantt__name">Doors open</span>
              <div class="ae-gantt__track"></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  `;
}

describe("@applied-entropy/web/planning", () => {
  it("renders Calendar month and week views, navigates dates, handles keyboard arrows and +N more", async () => {
    const fixture = mountFixture(buildCalendarMarkup("month"));
    cleanups.push(fixture.cleanup);

    const handle = initPlanning(fixture.root);
    cleanups.push(() => handle.destroy());

    const root = fixture.root.querySelector<HTMLElement>(".ae-calendar")!;
    const title = root.querySelector<HTMLElement>(".ae-calendar__title")!;

    expect(title.textContent).toBe("December 2026");
    expect(root.querySelectorAll(".ae-calendar__day")).toHaveLength(42);
    expect(
      root.querySelector('.ae-calendar__num[aria-current="date"]')?.getAttribute("data-date"),
    ).toBe("2026-12-13");

    // 17 Dec has 4 events -> 3 visible chips + "+1 more".
    const moreBtn = root.querySelector<HTMLButtonElement>('[data-more="2026-12-17"]')!;
    expect(moreBtn.textContent).toBe("+1 more");

    // Keyboard ArrowRight moves focus from 18 Dec to 19 Dec.
    const day18 = root.querySelector<HTMLButtonElement>(
      '.ae-calendar__num[data-date="2026-12-18"]',
    )!;
    day18.focus();
    day18.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-12-19");

    // Clicking Next month advances to January 2027; Today jumps back to Dec 2026.
    root.querySelector<HTMLButtonElement>('[data-cal-nav="next"]')!.click();
    expect(title.textContent).toBe("January 2027");
    root.querySelector<HTMLButtonElement>('[data-cal-nav="today"]')!.click();
    expect(title.textContent).toBe("December 2026");

    // Clicking "+1 more" switches into week view for 17 Dec.
    root.querySelector<HTMLButtonElement>('[data-more="2026-12-17"]')!.click();
    expect(root.querySelector(".ae-calendar__week")).not.toBeNull();
    expect(root.querySelectorAll(".ae-calendar__block").length).toBe(5);
    expect(title.textContent).toContain("14 Dec");

    await assertAccessible(fixture.root);

    // Programmatic handle API and clean destroy.
    const cal = createCalendar(root);
    cal.setView("month");
    expect(cal.getState().view).toBe("month");
    cal.destroy();
  });

  it("moves Kanban cards via drag-and-drop, keyboard Alt+Arrow, and accessible Move to popover menu", async () => {
    const fixture = mountFixture(buildKanbanMarkup());
    cleanups.push(fixture.cleanup);

    const board = fixture.root.querySelector<HTMLElement>(".ae-kanban")!;
    const kanban = createKanban(board);
    cleanups.push(() => kanban.destroy());

    const colCounts = () =>
      Array.from(board.querySelectorAll<HTMLElement>(".ae-kanban__count")).map(
        (el) => el.textContent,
      );
    const live = board.querySelector<HTMLElement>(".ae-kanban__live")!;

    expect(colCounts()).toEqual(["2", "1", "0"]);

    // 1. Keyboard Alt+ArrowRight moves c1 from todo -> doing and keeps focus.
    const card1 = board.querySelector<HTMLElement>('[data-card="c1"]')!;
    card1.focus();
    card1.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", altKey: true, bubbles: true }),
    );
    expect(colCounts()).toEqual(["1", "2", "0"]);
    expect(card1.closest<HTMLElement>(".ae-kanban__col")?.dataset.col).toBe("doing");
    expect(document.activeElement).toBe(card1);
    expect(live.textContent).toBe("Moved Confirm catering numbers to In progress");

    // 2. Keyboard Alt+ArrowUp reorders c1 above c3 within doing.
    card1.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", altKey: true, bubbles: true }),
    );
    const doingOrder = Array.from(
      board.querySelectorAll<HTMLElement>('[data-col="doing"] .ae-kanban__card'),
    ).map((el) => el.dataset.card);
    expect(doingOrder).toEqual(["c1", "c3"]);
    expect(live.textContent).toContain("position 1");

    // 3. Accessible popover "Move to" menu moves c1 to Done.
    const moveBtn = card1.querySelector<HTMLButtonElement>(".ae-kanban__move")!;
    moveBtn.click();
    const menu = document.querySelector<HTMLElement>('.ae-menu[role="menu"]:popover-open')!;
    expect(menu).not.toBeNull();
    const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    expect(items).toHaveLength(3);
    expect(items[1]?.getAttribute("aria-disabled")).toBe("true");

    // Click "Done".
    items[2]!.click();
    expect(colCounts()).toEqual(["1", "1", "1"]);
    expect(card1.closest<HTMLElement>(".ae-kanban__col")?.dataset.col).toBe("done");
    expect(live.textContent).toBe("Moved Confirm catering numbers to Done");

    // 4. Mouse HTML5 drag-and-drop moves c2 from todo -> done.
    const card2 = board.querySelector<HTMLElement>('[data-card="c2"]')!;
    const doneCol = board.querySelector<HTMLElement>('[data-col="done"]')!;
    const dt = new DataTransfer();
    card2.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
    doneCol.dispatchEvent(
      new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }),
    );
    expect(doneCol.hasAttribute("data-over")).toBe(true);
    doneCol.dispatchEvent(
      new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt, clientY: 9999 }),
    );
    card2.dispatchEvent(new DragEvent("dragend", { bubbles: true, dataTransfer: dt }));

    expect(colCounts()).toEqual(["0", "1", "2"]);
    expect(doneCol.hasAttribute("data-over")).toBe(false);
    expect(card2.closest<HTMLElement>(".ae-kanban__col")?.dataset.col).toBe("done");

    await assertAccessible(fixture.root);
    kanban.destroy();
  });

  it("tracks TaskList hierarchical completion state, group counts, and progress", async () => {
    const fixture = mountFixture(buildTaskListMarkup());
    cleanups.push(fixture.cleanup);

    const root = fixture.root.querySelector<HTMLElement>(".ae-tasks")!;
    const tasks = createTaskList(root);
    cleanups.push(() => tasks.destroy());

    const progressEl = root.querySelector<HTMLElement>("[data-tasks-progress]")!;
    const groupCounts = () =>
      Array.from(root.querySelectorAll<HTMLElement>("[data-tasks-group-count]")).map(
        (el) => el.textContent,
      );

    expect(progressEl.textContent).toBe("2 / 4 done");
    expect(groupCounts()).toEqual(["1 / 3", "1 / 1"]);

    const nestedInput = root.querySelector<HTMLInputElement>('[data-task="t1-2"] input')!;
    nestedInput.checked = true;
    nestedInput.dispatchEvent(new Event("change", { bubbles: true }));

    expect(progressEl.textContent).toBe("3 / 4 done");
    expect(groupCounts()).toEqual(["2 / 3", "1 / 1"]);
    expect(root.querySelector('[data-task="t1-2"]')?.getAttribute("data-completed")).toBe("true");
    expect(tasks.getProgress().percent).toBe(75);

    await assertAccessible(fixture.root);
    tasks.destroy();
  });

  it("renders Gantt timeline bars, milestone diamond, ticks, and today marker cleanly", async () => {
    const fixture = mountFixture(buildGanttMarkup());
    cleanups.push(fixture.cleanup);

    const root = fixture.root.querySelector<HTMLElement>(".ae-gantt")!;
    const gantt = createGantt(root);
    cleanups.push(() => gantt.destroy());

    expect(root.querySelectorAll(".ae-gantt__tick")).toHaveLength(4);
    expect(root.querySelectorAll(".ae-gantt__bar")).toHaveLength(2);
    expect(root.querySelectorAll(".ae-gantt__milestone")).toHaveLength(1);
    expect(root.querySelectorAll(".ae-gantt__today").length).toBeGreaterThanOrEqual(3);

    const loadInBar = root.querySelector<HTMLElement>('[data-id="g1"] .ae-gantt__bar')!;
    expect(loadInBar.dataset.cat).toBe("3");
    expect(parseFloat(loadInBar.style.left)).toBeCloseTo(8.33, 1);
    expect(parseFloat(loadInBar.style.width)).toBeCloseTo(4.17, 1);

    const milestone = root.querySelector<HTMLElement>('[data-id="g3"] .ae-gantt__milestone')!;
    expect(milestone.dataset.cat).toBe("4");
    expect(parseFloat(milestone.style.left)).toBeCloseTo(41.67, 1);

    await assertAccessible(fixture.root);
    gantt.destroy();
  });
});
