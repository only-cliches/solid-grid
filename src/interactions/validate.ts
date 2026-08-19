import { isInsideBounds } from "../core/bounds";
import { findCollisions } from "../core/collision";
import { isValidRect } from "../core/geometry";
import type { GridRect } from "../core";
import type { CandidateOptions, CandidateValidationResult } from "./types";

export function validateCandidate(
  rect: GridRect,
  options: CandidateOptions
): CandidateValidationResult {
  const minW = Math.max(1, Math.ceil(options.minW ?? 1));
  const minH = Math.max(1, Math.ceil(options.minH ?? 1));
  const maxW = options.maxW === undefined ? Number.POSITIVE_INFINITY : Math.max(minW, Math.floor(options.maxW));
  const maxH = options.maxH === undefined ? Number.POSITIVE_INFINITY : Math.max(minH, Math.floor(options.maxH));

  if (!isValidRect(rect)) {
    return { valid: false, reason: "INVALID_RECTANGLE", collisions: [] };
  }
  if (rect.w < minW) {
    return { valid: false, reason: "MIN_WIDTH", collisions: [] };
  }
  if (rect.h < minH) {
    return { valid: false, reason: "MIN_HEIGHT", collisions: [] };
  }
  if (rect.w > maxW) {
    return { valid: false, reason: "MAX_WIDTH", collisions: [] };
  }
  if (rect.h > maxH) {
    return { valid: false, reason: "MAX_HEIGHT", collisions: [] };
  }
  if (!isInsideBounds(rect, options.grid)) {
    return { valid: false, reason: "OUT_OF_BOUNDS", collisions: [] };
  }

  const collisions = findCollisions(rect, options.items, options.itemId);
  if (collisions.length > 0) {
    return { valid: false, reason: "COLLISION", collisions };
  }

  return { valid: true, collisions: [] };
}

export function resolveCandidate(
  candidate: GridRect,
  lastValid: GridRect,
  options: CandidateOptions
): GridRect {
  return validateCandidate(candidate, options).valid ? candidate : lastValid;
}
