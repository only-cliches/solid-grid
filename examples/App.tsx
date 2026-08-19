import { createSignal, For, Show } from "solid-js";
import {
  Grid,
  GridItem,
  type GridInteractionEvent,
  type GridLayout
} from "../src";

type ExampleId = "basic" | "constraints" | "events";

const examples: { id: ExampleId; name: string; description: string }[] = [
  { id: "basic", name: "Basic", description: "Move and resize a collision-safe dashboard." },
  { id: "constraints", name: "Constraints", description: "Try locked, move-only, resize-only, and bounded items." },
  { id: "events", name: "Events", description: "Inspect the drag and resize lifecycle payloads." }
];

const basicLayout: GridLayout = {
  columns: 12,
  rows: 8,
  items: [
    { id: "summary", x: 0, y: 0, w: 4, h: 3 },
    { id: "chart", x: 5, y: 0, w: 5, h: 5 },
    { id: "notes", x: 0, y: 4, w: 4, h: 3 }
  ]
};

const constrainedLayout: GridLayout = {
  columns: 12,
  rows: 8,
  items: [
    { id: "locked", x: 0, y: 0, w: 3, h: 3 },
    { id: "move-only", x: 4, y: 0, w: 3, h: 3 },
    { id: "resize-only", x: 8, y: 0, w: 3, h: 3 },
    { id: "bounded", x: 2, y: 4, w: 4, h: 3 }
  ]
};

const eventLayout: GridLayout = {
  columns: 12,
  rows: 8,
  items: [
    { id: "activity", x: 0, y: 1, w: 4, h: 4 },
    { id: "inspector", x: 6, y: 2, w: 4, h: 4 }
  ]
};

function rectText(event: GridInteractionEvent): string {
  const { x, y, w, h } = event.rect;
  return `${event.type} ${event.itemId}: ${x}, ${y}, ${w} × ${h}${event.direction ? ` (${event.direction})` : ""}`;
}

function Card(props: { title: string; detail: string; class?: string }) {
  return <div class={`example-card ${props.class ?? ""}`}><strong>{props.title}</strong><span>{props.detail}</span></div>;
}

function BasicExample() {
  const [layout, setLayout] = createSignal<GridLayout>(basicLayout);
  const [showGrid, setShowGrid] = createSignal(true);
  const [snap, setSnap] = createSignal(1);

  return (
    <section class="example-panel" aria-labelledby="basic-title">
      <div class="example-copy">
        <h2 id="basic-title">Basic controlled layout</h2>
        <p>All geometry is stored in your state. Drag an item into another or beyond the surface to see it stop at its last valid rectangle.</p>
        <div class="example-controls">
          <label>Snap <select value={snap()} onChange={(event) => setSnap(Number(event.currentTarget.value))}><option value="1">1 cell</option><option value="2">2 cells</option><option value="3">3 cells</option></select></label>
          <label><input type="checkbox" checked={showGrid()} onChange={(event) => setShowGrid(event.currentTarget.checked)} /> Show grid</label>
          <button onClick={() => setLayout(basicLayout)}>Reset layout</button>
        </div>
      </div>
      <Grid
        layout={layout()}
        snap={snap()}
        showGrid={showGrid()}
        onChange={setLayout}
        class="example-grid"
        style={{
          "--solid-snap-line-color": "rgb(250 204 21 / .22)",
          "--solid-snap-selection-color": "#fbbf24"
        }}
      >
        <GridItem id="summary" minW={2} minH={2}><Card title="Summary" detail="Drag or resize" class="card-cyan" /></GridItem>
        <GridItem
          id="chart"
          minW={3}
          minH={2}
          style={{
            "--example-card-image": "url('https://images.unsplash.com/photo-1785970968425-334741185e10?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=640')"
          }}
        >
          <Card title="Photo card" detail="Custom property background" class="card-photo" />
        </GridItem>
        <GridItem
          id="notes"
          minW={2}
          minH={2}
          render={(id) => <Card title="Notes" detail={`Rendered for ${id}`} class="card-orange" />}
        />
      </Grid>
    </section>
  );
}

