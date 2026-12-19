# Career Engine shell source resolution

Date: 2026-12-19
Scope: read-only inspection of `E:\slate`, `E:\slate\exports`, GitHub `slate-demo-design/*`, and `E:\slate-workspace-pro`. No files under `E:\slate` were modified; no destination rebuild was performed.

## Verdict

**The editable source for the combined live Career Engine shell does not exist in any checked location. This is a confirmed blocker, corroborated by the project's own phase documentation.**

The live UI (`http://127.0.0.1:3002/apps/career-engine/index.html`, served from `E:\slate\slate\apps\career-engine\`) is the deployed V2.3.0 production bundle. Its editable sub-application sources exist and are hash-verified; the shell that renders the 25-tab chrome, Target Settings sidebar, XELIME Career Engine workspace, Action Desk, and export/packet controls exists only as a compiled bundle.

## Hash-verified evidence

Live deployment `E:\slate\slate\apps\career-engine\` is byte-identical to `E:\slate\exports\Career-Engine-v230-verify\dist\apps\career-engine\` (and its `public\apps\career-engine\` copy):

| Artifact | SHA-256 (prefix) | Match |
|---|---|---|
| `index.html` | `5c9c1e63472fe29a` | identical in live, export `dist/`, export `public/` |
| `assets/index-4_vyJXAF.js` (shell, 2,010,816 B) | `282e7adfed1e6ea1` | identical in live and export |
| `assets/index-D22LCDC9.css` | `cfc81244e5dd0072` | identical |
| `doc-studio/index.html` + `index-BEl945j9.js` | `ba4c953ab81018dd` / `096b8ea2616b4778` | identical |
| `data-steward/data-steward.js` | `33e0562aa016aa0e` | identical |
| `career-plan/career-plan.js` | `840c1846b48060f7` | identical |
| `interview-workspace/interview-workspace.js` | `90f23c78fcf8c50a` | identical |

Pre-upgrade backup `E:\slate\slate\backups\career-engine-v230-20261111-0615\apps-career-engine\` holds the previous shell build (`index-4_vyJXAF.js` SHA-256 `7cb678fee02c1013`, 1,953,491 B, dated Nov 24) — byte-identical to `E:\slate\slate-careerv2\dist\`. That older bundle contains **no** "Data Steward", "Interview Workspace", or "Career Plan" code. The V2.3 shell is a different, newer build.

## Editable sources that DO exist (verified)

Canonical repo: `E:\slate\exports\Career-Engine-v230-verify` — a git clone of `github.com/slate-demo-design/Career-Engine-v2` @ `b1bf914a` (source of record per `slate/docs/career-engine-v2/CAREER_ENGINE_V2_3_RELEASE.md`).

- `apps/career-doc/src/` — Career Doc application (Career Profile, Job Tracker, Resume Builder, Cover Letter, Review Center, Document Manager) → builds `doc-studio/` bundle. Rebuild verified byte-identical in Phase S4 (`PHASE_S4_FINAL_VERIFICATION.md`).
- `apps/career-doc/src/steward/` + `vite.steward.config.ts` → `data-steward.js` (hash-verified vs live).
- `apps/career-doc/src/career-plan/` + `vite.career-plan.config.ts` → `career-plan.js` (hash-verified vs live).
- `apps/career-doc/src/interview/` + `vite.interview.config.ts` → `interview-workspace.js` (hash-verified vs live).
- `apps/career-doc/src/core/intelligence/` (`dataSteward.ts`, `agents.ts`, `careerAnalytics.ts`, `proactiveAssistant.ts`), `src/store/`, `src/services/` — domain logic consumed by the shell via postMessage/`SLATE_APP` bridge.
- `apps/career-doc-s2exp/` is an untracked lazy-loading experiment; **not** canonical (Phase S2 rejected it).

## The missing piece: the shell

The shell bundle (`assets/index-4_vyJXAF.js`) contains the 25 global tabs (Main UI, Interview Workspace, Career Plan, Data Steward, Profile, Columbus Jobs, Skills, XELIME System, Apps, Tasks, Flow, Media, Shopify, Clay Pipeline, Notion, Settings → APIs, Career Doc, Cover Letter, Checklist Steps, Match Score Matrix, Portfolio Site, File Browser, Data Matrix, Notes, AI Chat, Session Log), Target Settings sidebar, Action Desk, workspace sections (Overview, Identity, Skills, Opportunities, Job Feed, Applications, Resume, Portfolio, Portfolio Site, Development, Services, XELIME Intelligence, GitHub Center, Analytics), the `ceBuildDsBridge`/`__ceDataStewardWorkspace.mount` loaders, and export/packet controls.

Searched and ruled out:

- `E:\slate\Career-Engine-doc\` — six-module Career Doc app only (the candidate flagged in the prior audit; confirmed mismatch).
- `E:\slate\slate-careerv2\` — editable source of the **previous** (Nov 24) shell only; src untouched since Nov 24, remote `slate-careerv2@main` == local HEAD `16e9294`; lacks all V2.3 shell features.
- `E:\slate\slate-career\` — older v1 variant (Nov 16).
- `E:\slate\Career-Engine\` — excluded old scaffold (repo last pushed Nov 16).
- `E:\slate\exports\Career-Engine-v2`, `-v2-verify`, `-v230-verify` — shell present only as `public/apps/career-engine/` bundle; `docs/APPLICATION_INVENTORY.md` classifies it "Existing production Vite bundle … Directly portable", i.e., carried as an artifact, not source.
- GitHub `slate-demo-design/Career-Engine-v2` @ `b1bf914a` (tree inspected via API) — same: shell is a committed bundle (SHA differs from both local builds; a third variant), no shell `src/`.
- GitHub `slate-careerv2` — last push 2026-11-17, predates the V2.3 build.
- `E:\slate-workspace-pro\apps\career-engine\` — the assembly destination itself (Career Doc modules + WorkspaceShell); not the live shell.
- `E:\slate\slate\` host tree, `slate/backups/career-engine-v230-*`, `slate/docs/career-engine-v2/`, other top-level source roots (`slatex`, `project`, `career-launch-system`, `career-file-browser`, `XELIME-Specification-Studio`, etc.) — no shell source.

Project documentation already records the gap:

- `slate/docs/career-engine-v2/PHASE_S3_SYSTEM_INTEGRATION.md`: "This is the deployed V2.3.0 shell … **Its source is not available locally, so it cannot be rebuilt.**" and "Deep links … are blocked until the Career Engine shell source is available locally."
- `docs/EXTRACTION_REPORT.md` (in the export): the shell was extracted as "existing production Vite bundle" only.

## Feature comparison: live UI vs available editable sources

| Live UI feature | Editable source status |
|---|---|
| 25-tab global nav + Target Settings + Action Desk + XELIME workspace sections + export/packet controls (the shell) | **MISSING** — bundle only |
| Data Steward workspace (`data-steward.js`) | Source: `apps/career-doc/src/steward/` (verified) |
| Career Plan (`career-plan.js`) | Source: `apps/career-doc/src/career-plan/` (verified) |
| Interview Workspace (`interview-workspace.js`) | Source: `apps/career-doc/src/interview/` (verified) |
| Career Doc / Document Studio (`doc-studio/`) | Source: `apps/career-doc/src/` + `modules/` (verified, byte-identical rebuild) |
| File Browser, Portfolio Site | Bundled sub-apps under `public/apps/career-engine/`; partial editable refs noted in `phase-1b-source-recovery.md` |
| Embedded HTML tools (career-launch-system, data-matrix, preset-panel, settings-prototype, slate-home-xelime) | Retained as HTML source assets in `public/apps/career-engine/` |
| Bridge/protocol between shell and sub-apps (`ce:*` postMessage, `SLATE_APP` bridge, `careerDocsClient`) | Partially in `apps/career-doc/src` (`bridge/`, `core/shared/`); shell-side handlers exist only in the bundle |

## Conclusion and requested direction

1. **Editable source path for the combined live shell: none found.** The exact live shell exists only as `assets/index-4_vyJXAF.js` (SHA-256 `282e7adfed1e6ea1…`), a compiled artifact that must not be treated as editable source.
2. The verified editable foundation covers the sub-applications (Career Doc, Data Steward, Career Plan, Interview Workspace) but not the shell chrome that composes them.
3. `E:\slate\slate-careerv2` is the closest editable ancestor — it built the pre-V2.3 shell — but it predates the live UI and cannot reproduce it.

**Next approval request (pick one):**

- **A.** Provide the shell source path or repository/commit used for the Dec-11 V2.3 shell build (it was built outside every checked local tree and never committed to `Career-Engine-v2` or `slate-careerv2`).
- **B.** Authorize `E:\slate\slate-careerv2` as the editable shell foundation and direct a scoped re-implementation of only the V2.3 shell deltas (25-tab nav, Target Settings, Action Desk, sub-app mount/bridge wiring), using the hash-verified `career-doc` sources for sub-app behavior — explicitly accepting that this reconstructs shell features, not from the minified bundle but from the older editable source plus documented behavior.
- **C.** Authorize a different composition approach you specify.

No Career Engine replacement or rebuild will proceed until one of these is approved.
