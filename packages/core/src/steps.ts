import type { AeIconName } from "./icons.generated.js";

export const AE_STEP_STATES = ["complete", "current", "error", "upcoming"] as const;
export type AeStepState = (typeof AE_STEP_STATES)[number];

export interface AeWizardStepDescriptor {
  id: string;
  label: string;
  state?: AeStepState;
  icon?: AeIconName;
  disabled?: boolean;
  href?: string;
  to?: string | Record<string, unknown>;
}

export interface AeWizardGroupDescriptor {
  label?: string;
  steps: readonly AeWizardStepDescriptor[];
}

export interface AeWizardStepProgress {
  currentIndex: number;
  done: ReadonlySet<number>;
  failed: ReadonlySet<number>;
}

export interface AeWizardJumpProgress {
  currentIndex: number;
  reachedIndex: number;
}

const STEP_STATUS_PREFIX: Record<AeStepState, string> = {
  complete: "Complete",
  current: "Next",
  error: "Error",
  upcoming: "",
};

const WIZARD_STEP_STATUS_PREFIX: Record<AeStepState, string> = {
  complete: "Done",
  current: "",
  error: "Needs attention",
  upcoming: "",
};

export function getStepStatusPrefix(state: AeStepState = "upcoming"): string {
  return STEP_STATUS_PREFIX[state];
}

export function getWizardStepStatusPrefix(state: AeStepState = "upcoming"): string {
  return WIZARD_STEP_STATUS_PREFIX[state];
}

export function computeWizardStepNumbers(
  groups: readonly AeWizardGroupDescriptor[],
): Map<string, number> {
  const numbers = new Map<string, number>();
  let nextNumber = 1;
  for (const group of groups) {
    for (const step of group.steps) {
      if (!step.icon) {
        numbers.set(step.id, nextNumber);
        nextNumber += 1;
      }
    }
  }
  return numbers;
}

export function resolveWizardStepState(index: number, progress: AeWizardStepProgress): AeStepState {
  if (progress.failed.has(index) && index === progress.currentIndex) {
    return "error";
  }
  if (index === progress.currentIndex) {
    return "current";
  }
  if (progress.done.has(index)) {
    return "complete";
  }
  if (progress.failed.has(index)) {
    return "error";
  }
  return "upcoming";
}

export function canJumpToWizardStep(targetIndex: number, progress: AeWizardJumpProgress): boolean {
  return (
    targetIndex >= 0 &&
    targetIndex !== progress.currentIndex &&
    targetIndex <= progress.reachedIndex
  );
}
