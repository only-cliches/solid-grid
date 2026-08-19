import { createContext, useContext } from "solid-js";
import type { GridContextValue } from "./types";

export const GridContext = createContext<GridContextValue>();

export function useGridContext(): GridContextValue {
  const context = useContext(GridContext);
  if (!context) {
    throw new Error("GridItem must be rendered inside a Grid component.");
  }
  return context;
}
