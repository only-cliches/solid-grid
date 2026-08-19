import {
  canPlace,
  convertLayout,
  findCollisions,
  gridLayoutSchema,
  isInsideBounds,
  overlaps,
  pointerDeltaToGrid,
  rectToPercent,
  snapToGrid,
  validateLayout,
  LayoutConversionError,
  type GridItemData,
  type GridLayout
} from "../src/core";

const grid = { columns: 6, rows: 4 };
const item = (id: string, rect: Omit<GridItemData, "id">): GridItemData => ({ id, ...rect });

describe("rectangle collision engine", () => {
  it("detects full, partial, and contained overlap", () => {
    expect(overlaps({ x: 0, y: 0, w: 4, h: 4 }, { x: 1, y: 1, w: 1, h: 1 })).toBe(true);
    expect(overlaps({ x: 0, y: 0, w: 4, h: 4 }, { x: 3, y: 2, w: 3, h: 2 })).toBe(true);
    expect(overlaps({ x: 1, y: 1, w: 2, h: 2 }, { x: 0, y: 0, w: 4, h: 4 })).toBe(true);
  });

  it("allows every kind of edge and corner touching", () => {
    expect(overlaps({ x: 0, y: 0, w: 2, h: 2 }, { x: 2, y: 0, w: 2, h: 2 })).toBe(false);
    expect(overlaps({ x: 0, y: 0, w: 2, h: 2 }, { x: 0, y: 2, w: 2, h: 2 })).toBe(false);
    expect(overlaps({ x: 0, y: 0, w: 2, h: 2 }, { x: 2, y: 2, w: 2, h: 2 })).toBe(false);
  });

  it("finds and ignores collisions by ID", () => {
    const items = [item("a", { x: 0, y: 0, w: 2, h: 2 }), item("b", { x: 1, y: 1, w: 2, h: 2 })];
    expect(findCollisions({ x: 1, y: 1, w: 1, h: 1 }, items)).toHaveLength(2);
    expect(findCollisions({ x: 1, y: 1, w: 1, h: 1 }, items, "a").map(({ id }) => id)).toEqual(["b"]);
    expect(canPlace({ x: 3, y: 0, w: 2, h: 2 }, items, "a")).toBe(true);
  });
});

describe("bounds and snapping", () => {
  it("rejects invalid bounds and dimensions", () => {
    expect(isInsideBounds({ x: 0, y: 0, w: 6, h: 4 }, grid)).toBe(true);
    expect(isInsideBounds({ x: -1, y: 0, w: 1, h: 1 }, grid)).toBe(false);
    expect(isInsideBounds({ x: 0, y: -1, w: 1, h: 1 }, grid)).toBe(false);
    expect(isInsideBounds({ x: 5, y: 0, w: 2, h: 1 }, grid)).toBe(false);
    expect(isInsideBounds({ x: 0, y: 3, w: 1, h: 2 }, grid)).toBe(false);
    expect(isInsideBounds({ x: 0, y: 0, w: 0, h: 1 }, grid)).toBe(false);
    expect(isInsideBounds({ x: 0, y: 0, w: 1, h: 0 }, grid)).toBe(false);
  });

  it("snaps deterministically around half-step boundaries", () => {
    for (const step of [1, 2, 4, 8]) {
      expect(snapToGrid(0, step)).toBe(0);
      expect(snapToGrid(step * 0.49, step)).toBe(0);
      expect(snapToGrid(step * 0.5, step)).toBe(step);
      expect(snapToGrid(step * 1.49, step)).toBe(step);
      expect(snapToGrid(step * 1.5, step)).toBe(step * 2);
    }
  });
});

describe("conversion", () => {
  it("converts logical rectangles to percentages and pointer deltas", () => {
    expect(rectToPercent({ x: 1, y: 1, w: 2, h: 1 }, { columns: 6, rows: 4 })).toEqual({
      left: 16.666666666666664,
      top: 25,
      width: 33.33333333333333,
      height: 25
    });
    expect(pointerDeltaToGrid(160, 135, 960, 540, { columns: 48, rows: 32 })).toEqual({ x: 8, y: 8 });
  });

  it("supports lossless density conversions", () => {
    const layout: GridLayout = {
      columns: 6,
      rows: 4,
      items: [item("hero", { x: 2, y: 1, w: 2, h: 2 })]
    };
    expect(convertLayout(layout, { columns: 48, rows: 32 })).toEqual({
      columns: 48,
      rows: 32,
      items: [item("hero", { x: 16, y: 8, w: 16, h: 16 })]
    });
    expect(convertLayout({
      columns: 48,
      rows: 32,
      items: [item("hero", { x: 16, y: 8, w: 16, h: 16 })]
    }, { columns: 6, rows: 4 })).toEqual(layout);
  });

  it("rejects lossy conversions unless explicitly rounded", () => {
    const layout: GridLayout = { columns: 48, rows: 32, items: [item("a", { x: 1, y: 0, w: 8, h: 8 })] };
    expect(() => convertLayout(layout, { columns: 6, rows: 4 })).toThrow("without rounding");
    expect(convertLayout(layout, { columns: 6, rows: 4 }, { allowRounding: true }).items[0]).toEqual(
      item("a", { x: 0, y: 0, w: 1, h: 1 })
    );
  });

  it("rejects invalid source and target dimensions", () => {
    expect(() => convertLayout({ columns: 0, rows: 4, items: [] }, { columns: 6, rows: 4 })).toThrow(LayoutConversionError);
    expect(() => convertLayout({ columns: 6, rows: 4, items: [] }, { columns: 0, rows: 4 })).toThrow(LayoutConversionError);
  });

  it("exports an integer-only JSON schema", () => {
    expect(gridLayoutSchema.properties.columns.type).toBe("integer");
    expect(gridLayoutSchema.properties.items.items.properties.w.minimum).toBe(1);
  });
});

describe("layout validation", () => {
  it("reports each machine-readable item error", () => {
    const layout: GridLayout = {
      columns: 4,
      rows: 4,
      items: [
        item("duplicate", { x: 0, y: 0, w: 2, h: 2 }),
        item("duplicate", { x: 1, y: 1, w: 2, h: 2 }),
        item("bad-size", { x: 0, y: 0, w: 0, h: 1 }),
        item("outside", { x: 3, y: 3, w: 2, h: 2 }),
        { id: "bad-coordinate", x: 0.5, y: 0, w: 1, h: 1 }
      ]
    };
    const result = validateLayout(layout);
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(expect.arrayContaining([
      { code: "DUPLICATE_ID", itemId: "duplicate" },
      { code: "COLLISION", itemId: "duplicate", withItemId: "duplicate" },
      { code: "INVALID_SIZE", itemId: "bad-size" },
      { code: "OUT_OF_BOUNDS", itemId: "outside" },
      { code: "INVALID_COORDINATE", itemId: "bad-coordinate" }
    ]));
  });

  it("returns valid for a deterministic non-overlapping layout", () => {
    expect(validateLayout({
      columns: 6,
      rows: 4,
      items: [item("a", { x: 0, y: 0, w: 3, h: 4 }), item("b", { x: 3, y: 0, w: 3, h: 4 })]
    })).toEqual({ valid: true, errors: [] });
  });
});
