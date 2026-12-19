# Slate Workspace Pro — AI Studio Guide

This document describes the architecture of Slate Workspace Pro, where every
application lives, which files Google AI Studio can edit directly, and how to
rebuild the compiled application frames. Read this before making UI changes.

## Documentation index

The complete current inventory and redesign reference are in `docs/`:

- [TAB_INVENTORY.md](docs/TAB_INVENTORY.md) — all 38 navigation tabs, global controls, and hosted Shopify Control.
- [APP_CAPABILITY_MATRIX.md](docs/APP_CAPABILITY_MATRIX.md) — capability comparison and overlap analysis.
- [UI_ARCHITECTURE.md](docs/UI_ARCHITECTURE.md) — global layout and per-tab structure diagrams.
- [TAB_RELATIONSHIPS.md](docs/TAB_RELATIONSHIPS.md) — shared context and potential future relationships.
- [SOURCE_MAP.md](docs/SOURCE_MAP.md) — editable source, runtime frames, and compiled-only boundaries.
- [AI_STUDIO_REFERENCE.md](docs/AI_STUDIO_REFERENCE.md) — consolidated redesign reference and preservation requirements.

The current composition has **38 navigation tabs**: 25 original Career Engine tabs and 13 integrated Slate application tabs. `Session Log` and `Settings` are separate topbar controls. Shopify Control is hosted inside the existing `Shopify` tab and is not an additional navigation tab.

## 1. Application architecture

Slate Workspace Pro is a **single-page UI composition** served by one dev server.
There is no backend, database, or cross-app integration — the 38 navigation
tabs are UI-only compositions. Thirteen standalone Slate applications run in
sandboxed frames, and Shopify Control runs inside the existing Shopify tab.

```
E:\slate-workspace-pro\
├── apps/
│   ├── career-engine/            # Host shell + Career Engine V2.3 runtime (see §3)
│   │   ├── src/                  # Editable React/TS source of the Career Engine app area
│   │   ├── server.ts             # Express server (serves UI + optional API stubs)
│   │   └── public/
│   │       ├── apps/career-engine/   # The verified V2.3 compiled runtime (served at /apps/career-engine/)
│   │       └── frames/<app>/         # One directory per framed application (served at /frames/<app>/)
│   ├── <13 other apps>/          # Editable source for each framed application
│   └── shopify-control/          # Single-file Shopify Control app (see §3a)
├── shared/
│   ├── contracts/application-tabs.json   # Machine-readable tab registry (schema 1.1)
│   ├── adapters/  bridges/  tab-host/    # Reserved integration points (not implemented)
├── services/slate-service-adapters/      # Reserved (not implemented)
└── audit/                        # Phase verification reports and evidence
```

**Runtime model**

- One Express/Vite dev server (see §2) serves everything on one origin.
- The Career Engine shell is the outer chrome: header, left tab belt
  (`nav.ce-tabs-belt`), right panels (Target Settings, Action Desk), and a
  center workspace (`main.ce-body > section.flex-1.min-w-0`).
- The 13 additional apps are **same-origin sandboxed iframes** injected into
  the center workspace by `workspace-pro-tabs.js`. Each iframe keeps its own
  state; visited frames stay mounted (hidden) so switching tabs preserves
  state. Shopify Control uses the same host inside the existing Shopify tab.
- `public/frames/local-only.js` is injected into framed entry points. It
  blocks API calls, cross-origin fetch/XHR, WebSocket, EventSource, and
  beacons. The copied Portfolio Site HTML separately replaces its external
  Google Maps iframe with a local-unavailable panel. Plain CDN script/link
  requests can still occur in legacy HTML tools. Do not remove the guard.

## 2. Entry points and commands

