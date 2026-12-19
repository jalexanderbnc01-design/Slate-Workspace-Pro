# Tab Inventory

## Scope and counting

- **38 navigation tabs** are present in `nav.ce-tabs-belt`: **25 original Career Engine tabs + 13 integrated Slate application tabs**.
- **Session Log** and **Settings** are separate topbar controls, not `.ce-tabs-belt` buttons; they are documented separately below.
- **Shopify Control** is hosted inside the existing **Shopify** tab. It is an application interface, not a 39th navigation tab, and is not counted twice.
- Per-tab structure diagrams are in [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md). Capability comparisons are in [APP_CAPABILITY_MATRIX.md](APP_CAPABILITY_MATRIX.md).
- UI status describes whether a local interface renders. It does **not** mean that backend-connected functionality is available.

## Career Engine — 25 original navigation tabs

### 1. Main UI

- **Purpose:** Local XELIME career workspace and overview.
- **Key capabilities:** Career overview; identity, skills, opportunities, applications, resume, portfolio, development, services, intelligence, GitHub Center, and analytics navigation.
- **UI status:** Working
- **Functional status:** Local UI; external integrations disabled.
- **Editable:** Partial — compiled shell; related editable subapp sources exist upstream.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Main UI`.

### 2. Interview Workspace

- **Purpose:** Interview preparation, practice, records, and review workspace.
- **Key capabilities:** Session toolbar; preparation and records navigation; checklist; skills overlap; role notes; captured signals; awareness and knowledge reference.
- **UI status:** Working
- **Functional status:** Local shadow-DOM workspace; AI/backend actions limited.
- **Editable:** Partial — verified upstream interview source; destination runtime is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Interview Workspace`.

### 3. Career Plan

- **Purpose:** Career progression routes, stages, assessments, and planning.
- **Key capabilities:** Route overview and filters; progression matrix; route planner/comparison; assessments; development; milestones; history; canvas editor.
- **UI status:** Working
- **Functional status:** Local progression UI; connected services limited.
- **Editable:** Partial — verified upstream career-plan source; destination runtime is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Career Plan`.

### 4. Data Steward

- **Purpose:** Local governance, approvals, findings, agents, and readiness tracking.
- **Key capabilities:** Overview/inbox/approvals/findings; task plans; readiness hub; decisions; agents; operations; permissions; architecture audit; analytics and briefings.
- **UI status:** Working
- **Functional status:** Standalone local runtime; external writes and services limited.
- **Editable:** Partial — verified upstream steward source; destination runtime is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Data Steward`.

### 5. Profile

- **Purpose:** Canonical career profile through the Career Doc interface.
- **Key capabilities:** Profile editing; compiled context; sync/precedence; import/export; role and evidence sections.
- **UI status:** Working
- **Functional status:** Career Doc iframe renders locally; AI services disabled.
- **Editable:** Partial — Career Doc source exists upstream; shell is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Profile`.

### 6. Columbus Jobs

- **Purpose:** Local job dashboard and target-job import workflow.
- **Key capabilities:** Job dashboard; filters; job list/details; target import controls; live-feed status.
- **UI status:** Limited
- **Functional status:** Local dashboard renders; live job feed requires a service.
- **Editable:** Partial — compiled shell and job UI; no standalone editable source verified.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Columbus Jobs`.

### 7. Skills

- **Purpose:** Skill records and graph management through the Launch System.
- **Key capabilities:** Skill manager; graph builder; skill records; evidence and import/export controls.
- **UI status:** Working
- **Functional status:** Launch System HTML frame renders locally.
- **Editable:** HTML asset editable; global shell compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Skills`.

### 8. XELIME System

- **Purpose:** Unified career management prototype.
- **Key capabilities:** Career overview; career paths; job opportunities; skills matrix; portfolio manager; freelance/XELIME workspace.
- **UI status:** Working
- **Functional status:** Slate Home HTML frame renders locally.
- **Editable:** HTML asset editable; global shell compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `XELIME System`.

### 9. Apps

- **Purpose:** Native Apps tab shell.
- **Key capabilities:** No workspace content added yet.
- **UI status:** Placeholder
- **Functional status:** Explicit empty native workspace; no application frame.
- **Editable:** No — compiled shell placeholder.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Apps`.

### 10. Tasks

