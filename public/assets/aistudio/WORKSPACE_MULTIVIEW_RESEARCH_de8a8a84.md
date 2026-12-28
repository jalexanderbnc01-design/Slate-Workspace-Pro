# Workspace Pro shared multi-view — research and implementation plan

Status: RESEARCH COMPLETE FOR THE SHARED DESIGN; IMPLEMENTATION NOT STARTED.

Scope: let each Workspace Pro destination offer the Strategy Builder multi-view interaction: single, side by side, stacked, large + two, quad, split, resize, swap, maximize, restore, and saved layouts. Preserve each application's original UI and its production data owner.

This is a shell composition feature. It does not authorize Host changes, replacement applications, another app registry, or restoration of previously hidden tabs.

## Recommendation

Extract the reusable layout behavior and approved presentation from Strategy Builder into a Workspace Pro layout controller. Connect it to the existing `appRegistry` through small app-specific view adapters. Keep application state and mutations in their existing modules.

Every eligible tab can have a layout. That does **not** mean every application can safely have several simultaneous editable copies. Support three explicit capabilities:

| Capability | Behavior |
|---|---|
| Single instance | One existing app surface, alongside supported companion views. A second request focuses the existing surface. |
| Shared document views | Different views of one canonical record/document, with independent scroll, zoom and selection where appropriate. |
| Independent documents | Multiple supported document sessions, each identified by its existing document/account/project ID. Enable only after the app passes concurrency and persistence checks. |

Default to single instance until the application's adapter proves otherwise. The same layout controls can be available everywhere while unsupported view combinations remain clearly disabled.

## Evidence and boundaries

- Read the project architecture contract and Host protection directive. Codebase Memory graph tools were unavailable; evidence came from direct source inspection, Ripgrep, Git status, the running original HTML, and primary browser/React documentation.
- Opened the actual served Strategy Builder at `http://127.0.0.1:3002/frames/arduplan/arduplan.html` in a separate browser context. Its storage was isolated from the user's normal session.
- Measured the original at **2276 × 1261**. Four panels all began at **y=52** and each had client width **560px**, confirming four columns rather than a 2×2 quad. The toolbar has `gap:6px`, `padding:5px 7px`, background `rgb(22,22,22)`; the layout uses a 5px gap.
- Captured [the running original](docs/multiview-research-current.png).
- Retained the first editor iframe reference, then clicked **Layout manager**. Afterwards the old iframe was disconnected and the first iframe was a different element. The page still contained four editor iframes. This directly verifies recreation of views; loss of a specific user's unsaved document was not tested.
- No console errors or warnings were reported during that isolated check.
- Inspected the related Data Atlas HTML and React engine as source references. Opening the Data Atlas local file was blocked by the browser tool's `file:` restriction; Data Atlas rendering and screenshot parity were not verified. Its production React bridge points at a separate V12 HTML asset, so `public/data-atlas.html` must not be assumed to be the currently rendered Atlas page.
- No production code, Host process, routing, or configuration was changed. Broader application lifecycle and performance checks remain pending.

## Exact existing files and ownership

All paths below were located in the nested checkout. Recheck the served/source mapping before implementation; installed and source copies have differed previously.

