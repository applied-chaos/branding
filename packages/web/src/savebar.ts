import {
  diffFormSnapshots,
  formatUnsavedChanges,
  type AeDirtyDiff,
  type AeFormSnapshot,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeSaveBarOptions {
  saveBar?: HTMLElement;
  locale?: string;
  formatCount?: (count: number) => string;
  onChange?: (diff: AeDirtyDiff) => void;
  onDiscard?: () => void;
}

export interface AeSaveBarHandle extends AeHandle<AeSaveBarOptions> {
  sync: () => AeDirtyDiff;
  discard: () => void;
  commit: () => AeDirtyDiff;
  getDiff: () => AeDirtyDiff;
}

const DIRTY_FORM_SELECTOR = "form[data-ae-dirty-form], form[data-ae-dirty]";
const formBaselines = new WeakMap<HTMLFormElement, AeFormSnapshot>();
const handledDiscardClicks = new WeakSet<Event>();
const boundSaveBarRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

function isTrackableControl(
  el: Element,
): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  if (!(
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement
  )) {
    return false;
  }
  if (el.hasAttribute("data-ae-ignore-dirty")) {
    return false;
  }
  if (!el.name && !el.id) {
    return false;
  }
  if (
    el instanceof HTMLInputElement &&
    (el.type === "button" ||
      el.type === "submit" ||
      el.type === "reset" ||
      el.type === "hidden" ||
      el.type === "file")
  ) {
    return false;
  }
  return true;
}

export function captureFormSnapshot(form: HTMLFormElement): AeFormSnapshot {
  const snapshot: AeFormSnapshot = {};
  const controls = Array.from(form.elements);
  let index = 0;

  for (const el of controls) {
    if (!isTrackableControl(el)) {
      continue;
    }

    if (el instanceof HTMLInputElement && el.type === "radio") {
      const key = `radio:${el.name || el.id}`;
      if (!(key in snapshot)) {
        snapshot[key] = "";
      }
      if (el.checked) {
        snapshot[key] = el.value;
      }
      continue;
    }

    const key = el.id || (el.name ? `${el.name}:${index}` : `field:${index}`);
    index += 1;

    if (el instanceof HTMLInputElement && el.type === "checkbox") {
      snapshot[key] = el.checked;
    } else if (el instanceof HTMLSelectElement) {
      snapshot[key] = el.multiple
        ? Array.from(el.selectedOptions).map((opt) => opt.value)
        : el.value;
    } else {
      snapshot[key] = el.value;
    }
  }

  return snapshot;
}

function commitFormDefaults(form: HTMLFormElement): void {
  for (const el of Array.from(form.elements)) {
    if (!isTrackableControl(el)) {
      continue;
    }
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
      el.defaultChecked = el.checked;
    } else if (el instanceof HTMLSelectElement) {
      for (const opt of Array.from(el.options)) {
        opt.defaultSelected = opt.selected;
      }
    } else {
      el.defaultValue = el.value;
    }
  }
}

function resolveSaveBar(form: HTMLFormElement, explicit?: HTMLElement): HTMLElement | null {
  if (explicit) {
    return explicit;
  }
  const barId = form.dataset.aeDirtyForm || form.dataset.aeDirty;
  if (barId) {
    return (form.ownerDocument ?? document).getElementById(barId);
  }
  return form.querySelector<HTMLElement>(".ae-savebar");
}

function getBaseline(form: HTMLFormElement): AeFormSnapshot {
  let baseline = formBaselines.get(form);
  if (!baseline) {
    baseline = captureFormSnapshot(form);
    formBaselines.set(form, baseline);
  }
  return baseline;
}

function syncFormDirty(form: HTMLFormElement, options: AeSaveBarOptions = {}): AeDirtyDiff {
  const baseline = getBaseline(form);
  const current = captureFormSnapshot(form);
  const diff = diffFormSnapshots(baseline, current);
  const bar = resolveSaveBar(form, options.saveBar);
  if (bar) {
    bar.hidden = !diff.dirty;
    const label = bar.querySelector<HTMLElement>("[data-count]");
    if (label) {
      const docLang = options.locale ?? (form.ownerDocument ?? document).documentElement.lang;
      label.textContent = options.formatCount
        ? options.formatCount(diff.count)
        : formatUnsavedChanges(diff.count, docLang);
    }
  }
  return diff;
}