function ConstraintsExample() {
  const [layout, setLayout] = createSignal<GridLayout>(constrainedLayout);

  return (
    <section class="example-panel" aria-labelledby="constraints-title">
      <div class="example-copy">
        <h2 id="constraints-title">Per-item constraints</h2>
        <p>Constraints are declarative. The locked item has no handles; the two middle items each permit one kind of pointer interaction; the lower item has minimum and maximum dimensions.</p>
        <button onClick={() => setLayout(constrainedLayout)}>Reset layout</button>
      </div>
      <Grid layout={layout()} snap={1} showGrid onChange={setLayout} class="example-grid">
        <GridItem id="locked" locked><Card title="Locked" detail="No drag or resize" class="card-slate" /></GridItem>
        <GridItem id="move-only" resizable={false}><Card title="Move only" detail="No resize handles" class="card-cyan" /></GridItem>
        <GridItem id="resize-only" draggable={false} minW={2} minH={2}><Card title="Resize only" detail="Drag is disabled" class="card-violet" /></GridItem>
        <GridItem id="bounded" minW={3} minH={2} maxW={5} maxH={4}><Card title="Bounded" detail="3–5 wide, 2–4 tall" class="card-orange" /></GridItem>
      </Grid>
    </section>
  );
}

function EventsExample() {
  const [layout, setLayout] = createSignal<GridLayout>(eventLayout);
  const [events, setEvents] = createSignal<string[]>([]);
  const record = (event: GridInteractionEvent) => setEvents((current) => [rectText(event), ...current].slice(0, 8));

  return (
    <section class="example-panel event-panel" aria-labelledby="events-title">
      <div class="example-copy">
        <h2 id="events-title">Interaction events</h2>
        <p>Drag or resize either card to inspect the lifecycle events emitted by the controlled component.</p>
        <button onClick={() => { setLayout(eventLayout); setEvents([]); }}>Reset events</button>
      </div>
      <div class="event-layout">
        <Grid
          layout={layout()}
          snap={1}
          showGrid
          onChange={setLayout}
          onDragStart={record}
          onDrag={record}
          onDragEnd={record}
          onResizeStart={record}
          onResize={record}
          onResizeEnd={record}
          class="example-grid"
        >
          <GridItem id="activity" minW={2} minH={2}><Card title="Activity" detail="Drag me" class="card-cyan" /></GridItem>
          <GridItem id="inspector" minW={2} minH={2}><Card title="Inspector" detail="Resize me" class="card-violet" /></GridItem>
        </Grid>
        <aside class="event-log" aria-live="polite">
          <strong>Latest events</strong>
          <Show when={events().length > 0} fallback={<p>Interact with a card to begin.</p>}>
            <ol><For each={events()}>{(event) => <li>{event}</li>}</For></ol>
          </Show>
        </aside>
      </div>
    </section>
  );
}

export function App() {
  const [active, setActive] = createSignal<ExampleId>("basic");
  const current = () => examples.find((example) => example.id === active())!;

  return (
    <main class="examples-shell">
      <header class="examples-header">
        <p class="examples-kicker">Solid Snap</p>
        <h1>Interactive examples</h1>
        <p>Use these focused playgrounds to explore the library before wiring it into an application.</p>
      </header>
      <nav class="examples-tabs" aria-label="Examples">
        <For each={examples}>{(example) => <button classList={{ active: active() === example.id }} onClick={() => setActive(example.id)}>{example.name}</button>}</For>
      </nav>
      <p class="examples-description">{current().description}</p>
      <Show when={active() === "basic"}><BasicExample /></Show>
      <Show when={active() === "constraints"}><ConstraintsExample /></Show>
      <Show when={active() === "events"}><EventsExample /></Show>
    </main>
  );
}