| Existing file | Responsibility / evidence |
|---|---|
| `E:\slate\slate\apps\slate-workspace-pro\frames\arduplan\arduplan.html` | Original Strategy Builder UI. Plan persistence key at line 1435; embedded-view storage refresh at lines 2960 onward. |
| `E:\slate\slate\apps\slate-workspace-pro\frames\arduplan\strategy-builder-multiview.js` | Layout tree, presets, toolbar, viewport types, splitters and persistence. `buildLayout` at line 223 recreates the subtree. |
| `E:\slate\slate\apps\slate-workspace-pro\frames\arduplan\strategy-builder-multiview.css` | Approved Strategy Builder layout presentation, `.sbmv-*` controls and split geometry. |
| `E:\slate\slate\apps\slate-workspace-pro\apps\career-engine\workspace-pro-tabs.js` | `appRegistry`, departments, native/hosted/framed app ownership; `ensureFrame` at line 2111, `showFrame` at 2545, `activateApp` at 2740. |
| `E:\slate\slate\apps\slate-workspace-pro\apps\career-engine\workspace-pro-shell.css` | Existing Workspace Pro shell layout. Keep changes confined to integration with its center surface. |
| `E:\slate\slate\apps\slate-workspace-pro\apps\career-engine\index.html` | Loads the compiled Career Engine and Workspace Pro extensions. |
| `E:\slate\slate\apps\slate-workspace-pro\apps\career-engine\workspace-pro-media-preview.js` | Actual owner of `#swpPreviewPanel`, Universal Preview iframe, dock/float/expand and drag resize. It is not owned solely by `workspace-pro-tabs.js`. |
| `E:\slate\slate\apps\slate-workspace-pro\frames\universal-preview\index.html` | Existing preview renderer application; reused with `?mode=quick` by the media-preview owner. |
| `E:\slate\slate\apps\slate-workspace-pro\apps\career-engine\workspace-pro-widgets.js` | Existing widget integration; retain its ownership when widgets become companion views. |
| `E:\slate\slate\ui\shell\slate-evidence-review\public\data-atlas.html` | Related HTML layout reference: `makePreset`, `syncPanel`, group scopes and `.v4-*` styles. Contains real 2×2/2×3 layout construction, but also illustrative data. |
| `E:\slate\slate\ui\shell\slate-evidence-review\src\components\MultiViewEngine.tsx` | Existing Evidence Review React composition using `useWorkstation`, domain panels and selection groups. Not a drop-in Workspace Pro component. |
| `E:\slate\slate\ui\shell\slate-evidence-review\src\components\DataAtlasTab.tsx` | Existing Atlas bridge; references `./assets/aistudio/Slate_Data_Atlas_Dashboard_V12_c55f4ca6.html?embedded=1`. |

The Workspace Pro entry loads `assets/index-4_vyJXAF.js`, a compiled bundle. A maintainable native React source/build mapping must be established before changing native app rendering; do not patch the minified bundle or clone its DOM.

## What is reusable, and what needs correction

| Finding | Evidence | Required treatment |
|---|---|---|
| Binary split tree already exists | Nodes have `axis`, `a`, `b`, `ratio`; leaves hold viewport identity/type | Reuse this structure and split/swap/undo concepts. |
| Presets do not match their names | `presetTree` lines 47–55 uses horizontal `arranged` for quad/six; mixed sets every type to the full editor | Correct quad to 2×2, six to 2×3, and mixed to actual distinct supported views. Atlas `makePreset` is a source reference. |
| Layout operations recreate editors | `root.replaceChildren()` in `buildLayout`; reproduced by opening manager | Preserve mounted view identity; update chrome and geometry independently. |
| Full editor copies are separate runtimes | Each pane creates a new `arduplan.html?embeddedView=1&sbmvPanel=...` iframe | Shared storage does not make them one runtime. Audit concurrent edits before permitting multiple editors. |
| Storage sharing is partial | Embedded children subscribe to `ardublock_plan_engine_v2` storage events; parent is not in that embedded branch | Derived parent views may lag child edits. Use one document authority with subscriptions and revisions. Verify this behavior with controlled edits before changing it. |
| Link/context controls lack semantics | `panel.link` and `panel.context` are normalized and rendered, but not used by data renderers | Implement actual group/independent selection routing, or disable the controls. A snapshot must have a real revision/source. |
| “Plan Canvas” is a summary | `renderPlanCanvas` displays goal/tasks/budget/deadline cards | Keep the original editor as the canvas. Do not present this summary as the full original UI. |
| Periodic rendering replaces non-editor bodies | 1400ms timer calls `renderBody`, which uses `replaceChildren` | Subscribe to changes; update affected elements. Protect note focus/caret/scroll and pause hidden rendering. |
| Duplicate helper declaration | `change` appears at lines 86 and 227 | Consolidate deliberately; preserve focus/maximize repair behavior. |
| Minimum size uses only percentages | Splitter clamps ratios to .05–.95 | Add app-specific pixel minimums; do not shrink a full editor to an unusable sliver. |
| Saved-state errors are suppressed | Storage write catch followed by generic saved status | Report failed persistence accurately; validate unique IDs, finite ratios, depth and pane count on restore. |

