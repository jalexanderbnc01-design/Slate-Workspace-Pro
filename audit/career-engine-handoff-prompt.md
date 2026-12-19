You are continuing the Slate Workspace Pro UI assembly in `E:\slate-workspace-pro`. Your first task is to resolve the Career Engine source mismatch before replacing or rebuilding anything.

## Authoritative paths

- Editable foundation candidate: `E:\slate\Career-Engine-doc\`
- Visual/runtime authority: `E:\slate\slate\apps\career-engine\`
- Live UI: `http://127.0.0.1:3002/apps/career-engine/index.html`
- Do not use the older scaffold: `E:\slate\Career-Engine\Career-Engine\`
- Comparison report: `E:\slate-workspace-pro\audit\career-engine-source-comparison.md`

## Verified findings

The live page loaded successfully at port 3002 with no captured page errors. It shows the combined current interface: Target Settings, XELIME Career Engine workspace (Overview, Identity, Skills, Opportunities, Resume, Portfolio, Analytics, and related sections), Action Desk, Data Steward, Career Plan, File Browser, AI Chat, and export/packet controls. Its top navigation also includes Interview Workspace and the other live Career Engine sections.

`Career-Engine-doc/src/App.tsx` and `src/components/TopNav.tsx` instead contain the six-module Career Doc application: Career Profile, Job Tracker, Resume Builder, Cover Letter Builder, Review Center, and Document Manager. The candidate does not contain the combined live shell or the live Interview Workspace, Career Plan, Data Steward, File Browser, and AI Chat composition. No source maps or editable TS/TSX files were found in the live output, and no matching editable implementation was found in the candidate's checked source, Git history/stash, or the other checked source locations.

## Required work

1. Read the comparison report and inspect the live UI and candidate read-only.
2. Locate the editable source for the exact combined live Career Engine shell, including Target Settings, the XELIME workspace, Action Desk, Data Steward, Career Plan, File Browser, AI Chat, and export/packet controls.
3. Compare that source feature-by-feature against the live UI and document any remaining differences.
4. Do not replace or rebuild the destination Career Engine UI, and do not modify original files under `E:\slate`, until the exact editable foundation is identified and the operator approves the change.
5. Do not reconstruct features from minified bundles and do not treat compiled output as editable source. If the editable source cannot be found, report the blocker and request the source path or explicit direction; do not invent a replacement UI.

## Constraints

- Work only in `E:\slate-workspace-pro` for destination changes.
- Preserve existing destination work; do not revert it without authorization.
- No backend connections, database migration, fake data, professional redesign, GitHub push, or integration of additional services.
- The original `E:\slate\slate` worktree was already dirty before this comparison; do not revert or overwrite its changes.

## Existing destination issues to retain in the handoff

Prior Phase 2 work added a custom `WorkspaceShell`, `ApplicationTabHost`, and 13 isolated application frames. That composition has not been validated as a match for the live Career Engine reference. LEXSTRATUM's frame was blank and one root-relative asset request returned 404 in the last browser run; do not claim full validation until those are resolved.

## Deliverable

Return the exact editable source path for the combined live UI, or a clear blocker if it cannot be found, plus a feature-by-feature comparison and the next approval request. Do not make further Career Engine replacements or rebuilds before that resolution.
