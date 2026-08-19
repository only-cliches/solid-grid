import type { GridItemData, GridRect, GridSize } from "../core";

export type ResizeDirection =
  | "north"
  | "south"
  | "east"
  | "west"
  | "north-east"
  | "north-west"
  | "south-east"
  | "south-west";

export type InteractionType = "drag" | "resize";

export interface InteractionConstraints {
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
}

export interface CandidateOptions extends InteractionConstraints {
  grid: GridSize;
  items: readonly GridItemData[];
  itemId: string;
}

export type CandidateFailure =
  | "INVALID_RECTANGLE"
  | "OUT_OF_BOUNDS"
  | "COLLISION"
  | "MIN_WIDTH"
  | "MIN_HEIGHT"
  | "MAX_WIDTH"
  | "MAX_HEIGHT";

export interface CandidateValidationResult {
  valid: boolean;
  reason?: CandidateFailure;
  collisions: GridItemData[];
}

export interface InteractionEvent {
  type: InteractionType;
  itemId: string;
  rect: GridRect;
  previousRect: GridRect;
  originalRect: GridRect;
  direction?: ResizeDirection;
}
