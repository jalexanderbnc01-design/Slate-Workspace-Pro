# Tab Relationships

## Current composition

```text
Target Settings / Career Engine local state
├── Native Career Engine tabs
│   ├── Shadow-DOM workspaces
│   ├── HTML frames
│   └── Compiled shell controls
└── #workspace-pro-application-host
    ├── 13 standalone Slate application iframes
    └── Shopify Control iframe hosted in the existing Shopify tab
```

The global shell supplies navigation and panel context. The center host supplies isolated application frames. No cross-application adapter, bridge, database, or backend synchronization is implemented in the destination.

## Shared context and potential relationships

These are **potential future relationships**, not claims of implemented integration:

| Relationship | Shared context | Current boundary |
|---|---|---|
| Career Engine ↔ Career Doc / Profile | Profile, target job, resume, cover letter, review, documents | Career Doc is an embedded frame; shell-side bridge handlers are compiled and not a new destination integration. |
| Interview Workspace ↔ Career Plan ↔ Data Steward | Preparation, progression routes, tasks, evidence, findings, approvals | Local modules coexist; no automatic cross-module write or synchronization is implemented. |
| Main UI / Skills / XELIME System ↔ Columbus Jobs | Skills, opportunities, job records, target settings | Shared conceptual career context; live job services are disabled. |
| Notes / AI Chat / Slate Notes | Notes, context, briefing, and document drafting | Independent UIs; no shared note store or AI connection is implemented. |
| Slate Calendar ↔ Slate Regimen | Events, tasks, habits, focus, and schedules | Separate local applications; no calendar synchronization is implemented. |
| Smart Sheets / ArduPlan / Slate Asset & Project Library | Plans, projects, tasks, assets, and financial/lifecycle records | Separate data models and frames; no merge or shared database is implemented. |
| Slate Universal Preview ↔ file-based applications | File inspection, metadata, preview, and renderer selection | Preview is independent; it does not provide a universal backend or shared file service. |
| Shopify Control ↔ Slate Workspace Shopify integration files | Store modes, products, orders, and operational controls | Only the hosted Control UI is composed. Live store APIs and writes are disabled. |
| Human Core ↔ Career Engine | People, talent, hiring, and organizational records | Separate workforce UI; no personnel data synchronization is implemented. |
| Slate OS / Persona Messaging / VPN Client Dashboard | Prototype system, social, and network interfaces | Independent prototype UIs; no external network or messaging connection is implemented. |

## State and isolation

- Each standalone Slate application has its own frame and local state.
- Visited frames remain mounted while hidden, preserving frame-local state across tab switches.
- The hosted Shopify Control frame follows the same persistent-frame pattern inside the Shopify tab.
- Target Settings state was verified to survive switching into and out of an additional application.
- No claim is made that native Career Engine subapplication state is synchronized with Slate application state.

## Privacy and documentation boundary

Do not place credentials, private user data, private databases, or personal documents in these documents or in AI Studio prompts. The separately recorded operator disposition for legacy application data does not authorize unrelated personal content or future service connections.
