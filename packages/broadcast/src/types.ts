export const PIECE_NAMES = ["title", "schedule", "holding", "lower-third", "credits"] as const;

export type BroadcastPieceName = (typeof PIECE_NAMES)[number];

export interface BroadcastScheduleItem {
  start: string;
  title: string;
  subtitle?: string;
}

export interface BroadcastPerson {
  title: string;
  subtitle?: string;
}

export interface BroadcastCreditsGroup {
  role: string;
  names: string[];
}

export interface BroadcastEventData {
  event: {
    title: string;
    subtitle?: string;
    start?: string;
  };
  scheduleTitle?: string;
  schedule: BroadcastScheduleItem[];
  holding?: {
    message?: string;
  };
  people?: Record<string, BroadcastPerson>;
  credits?: {
    roll?: BroadcastCreditsGroup[];
    end?: string;
  };
}

export interface BroadcastLowerThird {
  ids: string[];
  title: string;
  subtitle: string;
  side: "left" | "right";
  shown: boolean;
}

export interface BroadcastLayout {
  title: { variant: "a" | "b" | "c"; countdown: boolean };
  schedule: { variant: "a" | "b"; clock: boolean; seconds: boolean; waves: boolean };
  holding: { variant: "a" | "b" | "c"; clock: boolean; seconds: boolean; next: boolean };
  "lower-third": { variant: "a" | "b" };
  credits: { variant: "a" | "b"; waves: boolean; speed: number };
}

export interface BroadcastReplicant<T> {
  value: T;
  on(event: "change", cb: (newValue: T, oldValue?: T) => void): void;
}

export interface BroadcastNodeCgLike {
  Replicant<T>(name: string): BroadcastReplicant<T>;
  listenFor(name: string, cb: (payload?: unknown) => void): void;
}

export interface BroadcastTvAdapter {
  waves(el: HTMLElement): (() => void) | void;
  lift(el: HTMLElement, offsetPx: number): void;
}

export interface BroadcastMountOptions {
  piece: BroadcastPieceName;
  stage: HTMLElement;
  nodecg: BroadcastNodeCgLike;
  assetBase?: string;
  tv?: BroadcastTvAdapter;
}

export interface BroadcastHandle {
  show(): void;
  hide(): void;
  render(): void;
  destroy(): void;
}
