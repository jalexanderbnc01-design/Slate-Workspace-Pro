# Source Map

## Global layout and composition files

| File | Role | Editable? |
|---|---|---|
| `apps/career-engine/index.html` | Root redirect to the copied live shell | Yes |
| `apps/career-engine/public/apps/career-engine/index.html` | Copied live shell entry with local guard and composition script | Runtime copy; shell itself compiled |
| `apps/career-engine/public/apps/career-engine/assets/index-4_vyJXAF.js` | Compiled Career Engine shell and native tabs | No — compiled-only |
| `apps/career-engine/public/apps/career-engine/assets/index-D22LCDC9.css` | Compiled shell styles | No — compiled-only |
| `apps/career-engine/public/apps/career-engine/workspace-pro-tabs.js` | 13-tab registry, hosted Shopify mapping, center overlay, persistent frames | Yes |
| `apps/career-engine/public/frames/local-only.js` | Local-only network guard | Yes |
| `shared/contracts/application-tabs.json` | Machine-readable application/tab metadata | Yes |
| `apps/career-engine/vite.config.ts` and `server.ts` | Development/build/server configuration | Yes |

## Application source and runtime map

| Interface | Editable source / reference | Served runtime | Status |
|---|---|---|---|
| Career Engine combined shell | `apps/career-engine/src/` contains a preserved six-module editable app, not the live shell. Upstream subapp sources are in `E:\slate\exports\Career-Engine-v230-verify\apps\career-doc\src\`. | `public/apps/career-engine/assets/index-4_vyJXAF.js` and `index-D22LCDC9.css` | Combined shell is compiled-only; editable subapps are partial. |
| Career Doc / Profile | Upstream `apps/career-doc/src/` and `modules/`; preserved destination `apps/career-engine/src/` is related but not the served shell. | `public/apps/career-engine/doc-studio/` | Verified upstream editable source; destination frame is compiled. |
| Interview Workspace | Upstream `apps/career-doc/src/interview/` | `public/apps/career-engine/interview-workspace/interview-workspace.js` | Verified upstream editable source; destination runtime is compiled. |
| Career Plan | Upstream `apps/career-doc/src/career-plan/` | `public/apps/career-engine/career-plan/career-plan.js` | Verified upstream editable source; destination runtime is compiled. |
| Data Steward | Upstream `apps/career-doc/src/steward/` | `public/apps/career-engine/data-steward/data-steward.js` | Verified upstream editable source; destination runtime is compiled. |
| Skills / Notion | `public/apps/career-engine/career-launch-system.html` is an editable HTML asset. | Same HTML asset loaded in an iframe | HTML editable; global shell compiled. |
| XELIME System | `public/apps/career-engine/slate-home-xelime.html` is an editable HTML asset. | Same HTML asset loaded in an iframe | HTML editable; global shell compiled. |
| Settings → APIs / Settings | `public/apps/career-engine/settings-prototype.html` is an editable HTML asset. | Settings modal and prototype iframe | HTML editable; provider connections disabled. |
| Portfolio Site | Upstream editable `portfolio-site/portfolio.html` is a reference; generated `index.html`/`viewer.html` are not canonical editable source. | `public/apps/career-engine/portfolio-site/` | Partial/legacy HTML; source and privacy approval required before canonical editing. |
| File Browser | No fully verified editable destination source tree. | `public/apps/career-engine/file-browser/` | Compiled/bundled runtime; provenance limited. |
| Data Matrix | `public/apps/career-engine/data-matrix.html` is an editable HTML asset with local WASM. | `data-matrix.html` and `vendor/sqljs/` | HTML editable; pre-existing runtime error remains. |
| Notes / AI Chat / shell-only controls | Related editable components exist in `apps/career-engine/src/`, but they do not define the live shell UI. | Compiled shell bundle | Partial or compiled-only shell UI; no canonical standalone source verified. |
| Apps / Tasks / Flow / Media | No standalone application source. | Compiled shell empty workspace | Placeholder; compiled-only. |
| Shopify Control | `apps/shopify-control/index.html` | `public/frames/shopify-control/index.html` (guard injected) | Editable single-file HTML; hosted in existing Shopify tab. |
| Slate Workspace | `apps/slate-workspace/src/` | `public/frames/slate-workspace/` | Editable React/TS source; compiled frame. |
| Slate Notes | `apps/slate-notes/src/` and `reader.html` | `public/frames/slate-notes/reader.html` | Editable React/TS source; compiled reader frame. |
| Slate Regimen | `apps/slate-regimen/src/` | `public/frames/slate-regimen/` | Editable React/TS source; compiled frame. |
| Smart Sheets | `apps/smart-sheets/App.tsx`, `main.tsx`, and package source | `public/frames/smart-sheets/` | Editable TSX source; compiled frame. |
| Human Core | `apps/human-core/src/` and approved persona dataset | `public/frames/human-core/` | Editable React/TS source; compiled frame. |
| LEXSTRATUM | `apps/lexstratum/src/` and approved seed data | `public/frames/lexstratum/` | Editable React/TS source; compiled frame; private DB excluded. |
| Slate OS | `apps/slate-os/` recovered TSX source | `public/frames/slate-os/` | Recovered editable source; compiled frame. |
| Slate Calendar | `apps/slate-calendar/src/` | `public/frames/slate-calendar/` | Editable React/TS source; compiled frame. |
| Persona Messaging | `apps/persona-messaging/src/` recovered source | `public/frames/persona-messaging/` | Recovered editable source; Signal UI; label mismatch remains. |
| VPN Client Dashboard | `apps/vpn-client-dashboard/` recovered TSX source | `public/frames/vpn-client-dashboard/` | Destination editable source exists; original upstream was compiled-only. |
| ArduPlan | `apps/arduplan/arduplan.html` | `public/frames/arduplan/arduplan.html` (guarded copy) | Editable single HTML source; frame is not byte-identical to source. |
| Slate Asset & Project Library | `apps/slate-asset-project-library/` raw HTML/JS/CSS | `public/frames/slate-asset-project-library/` | Editable raw source; frame includes guard/host adjustments. |
| Slate Universal Preview | `apps/universal-preview/src/` TypeScript source | `public/frames/universal-preview/` compiled assets | Editable source exists; compiled frame; static smoke test lacks `build/icons/icon.ico`. |

## Counting and compiled-only boundaries

- **15 registry entries** have some editable source or a preserved editable reference: Career Engine (partial), 13 integrated Slate applications, and Shopify Control.
- **14 non-Career-Engine registry applications** have editable source in the destination.
- **1 combined Career Engine shell is compiled-only**. Its 25 original tabs depend on that compiled shell for global chrome, but several subapplications/HTML assets have separate editable sources.
- **0 standalone non-Career-Engine registry applications lack editable destination source.** VPN Client Dashboard's original upstream was compiled-only, but a recovered editable source exists in the destination.
- Generated frame `assets/`, the shell JS/CSS, generated Portfolio `index.html`/`viewer.html`, and binary WASM/media assets are runtime artifacts, not canonical editable source.

## Privacy boundary

This map contains paths and capability descriptions only. Do not add credentials, private user data, private databases, or personal documents to AI Studio inputs. See `audit/phase-2-live-privacy-disposition.json` for the separate operator disposition for legacy application data.
