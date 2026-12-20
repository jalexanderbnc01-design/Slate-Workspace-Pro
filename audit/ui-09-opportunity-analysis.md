# Phase UI-09 — Business Opportunity Analysis — Completion Report

**Date:** 2026-12-20
**Scope:** Expand the Match Score Matrix tab into a professional Opportunity Analysis workspace (8 Target Context modes, all Business Profiles) while preserving the original Employment Match Matrix.

## Result: PASS

Validated live on the dev server (`http://127.0.0.1:4311`) **and** inside the installed Slate host (`http://127.0.0.1:3002/apps/slate-workspace-pro/`). Zero console errors.

## What was built

### Navigation & subviews
- App registry label `Match Score Matrix` → **Opportunity Analysis** (`ceTabLabel` unchanged so the preserved CE tab binding still works). No new main tab — still 34 apps / 9 departments.
- New subview bar (`#workspace-pro-opportunity-subview-bar`) with two segmented views, mirroring the Profile subview pattern:
  - **Business Opportunity Analysis** → `#workspace-pro-opportunity-host` (new module)
  - **Employment Match Matrix** → original Career Engine Match Score Matrix tab, untouched
- Shell API: `getOpportunitySubview()` / `setOpportunitySubview()` exported on `window.__SWP_SHELL__`.

### Module: `workspace-pro-opportunity-analysis.js` (~1,460 lines) + CSS
Seven sections: **Overview · Assessment · Comparison · Risk Register · Evidence · Decision · History**.

- **Shared context:** live read of `workspace_pro_target_context_v1` (mode, profile, title, client, requirements, objectives) + `workspace_pro_business_profiles_v1`; "Sync from Target Context" writes a `contextSnapshot` into the assessment. No duplicated stores.
- **Assessment:** 8 default criteria with fixed weights totaling 100% (20/15/15/10/10/15/10/5). Manual 0–100 ratings; criteria labels, weights, ratings, notes all editable; add/remove custom criteria; "Reset Default Weights". Weighted score = Σ(r·w)/Σ(w of rated criteria) — computed **only** when weights total exactly 100% and ≥1 criterion is rated; unrated criteria are excluded from numerator and denominator (missing ≠ zero). Completeness %, weight-total validity warning, strongest/weakest summary, per-criterion weighted contribution.
- **Mode presets:** all 8 modes (Employment preset defers to the preserved matrix subview). Each preset declares required-evidence expectations shown in Overview/Evidence.
- **Comparison:** checkbox multi-select → side-by-side matrix (profile, type, client, decision, weighted score, completeness, resource requirements, risk notes, evidence count, per-criterion ratings with weights) + horizontal score bars. **Mixed weight/criteria models are flagged** with a "not directly comparable" warning.
- **Risk Register:** full editable records — description, 8 categories, likelihood/impact (Low/Med/High/Critical), mitigation, responsible person, review status (Open/In Review/Mitigated/Accepted/Closed), supporting evidence. 5×5 likelihood×impact matrix summary. **Open LEXSTRATUM** nav button; no implied completed reviews.
- **Evidence:** attach reference/type/note entries, per-mode expected-evidence checklist, click-to-inspect detail panel. References only — nothing fetched.
- **Decision Panel:** Pursue / Needs Research / Defer / Declined + rationale, strengths, weaknesses, outstanding questions, next steps, review date. Manual only.
- **History & data management:** New / Duplicate / Archive / Restore / Export JSON / validated Import JSON / revision log (capped 50). Store: `workspace_pro_opportunity_assessments_v1` `{version:1, assessments[], activeId}` with migration for the previous schema. Archived assessments render read-only and never touch Target Context.