Data Atlas provides stronger group-scope examples (`syncPanel` selects global, independent or named group scope). Copy the applicable interaction logic, not its example records, fake status, application arrays or domain-specific authority. The Evidence Review React engine is also coupled to its stores and case/entity types; importing the whole engine would pull in unrelated ownership.

## Proposed ownership model

```mermaid
flowchart TD
  N[Existing Workspace Pro registry and navigation] --> L[Shared layout controller per workspace tab]
  L --> A[App-owned view adapters]
  A --> V[Original mounted application views]
  A --> D[Existing document and service authorities]
  P[Existing Preview and Widget owners] --> A
```

Navigation continues to resolve `appId` from `appRegistry`. Layout entries reference those IDs and approved view kinds; they do not define another list of apps or accept arbitrary launch URLs. Respect `hiddenTab`, `hiddenInDepartments`, existing inner navigation and consolidated destinations.

Separate four state scopes:

1. **Navigation:** existing `workspace_pro_nav_state_v1` and department routes.
2. **Layout:** pane tree, ratios, focus, maximized pane, view references and preset name, scoped by workspace/tab identity. Extend the existing layout authority (`workspace_pro_layout_state_v1`) through a versioned migration; preserve its current panel preferences. Do not replace its stored object wholesale.
3. **View state:** selection, scroll, zoom, filters and link group, owned by each mounted view or its adapter.
4. **Business state:** plans, drafts, files, contacts, sessions and credentials remain with existing owners. Layout history must never undo a mail send, record edit or document save.

Adapter capabilities can be metadata on the existing registry entry, with functions in app-owned modules. Suggested contract (new proposal, not an existing API): `getViewKinds`, `mount`, `focus`, `resize`, `setVisible`, `getViewState`, `restoreViewState`, `canClose`, `dispose`, and subscription cleanup. Document IDs and account IDs must come from existing owners.

Treat one surface being visible in two places as a conflict: focus the existing instance, offer a supported companion view, or use an explicitly supported independent document session. Never duplicate a complete Workspace Pro shell inside each pane.

## Preserve state while arranging panes

The current shell caches frames by `app.hostedFrameId || app.id`, and `showFrame` hides every frame except one. Multi-view requires replacing that single-visible-frame assumption for participating surfaces, while retaining ordinary navigation behavior elsewhere. `activateApp` also changes department, panels and native backing tabs; it is not a pane renderer and should not be called once for every leaf.

Keep app mounts in a stable surface layer and compute leaf rectangles from the split tree. Moving a divider, showing the manager or maximizing a pane should change layout bounds and visibility only. This is the smallest necessary adaptation to the original destructive rendering algorithm; preserve the supplied styling and toolbar behavior.

