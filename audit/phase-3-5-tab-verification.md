# Phase 3–5 — Application tab verification (13 tabs)

Date: 2026-12-19
Server: `http://127.0.0.1:4310/` (dev server left running from Phase 2; WSL could not reach it, verification drove the Windows-side browser)
Method: Playwright-driven DOM audit of every iframe (title, rendered text, overflow metrics, failed assets), comparison against original Slate apps on `http://127.0.0.1:3002/apps/*`, screenshots per tab.

## Result: PASS — all 13 tabs render their intended application UI

Every frame renders real application content (hundreds–thousands of characters of app-specific UI text, correct document titles, zero failed asset requests). No tab shows a placeholder or empty frame.

## Per-application findings

| # | Tab | Frame | Rendered UI | vs original | Issues found / fixed |
|---|---|---|---|---|---|
| 1 | Slate Workspace | `/frames/slate-workspace/index.html` | Google-workspace launcher ("Slate Workspace / Connect Google / Home Mail Calendar Drive…") | Matches `:3002/apps/slate-workspace` (same UI text) | none |
| 2 | Slate Notes | `/frames/slate-notes/reader.html` | "Slate Notes Reader" — Story Vault, Daily Workspace Briefing | Original `reader.html`/`index.html` render **blank standalone** on :3002 (they reference `/src/main.tsx`, a dev-only path → MIME 404). Frame bundle renders the real UI — better than the original standalone | none |
| 3 | Slate Regimen | `/frames/slate-regimen/index.html` | "Slate Regimen" — Today/Planning/Tasks/Habits/Focus, Operations, Personal | Matches `:3002/apps/habit-tracker` (source app; identical UI text) | none |
| 4 | Smart Sheets | `/frames/smart-sheets/index.html` | "My Google AI Studio App" — LATTICE // GLASS OS master planner grid, AI command engine | Source: `slate/ui/shell/.../smart-sheets/gemini-runtime` (shell window, not a hosted app) | none |
| 5 | Human Core | `/frames/human-core/index.html` | "HUMAN//CORE" — workforce telemetry, org map, hiring, schedule | Matches `:3002/apps/human-core` (near-identical text) | **FIXED:** navbar clipped right-side tools at ~1090px frame width (desktop `lg:` nav needs ~1472px). Changed `Navbar.tsx` breakpoints to `min-[1400px]` so the scrollable compact nav is used; rebuilt frame. scrollWidth now == clientWidth. |
| 6 | LEXSTRATUM | `/frames/lexstratum/index.html` | "LEXSTRATUM" — legal/employment rights intelligence, case workspaces | Source: `external-apps/LEXSTRATUM` (relative-asset build fixed in Phase 2) | none |
| 7 | Slate OS | `/frames/slate-os/index.html` | "SLATE OS" — terminal mesh, sectors, triage, factions | Source: recovered editable UI (codex-intake prototype) | none |
| 8 | Slate Calendar | `/frames/slate-calendar/index.html` | "Chronos" calendar — December 2026 month grid, calendars, AI quick add | Matches `:3002/apps/calendar` (identical UI; frame title improved to "Slate Calendar") | Backend-disabled warning is expected (local-only composition) |
| 9 | Persona Messaging | `/frames/persona-messaging/index.html` | "Signal" — SIGNAL PULSE social/intelligence feed, 3D canvases | Matches `:3002/apps/signal` — migration source was `slate/apps/signal`, so the Signal UI is correct. **Note:** the tab label "Persona Messaging" does not match the app's actual identity (Signal); flagging for operator, not changed | none |
| 10 | VPN Client Dashboard | `/frames/vpn-client-dashboard/index.html` | "My Google AI Studio App" — Vanguard Core VPN dashboard, tunnel, gateway | Source: `E:\slate\vpn-client-dashboard` (compiled assets only upstream) | none |
| 11 | ArduPlan | `/frames/arduplan/arduplan.html` | "ArduBlock Plan_Engine.abp" — plan engine, rules, sensors, calculators | Source: `slate/ui/shell/smart-sheets-gemini/arduplan.html`; frame file is the editable source copy (diff = line-endings only) | none |
| 12 | Slate Asset & Project Library | `/frames/slate-asset-project-library/index.html` | "Asset Vault V14" — assets, projects, lifecycle, financials | **Exact match** to `:3002/apps/slate-asset-project-library` (identical text length/content) | none |
| 13 | Slate Universal Preview | `/frames/universal-preview/index.html` | "Slate Universal Preview — Studio Precision" — file library, viewers, WASM | Source: `external-apps/SLATE-UNIVERSAL-PREVIEW` | none |

