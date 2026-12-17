import type { AeHandle } from "@applied-entropy/core";
import {
  createCalendar,
  type AeCalendarHandle,
  type AeCalendarOptions,
  type AeCalendarState,
} from "./planning/calendar.js";
import { createGantt, type AeGanttHandle, type AeGanttOptions } from "./planning/gantt.js";
import {
  createKanban,
  type AeKanbanHandle,
  type AeKanbanMoveDetail,
  type AeKanbanOptions,
} from "./planning/kanban.js";
import {
  createTaskList,
  type AeTaskChangeDetail,
  type AeTaskListHandle,
  type AeTaskListOptions,
} from "./planning/taskList.js";

export type {
  AeCalendarEvent,
  AeCalendarNavDirection,
  AeCalendarView,
  AeGanttItem,
  AeGanttLayout,
  AeGanttRowLayout,
  AeGanttTick,
  AeKanbanCard,
  AeKanbanColumn,
  AeKanbanMoveResult,
  AePlanningCategory,
  AePlanningCategoryIndex,
  AeTaskGroup,
  AeTaskItem,
  AeTaskPriority,
  AeTaskProgress,
} from "@applied-entropy/core/planning";

export { createCalendar, createGantt, createKanban, createTaskList };
export type {
  AeCalendarHandle,
  AeCalendarOptions,
  AeCalendarState,
  AeGanttHandle,
  AeGanttOptions,
  AeKanbanHandle,
  AeKanbanMoveDetail,
  AeKanbanOptions,
  AeTaskChangeDetail,
  AeTaskListHandle,
  AeTaskListOptions,
};

export type AePlanningInitHandle = AeHandle;

function queryMatchingElements(root: ParentNode, selector: string): HTMLElement[] {
  const results: HTMLElement[] = [];
  if (root instanceof HTMLElement && root.matches(selector)) {
    results.push(root);
  }
  for (const el of root.querySelectorAll<HTMLElement>(selector)) {
    results.push(el);
  }
  return results;
}

export function initPlanning(root: ParentNode = document): AePlanningInitHandle {
  const handles = new Set<AeHandle>();

  function scan(): void {
    for (const el of queryMatchingElements(root, "[data-ae-calendar]")) {
      handles.add(createCalendar(el));
    }
    for (const el of queryMatchingElements(root, "[data-ae-kanban]")) {
      handles.add(createKanban(el));
    }
    for (const el of queryMatchingElements(root, "[data-ae-tasks]")) {
      handles.add(createTaskList(el));
    }
    for (const el of queryMatchingElements(root, "[data-ae-gantt]")) {
      handles.add(createGantt(el));
    }
  }

  scan();

  let destroyed = false;
  return {
    update() {
      if (destroyed) {
        return;
      }
      scan();
      for (const handle of handles) {
        handle.update();
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      for (const handle of handles) {
        handle.destroy();
      }
      handles.clear();
    },
  };
}
