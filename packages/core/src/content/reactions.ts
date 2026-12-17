import type { AeIconName } from "../icons.generated.js";

export interface AeReactionState {
  pressed: boolean;
  count: number;
}

export interface AeReactionItem {
  id: string;
  label: string;
  count: number;
  pressed: boolean;
  icon?: AeIconName;
}

export function parseReactionCount(text: string | null | undefined): number {
  if (!text) {
    return 0;
  }
  const parsed = Number.parseInt(text.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return parsed;
}

export function toggleReactionState(state: AeReactionState): AeReactionState {
  const nextPressed = !state.pressed;
  const baseCount = Math.max(0, Math.floor(state.count));
  const nextCount = nextPressed ? baseCount + 1 : Math.max(0, baseCount - 1);
  return {
    pressed: nextPressed,
    count: nextCount,
  };
}

export function toggleReactionById(items: readonly AeReactionItem[], id: string): AeReactionItem[] {
  return items.map((item) => {
    if (item.id !== id) {
      return item;
    }
    const next = toggleReactionState(item);
    return {
      ...item,
      pressed: next.pressed,
      count: next.count,
    };
  });
}