function resyncFormDependentWidgets(form: HTMLFormElement): void {
  for (const el of form.querySelectorAll<HTMLElement>(
    'input[type="range"].ae-range, [data-ae-counter], textarea[data-ae-autogrow]',
  )) {
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export function createSaveBar(
  form: HTMLFormElement,
  options: AeSaveBarOptions = {},
): AeSaveBarHandle {
  let current: AeSaveBarOptions = { ...options };
  const controller = new AbortController();

  formBaselines.set(form, captureFormSnapshot(form));

  const getDiff = (): AeDirtyDiff =>
    diffFormSnapshots(getBaseline(form), captureFormSnapshot(form));

  const sync = (): AeDirtyDiff => {
    const diff = syncFormDirty(form, current);
    current.onChange?.(diff);
    return diff;
  };

  const discard = (): void => {
    form.reset();
    // Native form.reset() restores control values synchronously; resync dependent widgets after.
    resyncFormDependentWidgets(form);
    const diff = sync();
    form.dispatchEvent(new CustomEvent("ae:savebar-discard", { bubbles: true, detail: diff }));
    current.onDiscard?.();
  };

  const commit = (): AeDirtyDiff => {
    commitFormDefaults(form);
    formBaselines.set(form, captureFormSnapshot(form));
    return sync();
  };

  const onUpdate = () => {
    sync();
  };

  form.addEventListener("input", onUpdate, { signal: controller.signal });
  form.addEventListener("change", onUpdate, { signal: controller.signal });
  form.addEventListener(
    "reset",
    () => {
      setTimeout(() => {
        resyncFormDependentWidgets(form);
        sync();
      });
    },
    { signal: controller.signal },
  );

  const bar = resolveSaveBar(form, current.saveBar);
  if (bar) {
    bar.addEventListener(
      "click",
      (event) => {
        if (handledDiscardClicks.has(event)) {
          return;
        }
        const rawTarget = event.target;
        if (rawTarget instanceof Element && rawTarget.closest("[data-ae-discard]")) {
          handledDiscardClicks.add(event);
          discard();
        }
      },
      { signal: controller.signal },
    );
  }

  sync();

  return {
    sync,
    discard,
    commit,
    getDiff,
    update(nextOptions?: Partial<AeSaveBarOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      sync();
    },
    destroy() {
      controller.abort();
      formBaselines.delete(form);
    },
  };
}

export function initSaveBars(root: ParentNode, _context: AeInitContext): () => void {
  for (const form of queryAllMatching<HTMLFormElement>(root, DIRTY_FORM_SELECTOR)) {
    markInitialized(form, "savebar");
    if (!formBaselines.has(form)) {
      formBaselines.set(form, captureFormSnapshot(form));
    }
    syncFormDirty(form);
  }

  const target: EventTarget = root;
  const existing = boundSaveBarRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundSaveBarRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundSaveBarRoots.set(target, entry);

  const onControlEvent = (event: Event) => {
    const rawTarget = event.target;
    if (!(rawTarget instanceof Element)) {
      return;
    }
    const form = rawTarget.closest<HTMLFormElement>(DIRTY_FORM_SELECTOR);
    if (form) {
      syncFormDirty(form);
    }
  };

  target.addEventListener("input", onControlEvent, { signal: controller.signal });
  target.addEventListener("change", onControlEvent, { signal: controller.signal });

  target.addEventListener(
    "reset",
    (event) => {
      const form = event.target;
      if (form instanceof HTMLFormElement && form.matches(DIRTY_FORM_SELECTOR)) {
        setTimeout(() => {
          resyncFormDependentWidgets(form);
          syncFormDirty(form);
        });
      }
    },
    { signal: controller.signal },
  );

  target.addEventListener(
    "click",
    (event) => {
      if (handledDiscardClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const discardBtn = rawTarget.closest("[data-ae-discard]");
      if (!discardBtn) {
        return;
      }
      const bar = discardBtn.closest<HTMLElement>(".ae-savebar");
      let form = discardBtn.closest<HTMLFormElement>(DIRTY_FORM_SELECTOR);
      if (!form && bar?.id) {
        const escaped = CSS.escape(bar.id);
        form = (bar.ownerDocument ?? document).querySelector<HTMLFormElement>(
          `form[data-ae-dirty-form="${escaped}"], form[data-ae-dirty="${escaped}"]`,
        );
      }
      if (!form) {
        return;
      }
      handledDiscardClicks.add(event);
      form.reset();
      setTimeout(() => {
        resyncFormDependentWidgets(form);
        const diff = syncFormDirty(form);
        form.dispatchEvent(new CustomEvent("ae:savebar-discard", { bubbles: true, detail: diff }));
      });
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundSaveBarRoots.delete(target);
    }
  };
}