- **Purpose:** Native Tasks tab shell.
- **Key capabilities:** No workspace content added yet.
- **UI status:** Placeholder
- **Functional status:** Explicit empty native workspace; no application frame.
- **Editable:** No — compiled shell placeholder.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Tasks`.

### 11. Flow

- **Purpose:** Native Flow tab shell.
- **Key capabilities:** No workspace content added yet.
- **UI status:** Placeholder
- **Functional status:** Explicit empty native workspace; no application frame.
- **Editable:** No — compiled shell placeholder.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Flow`.

### 12. Media

- **Purpose:** Native Media tab shell.
- **Key capabilities:** No workspace content added yet.
- **UI status:** Placeholder
- **Functional status:** Explicit empty native workspace; no application frame.
- **Editable:** No — compiled shell placeholder.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Media`.

### 13. Shopify

- **Purpose:** Existing Shopify tab hosting the Shopify Control simulation interface.
- **Key capabilities:** Shopify Control: Simulation/Live Store mode, Safe Mode, Overview, Simulation, Products, Orders, Inventory, Customers, Website, Marketing, Analytics, AI Agent, Activity, Settings, store health, system status, quick controls, and AI command bar.
- **UI status:** Working (hosted)
- **Functional status:** Simulation UI works; live store authentication/writes disabled.
- **Editable:** Yes — single-file HTML source; hosted in this existing tab, not a new tab.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Shopify`.

### 14. Clay Pipeline

- **Purpose:** Local Clay pipeline controls and lead/company tables.
- **Key capabilities:** Ingest controls; company rows; qualified leads; Clay column/API setup; activity and webhook status.
- **UI status:** Limited
- **Functional status:** Local controls render; Clay webhook/API is disabled.
- **Editable:** Partial — compiled shell; no standalone editable source verified.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Clay Pipeline`.

### 15. Notion

- **Purpose:** Notion bridge panel in the Career Launch System.
- **Key capabilities:** Workspace-to-Notion bridge; fetch current page; send to Notion; import from Notion; search.
- **UI status:** Limited
- **Functional status:** HTML frame renders; Notion connection is disabled.
- **Editable:** HTML asset editable; global shell compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Notion`.

### 16. Settings → APIs

- **Purpose:** API and provider settings entry point.
- **Key capabilities:** Settings modal; API Setup; settings prototype iframe; underlying Launch System workspace retained.
- **UI status:** Limited
- **Functional status:** Settings UI renders; credentials and external providers are not connected.
- **Editable:** HTML settings asset editable; global shell compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Settings → APIs`.

### 17. Career Doc

- **Purpose:** Document Studio and resume/cover-letter workspace.
- **Key capabilities:** Shell document controls; Career Profile; Job Tracker; Resume Builder; Cover Letter; Review Center; Document Manager.
- **UI status:** Working
- **Functional status:** Document Studio renders locally; AI generation is disabled.
- **Editable:** Partial — verified upstream Career Doc source; shell is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Career Doc`.

### 18. Cover Letter

- **Purpose:** Cover-letter tailoring desk.
- **Key capabilities:** Tone selection; Build Cover Letter control; generated-document area.
- **UI status:** Limited
- **Functional status:** Shell UI renders; generation requires configured AI/backend.
- **Editable:** Partial — related editable modules exist; shell control is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Cover Letter`.

### 19. Checklist Steps

- **Purpose:** Application checklist and step-roadmap generator.
- **Key capabilities:** Checklist Pipeline Tracker; Build Application Steps; Create Full Packet; roadmap area.
- **UI status:** Limited
- **Functional status:** Shell UI renders; generation requires input and AI/backend.
- **Editable:** Partial — related editable modules exist; shell control is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Checklist Steps`.

### 20. Match Score Matrix

- **Purpose:** Job-fit and keyword analysis entry point.
- **Key capabilities:** Analytical Engine Ready state; target description input; Analyze Job control; fit and keyword output area.
- **UI status:** Limited
- **Functional status:** Shell UI renders; analysis requires input and AI/backend.
- **Editable:** Partial — related editable modules exist; shell control is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Match Score Matrix`.

### 21. Portfolio Site

- **Purpose:** Standalone portfolio HTML experience.
- **Key capabilities:** Portfolio overview; design sections; resume/gallery/archive embeds; local unavailable map panel.
- **UI status:** Working
- **Functional status:** HTML frame renders; external map is disabled.
- **Editable:** Partial — legacy HTML assets; canonical editable portfolio source requires approval.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Portfolio Site`.

### 22. File Browser

