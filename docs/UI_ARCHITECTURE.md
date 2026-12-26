# UI Architecture

## Global interface hierarchy

```text
Slate Workspace Pro
├── Top navigation bar — header.ce-topbar
│   ├── Career Engine brand
│   ├── nav.ce-tabs-belt
│   │   ├── 25 original Career Engine tabs
│   │   └── 13 injected Slate application tabs
│   └── Global controls
│       ├── Session Log — activates Notes view
│       └── Settings — opens settings modal/prototype
├── Home route — first button in #workspace-pro-dept-bar
│   └── #workspace-pro-application-host → home/ui_wireframe_dashboard_in_center.html
├── Left Target Settings panel — .ce-panel-left
├── Center workspace — main.ce-body > section.flex-1
│   ├── Native Career Engine content
│   ├── Shadow-DOM modules and HTML frames
│   └── #workspace-pro-application-host
│       ├── 13 standalone Slate application iframes
│       └── Shopify Control iframe hosted in the Shopify tab
├── Right Action Desk — .ce-panel-right
└── Footer/status regions
    ├── XELIME local-storage footer
    └── Career Engine footer / privacy links
```

The DOM contains **38** `.ce-tabs-belt` buttons. `Session Log` and `Settings` are topbar controls outside that nav. The shell has two observed footer regions; there is not a separate editable global status-bar source file.

## Global controls

```text
Session Log (topbar control)
└── Notes / Workspace Notes Notepad

Settings (topbar control)
└── Modal
    ├── API Setup
    └── settings-prototype.html iframe
```

## Layout, resizing, frames, and state

- The compiled shell uses flex layout at desktop widths: left panel approximately 290px, right panel approximately 300px, and a flexible center with `min-w-0`.
- Compiled CSS includes collapsed-panel states; no independently editable docking/resizing system was recovered or integrated.
- `#workspace-pro-application-host` is an absolute center-overlay with `inset: 0` and `z-index: 30`. Frames fill the host and have a 560px minimum height.
- Frames use sandbox attributes including `allow-scripts`, `allow-same-origin`, `allow-forms`, `allow-modals`, and `allow-downloads`; they are same-origin sandboxed frames, not cross-origin-isolated applications.
- Visited frames are hidden rather than destroyed and are reused on return. Target Settings and additional-frame state preservation were verified in the Phase 2 matrix.
- Shopify Control uses the same persistent host inside the existing Shopify tab; it does not create another navigation button.
- Home uses the same persistent center host as framed applications and is the default route. It is a shell route, not a department or registered application, so the existing nine departments and 34 application tabs remain unchanged.
- The Home HTML is preserved as the supplied source document. Its own internal iframe/srcdoc panels and overlays remain inside the Home frame; the shell bridge only handles explicit handoffs to existing registered applications.
- `local-only.js` blocks API/cross-origin fetch/XHR, WebSocket, EventSource, and beacons. Plain CDN script/link requests can still occur in legacy HTML tools. The copied Portfolio Site HTML has its external map iframe replaced with a local-unavailable panel.

## Per-tab interface structures

### Main UI

```text
Main UI
├── XELIME sidebar
│   ├── Overview / Identity / Skills / Opportunities
│   ├── Job Feed / Applications / Resume / Portfolio
│   ├── Portfolio Site / Development / Services
│   └── XELIME Intelligence / GitHub Center / Analytics
├── Main workspace
│   ├── Career overview and evidence cards
│   ├── Opportunity radar
│   └── Quick actions
└── Local-storage footer
```

### Interview Workspace

```text
Interview Workspace (shadow DOM)
├── Session toolbar — Sessions / Presets / Focus / Export
├── Preparation — Overview / Q&A bank / Communication / Career alignment
├── Records / Execution / Practice / Follow-up / Reference
├── Center workspace
│   ├── Preparation checklist
│   ├── Requirements and skills overlap
│   ├── Role notes and captured signals
│   └── Awareness / knowledge reference / quick note
```

### Career Plan

```text
Career Plan
├── Route overview and filters
├── Progression matrix
├── Route planner / comparison / career paths
├── Assessments / Development / Milestones / History
├── Financial / Business / Knowledge / Canvas editor
└── Route execution details
```

