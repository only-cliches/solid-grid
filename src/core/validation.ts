import { isInsideBounds } from "./bounds";
import { findCollisions } from "./collision";
import { isFiniteInteger } from "./geometry";
import type { GridItemData, GridLayout, LayoutValidationResult } from "./types";

const LAYOUT_ERROR_ID = "__layout__";

function hasValidCoordinates(item: GridItemData): boolean {
  return isFiniteInteger(item.x) && isFiniteInteger(item.y);
}

function hasValidSize(item: GridItemData): boolean {
  return isFiniteInteger(item.w) && isFiniteInteger(item.h) && item.w > 0 && item.h > 0;
}

export function validateLayout(layout: GridLayout): LayoutValidationResult {
  const errors: LayoutValidationResult["errors"] = [];
  const seenIds = new Set<string>();
  const gridIsValid =
    isFiniteInteger(layout.columns) &&
    isFiniteInteger(layout.rows) &&
    layout.columns > 0 &&
    layout.rows > 0;

  if (!gridIsValid) {
    errors.push({ code: "INVALID_COORDINATE", itemId: LAYOUT_ERROR_ID });
  }

  for (const item of layout.items) {
    if (seenIds.has(item.id)) {
      errors.push({ code: "DUPLICATE_ID", itemId: item.id });
    } else {
      seenIds.add(item.id);
    }

    if (!hasValidCoordinates(item)) {
      errors.push({ code: "INVALID_COORDINATE", itemId: item.id });
    }

    if (!hasValidSize(item)) {
      errors.push({ code: "INVALID_SIZE", itemId: item.id });
    }

    if (gridIsValid && hasValidCoordinates(item) && hasValidSize(item)) {
      if (!isInsideBounds(item, layout)) {
        errors.push({ code: "OUT_OF_BOUNDS", itemId: item.id });
      }
    }
  }

  for (let index = 0; index < layout.items.length; index += 1) {
    const item = layout.items[index];
    if (!hasValidCoordinates(item) || !hasValidSize(item)) {
      continue;
    }

    for (const collision of findCollisions(item, layout.items.slice(index + 1))) {
      errors.push({
        code: "COLLISION",
        itemId: item.id,
        withItemId: collision.id
      });
    }
  }

  return { valid: errors.length === 0, errors };
}
