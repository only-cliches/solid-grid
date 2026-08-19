import {
  calculateDragRect,
  calculateResizeRect,
  resolveCandidate,
  validateCandidate,
  type CandidateOptions
} from "../src/interactions";

const options: CandidateOptions = {
  grid: { columns: 12, rows: 8 },
  items: [{ id: "other", x: 8, y: 0, w: 4, h: 8 }],
  itemId: "active",
  minW: 2,
  minH: 2,
  maxW: 10,
  maxH: 7
};
const start = { x: 0, y: 0, w: 4, h: 4 };

describe("drag candidates", () => {
  it("snaps movement while preserving dimensions", () => {
    expect(calculateDragRect(start, { x: 2.1, y: 3.9 }, 2)).toEqual({ x: 2, y: 4, w: 4, h: 4 });
  });

  it("preserves an unsnapped coordinate when that axis does not move", () => {
    expect(calculateDragRect({ x: 0, y: 3, w: 4, h: 2 }, { x: 2.1, y: 0 }, 2))
      .toEqual({ x: 2, y: 3, w: 4, h: 2 });
  });

  it("blocks boundaries and collisions", () => {
    expect(validateCandidate(calculateDragRect(start, { x: -1, y: 0 }, 1), options).reason).toBe("OUT_OF_BOUNDS");
    expect(validateCandidate(calculateDragRect(start, { x: 7, y: 0 }, 1), options).reason).toBe("COLLISION");
  });

  it("retains the last valid candidate when a proposal is blocked", () => {
    const lastValid = start;
    const blocked = calculateDragRect(start, { x: 7, y: 0 }, 1);
    expect(resolveCandidate(blocked, lastValid, options)).toEqual(lastValid);
  });
});

describe("resize candidates", () => {
  it.each([
    ["north", { x: 0, y: 1, w: 4, h: 3 }],
    ["south", { x: 0, y: 0, w: 4, h: 5 }],
    ["east", { x: 0, y: 0, w: 5, h: 4 }],
    ["west", { x: 1, y: 0, w: 3, h: 4 }],
    ["north-east", { x: 0, y: 1, w: 5, h: 3 }],
    ["north-west", { x: 1, y: 1, w: 3, h: 3 }],
    ["south-east", { x: 0, y: 0, w: 5, h: 5 }],
    ["south-west", { x: 1, y: 0, w: 3, h: 5 }]
  ] as const)("handles %s", (direction, expected) => {
    expect(calculateResizeRect(start, { x: 1, y: 1 }, direction, 1, options)).toEqual(expected);
  });

  it("preserves the opposite edge for north and west resizing", () => {
    const north = calculateResizeRect(start, { x: 0, y: 2 }, "north", 1, options);
    const west = calculateResizeRect(start, { x: 2, y: 0 }, "west", 1, options);
    expect(north.y + north.h).toBe(start.y + start.h);
    expect(west.x + west.w).toBe(start.x + start.w);
  });

  it("enforces minimum and maximum dimensions", () => {
    expect(calculateResizeRect(start, { x: -20, y: 0 }, "east", 1, options).w).toBe(2);
    expect(calculateResizeRect(start, { x: 20, y: 0 }, "east", 1, options).w).toBe(10);
    expect(calculateResizeRect(start, { x: 0, y: -20 }, "south", 1, options).h).toBe(2);
    expect(calculateResizeRect(start, { x: 0, y: 20 }, "south", 1, options).h).toBe(7);
  });

  it("preserves the unaffected edge of an unsnapped rectangle", () => {
    expect(calculateResizeRect({ x: 0, y: 3, w: 5, h: 2 }, { x: 1.1, y: 0 }, "east", 2, options))
      .toEqual({ x: 0, y: 3, w: 7, h: 2 });
  });
});
