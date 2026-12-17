export type AeRovingOrientation = "horizontal" | "vertical";

export interface AeRovingOptions {
  orientation?: AeRovingOrientation;
  loop?: boolean;
}

export function isRovingKey(key: string, orientation: AeRovingOrientation = "horizontal"): boolean {
  if (key === "Home" || key === "End") {
    return true;
  }
  return orientation === "vertical"
    ? key === "ArrowUp" || key === "ArrowDown"
    : key === "ArrowLeft" || key === "ArrowRight";
}

export function getNextRovingIndex(
  currentIndex: number,
  count: number,
  key: string,
  options: AeRovingOptions = {},
): number | null {
  if (count <= 0) {
    return null;
  }
  const { orientation = "horizontal", loop = true } = options;
  const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
  const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";

  if (key === "Home") {
    return 0;
  }
  if (key === "End") {
    return count - 1;
  }

  let delta: number;
  if (key === nextKey) {
    delta = 1;
  } else if (key === prevKey) {
    delta = -1;
  } else {
    return null;
  }

  const next = currentIndex + delta;
  if (loop) {
    return ((next % count) + count) % count;
  }
  return Math.max(0, Math.min(count - 1, next));
}
