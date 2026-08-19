import interact from "interactjs";
import type { DragEvent, ResizeEvent } from "@interactjs/types";
import {
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  Show,
  type JSX
} from "solid-js";
import { pointerDeltaToGrid, rectToPercent, type GridRect } from "../core";
import {
  calculateDragRect,
  calculateResizeRect,
  validateCandidate,
  type ResizeDirection
} from "../interactions";
import { ResizeHandles } from "./ResizeHandles";
import { useGridContext } from "./GridContext";
import type { GridInteractionEvent, GridItemProps } from "./types";

interface InteractionSession {
  type: "drag" | "resize";
  original: GridRect;
  lastValid: GridRect;
  pixelDeltaX: number;
  pixelDeltaY: number;
  direction?: ResizeDirection;
}

function sameRect(left: GridRect, right: GridRect): boolean {
  return left.x === right.x && left.y === right.y && left.w === right.w && left.h === right.h;
}

function directionFromEdges(edges: ResizeEvent["edges"]): ResizeDirection | undefined {
  if (!edges) return undefined;
  const vertical = edges.top ? "north" : edges.bottom ? "south" : "";
  const horizontal = edges.left ? "west" : edges.right ? "east" : "";
  if (!vertical && !horizontal) return undefined;
  if (vertical && horizontal) return `${vertical}-${horizontal}` as ResizeDirection;
  return (vertical || horizontal) as ResizeDirection;
}

