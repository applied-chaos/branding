import { canJumpToWizardStep, resolveWizardStepState, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { announce } from "./liveRegion.js";

export interface AeWizardOptions {
  onStep?: (index: number) => void;
  onDone?: () => void;
}

export interface AeWizardHandle extends AeHandle<AeWizardOptions> {
  getIndex: () => number;
  go: (index: number, focus?: boolean) => void;
  next: () => boolean;
  back: () => void;
  reset: () => void;
}

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const activeWizards = new WeakMap<HTMLFormElement, AeWizardHandle>();

function fieldsOf(panel: HTMLElement): FormField[] {
  return Array.from(panel.querySelectorAll<FormField>("input, select, textarea")).filter(
    (field) => !field.disabled && field.type !== "hidden",
  );
}

function fieldHolder(field: FormField): HTMLElement {
  return field.closest<HTMLElement>(".ae-field, fieldset") ?? field.parentElement ?? field;
}

export function createWizard(form: HTMLFormElement, options: AeWizardOptions = {}): AeWizardHandle {
  activeWizards.get(form)?.destroy();

  let current: AeWizardOptions = { ...options };
  const controller = new AbortController();

  const steps = Array.from(form.querySelectorAll<HTMLElement>(".ae-wizard__step"));
  const panels = Array.from(form.querySelectorAll<HTMLElement>("[data-ae-wizard-step]"));
  const success = form.querySelector<HTMLElement>("[data-ae-wizard-success]");
  const backButton = form.querySelector<HTMLButtonElement>("[data-ae-wizard-back]");
  const nextButton = form.querySelector<HTMLButtonElement>("[data-ae-wizard-next]");
  const footer = form.querySelector<HTMLElement>(".ae-wizard__footer");
  const countEl = form.querySelector<HTMLElement>("[data-ae-wizard-count]");
  const defaultNextLabel = nextButton?.textContent ?? "Next";

  const state = {
    idx: 0,
    reached: 0,
    done: new Set<number>(),
    failed: new Set<number>(),
  };
  let errorUid = 0;

  const markField = (field: FormField, message: string) => {
    const box = fieldHolder(field);
    const existingErr = box.querySelector<HTMLElement>(":scope > [data-ae-err]");
    const controls: FormField[] =
      box.tagName === "FIELDSET"
        ? Array.from(box.querySelectorAll<FormField>("input, select, textarea"))
        : [field];

    if (!message) {
      if (controls.some((ctl) => !ctl.checkValidity())) {
        return;
      }
      for (const ctl of controls) {
        ctl.removeAttribute("aria-invalid");
        ctl.removeAttribute("aria-describedby");
      }
      existingErr?.remove();
      return;
    }

    const errEl =
      existingErr ??
      Object.assign(document.createElement("p"), {
        className: "ae-error",
        id: `ae-wz-err-${++errorUid}`,
      });
    errEl.dataset.aeErr = "";
    if (!existingErr) {
      box.append(errEl);
    }
    errEl.textContent = message;
    for (const ctl of controls) {
      ctl.setAttribute("aria-invalid", "true");
      ctl.setAttribute("aria-describedby", errEl.id);
    }
  };

  const getFieldMessage = (field: FormField): string =>
    field.validity.valueMissing || !field.dataset.error
      ? field.validationMessage
      : field.dataset.error;

  const validateCheckboxGroups = (panel: HTMLElement) => {
    for (const fieldset of panel.querySelectorAll<HTMLFieldSetElement>(
      "fieldset[data-ae-require-one]",
    )) {
      const boxes = Array.from(fieldset.querySelectorAll<HTMLInputElement>("input[type=checkbox]"));
      const firstBox = boxes[0];
      if (!firstBox) {
        continue;
      }
      firstBox.setCustomValidity(
        boxes.some((box) => box.checked)
          ? ""
          : fieldset.dataset.aeRequireOne || "Choose at least one",
      );
    }
  };

  const validatePanel = (panel: HTMLElement, focusFirst: boolean): boolean => {
    validateCheckboxGroups(panel);
    let firstInvalid: FormField | null = null;
    for (const field of fieldsOf(panel)) {
      const ok = field.checkValidity();
      markField(field, ok ? "" : getFieldMessage(field));
      if (!ok && !firstInvalid) {
        firstInvalid = field;
      }
    }
    if (firstInvalid && focusFirst) {
      firstInvalid.focus();
    }
    return !firstInvalid;
  };

  const labelFor = (field: FormField): string => {
    if (field.dataset.reviewLabel) {
      return field.dataset.reviewLabel;
    }
    const group = field.closest("fieldset");
    if (
      group &&
      (field.type === "radio" || field.type === "checkbox") &&
      group.querySelectorAll(`[name="${CSS.escape(field.name)}"]`).length > 1
    ) {
      return group.querySelector("legend")?.textContent?.trim() ?? field.name;
    }
    const explicit = field.id
      ? form.querySelector(`label[for="${CSS.escape(field.id)}"]`)?.textContent?.trim()
      : undefined;
    return explicit || field.closest("label")?.textContent?.trim() || field.name;
  };

  const summaryRows = (panel: HTMLElement): Array<[string, string]> => {
    const seen = new Set<string>();
    const out: Array<[string, string]> = [];
    for (const field of fieldsOf(panel)) {
      const key =
        field.type === "radio" || field.type === "checkbox"
          ? field.name || field.id
          : field.id || field.name;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);

      let value: string;
      if (
        field instanceof HTMLInputElement &&
        (field.type === "radio" || field.type === "checkbox")
      ) {
        const group = Array.from(
          panel.querySelectorAll<HTMLInputElement>(`[name="${CSS.escape(field.name)}"]`),
        ).filter((item) => item.type === field.type);
        const textOf = (input: HTMLInputElement): string => {
          const textNode = input
            .closest("label")
            ?.querySelector(".ae-radio__text, .ae-check__text, .ae-choice-card__title")
            ?.firstChild?.textContent;
          return (
            input.dataset.reviewValue ||
            textNode ||
            input.closest("label")?.textContent ||
            input.value
          ).trim();
        };
        const checked = group.filter((item) => item.checked);
        if (group.length === 1 && field.type === "checkbox") {
          out.push([field.dataset.reviewLabel || textOf(field), field.checked ? "Yes" : "No"]);
          continue;
        }
        value = checked.map(textOf).join(", ");
      } else if (field instanceof HTMLInputElement && field.type === "password") {
        value = field.value ? "Hidden" : "";
      } else if (field instanceof HTMLSelectElement) {
        value = Array.from(field.selectedOptions)
          .map((opt) => opt.textContent?.trim() ?? "")
          .join(", ");
      } else {
        const suffix =
          field.value && field.dataset.reviewSuffix ? ` ${field.dataset.reviewSuffix}` : "";
        value = `${field.value.trim()}${suffix}`;
      }
      out.push([labelFor(field), value]);
    }
    return out;
  };

  const buildSummary = () => {
    const host = form.querySelector<HTMLElement>("[data-ae-wizard-summary]");
    if (!host) {
      return;
    }
    host.replaceChildren();
    const titleLevel = Number(
      host
        .closest(".ae-wizard__panel")
        ?.querySelector(".ae-wizard__title")
        ?.tagName.match(/^H([1-6])$/)?.[1] ?? 3,
    );
    const headingTag = `h${Math.min(titleLevel + 1, 6)}`;
    panels.forEach((panel, index) => {
      if (panel.matches("[data-ae-wizard-review]")) {
        return;
      }
      const title =
        steps[index]?.querySelector(".ae-wizard__label")?.textContent?.trim() ??
        `Step ${index + 1}`;
      const section = document.createElement("section");
      section.className = "ae-wizard__group";
      const head = document.createElement("div");
      head.className = "ae-wizard__group-head";
      const heading = document.createElement(headingTag);
      heading.textContent = title;
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "ae-btn ae-btn--quiet ae-btn--sm";
      editBtn.textContent = "Edit";
      editBtn.dataset.aeWizardGoto = String(index);
      editBtn.setAttribute("aria-label", `Edit ${title.toLowerCase()}`);
      head.append(heading, editBtn);

      const dl = document.createElement("dl");
      for (const [label, val] of summaryRows(panel)) {
        const row = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = val || "Not set";
        if (!val) {
          dd.dataset.empty = "";
        }
        row.append(dt, dd);
        dl.append(row);
      }
      section.append(head, dl);
      host.append(section);
    });
  };

  const render = (focusTitle: boolean) => {
    const isLast = state.idx === panels.length - 1;
    panels.forEach((panel, index) => {
      panel.hidden = index !== state.idx;
    });

    steps.forEach((stepEl, index) => {
      const stepState = resolveWizardStepState(index, {
        currentIndex: state.idx,
        done: state.done,
        failed: state.failed,
      });
      stepEl.dataset.state = stepState;
      const tab = stepEl.querySelector<HTMLButtonElement>(".ae-wizard__tab");
      const markerIcon = stepEl.querySelector<HTMLElement>(".ae-wizard__marker > .ae-i");
      if (tab) {
        if (index === state.idx) {
          tab.setAttribute("aria-current", "step");
        } else {
          tab.removeAttribute("aria-current");
        }
        tab.disabled = index > state.reached;
      }
      if (markerIcon) {
        markerIcon.className = `ae-i ${stepState === "error" ? "ae-i-alert-circle" : "ae-i-check"}`;
      }
    });

    if (backButton) {
      backButton.hidden = state.idx === 0;
    }
    if (nextButton) {
      nextButton.textContent =
        isLast && nextButton.dataset.finalLabel ? nextButton.dataset.finalLabel : defaultNextLabel;
    }
    const currentStepLabel =
      steps[state.idx]?.querySelector(".ae-wizard__label")?.textContent?.trim() ?? "";
    if (countEl && panels.length > 0) {
      countEl.textContent = `Step ${state.idx + 1} of ${panels.length}${currentStepLabel ? `: ${currentStepLabel}` : ""}`;
    }

    const activePanel = panels[state.idx];
    if (activePanel?.matches("[data-ae-wizard-review]")) {
      buildSummary();
    }
    if (focusTitle) {
      activePanel?.querySelector<HTMLElement>(".ae-wizard__title")?.focus();
    }
    current.onStep?.(state.idx);
    form.dispatchEvent(
      new CustomEvent("ae-wizard:step", { bubbles: true, detail: { index: state.idx } }),
    );
  };

  const go = (index: number, focusTitle = true) => {
    if (panels.length === 0) {
      return;
    }
    state.idx = Math.max(0, Math.min(index, panels.length - 1));
    state.reached = Math.max(state.reached, state.idx);
    render(focusTitle);
  };

  const revalidateEarlierSteps = (): boolean => {
    for (let j = 0; j < panels.length - 1; j += 1) {
      if (!validatePanel(panels[j]!, false)) {
        state.failed.add(j);
        state.done.delete(j);
        go(j);
        validatePanel(panels[j]!, true);
        return false;
      }
    }
    return true;
  };

  const advance = (): boolean => {
    const i = state.idx;
    const panel = panels[i];
    if (!panel) {
      return false;
    }
    if (!validatePanel(panel, true)) {
      state.failed.add(i);
      render(false);
      announce("Please fix the errors on this step before continuing.", "assertive");
      return false;
    }
    state.failed.delete(i);
    state.done.add(i);

    if (i < panels.length - 1) {
      go(i + 1);
      return true;
    }

    if (!revalidateEarlierSteps()) {
      return false;
    }

    for (const p of panels) {
      p.hidden = true;
    }
    for (const stepEl of steps) {
      stepEl.dataset.state = "complete";
      const icon = stepEl.querySelector<HTMLElement>(".ae-wizard__marker > .ae-i");
      if (icon) {
        icon.className = "ae-i ae-i-check";
      }
    }
    if (success) {
      success.hidden = false;
      success.querySelector<HTMLElement>(".ae-wizard__title")?.focus();
    }
    if (footer) {
      footer.hidden = true;
    }
    announce("Wizard completed.", "polite");
    current.onDone?.();
    form.dispatchEvent(new CustomEvent("ae-wizard:done", { bubbles: true }));
    return true;
  };

  const jump = (targetIndex: number) => {
    if (
      !canJumpToWizardStep(targetIndex, { currentIndex: state.idx, reachedIndex: state.reached })
    ) {
      return;
    }
    if (targetIndex > state.idx) {
      const ok = validatePanel(panels[state.idx]!, true);
      if (ok) {
        state.failed.delete(state.idx);
        state.done.add(state.idx);
      } else {
        state.failed.add(state.idx);
        render(false);
        return;
      }
    }
    go(targetIndex);
  };

  const reset = () => {
    form.reset();
    for (const invalidField of form.querySelectorAll<FormField>("[aria-invalid]")) {
      markField(invalidField, "");
    }
    state.done.clear();
    state.failed.clear();
    state.reached = 0;
    if (success) {
      success.hidden = true;
    }
    if (footer) {
      footer.hidden = false;
    }
    go(0);
  };

  form.addEventListener(
    "click",
    (event) => {
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const tab = rawTarget.closest(".ae-wizard__tab");
      if (tab) {
        const stepEl = tab.closest<HTMLElement>(".ae-wizard__step");
        if (stepEl) {
          jump(steps.indexOf(stepEl));
        }
        return;
      }
      if (rawTarget.closest("[data-ae-wizard-next]")) {
        advance();
        return;
      }
      if (rawTarget.closest("[data-ae-wizard-back]")) {
        go(state.idx - 1);
        return;
      }
      const gotoBtn = rawTarget.closest<HTMLElement>("[data-ae-wizard-goto]");
      if (gotoBtn) {
        const target = Number(gotoBtn.dataset.aeWizardGoto);
        if (!Number.isNaN(target)) {
          go(target);
        }
        return;
      }
      if (rawTarget.closest("[data-ae-wizard-reset]")) {
        reset();
      }
    },
    { signal: controller.signal },
  );

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      if (!footer?.hidden) {
        advance();
      }
    },
    { signal: controller.signal },
  );

  const revalidate = (event: Event) => {
    const rawTarget = event.target;
    if (!(rawTarget instanceof Element)) {
      return;
    }
    const panel = rawTarget.closest<HTMLElement>("[data-ae-wizard-step]");
    if (!panel) {
      return;
    }
    validateCheckboxGroups(panel);
    const group = rawTarget.closest<HTMLElement>("fieldset[data-ae-require-one]");
    const field = (group ? group.querySelector<FormField>("input") : rawTarget) as FormField | null;
    if (field && field.getAttribute("aria-invalid") === "true") {
      markField(field, field.checkValidity() ? "" : getFieldMessage(field));
    }
    const index = panels.indexOf(panel);
    if (
      state.failed.has(index) &&
      !fieldsOf(panel).some((ctl) => ctl.getAttribute("aria-invalid") === "true")
    ) {
      state.failed.delete(index);
      render(false);
    }
  };

  form.addEventListener("input", revalidate, { signal: controller.signal });
  form.addEventListener("change", revalidate, { signal: controller.signal });

  if (success) {
    success.hidden = true;
  }
  go(0, false);

  const handle: AeWizardHandle = {
    getIndex: () => state.idx,
    go,
    next: advance,
    back: () => go(state.idx - 1),
    reset,
    update(nextOptions?: Partial<AeWizardOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      if (activeWizards.get(form) === handle) {
        activeWizards.delete(form);
      }
    },
  };

  activeWizards.set(form, handle);
  return handle;
}

export function initWizards(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeWizardHandle[] = [];
  for (const form of queryAllMatching<HTMLFormElement>(root, "form[data-ae-wizard]")) {
    if (!form.querySelector("[data-ae-wizard-step]") || !markInitialized(form, "wizard")) {
      continue;
    }
    handles.push(createWizard(form));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