### Data Steward

```text
Data Steward
├── Overview / Inbox / Approvals / Findings
├── Task Plans / Readiness Hub / Decisions
├── Agents / Operations / Permissions & Core
├── Architecture Audit
└── Career Analytics / Briefings & Assistant
```

### Profile

```text
Profile
└── Career Doc iframe — Canonical Master Profile
    ├── Profile editor / compiled context
    ├── Sync and precedence
    ├── Import/export controls
    └── Role and evidence sections
```

### Columbus Jobs

```text
Columbus Jobs
├── Job dashboard and filters
├── Job list / details
├── Target import controls
└── Live-feed status — service unavailable locally
```

### Skills

```text
Skills
└── Career Launch System iframe
    ├── Skill manager / graph builder
    ├── Skill records and evidence
    └── Import/export controls
```

### XELIME System

```text
XELIME System
└── Slate Home iframe
    ├── Career overview / career paths
    ├── Job opportunities / skills matrix
    ├── Portfolio manager
    └── Freelance / XELIME workspace
```

### Apps

```text
Apps
├── Top navigation
└── Main workspace
    └── No workspace content added yet.
```

### Tasks

```text
Tasks
├── Top navigation
└── Main workspace
    └── No workspace content added yet.
```

### Flow

```text
Flow
├── Top navigation
└── Main workspace
    └── No workspace content added yet.
```

### Media

```text
Media
├── Top navigation
└── Main workspace
    └── No workspace content added yet.
```

### Shopify

```text
Shopify (existing tab; hosts Shopify Control)
├── Native shell empty workspace — covered by hosted frame
└── Shopify Control iframe
    ├── System bar — Simulation / Live Store / Safe Mode
    ├── Navigation — Overview / Simulation / Products / Orders /
    │   Inventory / Customers / Website / Marketing / Analytics /
    │   AI Agent / Activity / Settings
    ├── Main workspace — Store Performance / Quick Controls /
    │   simulation feed / catalog and order views
    ├── Right inspector — Store Health / System Status
    └── AI Command Bar
```

### Clay Pipeline

```text
Clay Pipeline
├── Ingest controls / simulation
├── Companies table
├── Qualified job leads
├── Clay column and API setup
└── Activity / webhook status — service unavailable
```

### Notion

```text
Notion
└── Career Launch System iframe
    ├── Workspace ↔ Notion bridge
    ├── Fetch current page / Send to Notion
    ├── Import from Notion
    └── Search
```

### Settings → APIs

```text
Settings → APIs
├── Settings modal
│   ├── API Setup
│   └── settings-prototype.html iframe
└── Underlying Launch System workspace
```

### Career Doc

```text
Career Doc
├── Shell controls — Resume Template Generator /
│   Build Resume / Create Full Packet
└── Document Studio iframe
    ├── Career Profile / Job Tracker
    ├── Resume Builder / Cover Letter
    ├── Review Center / Document Manager
```

### Cover Letter

```text
Cover Letter
├── Tailoring Desk / tone selection
├── Build Cover Letter control
└── Generated document area — AI/backend unavailable
```

### Checklist Steps

```text
Checklist Steps
├── Checklist Pipeline Tracker
├── Build Application Steps / Create Full Packet
└── Step roadmap area — input/AI required
```

### Match Score Matrix

```text
Match Score Matrix
├── Analytical Engine Ready state
├── Target description input
├── Analyze Job control
└── Fit/keyword output area — AI/backend required
```

### Portfolio Site

```text
Portfolio Site
└── Portfolio HTML iframe
    ├── Portfolio overview and design sections
    ├── Resume / gallery / archive embeds
    └── Local unavailable map panel
```

### File Browser

```text
File Browser
└── Knowledge Browser iframe
    ├── Folders / tags
    ├── Knowledge collections
    ├── Documents / library
    └── Local browser controls
```

### Data Matrix

```text
Data Matrix
└── Cube Decision Axis HTML frame
    ├── Decision-axis / data views
    ├── SQL.js local database controls
    ├── Local WASM asset
    └── Pre-existing toFixed error — degraded
```

### Notes

```text
Notes
└── Workspace Notes Notepad
    ├── Sync/status
    ├── Notes editor / reference controls
    └── Session Log topbar entry point
```