- **Purpose:** Local knowledge browser and document library.
- **Key capabilities:** Folders and tags; knowledge collections; documents/library; local browser controls.
- **UI status:** Working
- **Functional status:** Knowledge Browser frame renders locally.
- **Editable:** Compiled/bundled destination runtime; editable provenance limited.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `File Browser`.

### 23. Data Matrix

- **Purpose:** Cube decision-axis and local SQL data workspace.
- **Key capabilities:** Decision-axis views; SQL.js database controls; local WASM asset; existing data views.
- **UI status:** Degraded
- **Functional status:** Local frame and WASM load; pre-existing toFixed error remains.
- **Editable:** HTML asset editable; global shell compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Data Matrix`.

### 24. Notes

- **Purpose:** Workspace notes and session-log destination.
- **Key capabilities:** Workspace Notes Notepad; sync/status; notes editor and reference controls.
- **UI status:** Working
- **Functional status:** Local notes UI; Session Log topbar control activates this view.
- **Editable:** Compiled shell UI; no separate editable source verified.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Notes`.

### 25. AI Chat

- **Purpose:** Local Slate AI chat console.
- **Key capabilities:** Provider/status area; New Chat; Command Center; chat modes; conversations; context/knowledge panels; send controls.
- **UI status:** Limited
- **Functional status:** Chat UI renders; no enabled AI provider/backend connection.
- **Editable:** Partial — related editable AI components exist; live shell is compiled.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `AI Chat`.

## Integrated Slate applications — 13 navigation tabs

### 1. Slate Workspace

- **Purpose:** Google-workspace-style launcher and recent workspace content.
- **Key capabilities:** Account/connect controls; Home, Mail, Calendar, Drive, Docs, Sheets, Tasks, Contacts, APIs & Services navigation; recent files and priority mail.
- **UI status:** Working
- **Functional status:** Local launcher UI; Google connection disabled.
- **Editable:** Yes — React/TS source; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate Workspace`.

### 2. Slate Notes

- **Purpose:** Notes reader, workspace navigator, and document inspector.
- **Key capabilities:** Reading toolbar; left navigator; Story Vault/document workspace; briefing/editor controls; right inspector; status bar.
- **UI status:** Working
- **Functional status:** Reader frame renders locally; Notion/AI integrations disabled.
- **Editable:** Yes — React/TS source; compiled reader frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate Notes`.

### 3. Slate Regimen

- **Purpose:** Daily planning, tasks, habits, focus, and reflection.
- **Key capabilities:** Today, Planning, Tasks, Habits, Focus, Check-In, Reflect; Operations and Personal groups; schedule/capacity overview; settings.
- **UI status:** Working
- **Functional status:** Local planning UI; external services disabled.
- **Editable:** Yes — React/TS source; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate Regimen`.

### 4. Smart Sheets

- **Purpose:** Lattice master planner and operational command workspace.
- **Key capabilities:** Grid, Timeline, Node, Orbit, Command, Help, Upgrades; master planner; operational decisions; AI command engine and resource controls.
- **UI status:** Working
- **Functional status:** Planner UI renders locally; AI command behavior is local/limited.
- **Editable:** Yes — TSX source; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Smart Sheets`.

### 5. Human Core

- **Purpose:** Workforce, talent, hiring, and organizational dashboard.
- **Key capabilities:** Command, People, Talent AI, Org Map, Hiring, Requests, Health, Schedule; workforce feed; Core AI/terminal copilot.
- **UI status:** Working
- **Functional status:** Local dashboard UI; backend actions disabled.
- **Editable:** Yes — React/TS source and approved persona dataset; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Human Core`.

### 6. LEXSTRATUM

- **Purpose:** Legal, employment, evidence, and rights intelligence workspace.
- **Key capabilities:** Dashboard and practice-area navigation; case intake; evidence and findings; chronology; document/legal libraries; communication center; intelligence panel.
- **UI status:** Working
- **Functional status:** Local case UI; private database and external integrations excluded/disabled.
- **Editable:** Yes — React/TS source and approved seed data; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `LEXSTRATUM`.

### 7. Slate OS

- **Purpose:** Prototype operating-system and design workspace.
- **Key capabilities:** System scan; sectors/navigation; operational blueprint; design archive; object analysis; preview/integration panel.
- **UI status:** Working
- **Functional status:** Prototype UI renders locally; external integrations disabled.
- **Editable:** Yes — recovered editable TSX source; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate OS`.

### 8. Slate Calendar

