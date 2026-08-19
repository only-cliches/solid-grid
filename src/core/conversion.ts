import type {
  GridLayout,
  GridPointerDelta,
  GridRect,
  GridSize,
  PercentRect
} from "./types";

export class LayoutConversionError extends Error {
  readonly code = "LOSSY_CONVERSION" as const;

  constructor(message: string) {
    super(message);
    this.name = "LayoutConversionError";
  }
}

export interface ConvertLayoutOptions {
  allowRounding?: boolean;
}

export function rectToPercent(rect: GridRect, grid: GridSize): PercentRect {
  return {
    left: (rect.x / grid.columns) * 100,
    top: (rect.y / grid.rows) * 100,
    width: (rect.w / grid.columns) * 100,
    height: (rect.h / grid.rows) * 100
  };
}

export function pointerDeltaToGrid(
  deltaX: number,
  deltaY: number,
  surfaceWidth: number,
  surfaceHeight: number,
  grid: GridSize
): GridPointerDelta {
  return {
    x: surfaceWidth > 0 ? (deltaX / surfaceWidth) * grid.columns : 0,
    y: surfaceHeight > 0 ? (deltaY / surfaceHeight) * grid.rows : 0
  };
}

function convertValue(
  value: number,
  sourceSize: number,
  targetSize: number,
  allowRounding: boolean
): number {
  const scaled = (value * targetSize) / sourceSize;
  if (allowRounding) {
    return Math.round(scaled);
  }

  if (!Number.isInteger(scaled)) {
    throw new LayoutConversionError(
      `Cannot convert value ${value} from ${sourceSize} to ${targetSize} without rounding.`
    );
  }

  return scaled;
}

export function convertLayout(
  layout: GridLayout,
  target: GridSize,
  options: ConvertLayoutOptions = {}
): GridLayout {
  const allowRounding = options.allowRounding ?? false;

  if (
    !Number.isInteger(layout.columns) ||
    !Number.isInteger(layout.rows) ||
    layout.columns <= 0 ||
    layout.rows <= 0
  ) {
    throw new LayoutConversionError("Source grid dimensions must be positive integers.");
  }

  if (
    !Number.isInteger(target.columns) ||
    !Number.isInteger(target.rows) ||
    target.columns <= 0 ||
    target.rows <= 0
  ) {
    throw new LayoutConversionError("Target grid dimensions must be positive integers.");
  }

  return {
    columns: target.columns,
    rows: target.rows,
    items: layout.items.map((item) => ({
      id: item.id,
      x: convertValue(item.x, layout.columns, target.columns, allowRounding),
      y: convertValue(item.y, layout.rows, target.rows, allowRounding),
      w: convertValue(item.w, layout.columns, target.columns, allowRounding),
      h: convertValue(item.h, layout.rows, target.rows, allowRounding)
    }))
  };
}

export const gridLayoutSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "Solid Grid Layout",
  type: "object",
  additionalProperties: false,
  required: ["columns", "rows", "items"],
  properties: {
    columns: { type: "integer", minimum: 1 },
    rows: { type: "integer", minimum: 1 },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "x", "y", "w", "h"],
        properties: {
          id: { type: "string", minLength: 1 },
          x: { type: "integer" },
          y: { type: "integer" },
          w: { type: "integer", minimum: 1 },
          h: { type: "integer", minimum: 1 }
        }
      }
    }
  }
} as const;
