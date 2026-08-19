import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { Grid, GridItem } from "../src/components";
import type { GridLayout } from "../src/core";

const initialLayout: GridLayout = {
  columns: 12,
  rows: 8,
  items: [
    { id: "a", x: 0, y: 0, w: 4, h: 2 },
    { id: "b", x: 4, y: 2, w: 4, h: 2 }
  ]
};

describe("SolidJS components", () => {
  it("renders controlled geometry as percentages and optional grid lines", () => {
    const view = render(() => (
      <Grid layout={initialLayout} showGrid>
        <GridItem id="a">A</GridItem>
        <GridItem id="b">B</GridItem>
      </Grid>
    ));
    const surface = view.container.querySelector("[data-solid-grid]") as HTMLElement;
    const item = view.container.querySelector('[data-solid-grid-item="a"]') as HTMLElement;
    expect(surface).toHaveClass("solid-grid--show-grid");
    expect(item).toHaveStyle({ left: "0%", top: "0%", width: "33.33333333333333%", height: "25%" });
    expect(view.getByText("B")).toBeInTheDocument();
  });

  it("preserves custom style properties while controlling grid geometry", () => {
    const view = render(() => (
      <Grid layout={initialLayout} style={{ "--solid-grid-selection-color": "#fbbf24" }}>
        <GridItem id="a" style={{ "--example-card-image": "url(example.jpg)" }}>A</GridItem>
      </Grid>
    ));
    const surface = view.container.querySelector("[data-solid-grid]") as HTMLElement;
    const item = view.container.querySelector('[data-solid-grid-item="a"]') as HTMLElement;
    expect(surface).toHaveStyle({ "--solid-grid-selection-color": "#fbbf24" });
    expect(item).toHaveStyle({ "--example-card-image": "url(example.jpg)", width: "33.33333333333333%" });
  });

  it("renders item content through its stable ID", () => {
    const view = render(() => (
      <Grid layout={initialLayout}>
        <GridItem id="a" render={(id) => <span>Rendered for {id}</span>} />
      </Grid>
    ));
    expect(view.getByText("Rendered for a")).toBeInTheDocument();
  });

  it("selects items and emits keyboard movement through the controlled callback", async () => {
    const [layout, setLayout] = createSignal(initialLayout);
    let selected = "";
    const changes: GridLayout[] = [];
    let dragStarts = 0;
    let dragEnds = 0;
    const view = render(() => (
      <Grid
        layout={layout()}
        snap={1}
        onSelect={(id) => { selected = id; }}
        onChange={(next) => { changes.push(next); setLayout(next); }}
        onDragStart={() => { dragStarts += 1; }}
        onDragEnd={() => { dragEnds += 1; }}
      >
        <GridItem id="a" selected> A </GridItem>
        <GridItem id="b"> B </GridItem>
      </Grid>
    ));
    const item = view.container.querySelector('[data-solid-grid-item="a"]') as HTMLElement;
    fireEvent.click(item);
    fireEvent.keyDown(item, { key: "ArrowRight" });
    expect(selected).toBe("a");
    expect(changes.at(-1)?.items.find(({ id }) => id === "a")).toMatchObject({ x: 1, y: 0, w: 4, h: 2 });
    expect(dragStarts).toBe(1);
    expect(dragEnds).toBe(1);
  });

  it("renders resize handles and respects locked items", () => {
    const changes: GridLayout[] = [];
    const view = render(() => (
      <Grid layout={initialLayout} onChange={(next) => changes.push(next)}>
        <GridItem id="a" locked>A</GridItem>
      </Grid>
    ));
    const item = view.container.querySelector('[data-solid-grid-item="a"]') as HTMLElement;
    expect(item.querySelectorAll("[data-solid-grid-handle]")).toHaveLength(0);
    fireEvent.keyDown(item, { key: "ArrowRight" });
    expect(changes).toHaveLength(0);
  });

  it("does not rewrite geometry when snap density changes", () => {
    const [snap, setSnap] = createSignal(8);
    const view = render(() => (
      <Grid layout={initialLayout} snap={snap()}>
        <GridItem id="a">A</GridItem>
      </Grid>
    ));
    const item = view.container.querySelector('[data-solid-grid-item="a"]') as HTMLElement;
    const before = item.getAttribute("style");
    setSnap(1);
    expect(item.getAttribute("style")).toBe(before);
  });
});
