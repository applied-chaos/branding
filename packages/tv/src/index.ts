import { attachKeyboard, focus, isBack, navigate } from "./focus.js";
import { idle } from "./idle.js";
import { stage, TV_STAGE_HEIGHT, TV_STAGE_WIDTH } from "./stage.js";
import { art, hints, startClock, toast } from "./ui.js";
import { lift, waves } from "./waves.js";

export const AE_TV_PREFIX = "ae-tv" as const;

export type { TvBackKeyEvent, TvDirection, TvFocusController } from "./focus.js";
export type { TvIdleController, TvIdleOptions } from "./idle.js";
export type { TvHintItem } from "./ui.js";
export {
  art,
  attachKeyboard,
  focus,
  hints,
  idle,
  isBack,
  lift,
  navigate,
  stage,
  startClock,
  toast,
  TV_STAGE_HEIGHT,
  TV_STAGE_WIDTH,
  waves,
};

export interface TvRuntimeHandle {
  destroy(): void;
}

export interface InitTvOptions {
  /** Bind document keydown remote navigation; defaults to true when focusables exist. */
  keyboard?: boolean;
}

export function initTv(root: ParentNode = document, options: InitTvOptions = {}): TvRuntimeHandle {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-ae-tv-fit]").forEach((el) => {
    cleanups.push(stage(el));
  });
  root.querySelectorAll<HTMLElement>("[data-ae-tv-waves]").forEach((el) => {
    cleanups.push(waves(el));
  });
  cleanups.push(startClock(root));

  const useKeyboard = options.keyboard ?? true;
  if (useKeyboard) {
    focus.setScope(root);
    cleanups.push(attachKeyboard(document));
    focus.refresh();
  }

  return {
    destroy(): void {
      while (cleanups.length > 0) {
        cleanups.pop()?.();
      }
      if (useKeyboard) {
        focus.reset();
      }
    },
  };
}

export const AETV = {
  stage,
  waves,
  lift,
  focus,
  idle,
  isBack,
  toast,
  hints,
  art,
  init: initTv,
} as const;
