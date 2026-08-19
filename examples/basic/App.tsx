import { createMemo, createSignal, Show } from "solid-js";
import {
  Grid,
  GridItem,
  validateLayout,
  type GridLayout
} from "../../src";

const densityOptions = [
  { label: "6 × 4", snap: 8 },
  { label: "12 × 8", snap: 4 },
  { label: "24 × 16", snap: 2 },
  { label: "48 × 32", snap: 1 }
] as const;

const initialLayout: GridLayout = {
  columns: 48,
  rows: 32,
  items: [
    { id: "headline", x: 0, y: 0, w: 24, h: 8 },
    { id: "hero", x: 28, y: 4, w: 16, h: 20 },
    { id: "call-to-action", x: 0, y: 12, w: 20, h: 8 }
  ]
};

export function App() {
  const [layout, setLayout] = createSignal<GridLayout>(initialLayout);
  const [snap, setSnap] = createSignal(8);
  const [showGrid, setShowGrid] = createSignal(true);
  const [selectedId, setSelectedId] = createSignal("headline");
  const [json, setJson] = createSignal(JSON.stringify(initialLayout, null, 2));
  const [message, setMessage] = createSignal("Ready");

  const selectedItem = createMemo(() => layout().items.find(({ id }) => id === selectedId()));
  const validation = createMemo(() => validateLayout(layout()));

  const updateLayout = (next: GridLayout): void => {
    setLayout(next);
    setJson(JSON.stringify(next, null, 2));
    setMessage("Layout changed");
  };

  const copyLayout = async (): Promise<void> => {
    const value = JSON.stringify(layout(), null, 2);
    setJson(value);
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Layout JSON copied");
    } catch {
      setMessage("Layout JSON ready to copy");
    }
  };

  const loadLayout = (): void => {
    try {
      const next = JSON.parse(json()) as GridLayout;
      const result = validateLayout(next);
      if (!result.valid) {
        setMessage(`${result.errors.length} validation error${result.errors.length === 1 ? "" : "s"}`);
        return;
      }
      updateLayout(next);
      setMessage("Layout loaded");
    } catch {
      setMessage("JSON could not be parsed");
    }
  };

  return (
    <main class="demo-shell">
      <header class="demo-header">
        <div>
          <p class="eyebrow">Solid Snap</p>
          <h1>Structured freedom for 2D layouts.</h1>
          <p class="lede">Drag, resize, snap, and validate rectangular content without letting items collide.</p>
        </div>
        <a class="github-link" href="https://github.com/only-cliches/solid-snap" target="_blank" rel="noreferrer">
          View on GitHub ↗
        </a>
      </header>

      <section class="demo-workspace">
        <div class="surface-wrap">
          <div class="surface-frame">
            <Grid
              layout={layout()}
              columns={48}
              rows={32}
              snap={snap()}
              showGrid={showGrid()}
              onChange={updateLayout}
              onSelect={setSelectedId}
            >
              <GridItem id="headline" selected={selectedId() === "headline"} minW={8} minH={4}>
                <div class="demo-card demo-card--headline"><span>Headline</span><strong>Content that stays aligned.</strong></div>
              </GridItem>
              <GridItem id="hero" selected={selectedId() === "hero"} minW={8} minH={8}>
                <div class="demo-card demo-card--hero"><span>Hero panel</span><strong>Resize me</strong></div>
              </GridItem>
              <GridItem id="call-to-action" selected={selectedId() === "call-to-action"} minW={8} minH={4}>
                <div class="demo-card demo-card--cta"><span>Call to action</span><strong>Try dragging through another item.</strong></div>
              </GridItem>
            </Grid>
          </div>
          <p class="surface-caption">The surface is rendered at 960 × 540 CSS pixels. The document remains 48 × 32 logical cells.</p>
        </div>

        <aside class="controls" aria-label="Demo controls">
          <div class="control-group">
            <label>Grid density</label>
            <div class="density-buttons">
              {densityOptions.map((option) => (
                <button class={snap() === option.snap ? "active" : ""} onClick={() => setSnap(option.snap)}>
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <label class="check-row"><input type="checkbox" checked={showGrid()} onChange={(event) => setShowGrid(event.currentTarget.checked)} /> Show grid</label>

          <div class="control-group selected-panel">
            <label>Selected item</label>
            <Show when={selectedItem()} fallback={<p>No item selected.</p>}>
              {(item) => <dl>
                <dt>ID</dt><dd>{item().id}</dd>
                <dt>Position</dt><dd>{item().x}, {item().y}</dd>
                <dt>Size</dt><dd>{item().w} × {item().h}</dd>
              </dl>}
            </Show>
          </div>

          <div class="control-group">
            <div class="control-heading"><label for="layout-json">Layout JSON</label><button class="text-button" onClick={copyLayout}>Copy</button></div>
            <textarea id="layout-json" value={json()} onInput={(event) => setJson(event.currentTarget.value)} rows={10} spellcheck={false} />
            <button class="load-button" onClick={loadLayout}>Load JSON</button>
          </div>

          <div class={`validation ${validation().valid ? "valid" : "invalid"}`}>
            <strong>{validation().valid ? "Valid layout" : `${validation().errors.length} layout errors`}</strong>
            <Show when={!validation().valid}>
              <ul>{validation().errors.map((error) => <li>{error.code}: {error.itemId}</li>)}</ul>
            </Show>
          </div>
          <p class="status" role="status">{message()}</p>
        </aside>
      </section>
    </main>
  );
}