| Purpose | Command | URL |
|---|---|---|
| Install deps | `cd apps/career-engine && bun install --frozen-lockfile` (Bun is the validated installer; the npm lockfile has stale root metadata — do not use `npm ci`) | — |
| Dev server | `npm run dev` (from repo root; delegates to `apps/career-engine`) | `http://127.0.0.1:4310/` → redirects to `/apps/career-engine/index.html` |
| Lint/typecheck | `npm run lint` | `tsc --noEmit` in `apps/career-engine` |
| Production build | `npm run build` | outputs `apps/career-engine/dist/` |
| Production serve | `PORT=4311 NODE_ENV=production npm start` | `http://127.0.0.1:4311/` |

Requirements: Node.js >= 20 (see root `package.json` `engines`), or Bun for
dependency installation. Each framed app also has its own `package.json`; run
`npm install` (or `bun install`) inside an app directory only when you need to
rebuild its frame (§6).

The server entry point is `apps/career-engine/server.ts` (Express, run via
`tsx`). The Vite config lives in `apps/career-engine/vite.config.ts`.

## 3. The tab registry and center workspace

**Tab registry — `apps/career-engine/public/apps/career-engine/workspace-pro-tabs.js`**

This script is loaded by the shell `index.html` (`<script src="./workspace-pro-tabs.js" defer>`).
It contains the authoritative list of the 13 additional applications:

```js
const applications = [
  { id: 'slate-workspace',              label: 'Slate Workspace',              src: '/frames/slate-workspace/index.html' },
  { id: 'slate-notes',                  label: 'Slate Notes',                  src: '/frames/slate-notes/reader.html' },
  { id: 'slate-regimen',                label: 'Slate Regimen',                src: '/frames/slate-regimen/index.html' },
  { id: 'smart-sheets',                 label: 'Smart Sheets',                 src: '/frames/smart-sheets/index.html' },
  { id: 'human-core',                   label: 'Human Core',                   src: '/frames/human-core/index.html' },
  { id: 'lexstratum',                   label: 'LEXSTRATUM',                   src: '/frames/lexstratum/index.html' },
  { id: 'slate-os',                     label: 'Slate OS',                     src: '/frames/slate-os/index.html' },
  { id: 'slate-calendar',               label: 'Slate Calendar',               src: '/frames/slate-calendar/index.html' },
  { id: 'persona-messaging',            label: 'Persona Messaging',            src: '/frames/persona-messaging/index.html' },
  { id: 'vpn-client-dashboard',         label: 'VPN Client Dashboard',         src: '/frames/vpn-client-dashboard/index.html' },
  { id: 'arduplan',                     label: 'ArduPlan',                     src: '/frames/arduplan/arduplan.html' },
  { id: 'slate-asset-project-library',  label: 'Slate Asset & Project Library',src: '/frames/slate-asset-project-library/index.html' },
  { id: 'universal-preview',            label: 'Slate Universal Preview',      src: '/frames/universal-preview/index.html' },
];
```

To add, remove, rename, or reorder a tab, edit this array. The machine-readable
mirror lives in `shared/contracts/application-tabs.json` (schema 1.1) — keep
the two in sync.

### 3a. Hosted CE tabs (Shopify Control)

The Career Engine shell already contains a native **"Shopify"** tab whose
workspace was an empty placeholder (`section.ce-empty-workspace`). Rather than
adding a duplicate tab, `workspace-pro-tabs.js` hosts the Shopify Control app
inside that existing tab via the `hostedCeTabs` array:

```js
const hostedCeTabs = [
  { id: 'shopify-control', label: 'Shopify Control', ceTabLabel: 'Shopify', src: '/frames/shopify-control/index.html' },
];
```

When the native `Shopify` `.ce-tab-item` is clicked, the shell activates its own
tab as usual and the overlay host covers the empty workspace with the app
iframe. Clicking any other tab hides the overlay; the iframe stays mounted so
simulation state is preserved. To host another app inside an existing CE tab,
add an entry with the exact `ceTabLabel` shown on that tab's button.

