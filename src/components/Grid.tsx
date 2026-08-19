import { createMemo, createSignal, onCleanup, type JSX } from "solid-js";
import { GridContext } from "./GridContext";
import type { GridInteractionEvent, GridProps } from "./types";
import type { GridRect } from "../core";

export function Grid(props: GridProps): JSX.Element {
  let surfaceElement: HTMLDivElement | undefined;
  const [selectedId, setSelectedId] = createSignal<string>();
  const layout = createMemo(() => ({
    columns: props.columns ?? props.layout.columns,
    rows: props.rows ?? props.layout.rows,
    items: props.layout.items
  }));
  const grid = createMemo(() => ({ columns: layout().columns, rows: layout().rows }));
  const snap = createMemo(() => Math.max(1, Math.floor(props.snap ?? 1)));
  const disabled = createMemo(() => props.disabled ?? false);

  const emitStart = (event: GridInteractionEvent): void => {
    if (event.type === "drag") {
      props.onDragStart?.(event);
    } else {
      props.onResizeStart?.(event);
    }
  };

  const emitMove = (event: GridInteractionEvent): void => {
    if (event.type === "drag") props.onDrag?.(event);
    else props.onResize?.(event);
  };

  const emitEnd = (event: GridInteractionEvent): void => {
    if (event.type === "drag") props.onDragEnd?.(event);
    else props.onResizeEnd?.(event);
  };

  const commit = (id: string, rect: GridRect): void => {
    const current = layout();
    const items = current.items.map((item) => (item.id === id ? { ...item, ...rect } : item));
    props.onChange?.({ ...current, items });
  };

  const context = {
    layout,
    grid,
    snap,
    disabled,
    getItem: (id: string) => layout().items.find((item) => item.id === id),
    getSurface: () => surfaceElement,
    isSelected: (id: string, selected?: boolean) => selected ?? selectedId() === id,
    select: (id: string) => {
      setSelectedId(id);
      props.onSelect?.(id);
    },
    commit,
    emitStart,
    emitMove,
    emitEnd
  };

  const rootStyle = (): JSX.CSSProperties => ({
    ...props.style,
    "--solid-snap-columns": String(grid().columns),
    "--solid-snap-rows": String(grid().rows)
  });

  onCleanup(() => {
    surfaceElement = undefined;
  });

  return (
    <GridContext.Provider value={context}>
      <div
        ref={surfaceElement}
        class={`solid-snap${props.showGrid ? " solid-snap--show-grid" : ""}${props.class ? ` ${props.class}` : ""}`}
        style={rootStyle()}
        data-solid-snap
      >
        {props.children}
      </div>
    </GridContext.Provider>
  );
}
