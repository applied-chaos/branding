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

export interface AePlanningInitHandle {
  destroy: () => void;
}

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
  const handles: Array<{ destroy: () => void }> = [];

  for (const el of queryMatchingElements(root, "[data-ae-calendar]")) {
    handles.push(createCalendar(el));
  }
  for (const el of queryMatchingElements(root, "[data-ae-kanban]")) {
    handles.push(createKanban(el));
  }
  for (const el of queryMatchingElements(root, "[data-ae-tasks]")) {
    handles.push(createTaskList(el));
  }
  for (const el of queryMatchingElements(root, "[data-ae-gantt]")) {
    handles.push(createGantt(el));
  }

  let destroyed = false;
  return {
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      while (handles.length > 0) {
        handles.pop()?.destroy();
      }
    },
  };
}
