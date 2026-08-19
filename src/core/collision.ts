import type { GridItemData, GridRect } from "./types";

export function overlaps(a: GridRect, b: GridRect): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function findCollisions(
  rect: GridRect,
  items: readonly GridItemData[],
  ignoreId?: string
): GridItemData[] {
  return items.filter((item) => item.id !== ignoreId && overlaps(rect, item));
}

export function canPlace(
  rect: GridRect,
  items: readonly GridItemData[],
  ignoreId?: string
): boolean {
  return findCollisions(rect, items, ignoreId).length === 0;
}
