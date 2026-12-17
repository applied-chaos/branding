import type { AeIconName } from "./icons.generated.js";
import { AE_TONES, type AeTone } from "./types.js";

export const AE_MODAL_SIZES = ["sm", "md", "lg", "xl"] as const;
export type AeModalSize = (typeof AE_MODAL_SIZES)[number];

export const AE_DRAWER_SIDES = ["right", "left"] as const;
export type AeDrawerSide = (typeof AE_DRAWER_SIDES)[number];

export const AE_DRAWER_SIZES = ["sm", "md", "lg"] as const;
export type AeDrawerSize = (typeof AE_DRAWER_SIZES)[number];

export const AE_TOAST_TONES = ["info", "success", "warning", "danger"] as const;
export type AeToastTone = (typeof AE_TOAST_TONES)[number];

export const AE_TOAST_ICONS: Readonly<Record<AeToastTone, AeIconName>> = {
  info: "info-circle",
  success: "circle-check",
  warning: "alert-triangle",
  danger: "alert-circle",
};

export const MAX_TOASTS = 4;
export const DEFAULT_TOAST_TIMEOUT = 5000;

export interface AeToastOptions {
  title: string;
  message?: string;
  tone?: AeToastTone;
  timeout?: number;
  icon?: AeIconName;
}

export interface AeToastItem {
  readonly id: number;
  readonly title: string;
  readonly message?: string;
  readonly tone: AeToastTone;
  readonly icon: AeIconName;
  readonly timeout: number;
}

export interface AeToastPushResult {
  readonly id: number;
  readonly item: AeToastItem;
  readonly dismiss: () => void;
}

export type AeToastListener = (items: readonly AeToastItem[]) => void;

export interface AeToastQueueOptions {
  max?: number;
  defaultTimeout?: number;
}

export interface AeToastQueue {
  readonly push: (options: AeToastOptions) => AeToastPushResult;
  readonly dismiss: (id: number) => boolean;
  readonly pause: (id: number) => void;
  readonly resume: (id: number) => void;
  readonly clear: () => void;
  readonly getItems: () => readonly AeToastItem[];
  readonly subscribe: (listener: AeToastListener) => () => void;
}

export function normalizeToastTone(tone?: string | null): AeToastTone {
  if (tone && (AE_TOAST_TONES as readonly string[]).includes(tone)) {
    return tone as AeToastTone;
  }
  return "info";
}

interface ToastTimerState {
  timer: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number | null;
  paused: boolean;
}

export function createToastQueue(options: AeToastQueueOptions = {}): AeToastQueue {
  const max = Math.max(1, options.max ?? MAX_TOASTS);
  const defaultTimeout = options.defaultTimeout ?? DEFAULT_TOAST_TIMEOUT;

  let seq = 0;
  let items: AeToastItem[] = [];
  const timers = new Map<number, ToastTimerState>();
  const listeners = new Set<AeToastListener>();

  const notify = (): void => {
    const snapshot = items;
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const clearTimer = (id: number): void => {
    const state = timers.get(id);
    if (state?.timer !== null && state?.timer !== undefined) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    timers.delete(id);
  };

  const armTimer = (id: number, duration: number): void => {
    if (duration <= 0) {
      return;
    }
    const existing = timers.get(id);
    if (existing?.timer !== null && existing?.timer !== undefined) {
      clearTimeout(existing.timer);
    }
    const state: ToastTimerState = {
      timer: setTimeout(() => {
        dismiss(id);
      }, duration),
      remaining: duration,
      startedAt: Date.now(),
      paused: false,
    };
    timers.set(id, state);
  };

  const dismiss = (id: number): boolean => {
    const index = items.findIndex((item) => item.id === id);
    if (index < 0) {
      return false;
    }
    clearTimer(id);
    items = [...items.slice(0, index), ...items.slice(index + 1)];
    notify();
    return true;
  };

  const push = (toastOptions: AeToastOptions): AeToastPushResult => {
    const id = ++seq;
    const tone = normalizeToastTone(toastOptions.tone);
    const timeout = toastOptions.timeout ?? defaultTimeout;
    const item: AeToastItem = {
      id,
      title: toastOptions.title,
      message: toastOptions.message,
      tone,
      icon: toastOptions.icon ?? AE_TOAST_ICONS[tone],
      timeout,
    };

    const next = [...items];
    while (next.length >= max) {
      const dropped = next.shift();
      if (dropped) {
        clearTimer(dropped.id);
      }
    }
    next.push(item);
    items = next;

    if (timeout > 0) {
      armTimer(id, timeout);
    }

    notify();
    return {
      id,
      item,
      dismiss: () => {
        dismiss(id);
      },
    };
  };

  const pause = (id: number): void => {
    const state = timers.get(id);
    if (!state || state.paused) {
      return;
    }
    if (state.timer !== null) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    if (state.startedAt !== null) {
      const elapsed = Date.now() - state.startedAt;
      state.remaining = Math.max(0, state.remaining - elapsed);
      state.startedAt = null;
    }
    state.paused = true;
  };

  const resume = (id: number): void => {
    const state = timers.get(id);
    if (!state || !state.paused) {
      return;
    }
    if (state.remaining <= 0) {
      dismiss(id);
      return;
    }
    armTimer(id, state.remaining);
  };

  const clear = (): void => {
    if (items.length === 0) {
      return;
    }
    for (const item of items) {
      clearTimer(item.id);
    }
    items = [];
    notify();
  };

  const subscribe = (listener: AeToastListener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    push,
    dismiss,
    pause,
    resume,
    clear,
    getItems: () => items,
    subscribe,
  };
}

export interface AeConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: AeTone;
  icon?: AeIconName;
  lightDismiss?: boolean;
}