- **Purpose:** Chronos calendar and event workspace.
- **Key capabilities:** Today and month/week/day/agenda/year views; AI Quick Add; calendars/filters; month grid and event editor.
- **UI status:** Working
- **Functional status:** Local calendar UI; backend and AI quick-add services disabled.
- **Editable:** Yes — React/TS source; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate Calendar`.

### 9. Persona Messaging

- **Purpose:** Signal social and intelligence feed hosted under the Persona Messaging label.
- **Key capabilities:** Pulse, Communities, News, Network, Projects; For You/Following/Community feeds; 3D/canvas preview; composer/status controls.
- **UI status:** Working
- **Functional status:** Local Signal UI; external messaging/network services disabled.
- **Editable:** Yes — recovered editable TSX source; compiled frame; label mismatch noted.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Persona Messaging`.

### 10. VPN Client Dashboard

- **Purpose:** VPN node, tunnel, security, and performance dashboard.
- **Key capabilities:** Connection status; secure node directory and regions; WireGuard/OpenVPN/IKEv2 controls; threat shield; speed profiler; history.
- **UI status:** Working
- **Functional status:** Dashboard is disconnected/local; no native VPN tunnel is connected.
- **Editable:** Yes — recovered editable TSX source in destination; compiled frame.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `VPN Client Dashboard`.

### 11. ArduPlan

- **Purpose:** ArduBlock plan engine and project planning canvas.
- **Key capabilities:** New/Save/Save As/Open; plan library; task list; rules; plan configuration; status sensors; pace calculators; telemetry footer.
- **UI status:** Working
- **Functional status:** Local HTML plan engine; external services disabled.
- **Editable:** Yes — single HTML source; served frame is a guarded copy.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `ArduPlan`.

### 12. Slate Asset & Project Library

- **Purpose:** Asset Vault for assets, projects, lifecycle, and financial intelligence.
- **Key capabilities:** Search and New Asset; Overview, Operations, Assets, Projects, Lifecycle, Financials, Intelligence, Types, Orgs, Links, Media, Database and Slate navigation; inspector and recent activity.
- **UI status:** Working
- **Functional status:** Local asset library UI; external integrations disabled.
- **Editable:** Yes — raw HTML/JS/CSS source; served frame includes guard/host adjustments.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate Asset & Project Library`.

### 13. Slate Universal Preview

- **Purpose:** Local file inspection, preview, and properties studio.
- **Key capabilities:** Compatibility/Library/Details; file collections and filters; bundled demo library; preview/playback; properties inspector; actions and conversions.
- **UI status:** Working
- **Functional status:** Preview UI renders with bundled demo content; some renderers/services limited.
- **Editable:** Yes — TypeScript source; compiled frame; static smoke test has a missing-icon issue.
- **Structure:** [UI_ARCHITECTURE.md](UI_ARCHITECTURE.md), section `Slate Universal Preview`.

## Hosted interface — not an additional tab

### Shopify Control

- **Hosted in:** the existing Career Engine `Shopify` navigation tab.
- **Purpose:** safe store simulation and operational control UI.
- **Key capabilities:** Simulation/Live Store mode, Safe Mode, Overview, Simulation, Products, Orders, Inventory, Customers, Website, Marketing, Analytics, AI Agent, Activity, Settings, Store Health, System Status, Quick Controls, and AI Command Bar.
- **UI status:** Working hosted frame.
- **Functional status:** Simulation works; live store authentication and writes are disabled.
- **Editable:** `apps/shopify-control/index.html`; served frame is `apps/career-engine/public/frames/shopify-control/index.html` with the local-only guard injected.
- **Counting:** included in the Shopify tab's working-interface count; no separate navigation tab is added.

## Global controls — not navigation tabs

### Session Log

- Actual label: `Session Log`, in the topbar outside `nav.ce-tabs-belt`.
- Observed behavior: activates the `Notes` / Workspace Notes Notepad view.
- It is not counted as a separate application tab.

### Settings

- Actual label: `Settings`, in the topbar outside `nav.ce-tabs-belt`.
- Observed behavior: opens a settings modal containing API Setup and `settings-prototype.html`.
- It is not counted as a separate application tab.

## Nested navigation not counted as global tabs

The Main UI workspace has its own sections: Overview, Identity, Skills, Opportunities, Job Feed, Applications, Resume, Portfolio, Portfolio Site, Development, Services, XELIME Intelligence, GitHub Center, and Analytics. These are nested workspace navigation, not additional global `.ce-tabs-belt` tabs.