React state depends on component position, type and keys. Stable keys are necessary but do not preserve a component across an arbitrary change of parent; keep mounting positions stable and verify state continuity. [React state preservation](https://react.dev/learn/preserving-and-resetting-state)

For DOM-owned same-document surfaces, `Element.moveBefore()` can preserve iframe and interaction state during supported moves. It has limited browser availability; feature-detect and test the actual Slate runtime. The research browser exposes it, but Electron compatibility was not tested. Prefer stable containers over relying on reparenting. [MDN moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)

Observe pane dimensions, batch layout work to animation frames, and call each app's existing resize/invalidate method. `ResizeObserver` reports element box changes, which is appropriate when a divider moves without resizing the outer window. Avoid feedback loops between resize observation and sizing. [MDN ResizeObserver](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver)

## Linked views

Define what is linked per adapter: file selection, contact ID, project ID, time range or map viewport. Do not broadcast a universal untyped selection and let every app guess its meaning.

- Global means the current workspace/tab context, not every window on the computer.
- A/B/C/D link only compatible views in that layout and context.
- Independent has its own selection/filter state; it does not silently create a second editable database.
- Include origin view ID and a revision/event ID to avoid update loops and stale responses.
- Switching accounts or projects invalidates incompatible view references.
- Late preview/search results must not overwrite a newer selection.
- Use existing app bridges and authorization. Layout actions must not trigger external mutations.

## Tab rollout and practical layouts

These are proposed layouts, not claims that the listed subviews already have embeddable adapters. Inventory every current registry entry before enabling it.

| Existing destination or family | Useful arrangement | Initial constraint |
|---|---|---|
| Strategy Builder (`arduplan`) | Original canvas + tasks + KPIs + rule inspector | First pilot; one canonical plan. Fix lifecycle defects before distributing the engine. |
| File Browser (`fileBrowser`) | Browser + Universal Preview + details | Reuse `workspace-pro-media-preview.js`; no second preview application. |
| Drive/Docs/Sheets/Business Files inner views | Source list + selected file + metadata | These share `hostedFrameId: slate-workspace`. One existing frame cannot show several sections simultaneously; add owner-supported subviews first. |
| Document Studio (`resume`, internal Cover Letter) | Editor + source references + rendered document | One editor owner; additional editors require document-session support. |
| Smart Sheets / internal Spreadsheets | Grid + timeline/chart + record detail | Preserve current hidden-tab/inner-menu decisions. |
| Slate Regimen / Calendar / Meetings | Schedule + selected session + notes | Preserve calendar ownership; apply the previously requested Meetings consolidation before publishing duplicate navigation. |
| Interview Workspace | Preparation + notes/canvas + session tools | Native owner adaptation needed. Home's Interview Tools frame stays Home-owned until a supported sharing contract exists. |
| Profile / Human Core / Skills | Profile + skills + opportunity detail | Preserve Professional Profile widget/right-panel plan and original UI. |
| RM / Account Brief | Contacts or deals + brief + activity | Keep one record authority and Google Contacts inside RM. |
| Projects / Construction / Quality / Timesheets | Records + selected record + related documents | Match project IDs; write ownership remains with each module. |
| Asset & Project Library | Assets + project + inspector/preview | Keep the Resources & Data destination; do not revive its duplicate Project Management tab. |
| Mail (`cusana-mail`) | Inbox + conversation + attachment preview | Gmail already works read-only. Layout support does not grant send permission or duplicate drafts. |
| Persona Messaging | Conversations + current thread + contact details | Registry still points at `/frames/persona-messaging/index.html`; resolve the user's requested real `/apps/persona/index.html` ownership correction before adapting. |
| E-Commerce / LEXSTRATUM / Slate Security | Existing app + supported details/reference view | Start single instance; no speculative duplicate transactional editors. |
| Settings APIs / Diagnostics / Connections | Settings navigation + selected section, optional status companion | Respect the prior consolidation request; one settings writer and no duplicated global dialogs. |
| Overview / Apps / AI Chat / Data Steward / Opportunity Analysis / Business Plan | Original native screen + approved companion | Native backing buttons select one center application today; locate React source before enabling independent views. |
| Notes / XELIME widgets / General Knowledge | Widget or knowledge source + related reference | Reuse existing widget owner. Hidden Notes/Portfolio/Slate OS modules remain hidden. |

Home remains its existing shell route. Modal actions remain actions, not launchable multi-view panes. Previously hidden systems can expose supported companion capabilities only through their owning destination or widget; they must not reappear as duplicate tabs.

## Interaction and resource requirements

- Add one compact **Layout** control for the active tab. Keep the requested compact workspace switcher, existing controls, outer dock and window hierarchy unchanged.
- Preserve original toolbar/menu presentation and exact CSS values where practical. Compare source and implementation at the same viewport before claiming visual parity.
- Use axis-correct arrow keys and accessible separator naming, orientation and current/min/max values; associate each separator with its controlled pane. Test focus after maximize, restore and close. The WAI splitter pattern describes these semantics and notes that its example review is still in progress. [WAI Window Splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)
- Use pointer capture during resizing; release on pointer up/cancel. Test crossing iframe boundaries.
- Start with a default maximum of four visible heavy views. Offer six only where measured costs and minimum dimensions permit; this is a proposed resource policy, not a browser limit.
- Pause hidden visual refresh and dispose subscriptions/observers on real close. Closing a pane must not delete its underlying record.
- Keep requests shared through existing service/cache owners. Four panes must not cause four OAuth refresh loops, polling loops or AI runs.
- Layout restoration must not automatically send messages, run AI, start recording, or invoke mutations. AI tests, if later needed, must use the project's explicit Ollama provider/model rules.

## Implementation sequence and proposed files

1. **Baseline and ownership:** create an isolated worktree, compare installed/source files, capture the original UI, list each registry entry's owner, source build, supported views and storage scope. Preserve unrelated edits.
2. **Repair the reusable engine:** implement correct preset trees and non-destructive pane mounting; consolidate `change`; make save status truthful; add real linking and resize constraints. Keep these changes isolated until verified.
3. **Extract presentation/layout:** proposed new files beside `workspace-pro-tabs.js`: `workspace-pro-multiview.js` and `workspace-pro-multiview.css`. They are not created by this research. Adapt original source rather than redraw it. Extend existing registry entries with capabilities.
4. **First pilots:** Strategy Builder with one editor and derived views, then File Browser with its existing Preview. Prove selection and state continuity, not just visible columns.
5. **App adapters:** migrate framed apps individually; resolve shared-frame sections explicitly; locate and adapt native React source. An unsupported tab stays functional in Single mode with a clear capability explanation.
6. **Persistence and recovery:** versioned layout migration, validation, account/project switching, missing/hidden app handling, unsaved-close flow and restore after reload.
7. **Broader rollout:** enable only verified destinations. Cross-application compositions come after per-tab multi-view works; avoid changing department ownership to achieve them.
8. **Documentation and release:** update `WINDOW_REGISTRY.md`, `PANEL_REGISTRY.md`, `MODULE_REGISTRY.md`, `BUTTON_FUNCTION_MAP.md`, `BUG_LOG.md` and `CHANGELOG.md` with the actual implemented changes. Back up only affected installed files; do not overwrite a newer installed tabs script from an older source copy. No Host restart is part of this work.

## QC gates

All implementation checks below are PENDING. The two reproduced current defects above are research findings, not passing acceptance results.

| ID | Check | Required evidence |
|---|---|---|
| MV-01 | Single, side by side, stacked, quad, six | Measured pane bounds; quad is 2×2 and six is 2×3. |
| MV-02 | Open/close manager; resize; swap; maximize/restore | Same mounted view identity and load count; selection, caret, draft and scroll preserved. |
| MV-03 | Switch tabs and return | Per-tab layout and document sessions retained; no duplicate listeners. |
| MV-04 | Two views of the same record | Both receive committed updates; concurrent edits handled by the existing document owner. |
| MV-05 | Independent and named groups | Only compatible linked panes change. Independent selection remains independent. |
| MV-06 | File Browser to Preview | Correct file/account/source and renderer; stale requests do not replace the latest selection. |
| MV-07 | Shared-frame aliases | No stolen iframe, blank pane or silently changed section in another pane. |
| MV-08 | Native React tab | Original UI, stable mounting and real source build; no DOM cloning or minified patch. |
| MV-09 | Close with unsaved work | Existing close policy followed; pane removal never deletes business data. |
| MV-10 | Reload/corrupt layout/unavailable source | Safe restore or explicit fallback without erasing unrelated preferences. |
| MV-11 | Narrow screen, zoom, keyboard, pointer across iframe | Minimum dimensions, reachable controls, usable focus and accessible splitter state. |
| MV-12 | 1/2/4/6 views and repeated open/close | Record heap, frame/listener counts, network calls and resize responsiveness; no growing resource leaks. |
| MV-13 | Hidden tabs and prior navigation consolidation | No resurrection of Notes, Calendar, Portfolio, Slate OS or duplicate department placements. |
| MV-14 | Source/production visual comparison | Same viewport screenshots and computed geometry against original HTML; approved inner UIs preserved. |
| MV-15 | Host and mutation boundary | No Host edits/restart; layout actions do not invoke sends, external writes or inference. |

The practical first milestone is **one reusable layout controller plus two verified adapters**, not a bulk iframe wrapper around every tab. That establishes the state/lifecycle contract needed to expand safely.