export function GridItem(props: GridItemProps): JSX.Element {
  const context = useGridContext();
  let element: HTMLDivElement | undefined;
  const [preview, setPreview] = createSignal<GridRect>();
  let session: InteractionSession | undefined;
  let interactable: ReturnType<typeof interact> | undefined;

  const item = createMemo(() => context.getItem(props.id));
  const content = createMemo(() => props.render?.(props.id) ?? props.children);
  const displayedRect = createMemo(() => preview() ?? item());
  const itemStyle = createMemo<JSX.CSSProperties>(() => {
    const rect = displayedRect();
    if (!rect) return {};
    const percent = rectToPercent(rect, context.grid());
    return {
      ...props.style,
      left: `${percent.left}%`,
      top: `${percent.top}%`,
      width: `${percent.width}%`,
      height: `${percent.height}%`
    };
  });
  const isDisabled = () => context.disabled() || props.disabled || props.locked;
  const canDrag = () => !isDisabled() && props.draggable !== false;
  const canResize = () => !isDisabled() && props.resizable !== false;

  const eventFor = (type: "drag" | "resize", rect: GridRect, direction?: ResizeDirection): GridInteractionEvent => ({
    type,
    itemId: props.id,
    rect,
    previousRect: session?.lastValid ?? rect,
    originalRect: session?.original ?? rect,
    direction
  });

  const options = () => ({
    grid: context.grid(),
    items: context.layout().items,
    itemId: props.id,
    minW: props.minW,
    minH: props.minH,
    maxW: props.maxW,
    maxH: props.maxH
  });

  const begin = (type: "drag" | "resize", direction?: ResizeDirection): void => {
    const current = item();
    if (!current || isDisabled() || (type === "drag" ? !canDrag() : !canResize())) return;
    if (type === "resize" && !direction) return;
    session = {
      type,
      original: { x: current.x, y: current.y, w: current.w, h: current.h },
      lastValid: { x: current.x, y: current.y, w: current.w, h: current.h },
      pixelDeltaX: 0,
      pixelDeltaY: 0,
      direction
    };
    setPreview(session.original);
    context.emitStart(eventFor(type, session.original, direction));
  };

  const move = (event: DragEvent | ResizeEvent): void => {
    if (!session || !element) return;
    const surface = context.getSurface();
    const surfaceRect = surface?.getBoundingClientRect();
    if (!surfaceRect || surfaceRect.width <= 0 || surfaceRect.height <= 0) return;

    if (session.type === "drag") {
      session.pixelDeltaX += event.dx ?? 0;
      session.pixelDeltaY += event.dy ?? 0;
    } else {
      const resizeEvent = event as ResizeEvent;
      const deltaRect = resizeEvent.deltaRect;
      if (!deltaRect) return;
      if (session.direction?.includes("west")) session.pixelDeltaX += deltaRect.left;
      if (session.direction?.includes("east")) session.pixelDeltaX += deltaRect.right;
      if (session.direction?.includes("north")) session.pixelDeltaY += deltaRect.top;
      if (session.direction?.includes("south")) session.pixelDeltaY += deltaRect.bottom;
    }

    const delta = pointerDeltaToGrid(
      session.pixelDeltaX,
      session.pixelDeltaY,
      surfaceRect.width,
      surfaceRect.height,
      context.grid()
    );
    const candidate = session.type === "drag"
      ? calculateDragRect(session.original, delta, context.snap())
      : calculateResizeRect(
          session.original,
          delta,
          session.direction as ResizeDirection,
          context.snap(),
          props
        );
    const validation = validateCandidate(candidate, options());
    if (validation.valid) {
      const previous = session.lastValid;
      session.lastValid = candidate;
      setPreview(candidate);
      context.emitMove({ ...eventFor(session.type, candidate, session.direction), previousRect: previous });
    }
  };

  const end = (): void => {
    if (!session) return;
    const completed = session;
    const event = eventFor(completed.type, completed.lastValid, completed.direction);
    if (!sameRect(completed.lastValid, completed.original)) {
      context.commit(props.id, completed.lastValid);
    }
    context.emitEnd(event);
    setPreview(undefined);
    session = undefined;
  };

  const moveByKeyboard = (event: KeyboardEvent): void => {
    if (isDisabled() || !canDrag()) return;
    const direction: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1]
    };
    const offset = direction[event.key];
    if (!offset) return;
    event.preventDefault();
    const current = item();
    if (!current) return;
    const multiplier = event.shiftKey ? 4 : 1;
    const delta = { x: offset[0] * context.snap() * multiplier, y: offset[1] * context.snap() * multiplier };
    const candidate = calculateDragRect(current, delta, context.snap());
    if (!validateCandidate(candidate, options()).valid) return;
    const interaction = eventFor("drag", candidate);
    const keyboardInteraction = { ...interaction, previousRect: current, originalRect: current };
    context.emitStart(keyboardInteraction);
    context.emitMove(keyboardInteraction);
    context.commit(props.id, candidate);
    context.emitEnd(keyboardInteraction);
  };

  onMount(() => {
    if (!element) return;
    interactable = interact(element)
      .draggable({
        enabled: true,
        onstart: () => begin("drag"),
        onmove: move,
        onend: end
      })
      .resizable({
        enabled: true,
        edges: {
          top: '[data-solid-grid-edge~="top"]',
          bottom: '[data-solid-grid-edge~="bottom"]',
          left: '[data-solid-grid-edge~="left"]',
          right: '[data-solid-grid-edge~="right"]'
        },
        onstart: (event) => begin("resize", directionFromEdges(event.edges)),
        onmove: move,
        onend: end
      });
  });

  onCleanup(() => {
    interactable?.unset();
  });

  return (
    <Show when={displayedRect()}>
      <div
        ref={element}
        class={`solid-grid__item${context.isSelected(props.id, props.selected) ? " solid-grid__item--selected" : ""}${props.class ? ` ${props.class}` : ""}`}
        style={itemStyle()}
        role="group"
        aria-label={props.ariaLabel}
        tabIndex={0}
        data-solid-grid-item={props.id}
        onClick={() => context.select(props.id)}
        onKeyDown={(event) => {
          moveByKeyboard(event);
          props.onKeyDown?.(event);
        }}
      >
        <div class="solid-grid__content">{content()}</div>
        <Show when={canResize()}>
          <ResizeHandles />
        </Show>
      </div>
    </Show>
  );
}
