import { mountBroadcast } from "./runtime.js";
import {
  PIECE_NAMES,
  type BroadcastHandle,
  type BroadcastNodeCgLike,
  type BroadcastPieceName,
  type BroadcastTvAdapter,
} from "./types.js";

interface NodeCgGlobal {
  nodecg?: BroadcastNodeCgLike;
  NodeCG?: {
    waitForReplicants(...replicants: unknown[]): Promise<void>;
  };
  AETV?: BroadcastTvAdapter;
  AEBC?: {
    show(): void;
    hide(): void;
  };
}

const g = globalThis as unknown as NodeCgGlobal;

const scriptEl = document.currentScript as HTMLScriptElement | null;
const rootUrl = scriptEl?.src ? new URL("..", scriptEl.src) : new URL("../", window.location.href);
const assetBase = new URL("assets/", rootUrl).href;

let activeHandle: BroadcastHandle | null = null;

function isPieceName(value: string | undefined): value is BroadcastPieceName {
  return Boolean(value && (PIECE_NAMES as readonly string[]).includes(value));
}

function boot(): void {
  const pieceName = document.body.dataset.aeBc;
  const stage = document.querySelector<HTMLElement>(".ae-bc-stage");
  if (!isPieceName(pieceName) || !stage || !g.nodecg) {
    return;
  }

  const replicants = [
    g.nodecg.Replicant("event"),
    g.nodecg.Replicant("lowerThird"),
    g.nodecg.Replicant("rehearsal"),
    g.nodecg.Replicant("layout"),
  ];

  const start = (): void => {
    activeHandle = mountBroadcast({
      piece: pieceName,
      stage,
      nodecg: g.nodecg!,
      assetBase,
      tv: g.AETV,
    });
  };

  if (g.NodeCG?.waitForReplicants) {
    void g.NodeCG.waitForReplicants(...replicants).then(start);
  } else {
    start();
  }
}

const api = {
  show(): void {
    activeHandle?.show();
  },
  hide(): void {
    activeHandle?.hide();
  },
};

g.AEBC = api;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

export default api;
