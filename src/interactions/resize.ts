import { snapToGrid } from "../core/snap";
import type { GridPointerDelta, GridRect } from "../core";
import { validateCandidate } from "./validate";
import type {
  CandidateOptions,
  CandidateValidationResult,
  InteractionConstraints,
  ResizeDirection
} from "./types";

function limits(constraints: InteractionConstraints): {
  minW: number;
  minH: number;
  maxW: number;
  maxH: number;
} {
  const minW = Math.max(1, Math.ceil(constraints.minW ?? 1));
  const minH = Math.max(1, Math.ceil(constraints.minH ?? 1));
  return {
    minW,
    minH,
    maxW: Math.max(minW, Math.floor(constraints.maxW ?? Number.POSITIVE_INFINITY)),
    maxH: Math.max(minH, Math.floor(constraints.maxH ?? Number.POSITIVE_INFINITY))
  };
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

export function calculateResizeRect(
  start: GridRect,
  delta: GridPointerDelta,
  direction: ResizeDirection,
  snap = 1,
  constraints: InteractionConstraints = {}
): GridRect {
  if (!direction) return start;
  const { minW, minH, maxW, maxH } = limits(constraints);
  const movesWest = direction.includes("west");
  const movesEast = direction.includes("east");
  const movesNorth = direction.includes("north");
  const movesSouth = direction.includes("south");

  const startRight = start.x + start.w;
  const startBottom = start.y + start.h;
  let left = start.x;
  let right = startRight;
  let top = start.y;
  let bottom = startBottom;

  if (movesWest) {
    left = start.x + snapToGrid(delta.x, snap);
  } else if (movesEast) {
    right = startRight + snapToGrid(delta.x, snap);
  }

  if (movesNorth) {
    top = start.y + snapToGrid(delta.y, snap);
  } else if (movesSouth) {
    bottom = startBottom + snapToGrid(delta.y, snap);
  }

  if (movesWest || movesEast) {
    const width = clamp(right - left, minW, maxW);
    if (movesWest) left = right - width;
    else right = left + width;
  }

  if (movesNorth || movesSouth) {
    const height = clamp(bottom - top, minH, maxH);
    if (movesNorth) top = bottom - height;
    else bottom = top + height;
  }

  return {
    x: left,
    y: top,
    w: right - left,
    h: bottom - top
  };
}

export function calculateValidatedResize(
  start: GridRect,
  delta: GridPointerDelta,
  direction: ResizeDirection,
  snap: number,
  constraints: InteractionConstraints,
  options: CandidateOptions
): { rect: GridRect; validation: CandidateValidationResult } {
  const rect = calculateResizeRect(start, delta, direction, snap, constraints);
  return { rect, validation: validateCandidate(rect, options) };
}
