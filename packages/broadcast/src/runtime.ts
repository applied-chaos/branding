import { lift as defaultLift, waves as defaultWaves } from "@applied-entropy/tv";
import { BROADCAST_PIECES, formatTime } from "./pieces.js";
import type {
  BroadcastEventData,
  BroadcastHandle,
  BroadcastLayout,
  BroadcastLowerThird,
  BroadcastMountOptions,
} from "./types.js";

interface ObsWindowGlobal {
  obsstudio?: unknown;
}

export function mountBroadcast(options: BroadcastMountOptions): BroadcastHandle {
  const { piece: pieceName, stage, nodecg } = options;
  const tv = options.tv ?? { waves: defaultWaves, lift: defaultLift };
  const piece = BROADCAST_PIECES[pieceName];

  const baseHref = options.assetBase
    ? options.assetBase.endsWith("/")
      ? options.assetBase
      : `${options.assetBase}/`
    : "../assets/";
  const asset = (name: string): string => `${baseHref}${name}`;

  const eventRep = nodecg.Replicant<BroadcastEventData>("event");
  const lowerThirdRep = nodecg.Replicant<BroadcastLowerThird>("lowerThird");
  const rehearsalRep = nodecg.Replicant<string>("rehearsal");
  const layoutRep = nodecg.Replicant<BroadcastLayout>("layout");

  let opts: Record<string, unknown> = {};
  let variant = "a";
  let offsetMs = 0;
  let data: BroadcastEventData | null = eventRep.value ?? null;
  let rollRaf = 0;

  const flag = <T>(key: string, fallback: T): T => (opts[key] as T | undefined) ?? fallback;
  const now = (): Date => new Date(Date.now() + offsetMs);
  const redrawOnDataChange = pieceName !== "lower-third" && pieceName !== "credits";

  const backdrop = document.createElement("div");
  backdrop.style.display = "contents";
  const wavesEl = document.createElement("div");
  wavesEl.className = "ae-tv-waves";
  const contentEl = document.createElement("div");
  contentEl.className = "ae-bc-content";
  stage.append(backdrop, wavesEl, contentEl);

  const applyLayout = (layoutValue: BroadcastLayout | undefined): void => {
    opts = (layoutValue?.[pieceName] ?? {}) as unknown as Record<string, unknown>;
    const requestedVariant = String(opts.variant ?? "a");
    variant = piece.variants.includes(requestedVariant) ? requestedVariant : "a";
    stage.classList.toggle("ae-bc-stage--overlay", piece.bg({ variant }) === "overlay");
    backdrop.innerHTML = piece.backdrop?.({ variant }) ?? "";
    const liftPx = piece.waveLift({ variant, flag });
    wavesEl.style.display = liftPx === null ? "none" : "";
    if (liftPx !== null) {
      tv.lift(wavesEl, liftPx);
    }
  };

  const tick = (): void => {
    const current = now();
    stage.querySelectorAll<HTMLElement>("[data-ae-bc-clock]").forEach((el) => {
      el.innerHTML =
        formatTime(current) +
        (flag("seconds", false)
          ? `<small>${String(current.getSeconds()).padStart(2, "0")}</small>`
          : "");
    });
    const cd = stage.querySelector<HTMLElement>("[data-ae-bc-countdown]");
    if (!cd || !data?.event?.start) {
      return;
    }
    const left = Math.max(
      0,
      Math.ceil((new Date(data.event.start).getTime() - current.getTime()) / 1000),
    );
    const hours = Math.floor(left / 3600);
    const mins = Math.floor((left % 3600) / 60);
    const secs = String(left % 60).padStart(2, "0");
    cd.textContent = left
      ? hours
        ? `${hours}:${String(mins).padStart(2, "0")}:${secs}`
        : `${mins}:${secs}`
      : "";
    const label = stage.querySelector<HTMLElement>("[data-ae-bc-countdown-label]");
    if (label) {
      label.textContent = left ? "Starting in" : "Starting now";
    }
  };

  const render = (): void => {
    contentEl.innerHTML = data
      ? piece.html({
          variant,
          opts,
          now: now(),
          data,
          lowerThird: lowerThirdRep.value,
          asset,
        })
      : "";
    tick();
  };

  const roll = (): void => {
    cancelAnimationFrame(rollRaf);
    const el = stage.querySelector<HTMLElement>("[data-ae-bc-roll]");
    const end = stage.querySelector<HTMLElement>("[data-ae-bc-roll-end]");
    if (!el || !end) {
      return;
    }
    const speed = flag("speed", 60);
    let y = 0;
    let last = performance.now();
    const step = (ts: number): void => {
      const stop = end.offsetTop + (end.offsetHeight - 300) / 2 - 540;
      y = Math.min(stop, y + ((ts - last) / 1000) * speed);
      last = ts;
      el.style.transform = `translateY(${-y}px)`;
      if (y < stop) {
        rollRaf = requestAnimationFrame(step);
      }
    };
    rollRaf = requestAnimationFrame(step);
  };

  const show = (): void => {
    render();
    stage.classList.remove("ae-bc-in");
    void stage.offsetWidth;
    stage.classList.add("ae-bc-in");
    roll();
  };

  const hide = (): void => {
    stage.classList.remove("ae-bc-in");
    cancelAnimationFrame(rollRaf);
  };

  applyLayout(layoutRep.value);
  wavesEl.dataset.aeTvLift = String(piece.waveLift({ variant, flag }) ?? 0);
  const stopWaves = tv.waves(wavesEl);
  const tickTimer = setInterval(tick, 1000);

  layoutRep.on("change", (value, oldValue) => {
    if (!oldValue) {
      return;
    }
    applyLayout(value);
    if (stage.classList.contains("ae-bc-in")) {
      show();
    } else {
      render();
    }
  });

  eventRep.on("change", (value) => {
    data = value;
    if (redrawOnDataChange) {
      render();
    }
  });

  rehearsalRep.on("change", (value) => {
    offsetMs = value ? Date.parse(value) - Date.now() : 0;
    if (redrawOnDataChange) {
      render();
    }
  });

  if (pieceName === "lower-third") {
    lowerThirdRep.on("change", (value, oldValue) => {
      if (oldValue) {
        if (value.shown) {
          show();
        } else {
          hide();
        }
      }
    });
  }

  nodecg.listenFor("show", (name) => {
    if (name === pieceName) {
      show();
    }
  });
  nodecg.listenFor("hide", (name) => {
    if (name === pieceName) {
      hide();
    }
  });

  const onObsVisibility = (rawEvent: Event): void => {
    const detail = (rawEvent as CustomEvent<{ visible?: boolean }>).detail;
    if (detail?.visible) {
      show();
    } else {
      hide();
    }
  };

  const onKeydown = (e: KeyboardEvent): void => {
    if (e.code === "Space") {
      e.preventDefault();
      if (stage.classList.contains("ae-bc-in")) {
        hide();
      } else {
        show();
      }
    }
  };

  const isObs = Boolean((globalThis as ObsWindowGlobal).obsstudio);
  if (isObs) {
    window.addEventListener("obsSourceVisibleChanged", onObsVisibility);
  } else {
    window.addEventListener("keydown", onKeydown);
  }

  if (pieceName === "lower-third" && !lowerThirdRep.value?.shown) {
    render();
  } else {
    show();
  }

  return {
    show,
    hide,
    render,
    destroy(): void {
      clearInterval(tickTimer);
      cancelAnimationFrame(rollRaf);
      if (isObs) {
        window.removeEventListener("obsSourceVisibleChanged", onObsVisibility);
      } else {
        window.removeEventListener("keydown", onKeydown);
      }
      if (typeof stopWaves === "function") {
        stopWaves();
      }
      backdrop.remove();
      wavesEl.remove();
      contentEl.remove();
    },
  };
}
