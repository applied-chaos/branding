import "@applied-entropy/styles/all.css";
import "@applied-entropy/tv/styles.css";
import { afterEach, describe, expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";
import eventFixture from "../event.json";
import "../src/applied-entropy-broadcast.css";
import {
  AE_BROADCAST_PREFIX,
  mountBroadcast,
  PIECE_NAMES,
  type BroadcastEventData,
  type BroadcastLayout,
  type BroadcastLowerThird,
  type BroadcastNodeCgLike,
  type BroadcastReplicant,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

function createMockNodeCg(overrides?: {
  layout?: Partial<BroadcastLayout>;
  lowerThird?: Partial<BroadcastLowerThird>;
  rehearsal?: string;
}): {
  nodecg: BroadcastNodeCgLike;
  emitMessage(name: string, payload?: unknown): void;
  setReplicant<T>(name: string, value: T): void;
} {
  const defaultLayout: BroadcastLayout = {
    title: { variant: "a", countdown: true },
    schedule: { variant: "a", clock: true, seconds: false, waves: true },
    holding: { variant: "a", clock: true, seconds: false, next: true },
    "lower-third": { variant: "a" },
    credits: { variant: "a", waves: true, speed: 60 },
    ...overrides?.layout,
  };

  const defaultLowerThird: BroadcastLowerThird = {
    ids: ["host"],
    title: "",
    subtitle: "",
    side: "left",
    shown: true,
    ...overrides?.lowerThird,
  };

  const store = new Map<
    string,
    { value: unknown; listeners: Array<(v: unknown, old?: unknown) => void> }
  >([
    ["event", { value: structuredClone(eventFixture) as BroadcastEventData, listeners: [] }],
    ["lowerThird", { value: defaultLowerThird, listeners: [] }],
    ["layout", { value: defaultLayout, listeners: [] }],
    ["rehearsal", { value: overrides?.rehearsal ?? "2026-12-19T13:10", listeners: [] }],
  ]);

  const messages = new Map<string, Array<(payload?: unknown) => void>>();

  const nodecg: BroadcastNodeCgLike = {
    Replicant<T>(name: string): BroadcastReplicant<T> {
      const entry = store.get(name)!;
      return {
        get value() {
          return entry.value as T;
        },
        set value(next: T) {
          const prev = entry.value;
          entry.value = next;
          entry.listeners.forEach((fn) => fn(next, prev));
        },
        on(event, cb) {
          if (event === "change") {
            entry.listeners.push(cb as (v: unknown, old?: unknown) => void);
            cb(entry.value as T, undefined);
          }
        },
      };
    },
    listenFor(name, cb) {
      const list = messages.get(name) ?? [];
      list.push(cb);
      messages.set(name, list);
    },
  };

  return {
    nodecg,
    emitMessage(name, payload) {
      messages.get(name)?.forEach((cb) => cb(payload));
    },
    setReplicant(name, value) {
      const entry = store.get(name)!;
      const prev = entry.value;
      entry.value = value;
      entry.listeners.forEach((fn) => fn(value, prev));
    },
  };
}

describe("@applied-entropy/broadcast runtime", () => {
  it("renders title, schedule, holding, lower-third, and credits on a 1920x1080 TV stage", () => {
    expect(AE_BROADCAST_PREFIX).toBe("ae-bc");
    expect(PIECE_NAMES).toEqual(["title", "schedule", "holding", "lower-third", "credits"]);

    for (const piece of PIECE_NAMES) {
      const fixture = mountFixture(`
        <div class="ae-tv-viewport" style="width: 640px; height: 360px;">
          <div class="ae-tv-stage ae-bc-stage" data-ae-tv-fit></div>
        </div>
      `);
      cleanups.push(fixture.cleanup);

      const stageEl = fixture.root.querySelector<HTMLElement>(".ae-bc-stage")!;
      const mock = createMockNodeCg();
      const handle = mountBroadcast({
        piece,
        stage: stageEl,
        nodecg: mock.nodecg,
        assetBase: "/assets/",
      });
      cleanups.push(() => handle.destroy());

      expect(stageEl.classList.contains("ae-bc-in")).toBe(true);
      expect(stageEl.querySelector(".ae-bc-content")?.innerHTML.length).toBeGreaterThan(20);

      if (piece === "title") {
        expect(stageEl.textContent).toContain("Winter LAN 2026");
        expect(stageEl.querySelector(".ae-tv-waves svg")).not.toBeNull();
      } else if (piece === "schedule") {
        expect(stageEl.querySelector(".ae-bc-row.is-now")?.textContent).toContain(
          "Blur tournament",
        );
      } else if (piece === "holding") {
        expect(stageEl.classList.contains("ae-bc-stage--overlay")).toBe(true);
        expect(stageEl.querySelector(".ae-bc-window--hole")).not.toBeNull();
        expect(stageEl.textContent).toContain("Up next at 14:00");
      } else if (piece === "lower-third") {
        expect(stageEl.classList.contains("ae-bc-stage--overlay")).toBe(true);
        expect(stageEl.textContent).toContain("Alex Morgan");
        expect(stageEl.textContent).toContain("Organiser, Applied Entropy");
      } else if (piece === "credits") {
        expect(stageEl.textContent).toContain("Thanks for watching");
        expect(stageEl.textContent).toContain("© Applied Entropy MMXXVI");
      }

      mock.emitMessage("hide", piece);
      expect(stageEl.classList.contains("ae-bc-in")).toBe(false);
      mock.emitMessage("show", piece);
      expect(stageEl.classList.contains("ae-bc-in")).toBe(true);
    }
  });
});
