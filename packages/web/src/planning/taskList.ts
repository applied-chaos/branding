import type { AeHandle } from "@applied-entropy/core";
import {
  computeTaskProgress,
  type AeTaskItem,
  type AeTaskProgress,
} from "@applied-entropy/core/planning";

export interface AeTaskChangeDetail {
  taskId: string;
  completed: boolean;
  progress: AeTaskProgress;
}

export interface AeTaskListOptions {
  onChange?: (detail: AeTaskChangeDetail) => void;
}

export interface AeTaskListHandle extends AeHandle<AeTaskListOptions> {
  toggleTask: (taskId: string, completed?: boolean) => boolean;
  getProgress: () => AeTaskProgress;
}

const activeTaskLists = new WeakMap<HTMLElement, AeTaskListHandle>();

function readTaskItems(container: ParentNode): AeTaskItem[] {
  const items = Array.from(container.querySelectorAll<HTMLElement>(".ae-tasks__item, li"));
  const seen = new Set<HTMLElement>();
  const results: AeTaskItem[] = [];
  for (const item of items) {
    if (seen.has(item)) {
      continue;
    }
    const checkbox = item.querySelector<HTMLInputElement>(
      ":scope > .ae-tasks__row input[type='checkbox']",
    );
    if (!checkbox) {
      continue;
    }
    seen.add(item);
    results.push({
      id: item.dataset.task ?? checkbox.id ?? `task-${results.length + 1}`,
      title:
        item
          .querySelector<HTMLElement>(":scope > .ae-tasks__row .ae-tasks__title")
          ?.textContent?.trim() ?? "",
      completed: checkbox.checked,
    });
  }
  return results;
}

export function createTaskList(
  element: HTMLElement,
  options: AeTaskListOptions = {},
): AeTaskListHandle {
  const existing = activeTaskLists.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeTaskListOptions = { ...options };
  const controller = new AbortController();
  let destroyed = false;

  const sync = (): AeTaskProgress => {
    const allItems = element.querySelectorAll<HTMLElement>(".ae-tasks__item, li");
    for (const item of allItems) {
      const checkbox = item.querySelector<HTMLInputElement>(
        ":scope > .ae-tasks__row input[type='checkbox']",
      );
      if (checkbox) {
        item.dataset.completed = String(checkbox.checked);
      }
    }

    const groups = element.querySelectorAll<HTMLElement>(".ae-tasks__group");
    for (const group of groups) {
      const groupProgress = computeTaskProgress(readTaskItems(group));
      const countEl = group.querySelector<HTMLElement>("[data-tasks-group-count]");
      if (countEl) {
        countEl.textContent = `${groupProgress.completed} / ${groupProgress.total}`;
      }
    }

    const overall = computeTaskProgress(readTaskItems(element));
    const progressEl = element.querySelector<HTMLElement>("[data-tasks-progress]");
    if (progressEl) {
      progressEl.textContent = `${overall.completed} / ${overall.total} done`;
    }
    return overall;
  };

  element.addEventListener(
    "change",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") {
        return;
      }
      const item = target.closest<HTMLElement>(".ae-tasks__item, li");
      if (!item || !element.contains(item)) {
        return;
      }
      const progress = sync();
      const detail: AeTaskChangeDetail = {
        taskId: item.dataset.task ?? target.id ?? "",
        completed: target.checked,
        progress,
      };
      current.onChange?.(detail);
      element.dispatchEvent(new CustomEvent("ae-tasks:change", { bubbles: true, detail }));
    },
    { signal: controller.signal },
  );

  sync();

  const handle: AeTaskListHandle = {
    toggleTask(taskId: string, completed?: boolean): boolean {
      const item = element.querySelector<HTMLElement>(
        `.ae-tasks__item[data-task="${CSS.escape(taskId)}"], li[data-task="${CSS.escape(taskId)}"]`,
      );
      const checkbox = item?.querySelector<HTMLInputElement>(
        ":scope > .ae-tasks__row input[type='checkbox']",
      );
      if (!checkbox) {
        return false;
      }
      checkbox.checked = completed ?? !checkbox.checked;
      const progress = sync();
      const detail: AeTaskChangeDetail = { taskId, completed: checkbox.checked, progress };
      current.onChange?.(detail);
      element.dispatchEvent(new CustomEvent("ae-tasks:change", { bubbles: true, detail }));
      return true;
    },
    getProgress() {
      return computeTaskProgress(readTaskItems(element));
    },
    update(nextOptions?: Partial<AeTaskListOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      sync();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      controller.abort();
      activeTaskLists.delete(element);
    },
  };

  activeTaskLists.set(element, handle);
  return handle;
}
