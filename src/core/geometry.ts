import type { GridRect } from "./types";

export function isFiniteInteger(value: number): boolean {
  return Number.isFinite(value) && Number.isInteger(value);
}

export function isValidRect(rect: GridRect): boolean {
  return (
    isFiniteInteger(rect.x) &&
    isFiniteInteger(rect.y) &&
    isFiniteInteger(rect.w) &&
    isFiniteInteger(rect.h) &&
    rect.w > 0 &&
    rect.h > 0
  );
}

export function normalizeRect(rect: GridRect): GridRect {
  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    w: Math.round(rect.w),
    h: Math.round(rect.h)
  };
}

export function rectEquals(a: GridRect, b: GridRect): boolean {
  return a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
}

export function rectRight(rect: GridRect): number {
  return rect.x + rect.w;
}

export function rectBottom(rect: GridRect): number {
  return rect.y + rect.h;
}