export interface AeResolvedConfirmOptions {
  readonly title: string;
  readonly message: string | undefined;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly tone: AeTone;
  readonly icon: AeIconName | undefined;
  readonly lightDismiss: boolean;
}

const CONFIRM_DEFAULT_ICONS: Readonly<Record<AeTone, AeIconName | undefined>> = {
  neutral: undefined,
  info: "info-circle",
  success: "circle-check",
  warning: "alert-triangle",
  danger: "alert-triangle",
};

function normalizeTone(tone?: string | null): AeTone {
  if (tone && (AE_TONES as readonly string[]).includes(tone)) {
    return tone as AeTone;
  }
  return "info";
}

export function resolveConfirmOptions(options: AeConfirmOptions): AeResolvedConfirmOptions {
  const tone = normalizeTone(options.tone);
  return {
    title: options.title,
    message: options.message,
    confirmLabel: options.confirmLabel ?? "Confirm",
    cancelLabel: options.cancelLabel ?? "Cancel",
    tone,
    icon: options.icon ?? CONFIRM_DEFAULT_ICONS[tone],
    lightDismiss: options.lightDismiss ?? true,
  };
}

export interface AeConfirmRequest {
  readonly id: number;
  readonly options: AeResolvedConfirmOptions;
}

export type AeConfirmListener = (active: AeConfirmRequest | null) => void;

export interface AeConfirmQueue {
  readonly request: (options: AeConfirmOptions) => Promise<boolean>;
  readonly resolveCurrent: (confirmed: boolean) => void;
  readonly cancelAll: () => void;
  readonly getActive: () => AeConfirmRequest | null;
  readonly subscribe: (listener: AeConfirmListener) => () => void;
}

interface PendingConfirm {
  readonly request: AeConfirmRequest;
  readonly resolve: (value: boolean) => void;
}

export function createConfirmQueue(): AeConfirmQueue {
  let seq = 0;
  const pending: PendingConfirm[] = [];
  const listeners = new Set<AeConfirmListener>();

  const getActive = (): AeConfirmRequest | null => pending[0]?.request ?? null;

  const notify = (): void => {
    const active = getActive();
    for (const listener of listeners) {
      listener(active);
    }
  };

  const request = (options: AeConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      const entry: PendingConfirm = {
        request: {
          id: ++seq,
          options: resolveConfirmOptions(options),
        },
        resolve,
      };
      const wasEmpty = pending.length === 0;
      pending.push(entry);
      if (wasEmpty) {
        notify();
      }
    });
  };

  const resolveCurrent = (confirmed: boolean): void => {
    const current = pending.shift();
    if (!current) {
      return;
    }
    current.resolve(confirmed);
    notify();
  };

  const cancelAll = (): void => {
    if (pending.length === 0) {
      return;
    }
    const entries = pending.splice(0, pending.length);
    for (const entry of entries) {
      entry.resolve(false);
    }
    notify();
  };

  const subscribe = (listener: AeConfirmListener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    request,
    resolveCurrent,
    cancelAll,
    getActive,
    subscribe,
  };
}
