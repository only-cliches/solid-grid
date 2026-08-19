import { snapToGrid } from "../core/snap";
import type { GridPointerDelta, GridRect } from "../core";
import { validateCandidate } from "./validate";
import type { CandidateOptions, CandidateValidationResult } from "./types";

export function calculateDragRect(
  start: GridRect,
  delta: GridPointerDelta,
  snap = 1
): GridRect {
  return {
    // Snap the displacement, rather than the absolute coordinate. This lets a
    // layout retain valid geometry that was authored at a different density
    // when movement occurs on only one axis.
    x: start.x + snapToGrid(delta.x, snap),
    y: start.y + snapToGrid(delta.y, snap),
    w: start.w,
    h: start.h
  };
}

export function calculateValidatedDrag(
  start: GridRect,
  delta: GridPointerDelta,
  snap: number,
  options: CandidateOptions
): { rect: GridRect; validation: CandidateValidationResult } {
  const rect = calculateDragRect(start, delta, snap);
  return { rect, validation: validateCandidate(rect, options) };
}
