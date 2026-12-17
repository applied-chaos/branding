import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AE_TOAST_ICONS,
  DEFAULT_TOAST_TIMEOUT,
  MAX_TOASTS,
  createConfirmQueue,
  createToastQueue,
  normalizeToastTone,
  resolveConfirmOptions,
} from "../src/index.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("@applied-entropy/core toast queue", () => {
  it("normalises toast tones and maps icons", () => {
    expect(normalizeToastTone("success")).toBe("success");
    expect(normalizeToastTone("danger")).toBe("danger");
    expect(normalizeToastTone("unknown")).toBe("info");
    expect(normalizeToastTone(undefined)).toBe("info");
    expect(AE_TOAST_ICONS.warning).toBe("alert-triangle");
    expect(MAX_TOASTS).toBe(4);
    expect(DEFAULT_TOAST_TIMEOUT).toBe(5000);
  });

  it("caps active toasts at MAX_TOASTS by dropping the oldest", () => {
    const queue = createToastQueue({ defaultTimeout: 0 });
    for (let i = 1; i <= 6; i += 1) {
      queue.push({ title: `Toast ${i}`, tone: "info" });
    }

    expect(queue.getItems().map((item) => item.title)).toEqual([
      "Toast 3",
      "Toast 4",
      "Toast 5",
      "Toast 6",
    ]);
  });

  it("auto-dismisses after timeout and pauses/resumes remaining duration", () => {
    vi.useFakeTimers();
    const queue = createToastQueue();
    const entry = queue.push({ title: "Saved", tone: "success", timeout: 1000 });
    const persistent = queue.push({ title: "Pinned", tone: "info", timeout: 0 });

    vi.advanceTimersByTime(400);
    queue.pause(entry.id);
    vi.advanceTimersByTime(2000);
    // Still alive while paused.
    expect(queue.getItems().map((item) => item.id)).toEqual([entry.id, persistent.id]);

    queue.resume(entry.id);
    vi.advanceTimersByTime(500);
    expect(queue.getItems().map((item) => item.id)).toEqual([entry.id, persistent.id]);

    vi.advanceTimersByTime(150);
    expect(queue.getItems().map((item) => item.id)).toEqual([persistent.id]);

    persistent.dismiss();
    expect(queue.getItems()).toEqual([]);
  });

  it("notifies subscribers on change and cleans up on unsubscribe", () => {
    const snapshots: number[] = [];
    const queue = createToastQueue({ defaultTimeout: 0 });
    const unsub = queue.subscribe((items) => {
      snapshots.push(items.length);
    });

    const first = queue.push({ title: "One" });
    queue.push({ title: "Two" });
    queue.dismiss(first.id);
    unsub();
    queue.clear();

    expect(snapshots).toEqual([1, 2, 1]);
  });
});

describe("@applied-entropy/core confirm queue", () => {
  it("resolves default confirm options and tone icons", () => {
    expect(resolveConfirmOptions({ title: "Restart node?" })).toEqual({
      title: "Restart node?",
      message: undefined,
      confirmLabel: "Confirm",
      cancelLabel: "Cancel",
      tone: "info",
      icon: "info-circle",
      lightDismiss: true,
    });

    expect(
      resolveConfirmOptions({
        title: "Delete cluster?",
        message: "This removes 3 nodes.",
        confirmLabel: "Delete",
        cancelLabel: "Keep",
        tone: "danger",
      }),
    ).toEqual({
      title: "Delete cluster?",
      message: "This removes 3 nodes.",
      confirmLabel: "Delete",
      cancelLabel: "Keep",
      tone: "danger",
      icon: "alert-triangle",
      lightDismiss: true,
    });
  });

  it("queues concurrent confirm requests sequentially and resolves booleans", async () => {
    const queue = createConfirmQueue();
    const seen: Array<string | null> = [];
    queue.subscribe((active) => {
      seen.push(active?.options.title ?? null);
    });

    const firstPromise = queue.request({ title: "First?" });
    const secondPromise = queue.request({ title: "Second?", tone: "danger" });

    expect(queue.getActive()?.options.title).toBe("First?");
    queue.resolveCurrent(true);
    await expect(firstPromise).resolves.toBe(true);

    expect(queue.getActive()?.options.title).toBe("Second?");
    queue.resolveCurrent(false);
    await expect(secondPromise).resolves.toBe(false);

    expect(queue.getActive()).toBeNull();
    expect(seen).toEqual(["First?", "Second?", null]);
  });

  it("resolves all pending confirm requests to false on cancelAll", async () => {
    const queue = createConfirmQueue();
    const p1 = queue.request({ title: "One?" });
    const p2 = queue.request({ title: "Two?" });

    queue.cancelAll();
    await expect(p1).resolves.toBe(false);
    await expect(p2).resolves.toBe(false);
    expect(queue.getActive()).toBeNull();
  });
});
