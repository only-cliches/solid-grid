import type { GridRect, GridSize } from "./types";
import { isFiniteInteger } from "./geometry";

export function isInsideBounds(rect: GridRect, grid: GridSize): boolean {
  return (
    isFiniteInteger(grid.columns) &&
    isFiniteInteger(grid.rows) &&
    grid.columns > 0 &&
    grid.rows > 0 &&
    isFiniteInteger(rect.x) &&
    isFiniteInteger(rect.y) &&
    isFiniteInteger(rect.w) &&
    isFiniteInteger(rect.h) &&
    rect.w > 0 &&
    rect.h > 0 &&
    rect.x >= 0 &&
    rect.y >= 0 &&
    rect.x + rect.w <= grid.columns &&
    rect.y + rect.h <= grid.rows
  );
}
