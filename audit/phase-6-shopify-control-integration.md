# Phase 6 — Shopify Control integration into the CE "Shopify" tab

## Source

- Application: `E:\slate\slate\apps\shopify-control\index.html` (single-file compiled HTML, 853 lines, no external deps)
- Slate host wrapper (not copied): `E:\slate\slate\ui\shell\src\ui\windows\ShopifyControlWindow.js` — only adds window chrome + iframe; the app itself is the HTML file.
- Destination copies:
  - `apps/shopify-control/index.html` — editable source copy (verbatim + null-guard patch, see below)
  - `apps/career-engine/public/frames/shopify-control/index.html` — served frame; identical except injected `<script src="/frames/local-only.js"></script>` before the app script.

## Integration mechanism

The Career Engine shell's native **Shopify** tab previously rendered
`section.ce-empty-workspace` ("No workspace content added yet."). No new tab
was created. `workspace-pro-tabs.js` gained a `hostedCeTabs` registry; when the
native `.ce-tab-item` labelled `Shopify` is clicked, the shell activates its own
tab and the persistent overlay host covers the empty workspace with the app
iframe. All other tabs hide the overlay; the iframe stays mounted (state
preserved). Verified: Main UI → Shopify → Slate Notes round-trip keeps the same
iframe element and shows the correct frame per tab.

## Pre-existing upstream bug fixed in the copy

The upstream file's `updateSimUI()`/`diff()`/`renderReview()` wrote to DOM ids
(`simDayMetric`, `cmpSim*`, `liveReviewList`, `rightSimStatus`, `simRunState`)
that do not exist in its own markup — `TypeError` on load and on every
simulation tick (reproduces identically on the original `:3002` app). The
workspace copy adds null guards only; no visual or behavioral redesign.

## Verification (http://127.0.0.1:4310/apps/career-engine/index.html)

- Shopify tab click → overlay shows `/frames/shopify-control/index.html`; the
  empty workspace remains underneath, covered.
- All 12 internal sections present; internal nav switching works (verified
  Overview → Products → Orders → Simulation).
- Simulation engine runs: event feed populated, SAFE MODE badge active,
  `data-store-mode="simulation"`.
- `/api/shopify/*` calls blocked by `local-only.js` → app marks live data
  unavailable; no live store connection possible. Live mode button still
  selectable but resolves to "LIVE AUTH REQUIRED".
- Frame rect == center workspace rect (1099×1190); no internal horizontal
  overflow; no duplicate title bar (the app's own systembar is internal UI).
- Console: only the expected "Backend connections are disabled" error from the
  blocked status fetch.
- `npm run lint` (tsc --noEmit): PASS. `npm run build` (vite): PASS.
- Other tabs unaffected (spot-checked Slate Notes, Main UI).

## Evidence

`audit/phase-6-evidence/shopify-control-tab.png`

## Inventory updates

- `shared/contracts/application-tabs.json`: added `shopify-control` entry
  (15 entries) with `hostedIn: career-engine-native-tab:Shopify`.
- `AI_STUDIO_GUIDE.md`: §3a hosted-tab mechanism, Tier A editable path, tree.