**Shopify Control app** (`apps/shopify-control/index.html` →
`public/frames/shopify-control/index.html`): a single self-contained HTML file
copied from `E:\slate\slate\apps\shopify-control\index.html`. It defaults to
SIMULATION mode with SAFE MODE enabled; all `/api/shopify/*` calls are blocked
by `local-only.js` (they resolve to a 503 JSON error, which the app handles by
marking live data unavailable). All 12 internal sections (Overview, Simulation,
Products, Orders, Inventory, Customers, Website, Marketing, Analytics, AI
Agent, Activity, Settings), the store-health panel, system status, quick
controls, simulation controls and AI command bar are preserved.

Integration note: the upstream file referenced several DOM ids
(`simDayMetric`, `cmpSim*`, `liveReviewList`, etc.) that do not exist in its
own markup — a pre-existing bug that threw `TypeError` on every simulation
tick. The workspace copy adds null guards (`setText`, guarded `diff` and
`renderReview`) so the simulation engine runs; no visual redesign was made.

**Center workspace implementation**

`workspace-pro-tabs.js` locates the shell's center pane with
`document.querySelector('main.ce-body > section.flex-1.min-w-0')`, appends an
overlay host `<div id="workspace-pro-application-host">` (absolute inset 0,
z-index 30), and mounts one persistent `<iframe>` per application inside it.
When an app tab is active the overlay covers the Career Engine center content;
when a Career Engine tab is active the overlay hides and the real CE tab is
selected. Iframes are created lazily on first visit and reused afterwards.

**Header, left panel, right panel**

These are part of the compiled Career Engine shell and are rendered by
`public/apps/career-engine/assets/index-4_vyJXAF.js` (see §4). Their DOM hooks
used by the tab injector are `nav.ce-tabs-belt` (left tab belt) and
`main.ce-body > section.flex-1.min-w-0` (center). There are no separate editable
header/panel source files in this workspace.

## 4. Compiled vs editable — read this carefully

### Career Engine shell: COMPILED RUNTIME ARTIFACT ONLY

The combined live shell (25-tab nav, Target Settings, Action Desk, XELIME
workspace, packet/export controls) exists **only** as the minified bundle
`apps/career-engine/public/apps/career-engine/assets/index-4_vyJXAF.js` plus its
sibling chunks. Its editable source is **not available** in this workspace —
this was verified in `audit/career-engine-shell-source-resolution.md`. Do **not**
attempt to "edit" the minified bundle by hand beyond trivial string changes;
it cannot be rebuilt.

What you CAN do with the shell:

- Edit the framed apps (below) — they are independent of the shell bundle.
- Edit the shell's non-bundled HTML assets: `public/apps/career-engine/*.html`
  (e.g. `settings-prototype.html`, `slate-home-xelime.html`,
  `portfolio-site/*.html`, `data-matrix.html`, `career-launch-system.html`,
  `preset-panel.html`, `file-browser/`) — these are legacy single-file HTML
  apps and are directly editable.
- Edit `workspace-pro-tabs.js` (tab injection) and `local-only.js`.
- Edit `apps/career-engine/src/` — the editable React/TS source of the Career
  Engine *app area* — but note it does **not** produce the served shell; it is
  preserved foundation source for future work.

Sub-bundles that DO have verified editable source upstream (GitHub repo
`jalexanderbnc01-design/Career-Engine-v2`): `doc-studio/` (Career Doc
six-module app), `data-steward.js` (`src/steward/`), `career-plan.js`
(`src/career-plan/`), `interview-workspace.js` (`src/interview/`). Their
compiled output lives under `public/apps/career-engine/`.

### The framed applications (13 tab apps + Shopify Control)

Two tiers:

**Tier A — directly editable as served (no build step):**

| App | Editable path |
|---|---|
| ArduPlan | `apps/arduplan/arduplan.html` — editable single-file source; the served frame is a guarded copy and must be refreshed after edits |
| Slate Asset & Project Library | `apps/slate-asset-project-library/` — editable `index.html`, `src/*.js`, `styles/*.css`; the served frame includes guard/host adjustments |
| Shopify Control | `apps/shopify-control/index.html` — single self-contained file; the frame copy at `public/frames/shopify-control/index.html` differs only by the injected `/frames/local-only.js` tag. After editing the source, re-copy it and re-add that tag (see §3a). |

