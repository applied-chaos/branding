import { AE_TV_PREFIX } from "@applied-entropy/tv";

export const AE_BROADCAST_PREFIX = "ae-bc" as const;
export const AE_BROADCAST_TV_LAYER = AE_TV_PREFIX;

export {
  BROADCAST_PIECES,
  escapeHtml,
  findRunningIndex,
  findUpNext,
  formatRomanYear,
  formatTime,
} from "./pieces.js";
export { mountBroadcast } from "./runtime.js";
export { PIECE_NAMES } from "./types.js";
export type {
  BroadcastCreditsGroup,
  BroadcastEventData,
  BroadcastHandle,
  BroadcastLayout,
  BroadcastLowerThird,
  BroadcastMountOptions,
  BroadcastNodeCgLike,
  BroadcastPerson,
  BroadcastPieceName,
  BroadcastReplicant,
  BroadcastScheduleItem,
  BroadcastTvAdapter,
} from "./types.js";
