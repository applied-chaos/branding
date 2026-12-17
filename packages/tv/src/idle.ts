export interface TvIdleOptions {
  sleep(): boolean | void;
  wake(event: KeyboardEvent): boolean | void;
}

export interface TvIdleController {
  arm(): void;
  sleep(): void;
  destroy(): void;
}

export function idle(
  ms: number,
  { sleep, wake }: TvIdleOptions,
  target: EventTarget = window,
): TvIdleController {
  let asleep = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const arm = (): void => {
    clearTimeout(timer);
    timer = setTimeout(go, ms);
  };

  const go = (): void => {
    if (sleep() === false) {
      arm();
    } else {
      clearTimeout(timer);
      asleep = true;
    }
  };

  const onKeydown = (rawEvent: Event): void => {
    const e = rawEvent as KeyboardEvent;
    if (asleep) {
      asleep = false;
      if (wake(e) !== false) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
    arm();
  };

  target.addEventListener("keydown", onKeydown, true);
  arm();

  return {
    arm,
    sleep: go,
    destroy(): void {
      clearTimeout(timer);
      target.removeEventListener("keydown", onKeydown, true);
    },
  };
}