## Layout / behavior verification

- All iframes sized 100%×100% inside `#workspace-pro-application-host` (absolute inset-0 overlay on the center workspace); no page-level horizontal overflow at 1920px.
- Tab switching: app tab → Career Engine tab hides the host (`display:none`), activates the underlying CE tab; switching back shows the **same iframe element** — frame DOM and internal state are preserved, never recreated.
- Only page console error: `favicon.ico` 404 — **fixed** by adding `apps/career-engine/public/favicon.ico` (now HTTP 200).
- Warnings are benign: iframe sandbox notice (allow-scripts+allow-same-origin), THREE.js deprecation notices, and expected "Backend connections are disabled" messages from `local-only.js`.

## Changes made (destination only)

1. `apps/human-core/src/components/Navbar.tsx` — desktop nav breakpoint `lg:` → `min-[1400px]:` (2 lines); fixes right-side toolbar clipping in the ~1090px frame.
2. `apps/career-engine/public/frames/human-core/` — rebuilt bundle (`index-Cwe3vdKt.js`, `index-BivLzpYs.css`) with `/frames/local-only.js` re-injected; stale hashed assets removed.
3. `apps/career-engine/public/favicon.ico` — added (silences 404).
4. Screenshots: `audit/phase-3-5-evidence/*.png` (13 files).

No original `E:\slate` files modified. Career Engine V2.3 layout, all 25 original nav entries, and all 13 app tabs preserved. No backend connections added.

## Editable vs compiled assets (for Google AI Studio)

**Directly editable as served (no build step):**
- `apps/arduplan/arduplan.html` — single self-contained HTML file; the frame serves this source directly.
- `apps/slate-asset-project-library/` — frame serves `index.html`, `src/*.js`, `styles/*.css` raw; fully editable live.

**Editable source exists but the frame is a compiled bundle (edits require `vite build` + frame refresh):**
- `apps/slate-workspace/src/`, `apps/slate-notes/src/`, `apps/slate-regimen/src/`, `apps/smart-sheets/` (TSX at root), `apps/human-core/src/`, `apps/lexstratum/src/`, `apps/slate-os/` (TSX at root), `apps/slate-calendar/src/`, `apps/persona-messaging/src/`, `apps/vpn-client-dashboard/` (TSX at root), `apps/universal-preview/src/`
- Rebuild recipe used: `npx vite build --outDir dist-frame --emptyOutDir`, copy `dist-frame/assets/*` into `apps/career-engine/public/frames/<app>/assets/`, and ensure `index.html` keeps `<script src="/frames/local-only.js"></script>` before the module script.

**Compiled-only (no editable source in this workspace):**
- Career Engine combined shell (`public/apps/career-engine/assets/index-4_vyJXAF.js`) — verified runtime artifact; editable shell source unavailable (see `career-engine-shell-source-resolution.md`).
- Embedded HTML tools under `public/apps/career-engine/*.html` are retained HTML assets (editable as HTML, but they are legacy single-file apps, not the React shell).

## Remaining notes

- "Persona Messaging" tab label vs "Signal" app identity — cosmetic mismatch inherited from migration; recommend relabeling or confirming intent.
- Slate Notes original is blank when opened standalone on :3002 (dev-path script references); the frame version is the correct built UI.
- Data Matrix `toFixed` error and CDN-dependent legacy tools remain pre-existing limitations documented in the Phase 2 handoff.
