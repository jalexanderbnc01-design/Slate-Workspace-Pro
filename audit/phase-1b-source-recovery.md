# Phase 1B — Editable Source Recovery

## Recovered canonical sources

The strongest recovery source is `E:/slate/exports/Career-Engine-v230-verify`, an independent Git repository containing Career Engine v2.3.0. Its tracked editable sources match the generated bundles currently deployed under the original Career Engine tree.

- **Interview Workspace:** `E:/slate/exports/Career-Engine-v230-verify/apps/career-doc/src/interview/` with `vite.interview.config.ts`.
- **Career Plan / Career Progression:** `E:/slate/exports/Career-Engine-v230-verify/apps/career-doc/src/career-plan/` with `vite.career-plan.config.ts`.
- **Data Steward:** `E:/slate/exports/Career-Engine-v230-verify/apps/career-doc/src/steward/` with `vite.steward.config.ts`.
- The inclusion manifest records the relative import closure for each feature: 20, 22, and 74 files respectively, with zero unresolved relative imports.
- `apps/career-doc-s2exp/` is an untracked duplicate and is not canonical.

## HTML prototypes and layout references

- Editable Portfolio source: `E:/slate/exports/Career-Engine-v230-verify/public/apps/career-engine/portfolio-site/portfolio.html`.
- Excluded as editable sources: generated `index.html`, bundled/minified-style `viewer.html`, and generated Career Engine JavaScript bundles.
- Editable grid/resize prototypes: `E:/slate/slate/apps/career-engine/data-matrix.html` and `E:/slate/slate/apps/career-engine/preset-panel.html`.
- Shell references for grid, docking, resizing, window management, and saved layouts are under `E:/slate/slate/ui/shell/src/ui/`. They are reference-only; no complete shell, dock, window manager, or backend copy is proposed.

## Partial or provenance-limited candidates

- Knowledge Browser: `E:/slate/career-file-browser/artifacts/knowledge-browser/`; editable but untracked and provenance requires verification.
- File Browser 3D: `E:/slate/slate/ui/shell/src/ui/windows/file-browser-3d/src/App.tsx`; tracked editable source.
- Related React portfolio files: `E:/slate/slate-careerv2/src/components/PortfolioProofTab.tsx` and `E:/slate/slate-careerv2/src/utils/portfolioStorage.ts`.

## Approval and privacy

No recovered source was copied into Slate Workspace Pro. The exact hashed inclusion manifest is `audit/phase-1b-inclusion-manifest.json`. The operator elected to **keep all source inclusion pending** at `2026-12-19T16:00:56.622Z`; future copying still requires privacy review and approval. Contact-like values and credential-related terms require privacy review; personal values are not reproduced in the audit reports. Generated/minified bundles were not used to reconstruct features.
