export interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GridItemData extends GridRect {
  id: string;
}

export interface GridLayout {
  columns: number;
  rows: number;
  items: GridItemData[];
}

export interface GridSize {
  columns: number;
  rows: number;
}

export type LayoutValidationError =
  | {
      code: "OUT_OF_BOUNDS";
      itemId: string;
    }
  | {
      code: "COLLISION";
      itemId: string;
      withItemId: string;
    }
  | {
      code: "INVALID_SIZE";
      itemId: string;
    }
  | {
      code: "INVALID_COORDINATE";
      itemId: string;
    }
  | {
      code: "DUPLICATE_ID";
      itemId: string;
    };

export interface LayoutValidationResult {
  valid: boolean;
  errors: LayoutValidationError[];
}

export interface PercentRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GridPointerDelta {
  x: number;
  y: number;
}
