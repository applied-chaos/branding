import { computeCheckAllState, type AeCheckAllState, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeCheckAllGroupOptions {
  group?: ParentNode;
  checkboxes?: readonly HTMLInputElement[];
  onChange?: (state: AeCheckAllState) => void;
}

export interface AeCheckAllGroupHandle extends AeHandle<AeCheckAllGroupOptions> {
  sync: () => AeCheckAllState;
  setAll: (checked: boolean) => AeCheckAllState;
  getState: () => AeCheckAllState;
}

const handledCheckAllChanges = new WeakSet<Event>();
const boundCheckAllRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

function resolveGroupContainer(master: HTMLInputElement, explicit?: ParentNode): ParentNode | null {
  if (explicit) {
    return explicit;
  }
  const groupId = master.dataset.aeCheckAll;
  if (groupId) {
    return (master.ownerDocument ?? document).getElementById(groupId);
  }
  return master.closest(".ae-check-group, fieldset");
}

function getChildCheckboxes(
  master: HTMLInputElement,
  options: AeCheckAllGroupOptions = {},
): HTMLInputElement[] {
  if (options.checkboxes) {
    return options.checkboxes.filter((el) => el !== master && !el.disabled);
  }
  const container = resolveGroupContainer(master, options.group);
  if (!container) {
    return [];
  }
  return Array.from(
    container.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]:not([data-ae-check-all]):not(:disabled)',
    ),
  ).filter((el) => el !== master);
}

function applyMasterState(
  master: HTMLInputElement,
  children: readonly HTMLInputElement[],
): AeCheckAllState {
  const state = computeCheckAllState(children.map((child) => child.checked));
  master.checked = state.checked;
  master.indeterminate = state.indeterminate;
  return state;
}

export function createCheckAllGroup(
  master: HTMLInputElement,
  options: AeCheckAllGroupOptions = {},
): AeCheckAllGroupHandle {
  let current: AeCheckAllGroupOptions = { ...options };
  const controller = new AbortController();

  const getChildren = () => getChildCheckboxes(master, current);

  const getState = (): AeCheckAllState =>
    computeCheckAllState(getChildren().map((child) => child.checked));

  const sync = (): AeCheckAllState => {
    const state = applyMasterState(master, getChildren());
    return state;
  };

  const setAll = (checked: boolean): AeCheckAllState => {
    const children = getChildren();
    for (const child of children) {
      child.checked = checked;
    }
    const state = applyMasterState(master, children);
    master.dispatchEvent(new CustomEvent("ae:check-all", { bubbles: true, detail: state }));
    current.onChange?.(state);
    return state;
  };

  master.addEventListener(
    "change",
    (event) => {
      if (handledCheckAllChanges.has(event)) {
        return;
      }
      handledCheckAllChanges.add(event);
      setAll(master.checked);
    },
    { signal: controller.signal },
  );

  const container = resolveGroupContainer(master, current.group);
  if (container) {
    container.addEventListener(
      "change",
      (event) => {
        if (event.target === master || handledCheckAllChanges.has(event)) {
          return;
        }
        if (event.target instanceof HTMLInputElement && event.target.type === "checkbox") {
          const state = sync();
          current.onChange?.(state);
        }
      },
      { signal: controller.signal },
    );
  }

  sync();

  return {
    sync,
    setAll,
    getState,
    update(nextOptions?: Partial<AeCheckAllGroupOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      sync();
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initCheckAllGroups(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLInputElement>(
    root,
    'input[type="checkbox"][data-ae-indeterminate]',
  )) {
    markInitialized(el, "indeterminate");
    el.indeterminate = true;
  }

  for (const master of queryAllMatching<HTMLInputElement>(
    root,
    'input[type="checkbox"][data-ae-check-all]',
  )) {
    markInitialized(master, "check-all");
    applyMasterState(master, getChildCheckboxes(master));
  }

  const target: EventTarget = root;
  const existing = boundCheckAllRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundCheckAllRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundCheckAllRoots.set(target, entry);

  target.addEventListener(
    "change",
    (event) => {
      if (handledCheckAllChanges.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof HTMLInputElement) || rawTarget.type !== "checkbox") {
        return;
      }

      if (rawTarget.matches("[data-ae-check-all]")) {
        handledCheckAllChanges.add(event);
        const children = getChildCheckboxes(rawTarget);
        for (const child of children) {
          child.checked = rawTarget.checked;
        }
        const state = applyMasterState(rawTarget, children);
        rawTarget.dispatchEvent(new CustomEvent("ae:check-all", { bubbles: true, detail: state }));
        return;
      }

      const masters = queryAllMatching<HTMLInputElement>(
        root,
        'input[type="checkbox"][data-ae-check-all]',
      );
      for (const master of masters) {
        const container = resolveGroupContainer(master);
        if (container && container.contains(rawTarget)) {
          const state = applyMasterState(master, getChildCheckboxes(master));
          master.dispatchEvent(new CustomEvent("ae:check-all", { bubbles: true, detail: state }));
        }
      }
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundCheckAllRoots.delete(target);
    }
  };
}
