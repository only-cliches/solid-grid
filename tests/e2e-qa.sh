#!/usr/bin/env bash
set -euo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
session="$(agent-browser session id --scope worktree --prefix solid-grid-e2e)"
server_log="$(mktemp)"
audit_file="$(mktemp)"
initial_layout='{"columns":48,"rows":32,"items":[{"id":"headline","x":0,"y":0,"w":24,"h":8},{"id":"hero","x":28,"y":4,"w":16,"h":20},{"id":"call-to-action","x":0,"y":12,"w":20,"h":8}]}'

cleanup() {
  agent-browser --session "$session" close >/dev/null 2>&1 || true
  if [[ -n "${server_pid:-}" ]]; then
    kill "$server_pid" >/dev/null 2>&1 || true
    wait "$server_pid" 2>/dev/null || true
  fi
  rm -f "$server_log" "$audit_file"
}
trap cleanup EXIT

cd "$root_dir"
npm run dev -- --config examples/basic/vite.config.ts --host 127.0.0.1 --port 4173 >"$server_log" 2>&1 &
server_pid=$!

for _ in {1..50}; do
  if curl --fail --silent http://127.0.0.1:4173/ >/dev/null; then
    break
  fi
  sleep 0.1
done

if ! curl --fail --silent http://127.0.0.1:4173/ >/dev/null; then
  cat "$server_log" >&2
  exit 1
fi

browser() {
  agent-browser --session "$session" "$@"
}

assert() {
  browser eval --stdin <<'EOF'
(() => {
  const fail = (message) => { throw new Error(message); };

  if (!document.querySelector('[data-solid-grid]')) fail('Grid surface did not render');
  if (document.querySelectorAll('[data-solid-grid-item]').length !== 3) fail('Expected three grid items');
  if (!document.querySelector('.validation.valid')) fail('Initial layout should be valid');
  if (!window.__qaExpectation()) fail('QA assertion failed');
})();
EOF
}

browser set viewport 1280 900
browser open http://127.0.0.1:4173/
browser wait --text Ready

browser find role button click --name '48 × 32'
browser eval "window.__qaExpectation = () => document.querySelector('button.active')?.textContent?.trim() === '48 × 32'"
assert

browser find role button click --name '6 × 4'

browser uncheck 'input[type="checkbox"]'
browser eval "window.__qaExpectation = () => !document.querySelector('[data-solid-grid]').classList.contains('solid-grid--show-grid')"
assert

browser fill '#layout-json' '{'
browser find role button click --name 'Load JSON'
browser wait --text 'JSON could not be parsed'

browser fill '#layout-json' "$initial_layout"
browser find role button click --name 'Load JSON'
browser wait --text 'Layout loaded'

browser click '[data-solid-grid-item="call-to-action"]'
browser press ArrowRight
browser wait --text 'Layout changed'
browser eval "window.__qaExpectation = () => { const item = JSON.parse(document.querySelector('#layout-json').value).items.find((candidate) => candidate.id === 'call-to-action'); return item.x === 8 && item.y === 12; }"
assert

# Reload to isolate real pointer drag and resize checks from the control state above.
browser reload
browser wait --text Ready
browser mouse move 230 525
browser mouse down left
browser wait 100
browser mouse move 270 525
browser wait 100
browser mouse move 310 525
browser wait 100
browser mouse move 365 525
browser wait 100
browser mouse up left
browser wait --text 'Layout changed'
browser eval "window.__qaExpectation = () => { const item = JSON.parse(document.querySelector('#layout-json').value).items.find((candidate) => candidate.id === 'call-to-action'); return item.x === 8 && item.y === 12; }"
assert

# An attempted resize beyond the boundary must not publish an unchanged layout.
browser reload
browser wait --text Ready
browser mouse move 804 498
browser mouse down left
browser wait 100
browser mouse move 850 498
browser wait 100
browser mouse move 900 498
browser wait 100
browser mouse up left
browser wait 100
browser eval "window.__qaExpectation = () => { const item = JSON.parse(document.querySelector('#layout-json').value).items.find((candidate) => candidate.id === 'hero'); return item.w === 16 && document.querySelector('.status').textContent === 'Ready'; }"
assert

browser reload
browser wait --text Ready
browser click '[data-solid-grid-item="hero"]'
browser mouse move 669 640
browser mouse down left
browser wait 100
browser mouse move 669 670
browser wait 100
browser mouse move 669 700
browser wait 100
browser mouse move 669 752
browser wait 100
browser mouse up left
browser wait --text 'Layout changed'
browser eval "window.__qaExpectation = () => { const item = JSON.parse(document.querySelector('#layout-json').value).items.find((candidate) => candidate.id === 'hero'); return item.x === 28 && item.y === 4 && item.w === 16 && item.h === 28; }"
assert

browser errors
browser a11y --tags wcag2a,wcag2aa --json >"$audit_file"
node --input-type=module -e '
  import { readFileSync } from "node:fs";
  const result = JSON.parse(readFileSync(process.argv[1], "utf8"));
  if (!result.success) {
    console.error(result.error ?? "Accessibility audit could not run.");
    process.exit(1);
  }
  const audit = result.data;
  if (audit.violations.length > 0) {
    for (const violation of audit.violations) {
      console.error(`${violation.id}: ${violation.help}`);
    }
    process.exit(1);
  }
  console.log(`Accessibility audit passed (${audit.counts.passes} rules checked; ${audit.counts.incomplete} require manual review).`);
' "$audit_file"
browser screenshot /tmp/solid-grid-e2e-qa.png
echo 'End-to-end browser QA passed. Screenshot: /tmp/solid-grid-e2e-qa.png'