### AI Chat

```text
AI Chat
├── Slate AI local console
├── Provider/status area — no enabled providers
├── New Chat / Command Center
├── Chat modes / conversations / context panels
└── Send/action controls — backend disabled
```

### Slate Workspace

```text
Slate Workspace
├── Header / account and Connect Google controls
├── Left navigation — Home / Mail / Calendar / Drive / Docs /
│   Sheets / Tasks / Contacts / APIs & Services
├── Main workspace — greeting / Recent Files / Priority Mail
└── Right details inspector
```

### Slate Notes

```text
Slate Notes Reader
├── Reading toolbar — Workspace / RSVP / Bionic / Focus / Commands
├── Left navigator
├── Document workspace — Story Vault / briefing / editor
├── Right inspector — Bots / Inspector / Settings
└── Status bar
```

### Slate Regimen

```text
Slate Regimen
├── Header
├── Sidebar — Today / Planning / Tasks / Habits / Focus /
│   Check-In / Reflect / Operations / Personal / System
├── Main overview — tasks / focus / schedule / daily capacity
└── Classic/settings controls
```

### Smart Sheets

```text
Smart Sheets / Lattice
├── Icon navigation — Grid / Timeline / Node / Orbit /
│   Command / Help / Upgrades
├── Master Planner header
├── Planner grid / operational decisions
├── AI command engine / resource controls
└── Status footer
```

### Human Core

```text
Human Core
├── Header / system status
├── Navigation — Command / People / Talent AI / Org Map /
│   Hiring / Requests / Health / Schedule
├── Organizational command / workforce feed
├── Core AI / terminal copilot
└── Footer
```

### LEXSTRATUM

```text
LEXSTRATUM
├── Header / approval gate / readiness
├── Workspace navigation — Dashboard / All Cases /
│   practice areas / global tools
├── Case workspace — intake / evidence / findings / chronology
├── Document and legal libraries / communication center
└── Right intelligence panel
```

### Slate OS

```text
Slate OS
├── Header / system scan
├── Left system sectors/navigation
├── Main operational blueprint / design archive / object analysis
├── Right preview/integration panel
└── Footer/status
```

### Slate Calendar

```text
Slate Calendar (Chronos)
├── Header — Today / month / week / day / agenda / year /
│   AI Quick Add
├── Left calendars / filters
├── Main month grid / event editor
└── Calendar status controls
```

### Persona Messaging

```text
Persona Messaging (Signal UI)
├── Header / search / operator controls
├── Navigation — Pulse / Communities / News / Network / Projects
├── Feed — For You / Following / Community / News
├── 3D/canvas preview area
└── Footer / composer/status
```

### VPN Client Dashboard

```text
VPN Client Dashboard
├── Header / connection status
├── Secure node directory / region filters
├── Security and tunnel controls — WireGuard / OpenVPN / IKEv2
├── Threat shield / speed profiler / history
└── Footer
```

### ArduPlan

```text
ArduPlan
├── Menu bar — New / Save / Save As / Open
├── Left category sidebar / plan library
├── Center plan canvas / task list / rules
├── Right plan config / status sensors / calculators
└── Bottom footer / telemetry
```

### Slate Asset & Project Library

```text
Slate Asset & Project Library (Asset Vault)
├── Header / search / New Asset
├── Left workspace navigation — Overview / Operations / Assets /
│   Projects / Lifecycle / Financials / Intelligence / more
├── Main dashboard / portfolio intelligence
├── Right inspector / recent activity
└── Footer
```

### Slate Universal Preview

```text
Slate Universal Preview
├── Top bar — Compatibility / Library / Details
├── Left file library — collections / filters / bundled demo files
├── Center preview / viewer / playback
├── Right properties inspector — General / Technical /
│   Structure / Deps / Activity
└── Bottom status / actions
```

## Hosted Shopify Control structure

Shopify Control is documented with the Shopify tab above. Its internal navigation contains twelve sections: Overview, Simulation, Products, Orders, Inventory, Customers, Website, Marketing, Analytics, AI Agent, Activity, and Settings. It also contains Store Health, System Status, Quick Controls, simulation controls, and an AI Command Bar. It is not a separate global tab.