### Action Desk (`workspace-pro-action-desk.js`)
- The 4 "Analyze …" actions (`bc-analyze-contract`, `fl-analyze-brief`, `bd-analyze-market`, `ip-analyze-objective`) now navigate to **Opportunity Analysis** (`matchScore`) instead of Contracts & Opportunities — AI execution stays disabled (`service-not-configured`).
- Opportunity Intelligence section gained a manual-links row: Open Opportunity Analysis, Business Plan, Strategy Builder, Contracts & Opportunities, Slate Notes, LEXSTRATUM, Smart Sheets.

## Files changed (dev project `E:\slate-workspace-pro`)

| File | Change |
|---|---|
| `apps/career-engine/public/apps/career-engine/workspace-pro-opportunity-analysis.js` | Rewritten: full 7-section workspace (~1,460 lines) |
| `apps/career-engine/public/apps/career-engine/workspace-pro-opportunity-analysis.css` | Extended: forms, grid, comparison bars, risk matrix, evidence, decision, history styles |
| `apps/career-engine/public/apps/career-engine/workspace-pro-tabs.js` | App label rename, OA subview bar/host/sync/set + shell exports, exclusion lists, footer label |
| `apps/career-engine/public/apps/career-engine/workspace-pro-action-desk.js` | 4 analyze-action retargets + manual workspace links row |
| `apps/career-engine/public/apps/career-engine/index.html` | OA css link + deferred script |
| `shared/contracts/opportunity-analysis.json` | Subview IDs aligned to implementation |

## Installed Slate copy sync (`E:\slate\slate\apps\slate-workspace-pro\apps\career-engine\`)

Same 5 files copied; path rewrites re-applied (`/frames/` → `/apps/slate-workspace-pro/frames/`, `/apps/career-engine` → `/apps/slate-workspace-pro/apps/career-engine`); `wsBackend` live-Workspace patch re-applied to `workspace-pro-tabs.js`. `node --check` clean on all installed files. No downgrade — dev and installed copies verified identical modulo the two intentional host adaptations.

## Validation results

| Check | Result |
|---|---|
| Weighted score math | `(80·20+60·15)/35 = 71.4` ✓; all-rated `(100·20+50·80)/100 = 60` ✓ |
| Missing ratings | Excluded from score; completeness 13% at 1/8 rated; score `null` when nothing rated ✓ |
| Weight validation | Total ≠100 → `weightsValid:false`, score suppressed, UI warning shown ✓ |
| Comparison | 17-row matrix, 2 score bars, mixed-model warning fires on differing weights ✓ |
| Persistence | Rating/decision/risk/evidence/revisions survive reload (localStorage) ✓ |
| Import/Export | Valid JSON import → new assessment; invalid JSON and schema-less files rejected ✓ |
| Employment subview | CE `Match Score Matrix` tab active natively; OA host hidden; state preserved on switch-back ✓ |
| Action Desk | "Open Opportunity Analysis" + all 6 nav targets present; AI actions still disabled ✓ |
| Tabs | 34 apps / 9 departments intact; slate-notes, smart-sheets, lexstratum, jobs, careerPlan, arduplan all activate ✓ |
| Console | 0 errors (only pre-existing iframe sandbox warnings) |
| Build/lint | `npm run build` ✓ `npm run lint` (tsc) ✓ |

## Screenshots (`audit/ui-09-evidence/`)

1. `01-opportunity-assessment.png` — editable scoring table
2. `02-opportunity-comparison.png` — side-by-side matrix + score bars
3. `03-risk-register.png` — risk form, matrix, records
4. `04-decision-panel.png` — Pursue selected with full decision fields
5. `05-employment-match-matrix.png` — preserved original CE subview

## Remaining integration requirements / limitations

- Opportunity Packet generation and live contract discovery intentionally **not** implemented (per phase scope).
- AI analysis actions remain disabled until services are configured; manual workspace is the supported path.
- Score normalization divides by rated-weight only — documented in UI ("Coverage X% of weight").
- Test data exists only in browser localStorage (demo persona store); no real opportunity data was added.

**Stopped after UI-09 as instructed.**
