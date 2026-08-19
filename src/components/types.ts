import type { JSX } from "solid-js";
import type { GridItemData, GridLayout, GridRect } from "../core";
import type {
  InteractionEvent,
  InteractionConstraints,
  ResizeDirection
} from "../interactions";

export interface GridInteractionEvent extends InteractionEvent {}

export interface GridProps {
  layout: GridLayout;
  columns?: number;
  rows?: number;
  snap?: number;
  showGrid?: boolean;
  disabled?: boolean;
  collision?: "block";
  children: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
  onChange?: (layout: GridLayout) => void;
  onSelect?: (id: string) => void;
  onDragStart?: (event: GridInteractionEvent) => void;
  onDrag?: (event: GridInteractionEvent) => void;
  onDragEnd?: (event: GridInteractionEvent) => void;
  onResizeStart?: (event: GridInteractionEvent) => void;
  onResize?: (event: GridInteractionEvent) => void;
  onResizeEnd?: (event: GridInteractionEvent) => void;
}

export interface GridItemProps extends InteractionConstraints {
  id: string;
  draggable?: boolean;
  resizable?: boolean;
  locked?: boolean;
  disabled?: boolean;
  selected?: boolean;
  /** Static content for the item. `render` takes precedence when both are provided. */
  children?: JSX.Element;
  /** Render item content from its stable layout ID. */
  render?: (id: string) => JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
  ariaLabel?: string;
  onKeyDown?: (event: KeyboardEvent) => void;
}

export interface GridContextValue {
  layout: () => GridLayout;
  grid: () => { columns: number; rows: number };
  snap: () => number;
  disabled: () => boolean;
  getItem: (id: string) => GridItemData | undefined;
  getSurface: () => HTMLDivElement | undefined;
  isSelected: (id: string, selected?: boolean) => boolean;
  select: (id: string) => void;
  commit: (id: string, rect: GridRect) => void;
  emitStart: (event: GridInteractionEvent) => void;
  emitMove: (event: GridInteractionEvent) => void;
  emitEnd: (event: GridInteractionEvent) => void;
}

export type ResizeHandleDirection = ResizeDirection;
