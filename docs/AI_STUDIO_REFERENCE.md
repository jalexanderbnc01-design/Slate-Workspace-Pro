# AI Studio Reference

## Purpose

This is the consolidated reference for a future Slate Workspace Pro UI redesign. It describes the current composition; it does not authorize a redesign, backend connection, tab removal, or data migration.

## Shared interface components

- **Compiled Career Engine shell:** top navigation, Target Settings, Action Desk, native Career Engine content, and footer chrome are rendered by the compiled shell bundle and CSS.
- **Editable composition layer:** `workspace-pro-tabs.js` registers the 13 additional tabs, maps Shopify Control into the existing Shopify tab, and manages the center overlay and persistent frames.
- **Editable local guard:** `public/frames/local-only.js` blocks API/cross-origin fetch/XHR, WebSocket, EventSource, and beacons.
- **Editable metadata:** `shared/contracts/application-tabs.json` mirrors application IDs, frame paths, hosted relationship, and UI status.
- **Independent application UIs:** each framed application has its own header, navigation, workspace, inspector, and footer structure. Do not assume a shared redesign system across all of them.

## Independent interfaces

- Thirteen standalone Slate application frames are listed in `workspace-pro-tabs.js` and `SOURCE_MAP.md`.
- Shopify Control is an additional **hosted interface inside the existing Shopify tab**, not another navigation tab.
- Career Engine native tabs include shadow-DOM workspaces, HTML frames, and shell controls. Their editability varies; see `SOURCE_MAP.md`.
- The 13 standalone frames and Shopify Control can be edited/rebuilt independently, but global shell changes require separate treatment.

## Files controlling global layout

| File | Responsibility |
|---|---|
| `apps/career-engine/index.html` | Root redirect to the live shell |
| `apps/career-engine/public/apps/career-engine/index.html` | Copied shell entry, local guard, and composition script inclusion |
| `apps/career-engine/public/apps/career-engine/assets/index-4_vyJXAF.js` | Compiled shell behavior and native tabs — frozen compiled artifact |
| `apps/career-engine/public/apps/career-engine/assets/index-D22LCDC9.css` | Compiled shell layout and theme |
| `apps/career-engine/public/apps/career-engine/workspace-pro-tabs.js` | Tab registry, hosted Shopify mapping, center host, frame lifecycle |
| `apps/career-engine/public/frames/local-only.js` | Local-only network guard |
| `shared/contracts/application-tabs.json` | Tab/application metadata |
| `apps/career-engine/vite.config.ts` | Build configuration |
| `apps/career-engine/server.ts` | Development/production server |

## Embedded frames

The standalone frame paths are `/frames/slate-workspace/index.html`, `/frames/slate-notes/reader.html`, `/frames/slate-regimen/index.html`, `/frames/smart-sheets/index.html`, `/frames/human-core/index.html`, `/frames/lexstratum/index.html`, `/frames/slate-os/index.html`, `/frames/slate-calendar/index.html`, `/frames/persona-messaging/index.html`, `/frames/vpn-client-dashboard/index.html`, `/frames/arduplan/arduplan.html`, `/frames/slate-asset-project-library/index.html`, and `/frames/universal-preview/index.html`.

Shopify Control is embedded at `/frames/shopify-control/index.html` through the existing `Shopify` tab mapping.

## Editable source versus compiled-only assets

- **Editable application sources:** the 13 integrated Slate applications and Shopify Control have editable source in the destination. Career Engine has preserved editable six-module source and verified upstream subapplication sources, but its combined shell is compiled-only.
- **Direct HTML/JS source areas:** ArduPlan, Slate Asset & Project Library, and Shopify Control have single-file/raw HTML or JS source. Served frame copies may include the local guard or host adjustments and are not necessarily byte-identical to source.
- **Compiled-only combined shell:** `assets/index-4_vyJXAF.js` and `index-D22LCDC9.css` are not editable shell source. Do not ask AI Studio to reconstruct the shell by editing minified code.
- **Compiled frame artifacts:** hashed JS/CSS under `public/frames/*/assets/`, generated Portfolio `index.html`/`viewer.html`, and binary WASM/media assets are runtime artifacts.
- **Partial Career Engine subapps:** Career Doc, Interview Workspace, Career Plan, and Data Steward have verified upstream editable sources; their destination runtime files are compiled.

## Currently simulated or limited capabilities

- Shopify Control runs in simulation/safe mode; live store authentication and writes are unavailable.
- VPN Client Dashboard is disconnected/local; no native tunnel is connected.
- Universal Preview includes bundled demo content; it is not evidence of a connected file service.
- Career Engine and other applications contain local/demo application data. No personal values are reproduced in this reference.
- AI providers, Google account access, Notion, Clay, Shopify Admin, live job feeds, maps, and workspace synchronization are not connected.
- Expected `Backend connections are disabled` messages are guard behavior, not successful synchronization.

## Services requiring future approval and connection

- Google account/workspace and Google Drive.
- Notion bridge and workspace synchronization.
- AI providers and any approved Ollama testing configuration.
- Firebase/workspace snapshot service and an isolated approved proxy/store.
- Clay webhook/API and job-feed services.
- Shopify Admin/live store APIs.
- Native VPN/tunnel service.
- External maps and any CDN-dependent legacy HTML tools that should be localized or explicitly approved.

## Functionality to preserve during redesign

1. Preserve all **38 navigation tab labels and their order**; do not remove, rename, or merge tabs.
2. Preserve **Session Log** and **Settings** as separate topbar controls, not as additional `.ce-tabs-belt` tabs.
3. Preserve Shopify Control inside the existing Shopify tab without counting it twice.
4. Preserve Target Settings, Action Desk, center workspace, and footer/status regions.
5. Preserve persistent frame state and the center overlay sizing; avoid duplicate headers and horizontal overflow.
6. Preserve the local-only guard and honest unavailable states; never fake synchronization or successful backend operations.
7. Preserve editable source versus compiled runtime boundaries and the original `E:\slate` applications.
8. Do not include credentials, private user data, private databases, or personal documents in prompts or uploaded source.

## Current validation and unresolved issues

- The 13 standalone frame matrices passed in development and production; layout and state preservation checks passed.
- Four explicit native placeholders remain: Apps, Tasks, Flow, Media.
- Data Matrix has a pre-existing `toFixed` error.
- The combined Career Engine shell lacks editable source.
- Persona Messaging hosts the Signal UI under a different label.
- Slate Notes standalone original entry is blank, while the built frame renders correctly.
- Universal Preview's static smoke test expects missing `build/icons/icon.ico`; its frame UI was separately verified.
- Some legacy embedded HTML tools can request public CDNs/fonts.

## Documentation index

- [TAB_INVENTORY.md](TAB_INVENTORY.md)
- [APP_CAPABILITY_MATRIX.md](APP_CAPABILITY_MATRIX.md)
- [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md)
- [TAB_RELATIONSHIPS.md](TAB_RELATIONSHIPS.md)
- [SOURCE_MAP.md](SOURCE_MAP.md)