**Tier B — editable source, compiled frame (edits need a rebuild, §6):**

| App | Source path |
|---|---|
| Slate Workspace | `apps/slate-workspace/src/` |
| Slate Notes | `apps/slate-notes/src/` |
| Slate Regimen | `apps/slate-regimen/src/` |
| Smart Sheets | `apps/smart-sheets/` (TSX at package root) |
| Human Core | `apps/human-core/src/` |
| LEXSTRATUM | `apps/lexstratum/src/` |
| Slate OS | `apps/slate-os/` (TSX at package root) |
| Slate Calendar | `apps/slate-calendar/src/` |
| Persona Messaging (hosts the "Signal" app) | `apps/persona-messaging/src/` |
| VPN Client Dashboard | `apps/vpn-client-dashboard/` (TSX at package root) |
| Slate Universal Preview | `apps/universal-preview/src/` |

## 5. Known UI limitations (do not "fix" silently)

- **Persona Messaging tab hosts the Signal app** — the migration copied
  `slate/apps/signal`; the label/app mismatch is inherited and intentional
  pending operator decision.
- **Slate Notes**: the original standalone `reader.html`/`index.html` render
  blank (dev-only `/src/main.tsx` reference); the frame bundle is the correct
  built UI.
- **Data Matrix** has a pre-existing `toFixed` error also present on the
  original `:3002` UI.
- Some legacy embedded HTML tools request public CDNs/fonts; `local-only.js`
  blocks API/fetch but cannot intercept plain CDN `<script>`/`<link>` loads.
- Several apps show an expected "Backend connections are disabled" notice —
  that is `local-only.js` working as designed.
- The shell bundle is minified: do not attempt large edits; treat it as frozen.

## 6. Rebuilding a framed application

For Tier B apps, after editing source:

```bash
cd apps/<app>
npm install            # first time only (or bun install)
npx vite build --outDir dist-frame --emptyOutDir
```

Then refresh the frame:

1. Copy `dist-frame/assets/*` into `apps/career-engine/public/frames/<app>/assets/`.
   Remove stale hashed assets that are no longer referenced.
2. Ensure the frame's `index.html` (or `reader.html`, `arduplan.html`, etc.)
   still loads `<script src="/frames/local-only.js"></script>` **before** the
   module script. Re-add it if the build regenerated the HTML.
3. Verify in the browser at `http://127.0.0.1:4310/` — open the tab, confirm
   the UI renders, switch away and back to confirm state preservation.

For Tier A apps, edit the source HTML/JS and then refresh the guarded frame
copy (or restart the dev server). Do not assume the frame is byte-identical to
source because it may contain the local-only guard or host adjustments.

`dist/` and `dist-frame/` outputs are gitignored; only `public/frames/` content
is committed.

## 7. Rules for redesign work in AI Studio

1. **Preserve functionality**: preserve all 38 navigation labels and the
   hosted Shopify relationship unless explicitly asked to change them; keep
   `local-only.js` injected; keep iframes persistent (do not convert to
   reload-per-click). See `docs/TAB_INVENTORY.md`.
2. **Stay inside the center workspace**: new UI must render inside
   `#workspace-pro-application-host`; do not add elements that overflow the
   viewport or the `main.ce-body` section.
3. **Do not reconnect backends**: no new fetch/XHR/WebSocket to external
   services; `local-only.js` will block them anyway. Do not remove it.
4. **Respect the frozen shell**: the compiled shell bundle is not editable
   source — do not paste minified code into prompts expecting a rebuild; there
   is none.
5. **Protect private data**: do not include credentials, private user data,
   private databases, or personal documents in prompts or uploaded source.
   The separate operator disposition for legacy application data is recorded
   in `audit/phase-2-live-privacy-disposition.json`; it does not authorize
   unrelated personal content or new service connections.
6. **Verify before committing**: run `npm run lint` and `npm run build` in
   `apps/career-engine`, and spot-check at least the edited tab plus one
   unaffected tab for regressions.
