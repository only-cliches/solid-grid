import type { GridRect } from "./types";

export const SNAP_LEVELS = {
  coarse: 8,
  standard: 4,
  fine: 2,
  precise: 1
} as const;

export function snapToGrid(value: number, step = 1): number {
  if (!Number.isFinite(value) || !Number.isFinite(step) || step <= 0) {
    return value;
  }

  return Math.floor(value / step + 0.5) * step;
}

export function snapRect(rect: GridRect, step = 1): GridRect {
  return {
    x: snapToGrid(rect.x, step),
    y: snapToGrid(rect.y, step),
    w: snapToGrid(rect.w, step),
    h: snapToGrid(rect.h, step)
  };
}
