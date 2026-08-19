import type { JSX } from "solid-js";
import type { ResizeDirection } from "../interactions";

const handles: ResizeDirection[] = [
  "north",
  "south",
  "east",
  "west",
  "north-east",
  "north-west",
  "south-east",
  "south-west"
];

export function ResizeHandles(): JSX.Element {
  return (
    <>
      {handles.map((direction) => (
        <span
          aria-hidden="true"
          class={`solid-snap__handle solid-snap__handle--${direction}`}
          data-solid-snap-handle={direction}
          data-solid-snap-edge={directionToEdges(direction)}
        />
      ))}
    </>
  );
}

function directionToEdges(direction: ResizeDirection): string {
  return direction
    .split("-")
    .map((edge) => ({ north: "top", south: "bottom", east: "right", west: "left" })[edge])
    .join(" ");
}
